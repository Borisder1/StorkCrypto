import { StateCreator } from 'zustand';
import { StoreState, TradeSlice, Transaction, ShadowTrade, JournalTradeRecord } from '../../types';
import { walletService, ChainType } from '../../services/walletService';
import { BASELINE_PRICES } from '../../services/priceService';
import { getTonConnectUI } from '../../services/tonConnectService';

export const createTradeSlice: StateCreator<StoreState, [], [], TradeSlice> = (set, get) => ({
    assets: [],
    addAsset: (asset) => set(state => {
        const existingIndex = state.assets.findIndex(a => a.ticker === asset.ticker);
        if (existingIndex !== -1) {
            const updatedAssets = [...state.assets];
            updatedAssets[existingIndex] = {
                ...updatedAssets[existingIndex],
                amount: asset.amount,
                value: asset.value,
                buyPrice: asset.buyPrice || updatedAssets[existingIndex].buyPrice
            };
            return { assets: updatedAssets };
        }
        return { assets: [...state.assets, { ...asset, volatilityScore: asset.volatilityScore ?? 50 }] };
    }),
    updateAssetPrice: (ticker, price, change) => set(state => {
        if (!Number.isFinite(price) || price <= 0) return state;
        const safeChange = Number.isFinite(change) ? change : 0;
        const updatedAssets = state.assets.map(a => a.ticker === ticker ? { ...a, value: price * a.amount, change: safeChange } : a);
        const updatedPositions = state.positions.map(p => {
            if (p.ticker !== ticker) return p;

            const pnl = p.side === 'LONG'
                ? (price - p.entryPrice) * (p.size / p.entryPrice)
                : (p.entryPrice - price) * (p.size / p.entryPrice);
            const roi = p.amount > 0 ? (pnl / p.amount) * 100 : 0;

            return { ...p, currentPrice: price, pnl, roi };
        });

        return { assets: updatedAssets, positions: updatedPositions };
    }),

    positions: [],
    openPosition: (ticker, side, margin, leverage, price, tp, sl) => {
        const state = get();
        if (!Number.isFinite(margin) || margin <= 0 || !Number.isFinite(price) || price <= 0 || !Number.isFinite(leverage) || leverage < 1) {
            state.showToast('Invalid order parameters');
            return;
        }
        if (margin > state.userStats.demoBalance) {
            state.showToast('Insufficient Paper USD balance');
            return;
        }

        const liqPrice = side === 'LONG'
            ? Math.max(0, price * (1 - 1 / leverage))
            : price * (1 + 1 / leverage);

        const newPosition = {
            id: `pos_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            ticker,
            side,
            entryPrice: price,
            currentPrice: price,
            amount: margin,
            leverage,
            size: margin * leverage,
            liquidationPrice: liqPrice,
            openTime: new Date().toISOString(),
            pnl: 0,
            roi: 0,
            tp: tp && Number.isFinite(tp) && tp > 0 ? tp : undefined,
            sl: sl && Number.isFinite(sl) && sl > 0 ? sl : undefined,
        };

        set(s => ({
            positions: [newPosition, ...s.positions],
            userStats: { ...s.userStats, demoBalance: Math.max(0, s.userStats.demoBalance - margin) }
        }));

        get().updateQuestProgress('TRADE', 1);
        get().grantXp(10, 'Trade Executed');
    },
    closePosition: (id, currentPrice) => set(state => {
        const position = state.positions.find(p => p.id === id);
        if (!position) return state;

        const exitPrice = Number.isFinite(currentPrice) && currentPrice > 0 ? currentPrice : position.currentPrice;
        const rawPnl = position.side === 'LONG'
            ? (exitPrice - position.entryPrice) * (position.size / position.entryPrice)
            : (position.entryPrice - exitPrice) * (position.size / position.entryPrice);

        const safePnl = Number.isFinite(rawPnl) ? rawPnl : 0;
        const clampedPnl = Math.max(-position.amount, safePnl);
        const finalReturn = Math.max(0, position.amount + clampedPnl);

        const roiPercent = position.amount > 0 ? (clampedPnl / position.amount) * 100 : 0;

        const historyEntry: ShadowTrade = {
            id: position.id,
            asset: `${position.ticker} (${position.side} ${position.leverage}x)`,
            ticker: position.ticker,
            side: position.side,
            entry: position.entryPrice,
            exit: exitPrice,
            pnl: clampedPnl,
            roi: Number.isFinite(roiPercent) ? roiPercent : 0,
            timestamp: new Date().toISOString(),
            aiComment: clampedPnl >= 0 ? 'Closed in profit' : 'Risk stop triggered',
        };

        const estimatedFeeUsd = +(position.size * 0.0008).toFixed(2);
        const riskDistance = position.sl && position.sl > 0
            ? Math.abs(position.entryPrice - position.sl)
            : position.entryPrice * 0.02;
        const unitQty = position.entryPrice > 0 ? position.size / position.entryPrice : 0;
        const riskUsd = Math.max(1, riskDistance * unitQty);
        const rMultiple = +((clampedPnl - estimatedFeeUsd) / riskUsd).toFixed(2);
        const stopRespected = position.sl
            ? (position.side === 'LONG' ? exitPrice >= position.sl * 0.992 : exitPrice <= position.sl * 1.008)
            : clampedPnl >= -position.amount * 0.5;
        const earlyProfitClose = Boolean(
            clampedPnl > 0 &&
            position.tp &&
            (position.side === 'LONG' ? exitPrice < position.tp * 0.985 : exitPrice > position.tp * 1.015)
        );

        const journalEntry: JournalTradeRecord = {
            id: `jrn_${position.id}`,
            source: 'DEMO_SYNC',
            symbol: position.ticker,
            side: position.side,
            timeframe: '1h',
            strategyGroup: 'STORK_SIGNAL',
            signalTime: position.openTime,
            fillTime: position.openTime,
            closedAt: new Date().toISOString(),
            entryPrice: position.entryPrice,
            exitPrice,
            stopLoss: position.sl,
            sizeUsd: position.size,
            feesUsd: estimatedFeeUsd,
            pnlUsd: +(clampedPnl - estimatedFeeUsd).toFixed(2),
            rMultiple,
            lateEntry: false,
            earlyProfitClose,
            stopRespected,
            notes: clampedPnl >= 0 ? 'Auto-synced from Stork Demo Position' : 'Auto-synced closed demo trade',
        };

        return {
            positions: state.positions.filter(p => p.id !== id),
            journalTrades: [journalEntry, ...(state.journalTrades || [])].slice(0, 200),
            userStats: {
                ...state.userStats,
                demoBalance: state.userStats.demoBalance + finalReturn,
                shadowHistory: [historyEntry, ...(state.userStats.shadowHistory || [])].slice(0, 100),
            }
        };
    }),

    journalTrades: [],
    addJournalTrade: (trade) => set(state => ({
        journalTrades: [
            { ...trade, id: `jrn_manual_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` },
            ...(state.journalTrades || [])
        ].slice(0, 200)
    })),
    deleteJournalTrade: (id) => set(state => ({
        journalTrades: (state.journalTrades || []).filter(t => t.id !== id)
    })),

    wallet: { isConnected: false, address: null, totalValueUsd: 0, isSyncing: false, txHistory: [] },

    connectWallet: async (address, walletType, chain) => {
        set(state => ({
            wallet: {
                ...state.wallet,
                isConnected: true,
                address,
                walletType,
                chain,
                isSyncing: true
            }
        }));

        get().grantXp(100, 'Web3_Handshake');
        await get().syncChainAssets();
    },

    disconnectWallet: () => {
        try {
            const tonConnect = getTonConnectUI();
            if (tonConnect?.connected) {
                tonConnect.disconnect().catch(() => {});
            }
        } catch {}
        set(state => ({
            wallet: { isConnected: false, address: null, totalValueUsd: 0, isSyncing: false, txHistory: [] },
            assets: state.assets.filter(a => !['TON', 'USDT'].includes(a.ticker))
        }));
    },

    syncChainAssets: async () => {
        const { isConnected, address, chain } = get().wallet;
        if (!isConnected || !address) return;

        set(state => ({ wallet: { ...state.wallet, isSyncing: true } }));

        try {
            const chainAssets = await walletService.fetchAssetsFromChain(address, chain as ChainType);
            let totalValue = 0;

            chainAssets.forEach(ca => {
                totalValue += ca.value;
                get().addAsset({
                    name: ca.name,
                    ticker: ca.ticker,
                    icon: ca.icon || ca.ticker.toLowerCase(),
                    amount: ca.amount,
                    value: ca.value,
                    change: ca.change || 0,
                    buyPrice: ca.buyPrice
                });
            });

            set(state => ({ wallet: { ...state.wallet, totalValueUsd: totalValue, isSyncing: false } }));
            get().showToast(`${chain} Assets Synced`);
        } catch (e) {
            console.error(e);
            set(state => ({ wallet: { ...state.wallet, isSyncing: false } }));
            get().showToast('Chain Sync Failed');
        }
    },

    swapState: { isOpen: false, fromToken: 'TON', toToken: 'USDT' },
    openSwap: (from, to, amount) => set({ swapState: { isOpen: true, fromToken: from, toToken: to, amount } }),
    closeSwap: () => set({ swapState: { isOpen: false, fromToken: 'TON', toToken: 'USDT', amount: undefined } }),
    executeSwap: async (from: string, to: string, amount: number, toAmount: number) => {
        if (!Number.isFinite(amount) || amount <= 0 || !Number.isFinite(toAmount) || toAmount <= 0 || from === to) {
            get().showToast('Invalid swap amount');
            return { success: false };
        }

        const state = get();
        const fromUpper = from.toUpperCase();
        const toUpper = to.toUpperCase();
        const fromAsset = state.assets.find(a => a.ticker.toUpperCase() === fromUpper);

        let useDemoUsdt = false;
        if (fromAsset) {
            if (fromAsset.amount < amount) {
                if (fromUpper === 'USDT' && state.userStats.demoBalance >= amount) {
                    useDemoUsdt = true;
                } else {
                    get().showToast(`Insufficient ${fromUpper} balance`);
                    return { success: false };
                }
            }
        } else if (fromUpper === 'USDT' && state.userStats.demoBalance >= amount) {
            useDemoUsdt = true;
        } else {
            get().showToast(`Insufficient ${fromUpper} balance`);
            return { success: false };
        }

        const getUnitPriceUsd = (ticker: string): number => {
            if (ticker === 'USDT' || ticker === 'USDC') return 1;
            const existing = state.assets.find(a => a.ticker.toUpperCase() === ticker);
            if (existing && existing.amount > 0 && existing.value > 0) {
                return existing.value / existing.amount;
            }
            return BASELINE_PRICES[ticker]?.usd || existing?.buyPrice || 1;
        };

        const toUnitPrice = getUnitPriceUsd(toUpper);
        const addedUsdValue = toAmount * toUnitPrice;

        set(s => {
            const newAssets = [...s.assets];
            let nextDemoBalance = s.userStats.demoBalance;

            if (useDemoUsdt) {
                nextDemoBalance = Math.max(0, nextDemoBalance - amount);
            } else {
                const fromIndex = newAssets.findIndex(a => a.ticker.toUpperCase() === fromUpper);
                if (fromIndex !== -1) {
                    const prev = newAssets[fromIndex];
                    const unitPrice = prev.amount > 0 ? prev.value / prev.amount : getUnitPriceUsd(fromUpper);
                    const nextAmount = Math.max(0, prev.amount - amount);
                    if (nextAmount <= 1e-9) {
                        newAssets.splice(fromIndex, 1);
                    } else {
                        newAssets[fromIndex] = {
                            ...prev,
                            amount: nextAmount,
                            value: nextAmount * unitPrice,
                        };
                    }
                }
            }

            const toIndex = newAssets.findIndex(a => a.ticker.toUpperCase() === toUpper);
            if (toIndex !== -1) {
                const prevTo = newAssets[toIndex];
                newAssets[toIndex] = {
                    ...prevTo,
                    amount: prevTo.amount + toAmount,
                    value: prevTo.value + addedUsdValue,
                };
            } else {
                newAssets.push({
                    name: toUpper,
                    ticker: toUpper,
                    amount: toAmount,
                    value: addedUsdValue,
                    icon: toUpper.toLowerCase(),
                    buyPrice: toUnitPrice,
                    change: BASELINE_PRICES[toUpper]?.change || 0,
                });
            }

            const newTx: Transaction = {
                id: `swap_${Date.now()}`,
                type: 'SWAP',
                asset: `${fromUpper} → ${toUpper}`,
                amount: toAmount,
                counterparty: `${amount.toFixed(4)} ${fromUpper}`,
                status: 'CONFIRMED',
                timestamp: new Date().toISOString(),
                hash: `PAPER_SWAP_${Date.now()}`
            };

            return {
                assets: newAssets,
                userStats: {
                    ...s.userStats,
                    demoBalance: nextDemoBalance,
                },
                wallet: {
                    ...s.wallet,
                    txHistory: [newTx, ...s.wallet.txHistory].slice(0, 100),
                }
            };
        });

        get().updateQuestProgress('TRADE', 1);
        get().grantXp(15, 'Paper Swap Executed');
        return { success: true };
    },
});