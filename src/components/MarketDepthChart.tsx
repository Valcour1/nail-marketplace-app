'use client';

import { useMemo } from 'react';
import { useMarketplaceStore } from '@/store/marketplace';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function MarketDepthChart() {
  const { selectedProduct, getOrderBook } = useMarketplaceStore();

  const orderBook = getOrderBook();

  const chartData = useMemo(() => {
    if (!selectedProduct || (!orderBook.bids.length && !orderBook.asks.length)) {
      return { bidData: [], askData: [] };
    }

    // Calculate cumulative quantities for depth chart
    let cumulativeBidQuantity = 0;
    const bidData = orderBook.bids.map((level) => {
      cumulativeBidQuantity += level.quantity;
      return {
        price: level.price,
        quantity: level.quantity,
        cumulativeQuantity: cumulativeBidQuantity,
      };
    });

    let cumulativeAskQuantity = 0;
    const askData = orderBook.asks.map((level) => {
      cumulativeAskQuantity += level.quantity;
      return {
        price: level.price,
        quantity: level.quantity,
        cumulativeQuantity: cumulativeAskQuantity,
      };
    });

    return { bidData, askData };
  }, [selectedProduct, orderBook]);

  if (!selectedProduct) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Market Depth</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-muted-foreground py-8">
            Select a product to view market depth
          </div>
        </CardContent>
      </Card>
    );
  }

  const { bidData, askData } = chartData;
  const maxQuantity = Math.max(
    ...bidData.map(d => d.cumulativeQuantity),
    ...askData.map(d => d.cumulativeQuantity),
    1
  );

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Market Depth - {selectedProduct.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="text-center p-3 bg-green-50 dark:bg-green-950/20 rounded">
              <div className="font-medium text-green-700 dark:text-green-400">Total Bids</div>
              <div className="text-lg font-mono">
                {bidData.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}
              </div>
            </div>
            <div className="text-center p-3 bg-red-50 dark:bg-red-950/20 rounded">
              <div className="font-medium text-red-700 dark:text-red-400">Total Asks</div>
              <div className="text-lg font-mono">
                {askData.reduce((sum, item) => sum + item.quantity, 0).toLocaleString()}
              </div>
            </div>
          </div>

          {/* Depth Visualization */}
          <div className="space-y-2">
            <h4 className="font-medium">Cumulative Depth</h4>
            <div className="space-y-1">
              {/* Bids */}
              {bidData.slice(0, 10).map((item, index) => (
                <div key={`bid-${index}`} className="flex items-center space-x-2">
                  <div className="w-16 text-xs font-mono text-green-600">
                    {formatPrice(item.price)}
                  </div>
                  <div className="flex-1 relative h-6 bg-gray-100 dark:bg-gray-800 rounded">
                    <div
                      className="absolute left-0 top-0 h-full bg-green-200 dark:bg-green-900/50 rounded"
                      style={{ width: `${(item.cumulativeQuantity / maxQuantity) * 100}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-xs">
                      {item.cumulativeQuantity.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}

              {/* Asks */}
              {askData.slice(0, 10).map((item, index) => (
                <div key={`ask-${index}`} className="flex items-center space-x-2">
                  <div className="w-16 text-xs font-mono text-red-600">
                    {formatPrice(item.price)}
                  </div>
                  <div className="flex-1 relative h-6 bg-gray-100 dark:bg-gray-800 rounded">
                    <div
                      className="absolute left-0 top-0 h-full bg-red-200 dark:bg-red-900/50 rounded"
                      style={{ width: `${(item.cumulativeQuantity / maxQuantity) * 100}%` }}
                    />
                    <div className="absolute inset-0 flex items-center justify-center text-xs">
                      {item.cumulativeQuantity.toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {bidData.length === 0 && askData.length === 0 && (
            <div className="text-center text-muted-foreground py-8">
              No market depth data available
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
