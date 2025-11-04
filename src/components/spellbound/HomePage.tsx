"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SpellingGame } from './SpellingGame';
import { FillInTheBlanksGame } from './FillInTheBlanksGame';
import { LevelSelector } from './LevelSelector';
import { Header } from './Header';

type GameMode = 'spelling' | 'fill-in-the-blanks';
type Difficulty = 'easy' | 'medium' | 'hard';

export function HomePage() {
  const [mode, setMode] = useState<GameMode>('spelling');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);

  const handleLevelSelect = (level: Difficulty) => {
    setDifficulty(level);
  };

  const handleExitGame = () => {
    setDifficulty(null);
  };

  if (difficulty) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        {mode === 'spelling' ? (
          <SpellingGame difficulty={difficulty} onExit={handleExitGame} />
        ) : (
          <FillInTheBlanksGame difficulty={difficulty} onExit={handleExitGame} />
        )}
      </main>
    );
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
          <LevelSelector onSelect={handleLevelSelect} />
        </CardContent>
      </Card>
    </main>
  );
}
