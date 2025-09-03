export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      market_data: {
        Row: {
          average_price: number | null
          closing_price: number | null
          created_at: string | null
          date: string
          high_price: number | null
          id: number
          low_price: number | null
          opening_price: number | null
          product_id: number
          volume: number | null
        }
        Insert: {
          average_price?: number | null
          closing_price?: number | null
          created_at?: string | null
          date: string
          high_price?: number | null
          id?: number
          low_price?: number | null
          opening_price?: number | null
          product_id: number
          volume?: number | null
        }
        Update: {
          average_price?: number | null
          closing_price?: number | null
          created_at?: string | null
          date?: string
          high_price?: number | null
          id?: number
          low_price?: number | null
          opening_price?: number | null
          product_id?: number
          volume?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "market_data_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      nail_types: {
        Row: {
          created_at: string | null
          description: string | null
          id: number
          image_url: string | null
          name: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          created_at: string | null
          expires_at: string | null
          filled_quantity: number | null
          id: number
          order_date: string | null
          order_type: string
          price_per_unit: number
          product_id: number
          quantity: number
          remaining_quantity: number
          status: string | null
          total_amount: number
          updated_at: string | null
          user_id: string
        }
        Insert: {
          created_at?: string | null
          expires_at?: string | null
          filled_quantity?: number | null
          id?: number
          order_date?: string | null
          order_type: string
          price_per_unit: number
          product_id: number
          quantity: number
          remaining_quantity: number
          status?: string | null
          total_amount: number
          updated_at?: string | null
          user_id: string
        }
        Update: {
          created_at?: string | null
          expires_at?: string | null
          filled_quantity?: number | null
          id?: number
          order_date?: string | null
          order_type?: string
          price_per_unit?: number
          product_id?: number
          quantity?: number
          remaining_quantity?: number
          status?: string | null
          total_amount?: number
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          brand: string | null
          coating: string | null
          created_at: string | null
          description: string | null
          head_type: string | null
          id: number
          image_url: string | null
          is_active: boolean | null
          material: string
          nail_type_id: number | null
          name: string
          packaging_unit: string | null
          quantity_per_package: number | null
          size: string
          specifications: Json | null
          weight_per_unit: number | null
        }
        Insert: {
          brand?: string | null
          coating?: string | null
          created_at?: string | null
          description?: string | null
          head_type?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          material: string
          nail_type_id?: number | null
          name: string
          packaging_unit?: string | null
          quantity_per_package?: number | null
          size: string
          specifications?: Json | null
          weight_per_unit?: number | null
        }
        Update: {
          brand?: string | null
          coating?: string | null
          created_at?: string | null
          description?: string | null
          head_type?: string | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          material?: string
          nail_type_id?: number | null
          name?: string
          packaging_unit?: string | null
          quantity_per_package?: number | null
          size?: string
          specifications?: Json | null
          weight_per_unit?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_nail_type_id_fkey"
            columns: ["nail_type_id"]
            isOneToOne: false
            referencedRelation: "nail_types"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          account_type: string | null
          address: Json | null
          company_name: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string | null
          verified: boolean | null
        }
        Insert: {
          account_type?: string | null
          address?: Json | null
          company_name?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Update: {
          account_type?: string | null
          address?: Json | null
          company_name?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string | null
          verified?: boolean | null
        }
        Relationships: []
      }
      trades: {
        Row: {
          buy_order_id: number
          buyer_id: string
          id: number
          notes: string | null
          price_per_unit: number
          product_id: number
          quantity: number
          sell_order_id: number
          seller_id: string
          settlement_status: string | null
          total_amount: number
          trade_date: string | null
        }
        Insert: {
          buy_order_id: number
          buyer_id: string
          id?: number
          notes?: string | null
          price_per_unit: number
          product_id: number
          quantity: number
          sell_order_id: number
          seller_id: string
          settlement_status?: string | null
          total_amount: number
          trade_date?: string | null
        }
        Update: {
          buy_order_id?: number
          buyer_id?: string
          id?: number
          notes?: string | null
          price_per_unit?: number
          product_id?: number
          quantity?: number
          sell_order_id?: number
          seller_id?: string
          settlement_status?: string | null
          total_amount?: number
          trade_date?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "trades_buy_order_id_fkey"
            columns: ["buy_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_sell_order_id_fkey"
            columns: ["sell_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_seller_id_fkey"
            columns: ["seller_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_favorites: {
        Row: {
          created_at: string | null
          id: number
          product_id: number
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          product_id: number
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: number
          product_id?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_favorites_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_favorites_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      order_book_view: {
        Row: {
          brand: string | null
          company_name: string | null
          id: number | null
          material: string | null
          order_date: string | null
          order_type: string | null
          price_per_unit: number | null
          product_id: number | null
          product_name: string | null
          quantity: number | null
          remaining_quantity: number | null
          size: string | null
          total_amount: number | null
          user_name: string | null
        }
      }
      user_trading_history: {
        Row: {
          brand: string | null
          id: number | null
          material: string | null
          price_per_unit: number | null
          product_name: string | null
          quantity: number | null
          settlement_status: string | null
          size: string | null
          total_amount: number | null
          trade_date: string | null
          trade_type: string | null
          user_id: string | null
        }
      }
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

// Helper types for easier usage
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

// Specific table types for convenience
export type Profile = Tables<'profiles'>
export type NailType = Tables<'nail_types'>
export type Product = Tables<'products'>
export type Order = Tables<'orders'>
export type Trade = Tables<'trades'>
export type UserFavorite = Tables<'user_favorites'>
export type MarketData = Tables<'market_data'>

// View types
export type OrderBookView = Database['public']['Views']['order_book_view']['Row']
export type UserTradingHistory = Database['public']['Views']['user_trading_history']['Row']
