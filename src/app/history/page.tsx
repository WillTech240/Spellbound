'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, limit } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Header } from '@/components/spellbound/Header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Loader2, BookOpen, PencilLine } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

type SpellingAttempt = {
    id: string;
    word: string;
    attemptedSpelling: string;
    isCorrect: boolean;
    timestamp: { seconds: number; nanoseconds: number };
};

type FillInBlankAttempt = {
    id: string;
    word: string;
    attemptedAnswer: string;
    isCorrect: boolean;
    clueUsed: boolean;
    timestamp: { seconds: number; nanoseconds: number };
};

const HistoryItem = ({ attempt }: { attempt: SpellingAttempt | FillInBlankAttempt }) => {
    const isSpellingAttempt = 'attemptedSpelling' in attempt;
    const attempted = isSpellingAttempt ? attempt.attemptedSpelling : attempt.attemptedAnswer;

    return (
        <li className="flex items-center justify-between p-3 rounded-md hover:bg-muted/50">
            <div className="flex flex-col">
                <span className="font-bold text-lg">{attempt.word}</span>
                <span className="text-sm text-muted-foreground">You wrote: "{attempted}"</span>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-xs text-muted-foreground">
                    {attempt.timestamp ? formatDistanceToNow(new Date(attempt.timestamp.seconds * 1000), { addSuffix: true }) : ''}
                </span>
                {attempt.isCorrect ? <CheckCircle className="text-green-500" /> : <XCircle className="text-red-500" />}
            </div>
        </li>
    );
};


export default function HistoryPage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const router = useRouter();

    const spellingAttemptsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, `users/${user.uid}/spellingAttempts`),
            orderBy('timestamp', 'desc'),
            limit(50)
        );
    }, [firestore, user]);

    const fillInTheBlanksAttemptsQuery = useMemoFirebase(() => {
        if (!user) return null;
        return query(
            collection(firestore, `users/${user.uid}/fillInBlankAttempts`),
            orderBy('timestamp', 'desc'),
            limit(50)
        );
    }, [firestore, user]);

    const { data: spellingAttempts, isLoading: isSpellingLoading } = useCollection<SpellingAttempt>(spellingAttemptsQuery);
    const { data: fillInTheBlanksAttempts, isLoading: isFillInLoading } = useCollection<FillInBlankAttempt>(fillInTheBlanksAttemptsQuery);

    useEffect(() => {
        if (!isUserLoading && !user) {
            router.push('/login');
        }
    }, [isUserLoading, user, router]);

    if (isUserLoading || !user) {
        return (
            <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
                <Loader2 className="animate-spin" />
                <p>Loading History...</p>
            </main>
        );
    }
    
    const isLoading = isSpellingLoading || isFillInLoading;

    return (
        <main className="min-h-screen flex flex-col items-center p-4 bg-background">
            <div className="w-full max-w-4xl mx-auto pt-8">
                <Header />
                <Card>
                    <CardHeader>
                        <CardTitle>My Progress History</CardTitle>
                        <CardDescription>Review your recent attempts and see how you're improving.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue="spelling">
                            <TabsList className="grid w-full grid-cols-2">
                                <TabsTrigger value="spelling">
                                    <BookOpen className="mr-2" /> Spelling Bee
                                </TabsTrigger>
                                <TabsTrigger value="fill-in-the-blanks">
                                    <PencilLine className="mr-2" /> Fill in the Blanks
                                </TabsTrigger>
                            </TabsList>
                            <TabsContent value="spelling">
                                {isLoading && <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>}
                                {!isLoading && (!spellingAttempts || spellingAttempts.length === 0) && (
                                    <p className="text-center text-muted-foreground p-8">No spelling attempts yet. Play a game to see your history!</p>
                                )}
                                {spellingAttempts && spellingAttempts.length > 0 && (
                                    <ul className="space-y-2">
                                        {spellingAttempts.map((attempt) => <HistoryItem key={attempt.id} attempt={attempt} />)}
                                    </ul>
                                )}
                            </TabsContent>
                             <TabsContent value="fill-in-the-blanks">
                                {isLoading && <div className="flex justify-center p-8"><Loader2 className="animate-spin" /></div>}
                                {!isLoading && (!fillInTheBlanksAttempts || fillInTheBlanksAttempts.length === 0) && (
                                    <p className="text-center text-muted-foreground p-8">No fill-in-the-blank attempts yet. Play a game to see your history!</p>
                                )}
                                {fillInTheBlanksAttempts && fillInTheBlanksAttempts.length > 0 && (
                                    <ul className="space-y-2">
                                        {fillInTheBlanksAttempts.map((attempt) => <HistoryItem key={attempt.id} attempt={attempt} />)}
                                    </ul>
                                )}
                            </TabsContent>
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </main>
    );
}
