
"use client";

import { Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

type LevelCompleteCardProps = {
  level: number;
  score: number;
  totalWords: number;
  onContinue: () => void;
};

export function LevelCompleteCard({ level, score, totalWords, onContinue }: LevelCompleteCardProps) {
  const percentage = Math.round((score / totalWords) * 100);

  let message = "Good effort!";
  if (percentage > 90) {
    message = "Excellent work!";
  } else if (percentage > 70) {
    message = "Great job!";
  }

  return (
    <Card className="w-full max-w-md text-center shadow-2xl">
      <CardHeader>
        <div className="mx-auto bg-primary/20 p-4 rounded-full w-fit">
          <Award className="w-12 h-12 text-primary" />
        </div>
        <CardTitle className="font-headline text-3xl mt-4">Level {level} Complete!</CardTitle>
        <CardDescription className="text-lg">{message}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">{score} / {totalWords}</p>
        <p className="text-muted-foreground">You scored {percentage}% and earned {score} points!</p>
      </CardContent>
      <CardFooter>
        <Button onClick={onContinue} className="w-full">Continue</Button>
      </CardFooter>
    </Card>
  );
}
