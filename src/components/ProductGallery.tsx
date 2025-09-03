'use client';

import { useState, useMemo, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useMarketplaceStore } from '@/store/marketplace';
import { FilterSidebar } from '@/components/FilterSidebar';
import Link from 'next/link';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { Product } from '@/lib/supabase';

export function ProductGallery() {
  const { products, getOrderBook, loadProducts, setSelectedProduct } = useMarketplaceStore();

  // Filter state
  const [filters, setFilters] = useState({
    nailTypes: [] as string[],
    sizes: [] as string[],
    trending: [] as string[]
  });

  // Load products on component mount
  useEffect(() => {
    if (products.length === 0) {
      loadProducts();
    }
  }, [loadProducts, products.length]);

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  // Extract size from product name/size field
  const extractSize = (product: Product): string => {
    if (product.size) return product.size;
    // Try to extract from name if size field is empty
    const sizeMatch = product.name.match(/[\d.]+["']?/);
    return sizeMatch ? sizeMatch[0] : '';
  };

  // Get nail type from product's nail_types relation or product name
  const getNailTypeName = (product: Product): string => {
    // Use type assertion to access joined nail_types data
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const productWithJoins = product as any;
    if (productWithJoins.nail_types && typeof productWithJoins.nail_types === 'object' && 'name' in productWithJoins.nail_types) {
      return productWithJoins.nail_types.name;
    }
    // Fallback: extract type from product name
    return product.name.split(' ').slice(0, -1).join(' ');
  };

  // Mock trending data since it's not in the database yet
  const getTrendingStatus = (product: Product): 'up' | 'down' | 'stable' => {
    // Use product ID to generate consistent "random" trending status
    const hash = product.id.toString().charCodeAt(0);
    if (hash % 3 === 0) return 'up';
    if (hash % 3 === 1) return 'down';
    return 'stable';
  };

  // Filter products based on current filters
  const filteredProducts = useMemo(() => {
    return products.filter(product => {
      // Filter by nail type
      if (filters.nailTypes.length > 0) {
        const productType = getNailTypeName(product);
        if (!filters.nailTypes.some(filterType => productType.toLowerCase().includes(filterType.toLowerCase()))) {
          return false;
        }
      }

      // Filter by size
      if (filters.sizes.length > 0) {
        const productSize = extractSize(product);
        if (!productSize || !filters.sizes.some(size => productSize.includes(size))) {
          return false;
        }
      }

      // Filter by trending
      if (filters.trending.length > 0) {
        const trending = getTrendingStatus(product);
        if (!filters.trending.includes(trending)) {
          return false;
        }
      }

      return true;
    });
  }, [products, filters]);

  const getTrendingIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendingColor = (trend: string) => {
    switch (trend) {
      case 'up':
        return 'bg-green-100 text-green-700';
      case 'down':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getProductImage = (product: Product): string => {
    // Use nail type to determine image
    const nailTypeName = getNailTypeName(product).toLowerCase();
    if (nailTypeName.includes('common')) return '/common-nail.jpg';
    if (nailTypeName.includes('finishing')) return '/finishing-nail.jpg';
    if (nailTypeName.includes('roofing')) return '/roofing-nail.jpg';
    if (nailTypeName.includes('framing')) return '/framing-nail.jpg';
    if (nailTypeName.includes('brad')) return '/brad-nail.jpg';
    return '/common-nail.jpg'; // Default fallback
  };

  if (products.length === 0) {
    return (
      <div className="space-y-8">
        <div className="text-center space-y-4 py-8">
          <h1 className="text-4xl font-bold tracking-tight">
            Trade Spare Building Nails
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Loading products...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold tracking-tight">
          Trade Spare Building Nails
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Professional marketplace for buying and selling surplus construction nails.
          Browse our product categories and start trading.
        </p>
      </div>

      {/* Ready to Start Trading CTA */}
      <div className="text-center py-8 bg-muted rounded-lg">
        <h3 className="text-lg font-semibold mb-2">Ready to Start Trading?</h3>
        <p className="text-muted-foreground mb-4">
          Click on any product to view its live order book and place trades
        </p>
        <div className="text-sm text-muted-foreground">
          • Real-time order matching • Professional trading interface • Secure transactions
        </div>
      </div>

      {/* Main Content with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Filter Sidebar */}
        <div className="lg:col-span-1">
          <FilterSidebar filters={filters} onFilterChange={setFilters} />
        </div>

        {/* Product Grid */}
        <div className="lg:col-span-3">
          {/* Results header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold">
                Products ({filteredProducts.length})
              </h3>
              <p className="text-sm text-muted-foreground">
                {filteredProducts.length === products.length
                  ? 'Showing all products'
                  : `Filtered from ${products.length} total products`
                }
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredProducts.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                  No products match your filters
                </h3>
                <p className="text-sm text-muted-foreground">
                  Try adjusting your filter criteria to see more products
                </p>
              </div>
            ) : (
              filteredProducts.map((product) => {
                const orderBook = getOrderBook();
                const bestBid = orderBook.bids[0]?.price || 0;
                const bestAsk = orderBook.asks[0]?.price || 0;
                const hasMarket = bestBid > 0 || bestAsk > 0;
                const trending = getTrendingStatus(product);

                return (
                  <Link
                    key={product.id}
                    href={`/trade/${product.id}`}
                    onClick={() => setSelectedProduct(product)}
                  >
                    <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer group">
                      <div className="relative">
                        <div className="aspect-video w-full bg-gradient-to-br from-gray-100 to-gray-200 rounded-t-lg overflow-hidden">
                          <img
                            src={getProductImage(product)}
                            alt={product.name}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                        <div className="absolute top-3 right-3">
                          <Badge className={getTrendingColor(trending)}>
                            {getTrendingIcon(trending)}
                            <span className="ml-1 capitalize">{trending}</span>
                          </Badge>
                        </div>
                      </div>

                      <CardHeader className="pb-3">
                        <CardTitle className="text-lg">{product.name}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {product.description || `${getNailTypeName(product)} - Size: ${extractSize(product)}`}
                        </p>
                      </CardHeader>

                      <CardContent className="space-y-4">
                        {/* Product Details */}
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Size:</span>
                            <span className="font-medium">{extractSize(product) || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Material:</span>
                            <span className="font-medium">{product.material || 'Steel'}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Brand:</span>
                            <span className="font-medium">{product.brand || 'Generic'}</span>
                          </div>
                        </div>

                        {/* Market Data */}
                        <div className="bg-muted p-3 rounded-lg">
                          <div className="text-sm font-medium mb-2">Current Market</div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                              <span className="text-muted-foreground">Best Bid:</span>
                              <div className="font-mono text-green-600">
                                {bestBid > 0 ? formatPrice(bestBid) : '-'}
                              </div>
                            </div>
                            <div>
                              <span className="text-muted-foreground">Best Ask:</span>
                              <div className="font-mono text-red-600">
                                {bestAsk > 0 ? formatPrice(bestAsk) : '-'}
                              </div>
                            </div>
                          </div>
                          {!hasMarket && (
                            <div className="text-xs text-muted-foreground mt-2">
                              No active orders - be the first to trade!
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
