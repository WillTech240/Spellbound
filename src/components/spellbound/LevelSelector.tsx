"use client";

import { Button } from '@/components/ui/button';
import { Baby, Brain, GraduationCap, Lock, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

type Difficulty = 'easy' | 'medium' | 'hard';

type LevelSelectorProps = {
  onSelect: (level: Difficulty) => void;
};

const difficulties: { name: Difficulty; icon: React.ElementType; label: string }[] = [
  { name: 'easy', icon: Baby, label: 'Easy' },
  { name: 'medium', icon: GraduationCap, label: 'Medium' },
  { name: 'hard', icon: Brain, label: 'Hard' },
];

export function LevelSelector({ onSelect }: LevelSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-center font-semibold text-muted-foreground">Select a Difficulty</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {difficulties.map((level) => (
          <Button
            key={level.name}
            variant="outline"
            className="h-24 flex flex-col gap-2 text-lg"
            onClick={() => onSelect(level.name)}
          >
            <level.icon className="w-8 h-8" />
            <span>{level.label}</span>
          </Button>
        ))}
      </div>
    </div>
  );
}

type LevelGridProps = {
  onSelect: (level: number) => void;
  onBack: () => void;
  difficulty: Difficulty;
  highestCompletedLevel: number;
};

export function LevelGrid({ onSelect, onBack, difficulty, highestCompletedLevel }: LevelGridProps) {
  return (
    <Card className="w-full max-w-2xl">
      <CardHeader>
        <div className="relative flex justify-center items-center">
            <Button variant="ghost" size="icon" onClick={onBack} className="absolute left-0">
                <ArrowLeft />
            </Button>
            <div className="text-center">
                <CardTitle className="font-headline text-2xl">Select a Level</CardTitle>
                <CardDescription className="capitalize">{difficulty} Difficulty</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <TooltipProvider>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-4">
            {Array.from({ length: 15 }, (_, i) => i + 1).map((level) => {
              const isUnlocked = level <= highestCompletedLevel + 1;
              const button = (
                <Button
                  key={level}
                  variant="outline"
                  className="h-16 text-xl relative"
                  onClick={() => isUnlocked && onSelect(level)}
                  disabled={!isUnlocked}
                  aria-disabled={!isUnlocked}
                >
                  {!isUnlocked && <Lock className="w-6 h-6 absolute" />}
                  <span className={!isUnlocked ? 'opacity-0' : ''}>{level}</span>
                </Button>
              );

              if (isUnlocked) {
                return button;
              }

              return (
                <Tooltip key={level}>
                  <TooltipTrigger asChild>{button}</TooltipTrigger>
                  <TooltipContent>
                    <p>Complete level {level - 1} to unlock</p>
                  </TooltipContent>
                </Tooltip>
              );
            })}
          </div>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}
