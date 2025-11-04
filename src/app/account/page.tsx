'use client';

import { useUser } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/spellbound/Header';

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const auth = getAuth();

  const handleSignOut = async () => {
    await signOut(auth);
    router.push('/');
  };

  if (isUserLoading) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <p>Loading...</p>
      </main>
    );
  }

  if (!user) {
    // This should ideally be handled by a route guard in middleware
    // For now, redirecting on the client
    if (typeof window !== 'undefined') {
      router.push('/login');
    }
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Header />
      <Card className="w-full max-w-md">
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
    </main>
  );
}
