"use client";

import { Button } from '@/components/ui/button';
import { Baby, Brain, GraduationCap, Lock, ArrowLeft, CheckCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { wordsByDifficulty } from '@/lib/words';
import { cn } from '@/lib/utils';

type Difficulty = 'easy' | 'medium' | 'hard';
type CompletedLevels = { [key in Difficulty]?: number };

type LevelSelectorProps = {
  onSelect: (level: Difficulty) => void;
  completedLevels: CompletedLevels;
};

const difficulties: { name: Difficulty; icon: React.ElementType; label: string }[] = [
  { name: 'easy', icon: Baby, label: 'Easy' },
  { name: 'medium', icon: GraduationCap, label: 'Medium' },
  { name: 'hard', icon: Brain, label: 'Hard' },
];

export function LevelSelector({ onSelect, completedLevels }: LevelSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-center font-semibold text-muted-foreground">Select a Difficulty</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {difficulties.map((level) => {
            const isCompleted = (completedLevels[level.name] || 0) >= wordsByDifficulty[level.name].length;
            return (
              <Button
                key={level.name}
                variant="outline"
                className="h-24 flex flex-col gap-2 text-lg relative"
                onClick={() => onSelect(level.name)}
              >
                {isCompleted && <CheckCircle className="w-6 h-6 absolute top-2 right-2 text-green-500" />}
                <level.icon className="w-8 h-8" />
                <span>{level.label}</span>
              </Button>
            )
        })}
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
  const totalLevels = wordsByDifficulty[difficulty].length;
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
            {Array.from({ length: totalLevels }, (_, i) => i + 1).map((level) => {
              const isUnlocked = level <= highestCompletedLevel + 1;
              const isCompleted = level <= highestCompletedLevel;
              const button = (
                <Button
                  key={level}
                  variant={isCompleted ? "default" : "outline"}
                  className={cn("h-16 text-xl relative", isCompleted && "bg-green-600 hover:bg-green-700")}
                  onClick={() => isUnlocked && onSelect(level)}
                  disabled={!isUnlocked}
                  aria-disabled={!isUnlocked}
                >
                  {!isUnlocked && <Lock className="w-6 h-6 absolute" />}
                  <span className={cn(!isUnlocked ? 'opacity-0' : '')}>{level}</span>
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
