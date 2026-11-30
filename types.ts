
export type ModalKind =
  | 'asset'
  | 'info'
  | 'help'
  | 'quests'
  | 'academy'
  | 'academyLesson'
  | 'video'
  | 'radar'
  | 'sentinel'
  | 'heatmap'
  | 'strategy'
  | 'sentiment'
  | 'customize'
  | 'settings'
  | 'subscription'
  | 'referral'
  | 'calendar'
  | 'leaderboard'
  | 'tax'
  | 'competitor'
  | 'airdrop'
  | 'chat'
  | 'hub'
  | 'disclaimer';

export interface ActiveModal {
  kind: ModalKind;
  payload?: any;
}

export type Language = 'en' | 'uk' | 'pl' | 'ru';
export type ThemeColor = 'cyan' | 'purple' | 'green';
export type ThemeMode = 'midnight' | 'dark' | 'concrete' | 'solar' | 'matrix' | 'vaporwave' | 'twilight' | 'daylight';
export type NavItem = 'home' | 'signals' | 'scanner' | 'news' | 'media' | 'portfolio' | 'profile' | 'analytics' | 'more';
export type RiskLevel = 'CONSERVATIVE' | 'AGGRESSIVE';
export type MarketOverride = 'NORMAL' | 'PUMP' | 'DUMP';

export interface Asset {
    ticker: string;
    name: string;
    icon: string;
    amount: number;
    value: number;
    change: number;
    buyPrice?: number;
    volatilityScore?: number;
}

export interface Transaction {
    id: string;
    hash: string;
    type: 'SEND' | 'RECEIVE' | 'SWAP' | 'CONTRACT_INTERACTION';
    asset: string;
    amount: number;
    counterparty?: string;
    status: 'CONFIRMED' | 'PENDING';
    timestamp: string;
}

export interface Position {
    id: string;
    ticker: string;
    side: 'LONG' | 'SHORT';
    entryPrice: number;
    currentPrice: number;
    amount: number;
    leverage: number;
    size: number;
    liquidationPrice: number;
    openTime: string;
    pnl: number;
    roi: number;
    tp?: number;
    sl?: number;
}

export interface MiningStats {
    isActive: boolean;
    miningRate: number; 
    lastClaimTime: string; 
    storageCapacity: number; 
}

export interface AirdropTask {
    id: string;
    title: string;
    reward: number;
    icon: 'TELEGRAM' | 'TWITTER' | 'WALLET' | 'INVITE' | 'PARTNER';
    isCompleted: boolean;
    link?: string;
    isPartner?: boolean;
}

export interface BannerConfig {
    id: string;
    title: string;
    subtitle: string;
    link: string;
    colorFrom: string;
    colorTo: string;
    active: boolean;
}

export interface SentinelConfig {
    active: boolean;
    whaleThreshold: number;
    trackWhales: boolean;
    trackVolatility: boolean;
    trackSentiment: boolean;
    notifyExpiringPack: boolean; // NEW: Повідомляти про закінчення пакету
    notifyBreakingNews: boolean; // NEW: Повідомляти про важливі новини
    quietHoursStart: string; 
    quietHoursEnd: string; 
}

export interface UserStats {
    id: string;
    username?: string; 
    firstName?: string; 
    avatarUrl?: string;
    storkBalance: number;
    signalsGenerated: number;
    subscriptionTier: 'FREE' | 'STARTER' | 'PRO' | 'WHALE';
    trialActive: boolean; 
    trialEndsAt: string;  
    xp: number;
    level: number;
    referralCount: number;
    demoBalance: number;
    shadowHistory: ShadowTrade[];
    role: 'USER' | 'ADMIN';
    serverVerifiedAdmin?: boolean;
    mining: MiningStats;
    tasks: AirdropTask[];
    sentinel: SentinelConfig;
    telegramStars?: number;
}

export interface ShadowTrade {
    id: string;
    asset: string;
    ticker?: string;
    side?: 'LONG' | 'SHORT';
    entry: number;
    exit: number;
    pnl: number;
    roi?: number;
    timestamp: string;
    aiComment: string;
}

export type MarketCategory = 'CRYPTO' | 'METALS_FX' | 'INDICES';
export type TimeframeKey = '5m' | '15m' | '1h' | '4h' | '1d';
export type TrendDirection = 'UP' | 'DOWN' | 'FLAT';

export interface MicroLiquidityContext {
    fundingRate: number;
    openInterestUsd: number;
    openInterestDeltaPct: number;
    longLiqPct: number;
    shortLiqPct: number;
    whaleBias: 'LONG_CLUSTER' | 'SHORT_CLUSTER' | 'BALANCED';
    provider: string;
    fetchedAt: number;
    isLive: boolean;
}

export interface EnhancedSignalRecord extends TradingSignal {
    signal_id: string;
    marketCategory: MarketCategory;
    algorithm_version: string;
    bar_close_at: string;
    visible_at: string;
    invalidation: number;
    tp1: number;
    tp2: number;
    tp3: number;
    expectedR: number;
    outcomeR: number;
    feesSlippageR: number;
    status: 'ACTIVE' | 'TP1' | 'TP2' | 'TP3' | 'STOPPED';
    visibility: 'VISIBLE' | 'LOCKED';
    mtfMatrix: Record<TimeframeKey, TrendDirection>;
    factors: {
        trendState: string;
        volatilityRegime: 'LOW' | 'NORMAL' | 'HIGH';
        liquidityNote: string;
    };
    micro: MicroLiquidityContext;
}

export interface MacroEconomicEvent {
    id: string;
    code: 'CPI' | 'PPI' | 'PCE' | 'NFP' | 'FOMC' | 'JOBLESS';
    title: Record<Language, string>;
    releaseUtcIso: string;
    impact: 'HIGH' | 'MEDIUM';
    previous: string;
    forecast: string;
    actual: string | null;
    revisionFlag?: boolean;
    affectedAssets: ('BTC' | 'XAU' | 'DXY' | 'SPX')[];
    provider: string;
    impactSummary: Record<Language, string>;
}

export type ScreenerSetupKey =
    | 'FVG_ENTRY'
    | 'IFVG'
    | 'LIQUIDITY_SWEEP'
    | 'BOS_CHOCH'
    | 'ORDER_BLOCK'
    | 'EQUAL_HL'
    | 'KEY_LEVEL'
    | 'RSI_DIVERGENCE'
    | 'EMA_CROSS'
    | 'VOLUME_SPIKE'
    | 'VOLATILITY_SQUEEZE'
    | 'RSI_EXTREME';

export interface MarketSituationSetup {
    id: string;
    group: 'SMART_MONEY' | 'TECHNICAL';
    patternKey: ScreenerSetupKey;
    symbol: string;
    name: string;
    marketCategory: MarketCategory;
    timeframe: TimeframeKey;
    bias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    price: number;
    zoneLabel: string;
    detectedAt: string;
    strength: number;
}

export interface JournalTradeRecord {
    id: string;
    source: 'DEMO_SYNC' | 'MANUAL';
    symbol: string;
    side: 'LONG' | 'SHORT';
    timeframe: TimeframeKey;
    strategyGroup: 'STORK_SIGNAL' | 'MAIN_STRATEGY' | 'OTHER';
    signalTime?: string;
    fillTime: string;
    closedAt: string;
    entryPrice: number;
    exitPrice: number;
    stopLoss?: number;
    sizeUsd: number;
    feesUsd: number;
    pnlUsd: number;
    rMultiple: number;
    lateEntry: boolean;
    earlyProfitClose: boolean;
    stopRespected: boolean;
    notes?: string;
}

export interface WhaleTransaction {
    id: string;
    asset: string;
    amount: number;
    valueUsd: number;
    from: string;
    to: string;
    type: 'EXCHANGE_INFLOW' | 'WHALE_ACCUMULATION';
    timestamp: string;
    aiComment: string;
}

export interface AppNotification {
    id: string;
    title: string;
    message: string;
    type: 'INFO' | 'ALERT' | 'SUCCESS';
    read: boolean;
    timestamp: string;
}

export interface NewsArticle {
    headline: string;
    summary: string;
    sources?: { uri: string; title: string }[];
    sentimentMock?: 'POS' | 'NEG' | 'NEU';
    impact?: 'HIGH' | 'MED' | 'LOW';
    isVerified?: boolean;
    isFud?: boolean;
    time?: string;
    tags?: string[];
}

export interface InfluencerPost {
    id: string;
    author: string;
    handle: string;
    text: string;
    sentiment: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    time: string;
    avatar: string;
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    isAudit?: boolean;
}

export interface SearchStrategy {
    id: string;
    name: string;
    conditions: StrategyCondition[];
    isActive: boolean;
}

export interface StrategyCondition {
    id: string;
    indicator: 'RSI' | 'VOLUME' | 'PRICE' | 'CHANGE_24H';
    operator: 'GREATER' | 'LESS' | 'EQUAL';
    value: number;
}

export interface PriceAlert {
    id: string;
    asset: string;
    targetPrice: number;
    condition: 'ABOVE' | 'BELOW';
    active: boolean;
    createdAt: string;
}

export interface Quest {
    id: string;
    title: string;
    description: string;
    rewardXp: number;
    progress: number;
    target: number;
    isClaimed: boolean;
    type: 'TRADE' | 'SCAN' | 'SOCIAL' | 'ACADEMY';
}

export interface CopiedTrader {
    id: string;
    name: string;
    roi: number;
    tvl: number; 
    winRate: number;
    riskScore: number; 
    activeVault?: CopyVaultConfig;
}

export interface CopyVaultConfig {
    collateral: number;
    stopLossPercent: number;
    takeProfitPercent: number;
    status: 'ACTIVE' | 'PAUSED';
    currentPnL: number;
}

export interface SocialActivity {
    id: string;
    userName: string;
    type: 'TRADE_PROFIT' | 'TRADE_OPEN' | 'RANK_UP';
    asset?: string;
    value?: string;
    timestamp: string;
}

export interface SubscriptionPlan {
    id: string;
    name: string;
    price: number;
    features: string[];
}

export interface SubscriptionRequest {
    id: string;
    userId: string;
    planId: string;
    method: 'TON' | 'STRIPE' | 'CRYPTO' | 'STARS';
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    timestamp: string;
    txHash?: string;
}

export interface MarketPriceMap {
    [key: string]: {
        usd: number;
        usd_24h_change: number;
        lastUpdate: number;
        source: 'BINANCE' | 'COINCAP' | 'GEKO' | 'CACHE';
    };
}

export interface AgentAnalysis {
    market_sentiment_score: number;
    market_phase: string;
    macro_context?: {
        btc_dominance: number;
        session: 'ASIAN' | 'LONDON' | 'NEW_YORK';
        volatility_index: 'LOW' | 'MED' | 'HIGH';
    };
    signals: TradingSignal[];
}

export interface TradingSignal {
    signal_type: 'LONG' | 'SHORT';
    strategy_type: 'SCALP' | 'SWING' | 'BREAKOUT' | 'REVERSAL'; 
    asset: string;
    entry_zone: string;
    confidence: number;
    timeframe: string;
    technical_summary: string;
    reasoning_chain: string[];
    entryPrice: number;
    takeProfit: number;
    stopLoss: number;
    valid_until?: number;
    dataFeedStatus?: 'LIVE' | 'DELAYED' | 'STALE' | 'DEMO' | 'ERROR';
    isSimulated?: boolean;
    disclaimer?: string;
    lastUpdatedTimestamp?: number;
}

export interface AssetReport {
    ticker: string;
    summary: string;
    score: number;
}

export interface MarketBriefing {
    headline: string;
    key_takeaways: string[];
}

export interface MarketNarrative {
    name: string;
    strength: number;
    color: string;
    bg: string;
}

export interface AssetMetrics {
    ticker: string;
    price: number;
    change: number;
    rsi: number;
    volatility: string;
    signal: string;
    isRealData: boolean;
    category?: string;
    dataFeedStatus?: 'LIVE' | 'DELAYED' | 'STALE' | 'DEMO' | 'ERROR';
    lastUpdatedTimestamp?: number;
}

export interface MomentumData {
    ticker: string;
    change_1h: number;
    velocity: 'PUMP' | 'DUMP' | 'STABLE';
}

export type PatternType = 'BULLISH' | 'BEARISH' | 'NEUTRAL';

export type AcademyCategory = 'ALL' | 'BASICS' | 'TRADING' | 'PATTERNS' | 'TECHNICAL' | 'PSYCHOLOGY' | 'SECURITY';

export type AcademyLanguage = 'uk' | 'ru' | 'en';

export type DataStatus = 'LIVE' | 'DELAYED' | 'STALE' | 'DEMO' | 'ERROR' | 'LOADING';

export interface DataMeta {
    status: DataStatus;
    source: string;
    fetchedAt: string | null;
    ageSeconds: number | null;
    refreshIntervalSeconds: number | null;
}

export type LessonLocale = {
    title: string;
    description: string;
    bullets: string[];
    cta: string;
    videoUrl?: string;
    sourceUrl: string;
    spokenLanguage: AcademyLanguage;
    subtitles: AcademyLanguage[];
};

export type Lesson = {
    id: string;
    level: 'basics' | 'pro';
    locales: Partial<Record<AcademyLanguage, LessonLocale>>;
};

export type AcademyVariant = {
    language: AcademyLanguage;
    spokenLanguage: string;
    subtitleLanguages: string[];
    provider: 'binance' | 'bybit' | 'okx';
    title: string;
    description: string;
    youtubeUrl?: string;
    videoId?: string;
    officialArticleUrl?: string;
    fallbackUrl: string;
    duration?: string;
    validationStatus: 'verified' | 'unavailable' | 'article_only' | 'not_checked';
    verifiedAt?: string;
    thumbnailUrl?: string;
    disclaimer?: string;
};

export type AcademyLesson = {
    id: string;
    category: 'basics' | 'trading' | 'patterns' | 'security' | 'psychology';
    level: 'beginner' | 'intermediate' | 'pro';
    variants: Partial<Record<AcademyLanguage, AcademyVariant>>;
    // Backward compatibility optional properties
    title?: string;
    provider?: 'binance' | 'bybit' | 'okx';
    videoId?: string;
    youtubeUrl?: string;
    officialArticleUrl?: string;
    spokenLanguage?: string;
    subtitleLanguages?: string[];
    duration?: string;
    thumbnailUrl?: string;
    fallbackUrl?: string;
    sourceVerifiedAt?: string;
    embedStatus?: 'verified' | 'blocked' | 'not_checked' | 'unavailable';
    disclaimer?: string;
};

export interface AcademyOfficialSource {
    name: string;
    url: string;
    badge: string;
    language?: string;
}

export interface AcademyVideoData {
    youtubeId: string;
    title: string;
    duration: string;
    sourceName: string;
    takeaways: string[];
    officialSources?: AcademyOfficialSource[];
    provider?: 'binance' | 'bybit' | 'okx';
    officialArticleUrl?: string;
    fallbackUrl?: string;
    spokenLanguage?: string;
    subtitleLanguages?: string[];
    embedStatus?: 'verified' | 'blocked' | 'not_checked' | 'unavailable';
    sourceVerifiedAt?: string;
    disclaimer?: string;
    level?: 'beginner' | 'intermediate' | 'pro';
}

export interface AcademyTerm {
    id: string;
    term: string;
    category: AcademyCategory;
    definition: string;
    example: string;
    visualType?: VisualType;
    videoData?: AcademyVideoData;
}

export type VisualType =
    | 'NONE'
    | 'CHART_BITCOIN_HALVING'
    | 'CHART_TRADING_BASICS'
    | 'CHART_ORDER_TYPES'
    | 'CHART_RISK_REWARD'
    | 'CHART_HEAD_SHOULDERS'
    | 'CHART_DOUBLE_TOP'
    | 'CHART_DOUBLE_BOTTOM'
    | 'CHART_BULL_FLAG'
    | 'CHART_CUP_HANDLE'
    | 'CHART_ASC_TRIANGLE'
    | 'CHART_DESC_TRIANGLE'
    | 'CHART_WEDGE_BULL'
    | 'CHART_WEDGE_BEAR'
    | 'CANDLE_DOJI'
    | 'CANDLE_HAMMER'
    | 'CANDLE_ENGULFING'
    | 'CANDLE_MORNING_STAR'
    | 'CANDLE_SHOOTING_STAR'
    | 'CHART_OB'
    | 'CHART_FVG'
    | 'CHART_SMC';

export interface AppSettings {
    language: Language;
    theme: ThemeColor;
    themeMode: ThemeMode;
    riskLevel: RiskLevel;
    interfaceMode?: 'SIMPLE' | 'PRO';
    isAuthenticated: boolean;
    soundEnabled: boolean;
    adsEnabled: boolean;
    dataSaver: boolean;
    onboardingComplete: boolean;
    marketOverride: MarketOverride;
    adminTreasuryWallet: string;
    xpToProRate: number; 
    pendingSubRequests: SubscriptionRequest[];
    subscriptionPlans: SubscriptionPlan[];
    twoFactorEnabled: boolean;
    twoFactorSecret?: string;
    dashboardConfig: {
        showMarketSummary: boolean;
        showConnectivity: boolean;
        showMarketPulse: boolean;
        showInsights: boolean;
        showWhaleTracker: boolean;
        showQuests: boolean;
    };
}

export interface AuthSlice {
    login: (type: 'email' | 'google' | 'telegram' | 'guest', email?: string, password?: string) => Promise<{ success: boolean; message?: string }>;
    register: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
    logout: () => Promise<void>;
}

export interface TradeSlice {
    assets: Asset[];
    addAsset: (asset: Asset) => void;
    updateAssetPrice: (ticker: string, price: number, change: number) => void;
    positions: Position[];
    openPosition: (ticker: string, side: 'LONG' | 'SHORT', margin: number, leverage: number, price: number, tp?: number, sl?: number) => void;
    closePosition: (id: string, currentPrice: number) => void;
    journalTrades: JournalTradeRecord[];
    addJournalTrade: (trade: Omit<JournalTradeRecord, 'id'>) => void;
    deleteJournalTrade: (id: string) => void;
    wallet: { isConnected: boolean; address: string | null; totalValueUsd: number; isSyncing: boolean; walletType?: string; chain?: string; balance?: string; txHistory: Transaction[] };
    connectWallet: (address: string, walletType: string, chain: string) => void;
    disconnectWallet: () => void;
    syncChainAssets: () => Promise<void>;
    swapState: { isOpen: boolean; fromToken: string; toToken: string; amount?: number };
    openSwap: (from: string, to: string, amount?: number) => void;
    closeSwap: () => void;
    executeSwap: (from: string, to: string, amount: number, toAmount: number) => Promise<{ success: boolean }>;
}

export interface WhaleStats {
    buyVolume1h: number;
    sellVolume1h: number;
    netFlow1h: number;
    sentimentBias: 'ACCUMULATION' | 'DISTRIBUTION' | 'NEUTRAL';
}

export interface AppSlice {
    activeModal: ActiveModal | null;
    openModal: (modal: ActiveModal) => void;
    closeModal: () => void;
    whaleHistory: WhaleTransaction[];
    addWhaleTransaction: (tx: WhaleTransaction) => void;
    getWhaleStats: () => WhaleStats;
    settings: AppSettings;
    updateSettings: (settings: Partial<AppSettings>) => void;
    activeTab: NavItem;
    navigateTo: (tab: NavItem) => void;
    selectedAcademyCategory?: AcademyCategory | null;
    openAcademy: (category?: AcademyCategory) => void;
    setSelectedAcademyCategory: (category: AcademyCategory | null) => void;
    isAIChatOpen: boolean;
    setIsAIChatOpen: (isOpen: boolean) => void;
    showCalendar: boolean;
    setShowCalendar: (show: boolean) => void;
    showReferral: boolean;
    setShowReferral: (show: boolean) => void;
    
    showAirdrop: boolean;
    setShowAirdrop: (show: boolean) => void;
    showLeaderboard: boolean;
    setShowLeaderboard: (show: boolean) => void;
    claimMining: () => void;
    completeAirdropTask: (taskId: string) => void;
    
    partnerTasks: AirdropTask[];
    addPartnerTask: (task: AirdropTask) => void;
    removePartnerTask: (id: string) => void;
    activeBanners: BannerConfig[];
    addBanner: (banner: BannerConfig) => void;
    removeBanner: (id: string) => void;
    
    showSentinel: boolean;
    setShowSentinel: (show: boolean) => void;
    updateSentinelConfig: (config: Partial<SentinelConfig>) => void;

    showWhaleRadar: boolean;
    setShowWhaleRadar: (show: boolean) => void;
    showStrategyBuilder: boolean;
    setShowStrategyBuilder: (show: boolean) => void;
    showSentimentPulse: boolean;
    setShowSentimentPulse: (show: boolean) => void;
    showLiquidationHeatmap: boolean;
    setShowLiquidationHeatmap: (show: boolean) => void;
    showTaxCalculator: boolean;
    setShowTaxCalculator: (show: boolean) => void;
    showCompetitorMatrix: boolean;
    setShowCompetitorMatrix: (show: boolean) => void;

    toast: { visible: boolean; message: string };
    showToast: (message: string) => void;
    isSubscriptionOpen: boolean;
    setSubscriptionOpen: (open: boolean) => void;
    network: { latency: number; status: 'OPTIMAL' | 'DEGRADED' | 'OFFLINE'; lastSync: string };
    updateNetwork: (latency: number) => void;
    maintenanceMode: boolean;
    toggleMaintenance: (val: boolean) => void;
    userStats: UserStats;
    grantXp: (amount: number, reason: string) => void;
    addXp: (amount: number) => void;
    upgradeUserTier: (tier: string, days?: number) => void;
    redeemXpForPro: (days: number) => void; 
    checkTrialStatus: () => void; 
    hasProAccess: () => boolean; 
    getRankName: () => string;
    levelUpState: { visible: boolean; level: number; rewards: string[] };
    closeLevelUp: () => void;
    notifications: AppNotification[];
    customNews: NewsArticle[];
    injectNews: (news: NewsArticle) => void;
    chatHistory: ChatMessage[];
    addChatMessage: (msg: ChatMessage) => void;
    clearChat: () => void;
    strategies: SearchStrategy[];
    saveStrategy: (s: SearchStrategy) => void;
    deleteStrategy: (id: string) => void;
    alerts: PriceAlert[];
    addAlert: (a: PriceAlert) => void;
    removeAlert: (id: string) => void;
    quests: Quest[];
    claimQuestReward: (id: string) => void;
    updateQuestProgress: (type: 'TRADE' | 'SCAN' | 'SOCIAL' | 'ACADEMY', amount: number) => void; 
    copiedTraders: CopiedTrader[];
    copyTrader: (trader: CopiedTrader, config: CopyVaultConfig) => void;
    stopCopying: (id: string) => void;
    updateCopiedTraderPnL: (traderId: string, pnlChange: number, isProfit: boolean) => void;
    socialFeed: SocialActivity[];
    following: string[];
    followUser: (id: string) => void;
    unfollowUser: (id: string) => void;
    isPublicProfile: boolean;
    togglePublicProfile: () => void;
    watchlist: string[];
    focusedAcademyId: string | null;
    adRequests: any[];
    submitAdRequest: (req: any) => void;
    updateAdRequestStatus: (id: string, status: string) => void;
    fetchAdRequests: () => void;
    updateSubscriptionPrice: (tier, price) => void;
    updateUserStats: (stats: Partial<UserStats>) => void;
    requestSubscriptionAction: (userId: string, planId: string, method: 'TON' | 'STRIPE' | 'CRYPTO' | 'STARS', txHash?: string) => void;
    processSubscriptionRequest: (requestId: string, approve: boolean) => void;
    telegramBotConnected: boolean;
    connectTelegramBot: () => void;
    syncUserData: (tgUser?: any) => void; 
    redeemReferral: (referrerId: string) => void;
    exportData: () => void;
    importData: (data: string) => void;
    showAdInquiry: boolean;
    setShowAdInquiry: (show: boolean) => void;
    fetchPendingSubscriptions: () => Promise<void>;
    
    adminBroadcast: { message: string; type: 'INFO' | 'ALERT' | 'SUCCESS'; id: string } | null;
    sendBroadcast: (message: string, type: 'INFO' | 'ALERT' | 'SUCCESS') => void;
    marketRegime: string;
    updateMarketRegime: (regime: string) => void;
    buyMiningBoost: () => void;
    buyStars: (starsAmount: number) => void;
}

export type StoreState = AuthSlice & TradeSlice & AppSlice;
