'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SpellingGame } from './SpellingGame';
import { FillInTheBlanksGame } from './FillInTheBlanksGame';
import { LevelSelector, LevelGrid } from './LevelSelector';
import { Header } from './Header';
import { wordsByDifficulty } from '@/lib/words';
import { useUser, useFirestore } from '@/firebase';
import { doc, getDoc, setDoc, increment } from 'firebase/firestore';
import { AuthButton } from './AuthButton';
import { toast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Loader2, Bell } from 'lucide-react';
import { WordOfTheDay } from './WordOfTheDay';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from '@/components/ui/button';

type GameMode = 'spelling' | 'fill-in-the-blanks';
type Difficulty = 'easy' | 'medium' | 'hard';
type CompletedLevels = { [key in Difficulty]?: number };

export function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<GameMode>('spelling');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<CompletedLevels>({});
  
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [isUserLoading, user, router]);

  useEffect(() => {
    const loadProgress = async () => {
      if (isUserLoading || !user) return;

      let progress: CompletedLevels = {};
      if (user && firestore) {
        try {
          const userDocRef = doc(firestore, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            progress = userDoc.data().progress || {};
          }
        } catch (error) {
          console.error("Could not load progress from Firestore", error);
          toast({ variant: 'destructive', title: 'Error', description: 'Failed to load your progress.' });
        }
      }
      setCompletedLevels(progress);
    };

    loadProgress();
  }, [user, isUserLoading, firestore, toast]);
  
  const updateProgress = async (score: number, newCompletedLevels: CompletedLevels) => {
    if (user && firestore) {
        try {
            const userDocRef = doc(firestore, 'users', user.uid);
            await setDoc(userDocRef, {
                progress: newCompletedLevels,
                totalScore: increment(score),
            }, { merge: true });
        } catch (error) {
            console.error("Could not save progress to Firestore", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Failed to save your progress.' });
        }
    }
  }

  const handleLevelComplete = async (score: number) => {
    if (difficulty && level) {
      const newCompletedLevels = { ...completedLevels };
      const currentHighest = newCompletedLevels[difficulty] || 0;
      if (level > currentHighest) {
        newCompletedLevels[difficulty] = level;
        setCompletedLevels(newCompletedLevels);
        await updateProgress(score, newCompletedLevels);
      } else {
         if (user && firestore) {
          try {
            const userDocRef = doc(firestore, 'users', user.uid);
            await setDoc(userDocRef, {
              totalScore: increment(score),
            }, { merge: true });
          } catch (error) {
             console.error("Could not save progress to Firestore", error);
             toast({ variant: 'destructive', title: 'Error', description: 'Failed to save your progress.' });
          }
        }
      }
    }
    setLevel(null);
  };
  
  const handleCategoryComplete = async (score: number) => {
    if (difficulty && level) {
      const newCompletedLevels = { ...completedLevels };
      const currentHighest = newCompletedLevels[difficulty] || 0;
       if (level > currentHighest) {
         newCompletedLevels[difficulty] = level;
         setCompletedLevels(newCompletedLevels);
         await updateProgress(score, newCompletedLevels);
      }
      router.push(`/certificate?difficulty=${difficulty}`);
    }
  }


  const handleDifficultySelect = (selectedDifficulty: Difficulty) => {
    setDifficulty(selectedDifficulty);
  };

  const handleLevelSelect = (selectedLevel: number) => {
    setLevel(selectedLevel);
  };

  const handleExitGame = () => {
    setLevel(null);
  };

  const handleBackToDifficulty = () => {
    setDifficulty(null);
    setLevel(null);
  };
  
  if (isUserLoading || !user) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <Loader2 className="animate-spin" />
        <p>Loading...</p>
      </main>
    );
  }

  if (difficulty && level) {
    const wordsForLevel = wordsByDifficulty[difficulty][level - 1];
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        {mode === 'spelling' ? (
          <SpellingGame words={wordsForLevel} level={level} difficulty={difficulty} onExit={handleExitGame} onComplete={handleLevelComplete} onCategoryComplete={handleCategoryComplete} />
        ) : (
          <FillInTheBlanksGame words={wordsForLevel} level={level} difficulty={difficulty} onExit={handleExitGame} onComplete={handleLevelComplete} onCategoryComplete={handleCategoryComplete} />
        )}
      </main>
    );
  }

  if (difficulty) {
    const highestCompleted = completedLevels[difficulty] || 0;
    return (
      <main className="min-h-screen flex flex-col items-center p-4 bg-background">
        <div className="w-full max-w-4xl mx-auto pt-8">
          <Header />
          <LevelGrid
            onSelect={handleLevelSelect}
            onBack={handleBackToDifficulty}
            difficulty={difficulty}
            highestCompletedLevel={highestCompleted}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background space-y-8">
       <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" size="icon">
                    <Bell />
                    <span className="sr-only">Show Word of the Day</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 md:w-96" align="end">
                <WordOfTheDay />
            </PopoverContent>
        </Popover>
        <AuthButton />
      </div>
      <Header />
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-2xl">Choose Your Challenge</CardTitle>
          <CardDescription>Select a game mode and a difficulty to begin.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Tabs value={mode} onValueChange={(value) => setMode(value as GameMode)} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="spelling">Spelling Bee</TabsTrigger>
              <TabsTrigger value="fill-in-the-blanks">Fill in the Blanks</TabsTrigger>
            </TabsList>
          </Tabs>
          <LevelSelector onSelect={handleDifficultySelect} completedLevels={completedLevels} />
        </CardContent>
      </Card>
    </main>
  );
}
