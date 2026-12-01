// Pure TypeScript TON Address & TEP-74 Jetton Transfer BOC Serializer
// Zero Node.js Buffer dependency — safe for Browser & Cloudflare Workers

export const GRAM_JETTON_MASTER = 'EQC47093oX5Xhb0xuk2lCr2RhS8rj-vul61u4W2UH5ORmG_O';
export const GRAM_DECIMALS = 9;

export interface ParsedTonAddress {
  workchain: number;
  hash: Uint8Array; // 32 bytes
  raw: string; // e.g. "0:b8ef4f77..."
}

function bytesToHex(bytes: Uint8Array): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    out += bytes[i].toString(16).padStart(2, '0');
  }
  return out;
}

function hexToBytes(hex: string): Uint8Array | null {
  if (hex.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(hex)) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function base64ToBytes(b64: string): Uint8Array | null {
  try {
    let clean = b64.trim().replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4 !== 0) clean += '=';
    const bin = atob(clean);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      out[i] = bin.charCodeAt(i);
    }
    return out;
  } catch {
    return null;
  }
}

export function bytesToBase64(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

// CRC16-CCITT (XModem) for TON user-friendly address verification
function crc16Ccitt(data: Uint8Array): number {
  let crc = 0;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let bit = 0; bit < 8; bit++) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc;
}

// CRC32C (Castagnoli) for TON standard BOC checksum
function crc32c(data: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0x82f63b78 : 0);
    }
  }
  return (~crc) >>> 0;
}

export function parseTonAddress(address: string | null | undefined): ParsedTonAddress | null {
  if (!address || typeof address !== 'string') return null;
  const trimmed = address.trim();

  // Raw format: "0:<64 hex>" or "-1:<64 hex>"
  const rawMatch = trimmed.match(/^(-?\d+):([0-9a-fA-F]{64})$/);
  if (rawMatch) {
    const workchain = parseInt(rawMatch[1], 10);
    if (workchain < -128 || workchain > 127) return null;
    const hash = hexToBytes(rawMatch[2]);
    if (!hash || hash.length !== 32) return null;
    return {
      workchain,
      hash,
      raw: `${workchain}:${rawMatch[2].toLowerCase()}`,
    };
  }

  // Friendly base64 / base64url format (36 bytes)
  const bytes = base64ToBytes(trimmed);
  if (!bytes || bytes.length !== 36) return null;

  const expectedCrc = crc16Ccitt(bytes.subarray(0, 34));
  const actualCrc = (bytes[34] << 8) | bytes[35];
  if (expectedCrc !== actualCrc) return null;

  const rawWc = bytes[1];
  const workchain = rawWc > 127 ? rawWc - 256 : rawWc;
  const hash = bytes.slice(2, 34);

  return {
    workchain,
    hash,
    raw: `${workchain}:${bytesToHex(hash)}`,
  };
}

export function normalizeTonAddressRaw(address: string | null | undefined): string {
  const parsed = parseTonAddress(address);
  return parsed ? parsed.raw : (address || '').trim().toLowerCase();
}

export function isSameTonAddress(a: string | null | undefined, b: string | null | undefined): boolean {
  if (!a || !b) return false;
  const pa = parseTonAddress(a);
  const pb = parseTonAddress(b);
  if (pa && pb) {
    return pa.raw === pb.raw;
  }
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

class BitCell {
  private bits: number[] = [];
  public refs: BitCell[] = [];

  writeBit(bit: 0 | 1): this {
    this.bits.push(bit & 1);
    return this;
  }

  writeUint(value: bigint | number, bitLength: number): this {
    const v = typeof value === 'bigint' ? value : BigInt(value);
    for (let i = bitLength - 1; i >= 0; i--) {
      this.bits.push(Number((v >> BigInt(i)) & 1n));
    }
    return this;
  }

  writeInt(value: number, bitLength: number): this {
    const mask = (1n << BigInt(bitLength)) - 1n;
    const v = BigInt(value) & mask;
    return this.writeUint(v, bitLength);
  }

  writeBytes(bytes: Uint8Array): this {
    for (let i = 0; i < bytes.length; i++) {
      this.writeUint(bytes[i], 8);
    }
    return this;
  }

  writeCoins(amount: bigint): this {
    if (amount <= 0n) {
      this.writeUint(0, 4);
      return this;
    }
    let hex = amount.toString(16);
    if (hex.length % 2 !== 0) hex = '0' + hex;
    const byteLen = hex.length / 2;
    this.writeUint(byteLen, 4);
    for (let i = 0; i < byteLen; i++) {
      this.writeUint(parseInt(hex.slice(i * 2, i * 2 + 2), 16), 8);
    }
    return this;
  }

  writeAddress(address: string | null): this {
    if (!address) {
      // addr_none$00
      this.writeUint(0, 2);
      return this;
    }
    const parsed = parseTonAddress(address);
    if (!parsed) {
      throw new Error(`Invalid TON address: ${address}`);
    }
    // addr_std$10 anycast:(Maybe Anycast)=0 workchain_id:int8 address:bits256
    this.writeBit(1);
    this.writeBit(0);
    this.writeBit(0);
    this.writeInt(parsed.workchain, 8);
    this.writeBytes(parsed.hash);
    return this;
  }

  addRef(cell: BitCell): this {
    this.refs.push(cell);
    return this;
  }

  serialize(refIndices: number[]): Uint8Array {
    const bitLen = this.bits.length;
    const d1 = refIndices.length; // ordinary cell, level 0
    const d2 = Math.floor(bitLen / 8) + Math.ceil(bitLen / 8);

    const paddedBits = this.bits.slice();
    if (bitLen % 8 !== 0) {
      paddedBits.push(1);
      while (paddedBits.length % 8 !== 0) {
        paddedBits.push(0);
      }
    }

    const dataBytes = new Uint8Array(paddedBits.length / 8);
    for (let i = 0; i < dataBytes.length; i++) {
      let byte = 0;
      for (let b = 0; b < 8; b++) {
        byte = (byte << 1) | paddedBits[i * 8 + b];
      }
      dataBytes[i] = byte;
    }

    const out = new Uint8Array(2 + dataBytes.length + refIndices.length);
    out[0] = d1;
    out[1] = d2;
    out.set(dataBytes, 2);
    for (let i = 0; i < refIndices.length; i++) {
      out[2 + dataBytes.length + i] = refIndices[i];
    }
    return out;
  }
}

function serializeBoc(root: BitCell): Uint8Array {
  // Flatten cell DAG in topological order (root = index 0)
  const cells: BitCell[] = [];
  const indexMap = new Map<BitCell, number>();

  const visit = (cell: BitCell) => {
    if (indexMap.has(cell)) return;
    indexMap.set(cell, cells.length);
    cells.push(cell);
    for (const ref of cell.refs) {
      visit(ref);
    }
  };
  visit(root);

  const serializedCells = cells.map((cell) => {
    const refIndices = cell.refs.map((r) => indexMap.get(r)!);
    return cell.serialize(refIndices);
  });

  let totalCellsSize = 0;
  for (const sc of serializedCells) {
    totalCellsSize += sc.length;
  }

  const offBytes = totalCellsSize <= 255 ? 1 : 2;
  const headerSize = 4 + 1 + 1 + 1 + 1 + 1 + offBytes + 1; // magic + flags + offBytes + cells + roots + absent + tot_cells_size + root_idx
  const bodyWithoutCrc = new Uint8Array(headerSize + totalCellsSize);

  let offset = 0;
  // Standard BOC magic: b5ee9c72
  bodyWithoutCrc[offset++] = 0xb5;
  bodyWithoutCrc[offset++] = 0xee;
  bodyWithoutCrc[offset++] = 0x9c;
  bodyWithoutCrc[offset++] = 0x72;

  // has_idx=0, has_crc32c=1, has_cache_bits=0, flags=0, size=1 (1 byte cell count)
  bodyWithoutCrc[offset++] = 0x41;
  bodyWithoutCrc[offset++] = offBytes;
  bodyWithoutCrc[offset++] = cells.length;
  bodyWithoutCrc[offset++] = 1; // roots = 1
  bodyWithoutCrc[offset++] = 0; // absent = 0

  if (offBytes === 1) {
    bodyWithoutCrc[offset++] = totalCellsSize;
  } else {
    bodyWithoutCrc[offset++] = (totalCellsSize >> 8) & 0xff;
    bodyWithoutCrc[offset++] = totalCellsSize & 0xff;
  }

  bodyWithoutCrc[offset++] = 0; // root index = 0

  for (const sc of serializedCells) {
    bodyWithoutCrc.set(sc, offset);
    offset += sc.length;
  }

  const checksum = crc32c(bodyWithoutCrc);
  const fullBoc = new Uint8Array(bodyWithoutCrc.length + 4);
  fullBoc.set(bodyWithoutCrc, 0);
  // CRC32C is little-endian in TON BOC
  fullBoc[bodyWithoutCrc.length] = checksum & 0xff;
  fullBoc[bodyWithoutCrc.length + 1] = (checksum >>> 8) & 0xff;
  fullBoc[bodyWithoutCrc.length + 2] = (checksum >>> 16) & 0xff;
  fullBoc[bodyWithoutCrc.length + 3] = (checksum >>> 24) & 0xff;

  return fullBoc;
}

/**
 * Builds a standard TON text comment payload BOC (opcode 0x00000000 + UTF-8 bytes)
 */
export function buildTextCommentPayloadBase64(comment: string): string {
  const cell = new BitCell();
  cell.writeUint(0, 32);
  const bytes = new TextEncoder().encode(comment.slice(0, 120));
  cell.writeBytes(bytes);
  return bytesToBase64(serializeBoc(cell));
}

/**
 * Builds a TEP-74 Jetton transfer#0f8a7ea5 payload BOC (Base64)
 */
export function buildJettonTransferPayloadBase64(params: {
  amountUnits: bigint;
  destination: string;
  responseDestination: string;
  forwardTonNano?: bigint;
  comment?: string;
  queryId?: bigint;
}): string {
  const {
    amountUnits,
    destination,
    responseDestination,
    forwardTonNano = 1n, // 1 nanoTON notification so treasury receives Jetton transfer notification
    comment = '',
    queryId = 0n,
  } = params;

  const transferCell = new BitCell();
  transferCell.writeUint(0x0f8a7ea5, 32); // TEP-74 op::transfer
  transferCell.writeUint(queryId, 64); // query_id
  transferCell.writeCoins(amountUnits); // jetton amount (VarUInteger 16)
  transferCell.writeAddress(destination); // destination owner address
  transferCell.writeAddress(responseDestination); // excess gas return address
  transferCell.writeBit(0); // custom_payload: Maybe ^Cell = none
  transferCell.writeCoins(forwardTonNano); // forward_ton_amount

  if (comment && comment.trim().length > 0) {
    const commentCell = new BitCell();
    commentCell.writeUint(0, 32); // text comment opcode
    commentCell.writeBytes(new TextEncoder().encode(comment.trim().slice(0, 110)));
    transferCell.writeBit(1); // forward_payload: Either Cell ^Cell -> ref cell
    transferCell.addRef(commentCell);
  } else {
    transferCell.writeBit(0); // empty inline forward_payload
  }

  return bytesToBase64(serializeBoc(transferCell));
}
