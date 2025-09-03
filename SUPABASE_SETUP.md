# Nail Exchange Marketplace - Supabase Setup Guide

## Project Overview

This document outlines the complete Supabase database setup for the Nail Exchange Marketplace, a trading platform for nail products with order book functionality.

## Project Details

- **Project Name**: nail-exchange-marketplace
- **Project ID**: `defvzmrofbhuwgojswvn`
- **Region**: us-east-1
- **URL**: https://defvzmrofbhuwgojswvn.supabase.co
- **Status**: Active and Healthy

## Database Schema

### Core Tables

1. **profiles** - Extended user profiles linked to auth.users
2. **nail_types** - Lookup table for nail categories
3. **products** - Product catalog with specifications
4. **orders** - Buy/sell orders for order book trading
5. **trades** - Completed transactions
6. **user_favorites** - User watchlists
7. **market_data** - Price analytics and market statistics

### Database Views

- **order_book_view** - Active orders for real-time order book display
- **user_trading_history** - User transaction history with details

### Key Features Implemented

✅ **Row Level Security (RLS)** enabled on all tables
✅ **Performance indexes** for order book and trading queries
✅ **Automatic order matching** via database triggers
✅ **Market data aggregation** for price analytics
✅ **Real-time updates** support for order book
✅ **Sample data** for testing (8 nail types, 18+ products)

## Environment Setup

### 1. Copy Environment Variables

Copy `.env.local.template` to `.env.local` and update with your database password:

```bash
cp .env.local.template .env.local
```

### 2. Install Supabase Client

```bash
npm install @supabase/supabase-js
# or
bun add @supabase/supabase-js
```

### 3. Initialize Supabase Client

```typescript
// lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import { Database } from '../types/database.types'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
```

## API Usage Examples

### Authentication

```typescript
// Sign up new user
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123'
})

// Create profile after signup
const { error: profileError } = await supabase
  .from('profiles')
  .insert({
    id: data.user?.id,
    email: 'user@example.com',
    full_name: 'John Doe',
    account_type: 'buyer'
  })
```

### Products and Categories

```typescript
// Get all nail types
const { data: nailTypes } = await supabase
  .from('nail_types')
  .select('*')

// Get products with category info
const { data: products } = await supabase
  .from('products')
  .select(`
    *,
    nail_types (
      name,
      description
    )
  `)
  .eq('is_active', true)
```

### Order Book Operations

```typescript
// Place a buy order
const { data: order, error } = await supabase
  .from('orders')
  .insert({
    user_id: userId,
    product_id: 1,
    order_type: 'buy',
    quantity: 100,
    price_per_unit: 2.50,
    total_amount: 250.00,
    remaining_quantity: 100
  })

// Get order book for a product
const { data: orderBook } = await supabase
  .from('order_book_view')
  .select('*')
  .eq('product_id', 1)
  .order('price_per_unit', { ascending: false })
```

### Trading History

```typescript
// Get user's trading history
const { data: trades } = await supabase
  .from('user_trading_history')
  .select('*')
  .eq('user_id', userId)
  .order('trade_date', { ascending: false })
```

### Market Data

```typescript
// Get recent market data for a product
const { data: marketData } = await supabase
  .from('market_data')
  .select('*')
  .eq('product_id', 1)
  .order('date', { ascending: false })
  .limit(30)
```

## Real-time Subscriptions

### Order Book Updates

```typescript
// Subscribe to order book changes
const subscription = supabase
  .channel('order-book-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'orders',
      filter: `product_id=eq.1`
    },
    (payload) => {
      console.log('Order book updated:', payload)
      // Update your order book state
    }
  )
  .subscribe()
```

### Trade Notifications

```typescript
// Subscribe to new trades
const tradeSubscription = supabase
  .channel('trade-notifications')
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'trades'
    },
    (payload) => {
      console.log('New trade:', payload.new)
      // Show trade notification
    }
  )
  .subscribe()
```

## Security Considerations

### Row Level Security Policies

- Users can only access their own profiles, orders, and favorites
- Order book is publicly readable for all authenticated users
- Trade data is only accessible to participants
- Product catalog is publicly readable

### Data Validation

- All monetary values use DECIMAL(10,4) for precision
- Order quantities must be positive integers
- Order types are constrained to 'buy' or 'sell'
- Account types are limited to 'buyer', 'seller', or 'both'

## Database Functions

### Automatic Order Matching

The `match_orders()` function automatically attempts to match new orders with existing orders:

- Matches opposite order types (buy with sell)
- Prioritizes best prices (lowest sell price, highest buy price)
- Updates filled quantities and order status
- Creates trade records for successful matches

### Market Data Updates

The `update_market_data_on_trade()` function maintains daily market statistics:

- Tracks opening/closing prices
- Calculates daily high/low prices
- Maintains volume and average price data

## Performance Optimizations

### Database Indexes

- `idx_orders_product_type_price` - Fast order book queries
- `idx_orders_active` - Quick active order filtering
- `idx_trades_buyer/seller` - Efficient trade history lookups
- `idx_products_active` - Fast product catalog queries

### Query Optimization Tips

1. Use the `order_book_view` for displaying order books
2. Filter orders by status for better performance
3. Use product_id indexes when querying specific products
4. Implement pagination for large result sets

## Sample Data Included

The database includes sample data for testing:

- **8 nail types**: Common, Finishing, Roofing, Framing, Brad, Concrete, Siding, Drywall
- **18+ products**: Various sizes, materials, and brands
- Products include detailed specifications in JSONB format

## Troubleshooting

### Common Issues

1. **RLS Policy Errors**: Ensure user is authenticated and policies are correctly configured
2. **Order Matching Not Working**: Check that order types are opposite and prices are compatible
3. **Missing Data**: Verify foreign key relationships and required fields

### Debug Queries

```sql
-- Check active orders for a product
SELECT * FROM order_book_view WHERE product_id = 1;

-- View recent trades
SELECT * FROM trades ORDER BY trade_date DESC LIMIT 10;

-- Check user permissions
SELECT auth.uid(), auth.role();
```

## Next Steps

1. Set up authentication in your Next.js app
2. Create components for order book display
3. Implement real-time subscriptions
4. Add order placement and management features
5. Build trading history and analytics dashboards

## Support

For additional help:
- [Supabase Documentation](https://supabase.com/docs)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- Project-specific issues: Check the database logs in Supabase Dashboard
