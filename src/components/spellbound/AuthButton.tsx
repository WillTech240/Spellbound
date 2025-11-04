'use client';

import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LogIn } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function AuthButton() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return <Button variant="outline" size="sm" disabled>Loading...</Button>;
  }

  if (user) {
    const initial = user.email ? user.email.charAt(0).toUpperCase() : '?';
    return (
      <Link href="/account" passHref>
        <Avatar className="cursor-pointer">
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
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
