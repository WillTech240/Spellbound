
"use client";

import { Award, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';

type LevelCompleteCardProps = {
  level: number;
  score: number;
  totalWords: number;
  onContinue: () => void;
  isCategoryComplete?: boolean;
  onViewCertificate?: () => void;
};

export function LevelCompleteCard({ level, score, totalWords, onContinue, isCategoryComplete, onViewCertificate }: LevelCompleteCardProps) {
  const percentage = Math.round((score / totalWords) * 100);

  let message = "Good effort!";
  if (isCategoryComplete) {
    message = "You've mastered this category!";
  } else if (percentage > 90) {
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
        <CardTitle className="font-headline text-3xl mt-4">
            {isCategoryComplete ? 'Category Complete!' : `Level ${level} Complete!`}
        </CardTitle>
        <CardDescription className="text-lg">{message}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-4xl font-bold">{score} / {totalWords}</p>
        <p className="text-muted-foreground">You scored {percentage}% and earned {score} points!</p>
      </CardContent>
      <CardFooter className="flex-col space-y-2">
        {isCategoryComplete && onViewCertificate && (
             <Button onClick={onViewCertificate} className="w-full">
                <Award className="mr-2"/> View Certificate
            </Button>
        )}
        <Button onClick={onContinue} className="w-full" variant={isCategoryComplete ? "secondary" : "default"}>
            {isCategoryComplete ? 'Back to Main Menu' : 'Continue'} <ArrowRight className="ml-2" />
        </Button>
      </CardFooter>
    </Card>
  );
}
