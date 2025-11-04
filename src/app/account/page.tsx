'use client';

import { useEffect } from 'react';
import { useUser } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/spellbound/Header';
import { Loader2 } from 'lucide-react';

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();

  useEffect(() => {
    // If loading is finished and there's no user, redirect to login.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  // While loading or before the redirect effect runs, show a loading message
  // or a blank screen to prevent rendering content for a logged-out user.
  if (isUserLoading || !user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <Loader2 className="animate-spin" />
        <p>Loading Account...</p>
      </main>
    );
  }

  // If the user is loaded and exists, show the account page.
  return (
    <main className="min-h-screen flex flex-col items-center p-4 bg-background">
      <div className="w-full max-w-4xl mx-auto pt-8">
        <Header />
        <Card className="w-full max-w-md mx-auto">
          <CardHeader>
            <CardTitle>My Account</CardTitle>
            <CardDescription>Manage your account settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <p className="text-sm font-medium">Email</p>
              <p className="text-muted-foreground">{user.email || 'No email associated with this account.'}</p>
            </div>
            <Button onClick={handleSignOut} className="w-full">
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
