import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  realtime: {
    params: {
      eventsPerSecond: 10
    }
  }
})

// Explicit type helpers to avoid "never" type issues
export type SupabaseClient = typeof supabase

// Helper types
type ProfileInsert = Database['public']['Tables']['profiles']['Insert']
type OrderInsert = Database['public']['Tables']['orders']['Insert']
type ProfileSelect = Database['public']['Tables']['profiles']['Row']
type ProductSelect = Database['public']['Tables']['products']['Row']
type OrderSelect = Database['public']['Tables']['orders']['Row']

// Strongly typed database operation functions with explicit type assertions
export const insertProfile = (data: ProfileInsert) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (supabase.from('profiles') as any).insert(data)

export const updateOrder = (id: number, data: { status: string }) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (supabase.from('orders') as any).update(data).eq('id', id)

export const insertOrder = (data: OrderInsert) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (supabase.from('orders') as any).insert(data)

export const selectProfile = (userId: string) =>
  supabase.from('profiles').select('*').eq('id', userId).single()

export const selectProducts = () =>
  supabase.from('products').select(`
    *,
    nail_types (
      id,
      name,
      description,
      image_url
    )
  `).eq('is_active', true)

export const selectOrders = (productId?: number) => {
  let query = supabase.from('orders').select('*').in('status', ['active', 'partially_filled'])
  if (productId) {
    query = query.eq('product_id', productId)
  }
  return query
}

export const selectOrderBookView = (productId: number) =>
  supabase.from('order_book_view').select('*').eq('product_id', productId)

export const selectUserTradingHistory = (userId: string) =>
  supabase.from('user_trading_history').select('*').eq('user_id', userId).order('trade_date', { ascending: false })

// Table operation helpers with explicit types
export const profilesTable = () => supabase.from('profiles')
export const productsTable = () => supabase.from('products')
export const ordersTable = () => supabase.from('orders')
export const tradesTable = () => supabase.from('trades')
export const nailTypesTable = () => supabase.from('nail_types')
export const userFavoritesTable = () => supabase.from('user_favorites')
export const marketDataTable = () => supabase.from('market_data')

// View helpers
export const orderBookView = () => supabase.from('order_book_view')
export const userTradingHistoryView = () => supabase.from('user_trading_history')

// Re-export types from database.types.ts for convenience
export type {
  Profile,
  Product,
  Order,
  Trade,
  NailType,
  UserFavorite,
  MarketData,
  OrderBookView,
  UserTradingHistory,
  Tables,
  TablesInsert,
  TablesUpdate
} from '@/types/database.types'
