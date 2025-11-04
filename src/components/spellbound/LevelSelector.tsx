"use client";

import { Button } from '@/components/ui/button';
import { Baby, Brain, GraduationCap } from 'lucide-react';

type Difficulty = 'easy' | 'medium' | 'hard';

type LevelSelectorProps = {
  onSelect: (level: Difficulty) => void;
};

const levels: { name: Difficulty; icon: React.ElementType; label: string }[] = [
  { name: 'easy', icon: Baby, label: 'Easy' },
  { name: 'medium', icon: GraduationCap, label: 'Medium' },
  { name: 'hard', icon: Brain, label: 'Hard' },
];

export function LevelSelector({ onSelect }: LevelSelectorProps) {
  return (
    <div className="space-y-4">
      <h3 className="text-center font-semibold text-muted-foreground">Select a Difficulty</h3>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {levels.map((level) => (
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
