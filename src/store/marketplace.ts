import { create } from 'zustand';
import {
  supabase,
  insertProfile,
  insertOrder,
  updateOrder,
  selectProfile,
  selectProducts,
  selectOrders,
  selectOrderBookView,
  selectUserTradingHistory,
  type Profile,
  type Product,
  type Order,
  type Trade,
  type OrderBookView
} from '@/lib/supabase';
import type { User } from '@supabase/supabase-js';

// Enhanced User type that includes profile data
export interface ExtendedUser extends User {
  profile?: Profile | null;
  name?: string;
  balance?: number;
  nails?: Record<string, number>;
}

export interface OrderBookLevel {
  price: number;
  quantity: number;
  orderCount: number;
}

export interface OrderBook {
  bids: OrderBookLevel[];
  asks: OrderBookLevel[];
}

interface MarketplaceState {
  // User state
  currentUser: ExtendedUser | null;
  profile: Profile | null;
  isLoading: boolean;
  users: ExtendedUser[]; // For compatibility with UserAuth component

  // Market data
  products: Product[];
  orders: Order[];
  trades: Trade[];
  selectedProduct: Product | null;
  selectedNailType: string | null; // For compatibility with existing components
  orderBook: OrderBook;

  // Actions - Authentication
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, profileData: Partial<Profile>) => Promise<void>;
  signOut: () => Promise<void>;
  setCurrentUser: (user: ExtendedUser | null) => void;
  addUser: (user: ExtendedUser) => void; // For compatibility

  // Actions - Profile
  loadProfile: () => Promise<void>;

  // Actions - Products
  loadProducts: () => Promise<void>;
  setSelectedProduct: (product: Product) => void;
  setSelectedNailType: (nailType: string) => void;

  // Actions - Orders
  loadOrders: (productId?: number) => Promise<void>;
  getUserOrders: () => Order[];
  placeOrder: (orderData: {
    product_id: number;
    order_type: 'buy' | 'sell';
    quantity: number;
    price_per_unit: number;
  }) => Promise<void>;
  cancelOrder: (orderId: number) => Promise<void>;

  // Actions - Order Book
  getOrderBook: () => OrderBook;
  loadOrderBook: (productId: number) => Promise<void>;
  subscribeToOrderBook: (productId: number) => () => void;

  // Actions - Trades
  loadUserTrades: () => Promise<void>;
}

export const useMarketplaceStore = create<MarketplaceState>()((set, get) => ({
  // Initial state
  currentUser: null,
  profile: null,
  isLoading: false,
  users: [], // For compatibility
  products: [],
  orders: [],
  trades: [],
  selectedProduct: null,
  selectedNailType: null,
  orderBook: { bids: [], asks: [] },

  // Authentication Actions
  signIn: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      const extendedUser: ExtendedUser = {
        ...data.user,
        name: data.user.email?.split('@')[0] || 'User',
        balance: 10000, // Default balance for demo
        nails: {},
      };

      set({ currentUser: extendedUser });
      await get().loadProfile();
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signUp: async (email: string, password: string, profileData: Partial<Profile>) => {
    set({ isLoading: true });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) throw error;

      if (data.user) {
        // Create profile using strongly typed function
        const { error: profileError } = await insertProfile({
          id: data.user.id,
          email,
          full_name: profileData.full_name || email.split('@')[0],
          account_type: profileData.account_type || null,
          company_name: profileData.company_name || null,
          phone: profileData.phone || null,
          address: profileData.address || null,
          verified: false,
        });

        if (profileError) throw profileError;

        const extendedUser: ExtendedUser = {
          ...data.user,
          name: profileData.full_name || email.split('@')[0],
          balance: 10000,
          nails: {},
        };

        set({ currentUser: extendedUser });
        await get().loadProfile();
      }
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  signOut: async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      set({
        currentUser: null,
        profile: null,
        orders: [],
        trades: [],
        selectedProduct: null,
        selectedNailType: null,
      });
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    }
  },

  setCurrentUser: (user: ExtendedUser | null) => {
    set({ currentUser: user });
  },

  addUser: (user: ExtendedUser) => {
    const { users } = get();
    set({ users: [...users, user] });
  },

  // Profile Actions
  loadProfile: async () => {
    const { currentUser } = get();
    if (!currentUser) return;

    try {
      const { data, error } = await selectProfile(currentUser.id);

      if (error && error.code !== 'PGRST116') throw error;

      set({ profile: data });

      // Update currentUser with profile data - use type assertion
      if (data && currentUser) {
        const profileData = data as Profile;
        const updatedUser: ExtendedUser = {
          ...currentUser,
          name: profileData.full_name || currentUser.email?.split('@')[0] || 'User',
          profile: profileData,
        };
        set({ currentUser: updatedUser });
      }
    } catch (error) {
      console.error('Load profile error:', error);
    }
  },

  // Product Actions
  loadProducts: async () => {
    try {
      const { data, error } = await selectProducts();

      if (error) throw error;
      set({ products: data || [] });
    } catch (error) {
      console.error('Load products error:', error);
    }
  },

  setSelectedProduct: (product: Product) => {
    set({ selectedProduct: product });
    get().loadOrderBook(product.id);
  },

  setSelectedNailType: (nailType: string) => {
    set({ selectedNailType: nailType });
  },

  // Order Actions
  loadOrders: async (productId?: number) => {
    try {
      const { data, error } = await selectOrders(productId);

      if (error) throw error;
      set({ orders: data || [] });
    } catch (error) {
      console.error('Load orders error:', error);
    }
  },

  getUserOrders: () => {
    const { currentUser, orders } = get();
    if (!currentUser) return [];
    return orders.filter(order => order.user_id === currentUser.id);
  },

  placeOrder: async (orderData) => {
    const { currentUser } = get();
    if (!currentUser) throw new Error('User not authenticated');

    try {
      const totalAmount = orderData.quantity * orderData.price_per_unit;

      const { data, error } = await insertOrder({
        user_id: currentUser.id,
        product_id: orderData.product_id,
        order_type: orderData.order_type,
        quantity: orderData.quantity,
        price_per_unit: orderData.price_per_unit,
        total_amount: totalAmount,
        remaining_quantity: orderData.quantity,
        status: 'active',
        order_date: new Date().toISOString(),
      });

      if (error) throw error;

      // Reload orders and order book for the product
      await get().loadOrders(orderData.product_id);
      await get().loadOrderBook(orderData.product_id);
    } catch (error) {
      console.error('Place order error:', error);
      throw error;
    }
  },

  cancelOrder: async (orderId: number) => {
    try {
      const { error } = await updateOrder(orderId, { status: 'cancelled' });

      if (error) throw error;

      // Reload orders
      const { selectedProduct } = get();
      if (selectedProduct) {
        await get().loadOrders(selectedProduct.id);
        await get().loadOrderBook(selectedProduct.id);
      }
    } catch (error) {
      console.error('Cancel order error:', error);
      throw error;
    }
  },

  // Order Book Actions
  getOrderBook: () => {
    const { orderBook } = get();
    return orderBook;
  },

  loadOrderBook: async (productId: number) => {
    try {
      const { data, error } = await selectOrderBookView(productId);

      if (error) throw error;

      // Process data into order book format
      const bidMap = new Map<number, { quantity: number; orderCount: number }>();
      const askMap = new Map<number, { quantity: number; orderCount: number }>();

      data?.forEach((order: OrderBookView) => {
        const orderType = order.order_type;
        const pricePerUnit = order.price_per_unit;
        const remainingQuantity = order.remaining_quantity;

        if (orderType && pricePerUnit && remainingQuantity) {
          const map = orderType === 'buy' ? bidMap : askMap;
          const existing = map.get(pricePerUnit) || { quantity: 0, orderCount: 0 };
          map.set(pricePerUnit, {
            quantity: existing.quantity + remainingQuantity,
            orderCount: existing.orderCount + 1,
          });
        }
      });

      const bids = Array.from(bidMap.entries())
        .map(([price, data]) => ({ price, ...data }))
        .sort((a, b) => b.price - a.price);

      const asks = Array.from(askMap.entries())
        .map(([price, data]) => ({ price, ...data }))
        .sort((a, b) => a.price - b.price);

      set({ orderBook: { bids, asks } });
    } catch (error) {
      console.error('Load order book error:', error);
    }
  },

  subscribeToOrderBook: (productId: number) => {
    const subscription = supabase
      .channel(`orderbook-${productId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `product_id=eq.${productId}`,
        },
        () => {
          // Reload order book when orders change
          get().loadOrderBook(productId);
        }
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'trades',
          filter: `product_id=eq.${productId}`,
        },
        () => {
          // Reload order book when trades occur
          get().loadOrderBook(productId);
        }
      )
      .subscribe();

    // Return unsubscribe function
    return () => {
      supabase.removeChannel(subscription);
    };
  },

  // Trade Actions
  loadUserTrades: async () => {
    const { currentUser } = get();
    if (!currentUser) return;

    try {
      const { data, error } = await selectUserTradingHistory(currentUser.id);

      if (error) throw error;
      set({ trades: data || [] });
    } catch (error) {
      console.error('Load user trades error:', error);
    }
  },
}));

// Initialize auth state
supabase.auth.onAuthStateChange(async (event, session) => {
  if (event === 'SIGNED_IN' && session?.user) {
    const extendedUser: ExtendedUser = {
      ...session.user,
      name: session.user.email?.split('@')[0] || 'User',
      balance: 10000,
      nails: {},
    };

    useMarketplaceStore.setState({ currentUser: extendedUser });
    await useMarketplaceStore.getState().loadProfile();
  } else if (event === 'SIGNED_OUT') {
    useMarketplaceStore.setState({
      currentUser: null,
      profile: null,
      orders: [],
      trades: [],
      selectedProduct: null,
      selectedNailType: null,
    });
  }
});

// Load initial data
useMarketplaceStore.getState().loadProducts();
