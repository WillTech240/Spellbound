'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useUser, useFirestore } from '@/firebase';
import { getAuth, signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/spellbound/Header';
import { Loader2, Star, Award } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

type CompletedLevels = {
    easy?: number;
    medium?: number;
    hard?: number;
};


export default function AccountPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const auth = getAuth();

  const [totalScore, setTotalScore] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<CompletedLevels | null>(null);

  useEffect(() => {
    // If loading is finished and there's no user, redirect to login.
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    const fetchUserData = async () => {
      if (user && firestore) {
        const userDocRef = doc(firestore, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
            const data = userDoc.data();
            setTotalScore(data.totalScore || 0);
            setCompletedLevels(data.progress || {});
        } else {
          setTotalScore(0);
          setCompletedLevels({});
        }
      }
    };
    fetchUserData();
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

  const initial = user.email ? user.email.charAt(0).toUpperCase() : '?';

  // If the user is loaded and exists, show the account page.
  return (
    <main className="min-h-screen flex flex-col items-center p-4 bg-background">
      <div className="w-full max-w-4xl mx-auto pt-8">
        <Header />
        <Card className="w-full max-w-md mx-auto">
          <CardHeader className="items-center text-center">
            <Avatar className="w-20 h-20 text-3xl mb-4">
              <AvatarFallback>{initial}</AvatarFallback>
            </Avatar>
            <CardTitle>My Account</CardTitle>
            <CardDescription>Manage your account settings.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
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
             <div className="space-y-2">
              <p className="text-sm font-medium">My Certificates</p>
              {completedLevels === null ? <Loader2 className="w-4 h-4 animate-spin" /> :
                (Object.keys(completedLevels).length > 0 && (completedLevels.easy && completedLevels.easy >= 15 || completedLevels.medium && completedLevels.medium >= 15 || completedLevels.hard && completedLevels.hard >= 15)) ? (
                <div className="flex gap-2">
                    {completedLevels.easy && completedLevels.easy >= 15 && (
                        <Link href="/certificate?difficulty=easy" passHref>
                            <Button variant="outline" size="sm" className="flex items-center gap-2">
                                <Award className="w-4 h-4 text-green-500"/> Easy
                            </Button>
                        </Link>
                    )}
                     {completedLevels.medium && completedLevels.medium >= 15 && (
                        <Link href="/certificate?difficulty=medium" passHref>
                            <Button variant="outline" size="sm" className="flex items-center gap-2">
                                <Award className="w-4 h-4 text-blue-500"/> Medium
                            </Button>
                        </Link>
                    )}
                     {completedLevels.hard && completedLevels.hard >= 15 && (
                        <Link href="/certificate?difficulty=hard" passHref>
                            <Button variant="outline" size="sm" className="flex items-center gap-2">
                                <Award className="w-4 h-4 text-yellow-500"/> Hard
                            </Button>
                        </Link>
                    )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Complete all levels in a difficulty category to earn a certificate!</p>
              )}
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
