'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Award, Sparkles, Home } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Header } from '@/components/spellbound/Header';

function Certificate() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useUser();
  const difficulty = searchParams.get('difficulty');
  const date = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const handlePrint = () => {
    window.print();
  };

  const getCertificateBg = (difficulty: string | null) => {
    switch(difficulty) {
        case 'easy': return 'bg-green-50';
        case 'medium': return 'bg-blue-50';
        case 'hard': return 'bg-yellow-50';
        default: return 'bg-gray-50';
    }
  }

  const getCertificateBorder = (difficulty: string | null) => {
    switch(difficulty) {
        case 'easy': return 'border-green-200';
        case 'medium': return 'border-blue-200';
        case 'hard': return 'border-yellow-200';
        default: return 'border-gray-200';
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center p-4 bg-background print:bg-white">
        <div className="w-full max-w-4xl mx-auto pt-8 print:hidden">
            <Header />
        </div>
      <Card className={cn("w-full max-w-4xl mt-8 print:shadow-none print:border-none", getCertificateBg(difficulty))}>
        <CardContent className={cn("p-8 m-4 border-4 border-dashed", getCertificateBorder(difficulty))}>
          <div className="text-center space-y-6">
            <div className="flex justify-center">
                <Sparkles className="w-12 h-12 text-primary" />
            </div>
            <h1 className="font-headline text-4xl font-bold text-gray-700">Certificate of Achievement</h1>
            <p className="text-lg text-muted-foreground">This certificate is proudly presented to</p>
            <h2 className="text-3xl font-bold text-primary">{user?.email || 'A Spellbound Star'}</h2>
            <p className="text-lg text-muted-foreground">
              for successfully completing all levels in the{' '}
              <span className="font-bold capitalize">{difficulty}</span> difficulty category.
            </p>
            <div className="flex justify-center">
                <Award className="w-24 h-24 text-yellow-500" />
            </div>
            <div className="flex justify-between items-center pt-8">
              <div className="text-left">
                <p className="font-bold">Date Issued</p>
                <p>{date}</p>
              </div>
              <div className="text-center">
                <p className="font-bold font-headline text-2xl">Spellbound</p>
                <p className="text-sm">Your Magical Word Journey</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="mt-8 flex gap-4 print:hidden">
        <Button onClick={() => router.push('/')}>
            <Home className="mr-2"/> Go to Home
        </Button>
        <Button onClick={handlePrint} variant="outline">
          Download or Print
        </Button>
      </div>
    </main>
  );
}


export default function CertificatePage() {
    return (
        <Suspense>
            <Certificate />
        </Suspense>
    )
}
