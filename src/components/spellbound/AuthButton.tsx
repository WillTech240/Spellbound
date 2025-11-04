'use client';

import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { User as UserIcon, LogIn } from 'lucide-react';

export function AuthButton() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return <Button variant="outline" size="sm" disabled>Loading...</Button>;
  }

  if (user) {
    return (
      <Link href="/account" passHref>
        <Button variant="outline" size="icon">
          <UserIcon />
          <span className="sr-only">Account</span>
        </Button>
      </Link>
    );
  }

  return (
    <Link href="/login" passHref>
      <Button variant="outline">
        <LogIn className="mr-2" />
        Sign In
      </Button>
    </Link>
  );
}
