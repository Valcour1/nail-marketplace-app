'use client';

import { useEffect } from 'react';
import { useMarketplaceStore } from '@/store/marketplace';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

export function OrderBook() {
  const { selectedProduct, getOrderBook, loadOrderBook } = useMarketplaceStore();

  const orderBook = getOrderBook();

  useEffect(() => {
    if (selectedProduct) {
      loadOrderBook(selectedProduct.id);
    }
  }, [selectedProduct, loadOrderBook]);

  if (!selectedProduct) {
    return (
      <Card>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">Select a product to view order book</p>
        </CardContent>
      </Card>
    );
  }

  const maxQuantity = Math.max(
    ...orderBook.bids.map(level => level.quantity),
    ...orderBook.asks.map(level => level.quantity),
  );

  const formatPrice = (price: number) => `$${price.toFixed(2)}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Order Book - {selectedProduct.name}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bids (Buy Orders) */}
          <div>
            <h4 className="font-semibold text-green-700 mb-3">Bids (Buy)</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">Price</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead className="text-center">Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderBook.bids.slice(0, 10).map((level, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-center font-mono text-green-600">
                      {formatPrice(level.price)}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {level.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-center">
                      {level.orderCount}
                    </TableCell>
                  </TableRow>
                ))}
                {orderBook.bids.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No bids
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Asks (Sell Orders) */}
          <div>
            <h4 className="font-semibold text-red-700 mb-3">Asks (Sell)</h4>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-center">Price</TableHead>
                  <TableHead className="text-center">Quantity</TableHead>
                  <TableHead className="text-center">Orders</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orderBook.asks.slice(0, 10).map((level, index) => (
                  <TableRow key={index}>
                    <TableCell className="text-center font-mono text-red-600">
                      {formatPrice(level.price)}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {level.quantity.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-center">
                      {level.orderCount}
                    </TableCell>
                  </TableRow>
                ))}
                {orderBook.asks.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      No asks
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
