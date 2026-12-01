// Cloudflare Pages Functions: Route handler for /api/chat
// Uses @google/genai SDK with 'gemini-4-hydrogen' and safe 503 reporting when unconfigured/unavailable.

import { GoogleGenAI } from '@google/genai';
import { getCorsHeaders } from './payments/stars/auth';

interface ChatContext {
  request: Request;
  env: Record<string, string>;
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxRequests = 40;

  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (entry.count >= maxRequests) {
    return false;
  }

  entry.count++;
  return true;
}

export async function onRequestOptions(context: ChatContext): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: getCorsHeaders(context.request, 'GET, POST, OPTIONS', 'Content-Type, Authorization', context.env),
  });
}

export async function onRequestGet(context: ChatContext): Promise<Response> {
  const corsHeaders = getCorsHeaders(
    context.request,
    'GET, POST, OPTIONS',
    'Content-Type, Authorization',
    context.env
  );
  const geminiConfigured = Boolean(context.env?.GEMINI_API_KEY || context.env?.API_KEY);
  const backupConfigured = Boolean(context.env?.GROQ_API_KEY || context.env?.OPENROUTER_API_KEY);
  const configured = geminiConfigured || backupConfigured;

  return new Response(
    JSON.stringify({
      status: configured ? 'READY' : 'UNCONFIGURED',
      configured,
      gateway: 'stork-neural-ai',
      timestamp: new Date().toISOString(),
    }),
    { status: configured ? 200 : 503, headers: corsHeaders }
  );
}

async function generateWithGeminiCascade(
  geminiKey: string,
  preferredModel: string,
  contents: Array<{ role: string; parts: Array<{ text: string }> }>,
  systemInstruction: string | undefined,
  responseMimeType: string | undefined
): Promise<string> {
  const ai = new GoogleGenAI({
    apiKey: geminiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const models = Array.from(
    new Set([preferredModel, 'gemini-4-hydrogen', 'gemini-3.1-flash-lite'].filter(Boolean))
  );

  for (const model of models) {
    const isHydrogen = model.includes('gemini-4-hydrogen');
    const config: Record<string, any> = {};
    if (systemInstruction) {
      config.systemInstruction = systemInstruction;
    }
    if (responseMimeType === 'application/json') {
      config.responseMimeType = 'application/json';
    }
    // Note: gemini-4-hydrogen rejects temperature/topP/topK overrides — only pass optional limits to fallback models
    if (!isHydrogen) {
      config.maxOutputTokens = 2048;
    }

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents,
          config: Object.keys(config).length > 0 ? config : undefined,
        });
        const text = response.text?.trim() || '';
        if (text) return text;
      } catch (err: any) {
        console.warn(`[AI Chat ${model} attempt ${attempt + 1}]:`, err?.message || 'upstream failure');
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 250));
        }
      }
    }
  }
  return '';
}

export async function onRequestPost(context: ChatContext): Promise<Response> {
  const corsHeaders = getCorsHeaders(
    context.request,
    'GET, POST, OPTIONS',
    'Content-Type, Authorization',
    context.env
  );

  try {
    const clientIp = context.request.headers.get('cf-connecting-ip') || 'client_default';
    if (!checkRateLimit(clientIp)) {
      return new Response(
        JSON.stringify({
          error: 'RATE_LIMIT_EXCEEDED',
          message: 'Too many requests. Please wait a moment before sending another message.',
        }),
        { status: 429, headers: corsHeaders }
      );
    }

    const contentLength = context.request.headers.get('content-length');
    if (contentLength && parseInt(contentLength, 10) > 65536) {
      return new Response(
        JSON.stringify({
          error: 'PAYLOAD_TOO_LARGE',
          message: 'Request payload exceeds 64KB limit',
        }),
        { status: 413, headers: corsHeaders }
      );
    }

    let requestBody: any;
    try {
      requestBody = await context.request.json();
    } catch {
      return new Response(
        JSON.stringify({
          error: 'INVALID_REQUEST',
          message: 'Malformed JSON payload',
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    if (!requestBody || !Array.isArray(requestBody.messages) || requestBody.messages.length === 0) {
      return new Response(
        JSON.stringify({
          error: 'INVALID_REQUEST',
          message: 'Payload must contain a non-empty messages array',
        }),
        { status: 400, headers: corsHeaders }
      );
    }

    const validRoles = new Set(['system', 'user', 'assistant', 'model']);
    for (const msg of requestBody.messages) {
      if (!msg || typeof msg !== 'object' || !validRoles.has(msg.role) || typeof msg.content !== 'string') {
        return new Response(
          JSON.stringify({
            error: 'INVALID_REQUEST',
            message: 'Each message must have a valid role and string content',
          }),
          { status: 400, headers: corsHeaders }
        );
      }
      if (msg.content.length > 4000) {
        return new Response(
          JSON.stringify({
            error: 'MESSAGE_TOO_LONG',
            message: 'Message length exceeds 4000 characters limit',
          }),
          { status: 400, headers: corsHeaders }
        );
      }
    }

    const geminiKey = context.env?.GEMINI_API_KEY || context.env?.API_KEY || '';
    const groqKey = context.env?.GROQ_API_KEY || '';
    const openrouterKey = context.env?.OPENROUTER_API_KEY || '';

    let outputText = '';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 14000);

    try {
      // 1. Primary: Official @google/genai SDK with cascade (gemini-4-hydrogen -> gemini-3.1-flash-lite)
      if (geminiKey && !outputText) {
        const systemMsg = requestBody.messages.find((m: any) => m.role === 'system');
        const userMsgs = requestBody.messages.filter((m: any) => m.role !== 'system');
        const contents = userMsgs.map((m: any) => ({
          role: m.role === 'assistant' || m.role === 'model' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        if (contents.length > 0) {
          const preferredModel = context.env?.GEMINI_MODEL || 'gemini-4-hydrogen';
          outputText = await generateWithGeminiCascade(
            geminiKey,
            preferredModel,
            contents,
            systemMsg?.content,
            requestBody.responseMimeType
          );
        }
      }

      // 2. Optional backup: Groq
      if (groqKey && !outputText) {
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${groqKey}`,
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: requestBody.messages,
              max_tokens: 2048,
            }),
            signal: controller.signal,
          });
          if (groqRes.ok) {
            const data = (await groqRes.json()) as any;
            outputText = data.choices?.[0]?.message?.content || '';
          }
        } catch {}
      }

      // 3. Optional backup: OpenRouter
      if (openrouterKey && !outputText) {
        try {
          const openrouterRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${openrouterKey}`,
              'HTTP-Referer': context.env?.APP_ORIGIN || 'https://storkcrypto.pages.dev',
              'X-Title': 'StorkCrypto Neural Terminal',
            },
            body: JSON.stringify({
              model: 'deepseek/deepseek-chat:free',
              messages: requestBody.messages,
              max_tokens: 2048,
            }),
            signal: controller.signal,
          });
          if (openrouterRes.ok) {
            const data = (await openrouterRes.json()) as any;
            outputText = data.choices?.[0]?.message?.content || '';
          }
        } catch {}
      }
    } finally {
      clearTimeout(timeoutId);
    }

    if (!outputText) {
      return new Response(
        JSON.stringify({
          error: 'AI_UNAVAILABLE',
          message: 'AI gateway is currently unavailable or unconfigured.',
        }),
        { status: 503, headers: corsHeaders }
      );
    }

    return new Response(
      JSON.stringify({
        reply: outputText,
        status: 'LIVE',
        id: 'chatcmpl-' + Math.random().toString(36).substring(2, 12),
        object: 'chat.completion',
        created: Math.floor(Date.now() / 1000),
        model: 'stork-neural-ai',
        choices: [
          {
            index: 0,
            message: {
              role: 'assistant',
              content: outputText,
            },
            finish_reason: 'stop',
          },
        ],
      }),
      { status: 200, headers: corsHeaders }
    );
  } catch {
    return new Response(
      JSON.stringify({
        error: 'AI_UNAVAILABLE',
        message: 'AI gateway encountered an unexpected error.',
      }),
      { status: 503, headers: corsHeaders }
    );
  }
}
