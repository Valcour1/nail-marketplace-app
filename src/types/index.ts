export type { Profile, Product, Order, Trade, NailType, UserFavorite, MarketData, OrderBookView, UserTradingHistory } from '@/lib/supabase';

export type { ExtendedUser, OrderBookLevel, OrderBook } from '@/store/marketplace';

// Legacy types for backward compatibility (if needed)
export interface LegacyOrder {
  id: string;
  userId: string;
  type: 'buy' | 'sell';
  nailType: string;
  quantity: number;
  price: number; // price per nail in cents
  timestamp: Date;
  status: 'active' | 'filled' | 'cancelled';
  filled?: number; // partially filled quantity
}

export interface LegacyTrade {
  id: string;
  buyOrderId: string;
  sellOrderId: string;
  quantity: number;
  price: number;
  timestamp: Date;
}

export interface LegacyUser {
  id: string;
  name: string;
  balance: number; // in cents
  nails: Record<string, number>; // nail type -> quantity
}

export const NAIL_TYPES = [
  'Common Nail 3.5"',
  'Common Nail 2.5"',
  'Finishing Nail 2"',
  'Roofing Nail 1.25"',
  'Framing Nail 3.25"',
  'Brad Nail 1"',
] as const;

export type LegacyNailType = typeof NAIL_TYPES[number];
