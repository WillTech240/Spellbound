"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SpellingGame } from './SpellingGame';
import { FillInTheBlanksGame } from './FillInTheBlanksGame';
import { LevelSelector, LevelGrid } from './LevelSelector';
import { Header } from './Header';
import { wordsByDifficulty } from '@/lib/words';

type GameMode = 'spelling' | 'fill-in-the-blanks';
type Difficulty = 'easy' | 'medium' | 'hard';

export function HomePage() {
  const [mode, setMode] = useState<GameMode>('spelling');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [level, setLevel] = useState<number | null>(null);
  const [completedLevels, setCompletedLevels] = useState<{ [key in Difficulty]?: number }>({});

  useEffect(() => {
    try {
      const savedProgress = localStorage.getItem('spellbound-progress');
      if (savedProgress) {
        setCompletedLevels(JSON.parse(savedProgress));
      }
    } catch (error) {
      console.error("Could not load progress", error);
    }
  }, []);

  const handleLevelComplete = () => {
    if (difficulty && level) {
      const newCompletedLevels = { ...completedLevels };
      const currentHighest = newCompletedLevels[difficulty] || 0;
      if (level > currentHighest) {
        newCompletedLevels[difficulty] = level;
        setCompletedLevels(newCompletedLevels);
        try {
          localStorage.setItem('spellbound-progress', JSON.stringify(newCompletedLevels));
        } catch (error) {
          console.error("Could not save progress", error);
        }
      }
    }
    setLevel(null); // Go back to level selection
  };
  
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

  if (difficulty && level) {
    const wordsForLevel = wordsByDifficulty[difficulty][level - 1];
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        {mode === 'spelling' ? (
          <SpellingGame words={wordsForLevel} level={level} onExit={handleExitGame} onComplete={handleLevelComplete} />
        ) : (
          <FillInTheBlanksGame words={wordsForLevel} level={level} difficulty={difficulty} onExit={handleExitGame} onComplete={handleLevelComplete} />
        )}
      </main>
    );
  }

  if (difficulty) {
    const highestCompleted = completedLevels[difficulty] || 0;
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <Header />
        <LevelGrid 
          onSelect={handleLevelSelect} 
          onBack={handleBackToDifficulty} 
          difficulty={difficulty}
          highestCompletedLevel={highestCompleted}
        />
      </main>
    )
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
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
          <LevelSelector onSelect={handleDifficultySelect} />
        </CardContent>
      </Card>
    </main>
  );
}
