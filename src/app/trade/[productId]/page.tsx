'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Search, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import { OrderBook } from '@/components/OrderBook';
import { OrderForm } from '@/components/OrderForm';
import { OrderHistory } from '@/components/OrderHistory';
import { HeaderAuth } from '@/components/HeaderAuth';
import { useMarketplaceStore } from '@/store/marketplace';
import type { Product } from '@/lib/supabase';

export default function TradePage() {
  const params = useParams();
  const router = useRouter();
  const { products, selectedProduct, setSelectedProduct, loadProducts } = useMarketplaceStore();
  const [isLoading, setIsLoading] = useState(true);

  // Get product ID from URL
  const productId = parseInt(params.productId as string);

  useEffect(() => {
    const loadAndSetProduct = async () => {
      setIsLoading(true);

      // Load products if not already loaded
      if (products.length === 0) {
        await loadProducts();
      }

      // Find the product by ID
      const product = products.find(p => p.id === productId);

      if (product) {
        setSelectedProduct(product);
      } else {
        // Product not found, redirect to home
        router.push('/');
        return;
      }

      setIsLoading(false);
    };

    if (productId && !isNaN(productId)) {
      loadAndSetProduct();
    } else {
      // Invalid product ID, redirect to home
      router.push('/');
    }
  }, [productId, products, setSelectedProduct, loadProducts, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold">Loading...</h1>
            <p className="text-muted-foreground">Loading product information...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!selectedProduct) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">
                Nail Exchange
              </h1>
              <p className="text-sm text-muted-foreground">
                Professional marketplace for spare building nails
              </p>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex items-center space-x-4 flex-1 max-w-md mx-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search products..."
                  className="pl-10"
                />
              </div>
            </div>

            {/* User Auth */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <HelpCircle className="h-4 w-4 mr-2" />
                Help
              </Button>
              <HeaderAuth />
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb and Back Button */}
      <div className="border-b border-border bg-muted/20">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Products
                </Button>
              </Link>
              <div className="text-sm text-muted-foreground">
                <span>Products</span>
                <span className="mx-2">/</span>
                <span className="font-medium">{selectedProduct.name} Trading</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          {/* Page Title */}
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight mb-2">
              {selectedProduct.name}
            </h1>
            <p className="text-lg text-muted-foreground">
              {selectedProduct.description || 'Professional nail trading platform'}
            </p>
            <div className="flex justify-center space-x-4 mt-4 text-sm">
              <div>
                <span className="text-muted-foreground">Material: </span>
                <span className="font-medium">{selectedProduct.material || 'Steel'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Size: </span>
                <span className="font-medium">{selectedProduct.size || 'N/A'}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Brand: </span>
                <span className="font-medium">{selectedProduct.brand || 'Generic'}</span>
              </div>
            </div>
          </div>

          {/* Trading Interface Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order Book - Left Column */}
            <div className="lg:col-span-1">
              <OrderBook />
            </div>

            {/* Order Form - Middle Column */}
            <div className="lg:col-span-1">
              <OrderForm />
            </div>

            {/* Order History - Right Column */}
            <div className="lg:col-span-1">
              <OrderHistory />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/20 mt-12">
        <div className="container mx-auto px-4 py-6">
          <div className="text-center text-sm text-muted-foreground">
            <p>Nail Exchange - Trading {selectedProduct.name}</p>
            <p className="mt-1">
              Real-time order matching • Professional trading interface • Secure transactions
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
