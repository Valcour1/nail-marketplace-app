# Nail Exchange Database Schema

## Overview
Database schema for the nail marketplace application supporting user authentication, order book trading, product management, and transaction history.

## Core Tables

### 1. Users (profiles)
```sql
CREATE TABLE profiles (
  id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  company_name TEXT,
  phone TEXT,
  address JSONB, -- {street, city, state, zip, country}
  verified BOOLEAN DEFAULT FALSE,
  account_type TEXT DEFAULT 'buyer' CHECK (account_type IN ('buyer', 'seller', 'both')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 2. Product Categories & Specifications
```sql
-- Nail types lookup
CREATE TABLE nail_types (
  id SERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL, -- 'common', 'roofing', 'finishing', etc.
  description TEXT,
  image_url TEXT
);

-- Nail specifications
CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  nail_type_id INTEGER REFERENCES nail_types(id),
  name TEXT NOT NULL,
  description TEXT,
  size TEXT NOT NULL, -- '2-inch', '3-inch', etc.
  material TEXT NOT NULL, -- 'steel', 'galvanized', 'stainless'
  head_type TEXT, -- 'flat', 'round', 'countersunk'
  coating TEXT, -- 'galvanized', 'zinc', 'hot-dipped'
  brand TEXT,
  weight_per_unit DECIMAL(10,4), -- weight in lbs/kg
  packaging_unit TEXT DEFAULT 'box', -- 'box', 'bulk', 'bag'
  quantity_per_package INTEGER,
  image_url TEXT,
  specifications JSONB, -- Additional technical specs
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 3. Orders (Order Book)
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  product_id INTEGER REFERENCES products(id) NOT NULL,
  order_type TEXT NOT NULL CHECK (order_type IN ('buy', 'sell')),
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_per_unit DECIMAL(10,4) NOT NULL CHECK (price_per_unit > 0),
  total_amount DECIMAL(12,4) NOT NULL,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'partially_filled', 'filled', 'cancelled')),
  filled_quantity INTEGER DEFAULT 0,
  remaining_quantity INTEGER NOT NULL,
  order_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for order book performance
CREATE INDEX idx_orders_product_type_price ON orders (product_id, order_type, price_per_unit);
CREATE INDEX idx_orders_user_status ON orders (user_id, status);
CREATE INDEX idx_orders_active ON orders (status) WHERE status = 'active';
```

### 4. Trades (Completed Transactions)
```sql
CREATE TABLE trades (
  id SERIAL PRIMARY KEY,
  buy_order_id INTEGER REFERENCES orders(id) NOT NULL,
  sell_order_id INTEGER REFERENCES orders(id) NOT NULL,
  buyer_id UUID REFERENCES profiles(id) NOT NULL,
  seller_id UUID REFERENCES profiles(id) NOT NULL,
  product_id INTEGER REFERENCES products(id) NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  price_per_unit DECIMAL(10,4) NOT NULL,
  total_amount DECIMAL(12,4) NOT NULL,
  trade_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  settlement_status TEXT DEFAULT 'pending' CHECK (settlement_status IN ('pending', 'completed', 'disputed')),
  notes TEXT
);

-- Indexes for trade history
CREATE INDEX idx_trades_buyer ON trades (buyer_id, trade_date DESC);
CREATE INDEX idx_trades_seller ON trades (seller_id, trade_date DESC);
CREATE INDEX idx_trades_product ON trades (product_id, trade_date DESC);
```

### 5. User Favorites/Watchlist
```sql
CREATE TABLE user_favorites (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES profiles(id) NOT NULL,
  product_id INTEGER REFERENCES products(id) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, product_id)
);
```

### 6. Market Data (for analytics)
```sql
CREATE TABLE market_data (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) NOT NULL,
  date DATE NOT NULL,
  opening_price DECIMAL(10,4),
  closing_price DECIMAL(10,4),
  high_price DECIMAL(10,4),
  low_price DECIMAL(10,4),
  volume INTEGER DEFAULT 0,
  average_price DECIMAL(10,4),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(product_id, date)
);
```

## Views for Application

### Active Order Book View
```sql
CREATE VIEW order_book_view AS
SELECT
  o.id,
  o.product_id,
  p.name as product_name,
  o.order_type,
  o.quantity,
  o.remaining_quantity,
  o.price_per_unit,
  o.total_amount,
  o.order_date,
  pr.full_name as user_name,
  pr.company_name
FROM orders o
JOIN products p ON o.product_id = p.id
JOIN profiles pr ON o.user_id = pr.id
WHERE o.status = 'active' OR o.status = 'partially_filled'
ORDER BY
  CASE WHEN o.order_type = 'buy' THEN o.price_per_unit END DESC,
  CASE WHEN o.order_type = 'sell' THEN o.price_per_unit END ASC,
  o.order_date ASC;
```

### User Trading History View
```sql
CREATE VIEW user_trading_history AS
SELECT
  t.id,
  t.trade_date,
  p.name as product_name,
  t.quantity,
  t.price_per_unit,
  t.total_amount,
  CASE
    WHEN t.buyer_id = profiles.id THEN 'buy'
    WHEN t.seller_id = profiles.id THEN 'sell'
  END as trade_type,
  t.settlement_status,
  profiles.id as user_id
FROM trades t
JOIN products p ON t.product_id = p.id
CROSS JOIN profiles
WHERE profiles.id = t.buyer_id OR profiles.id = t.seller_id;
```

## Row Level Security (RLS) Policies

### Profiles
- Users can read and update their own profile
- All authenticated users can read public profile info

### Orders
- Users can CRUD their own orders
- All authenticated users can read active orders (for order book)

### Trades
- Users can read trades they participated in
- No direct INSERT/UPDATE (handled by functions)

### Products
- All users can read products
- Admin users can manage products

## Functions

### Order Matching Function
```sql
CREATE OR REPLACE FUNCTION match_orders()
RETURNS TRIGGER AS $$
-- Implementation for automatic order matching
-- Triggered when new order is inserted
$$;
```

### Update Market Data Function
```sql
CREATE OR REPLACE FUNCTION update_market_data()
RETURNS TRIGGER AS $$
-- Implementation for updating daily market statistics
-- Triggered when trades are completed
$$;
```
