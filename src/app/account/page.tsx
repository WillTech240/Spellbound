'use client';

import { useEffect, useState } from 'react';
import { useUser, useFirestore } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/spellbound/Header';
import { Loader2, Star } from 'lucide-react';

export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const auth = getAuth();

  const [totalScore, setTotalScore] = useState<number | null>(null);

  useEffect(() => {
    // If loading is finished and there's no user, redirect to login.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    const fetchScore = async () => {
      if (user && firestore) {
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists() && userDoc.data().totalScore) {
          setTotalScore(userDoc.data().totalScore);
        } else {
          setTotalScore(0);
        }
      }
    };
    fetchScore();
  }, [user, firestore]);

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
            <div className="space-y-1">
              <p className="text-sm font-medium">Total Score</p>
              <div className="flex items-center gap-2">
                {totalScore === null ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                    <p className="text-lg font-bold">{totalScore}</p>
                  </>
                )}
              </div>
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
