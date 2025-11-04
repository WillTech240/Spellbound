'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, History, User, BookMarked } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUser } from '@/firebase';

const navItems = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/dictionary', label: 'Dictionary', icon: BookMarked },
  { href: '/history', label: 'History', icon: History },
  { href: '/account', label: 'Account', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();
  const { user } = useUser();

  if (!user) return null;

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-card border-t z-10">
      <div className="flex justify-around max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} passHref>
              <div
                className={cn(
                  'flex flex-col items-center justify-center gap-1 p-3 text-muted-foreground w-24 transition-colors',
                  isActive ? 'text-primary' : 'hover:text-primary'
                )}
              >
                <item.icon className="w-6 h-6" />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
