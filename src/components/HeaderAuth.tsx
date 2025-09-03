'use client';

import { useMarketplaceStore } from '@/store/marketplace';
import { Button } from '@/components/ui/button';

function formatCurrency(amount: number | undefined): string {
  if (amount === undefined) return '$0.00';
  return `$${amount.toFixed(2)}`;
}

export function HeaderAuth() {
  const { currentUser, signOut } = useMarketplaceStore();

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out failed:', error);
    }
  };

  if (!currentUser) {
    return null;
  }

  return (
    <div className="flex items-center space-x-4">
      <div className="text-right">
        <div className="text-sm font-medium truncate">
          {currentUser.name || currentUser.email?.split('@')[0] || 'User'}
        </div>
        <div className="text-xs text-muted-foreground">
          {formatCurrency(currentUser.balance)}
        </div>
      </div>
      <Button variant="outline" size="sm" onClick={handleSignOut}>
        Sign Out
      </Button>
    </div>
  );
}
