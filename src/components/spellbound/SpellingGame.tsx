"use client";

import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Volume2 } from 'lucide-react';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { wordsByDifficulty } from '@/lib/words';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

type Difficulty = 'easy' | 'medium' | 'hard';

type SpellingGameProps = {
  difficulty: Difficulty;
  onExit: () => void;
};

export function SpellingGame({ difficulty, onExit }: SpellingGameProps) {
  const { speak, isSupported } = useSpeechSynthesis();
  const { toast } = useToast();
  const words = useMemo(() => [...wordsByDifficulty[difficulty]].sort(() => 0.5 - Math.random()), [difficulty]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const currentWord = words[currentIndex];

  useEffect(() => {
    if (!isSupported) {
      toast({
        variant: 'destructive',
        title: 'Browser Not Supported',
        description: 'Your browser does not support speech synthesis.',
      });
    }
  }, [isSupported, toast]);

  useEffect(() => {
    if (currentWord) {
      // A small delay to allow the UI to update before speaking
      setTimeout(() => speak({ text: currentWord }), 200);
    }
  }, [currentIndex, currentWord, speak]);
  
  const handlePronounce = () => {
    speak({ text: currentWord });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    const correct = userInput.trim().toLowerCase() === currentWord;
    setIsCorrect(correct);
    setIsSubmitted(true);
  };

  const handleNextWord = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setUserInput('');
      setIsSubmitted(false);
      setIsCorrect(false);
    } else {
      toast({
        title: "Congratulations!",
        description: "You've completed all the words for this level.",
      });
      onExit();
    }
  };

  return (
    <Card className="w-full max-w-md text-center">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Spelling Bee</CardTitle>
        <CardDescription>Listen to the word and type the correct spelling.</CardDescription>
        <Progress value={((currentIndex + 1) / words.length) * 100} className="mt-2" />
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handlePronounce} size="lg" className="w-full">
          <Volume2 className="mr-2" /> Pronounce the Word
        </Button>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Type your spelling here..."
            className={cn(
              "text-center text-lg h-12",
              isSubmitted && (isCorrect ? 'border-green-500 ring-green-500' : 'border-red-500 ring-red-500')
            )}
            disabled={isSubmitted}
            aria-label="Spelling input"
          />
          {isSubmitted && (
            <Alert variant={isCorrect ? 'default' : 'destructive'} className={cn(isCorrect ? "bg-green-100/80 dark:bg-green-900/30 border-green-500/50" : "")}>
              <AlertTitle className="font-bold">{isCorrect ? 'Correct!' : 'Not quite...'}</AlertTitle>
              {!isCorrect && <AlertDescription>The correct word was: <strong className="font-bold">{currentWord}</strong></AlertDescription>}
            </Alert>
          )}
           {!isSubmitted && <Button type="submit" className="w-full">Check Answer</Button>}
        </form>
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onExit}><ArrowLeft className="mr-2" /> Back</Button>
        {isSubmitted && (
          <Button onClick={handleNextWord}>Next Word <ArrowRight className="ml-2" /></Button>
        )}
      </CardFooter>
    </Card>
  );
}
