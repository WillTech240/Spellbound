
"use client";

import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Volume2, Lightbulb, Loader2 } from 'lucide-react';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { generateFillInBlanksClue } from '@/ai/flows/fill-in-blanks-clue';
import { cn } from '@/lib/utils';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { LevelCompleteCard } from './LevelCompleteCard';
import { wordsByDifficulty, type Difficulty } from '@/lib/words';


type SpellingGameProps = {
  words: string[];
  level: number;
  difficulty: Difficulty;
  onExit: () => void;
  onComplete: (score: number) => void;
  onCategoryComplete: (score: number) => void;
};

export function SpellingGame({ words, level, difficulty, onExit, onComplete, onCategoryComplete }: SpellingGameProps) {
  const { speak, isSupported } = useSpeechSynthesis();
  const { toast } = useToast();
  const shuffledWords = useMemo(() => [...words].sort(() => 0.5 - Math.random()), [words]);
  
  const { user } = useUser();
  const firestore = useFirestore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [clue, setClue] = useState<string | null>(null);
  const [isClueLoading, setIsClueLoading] = useState(false);
  const [score, setScore] = useState(0);
  const [isLevelComplete, setIsLevelComplete] = useState(false);

  const currentWord = shuffledWords[currentIndex];
  const isLastLevelOfCategory = level === wordsByDifficulty[difficulty].length;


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
    setUserInput('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setClue(null);
    setIsClueLoading(false);
    if (currentWord) {
      // A small delay to allow the UI to update before speaking
      setTimeout(() => speak({ text: currentWord }), 200);
    }
  }, [currentIndex, currentWord, speak]);
  
  const handlePronounce = () => {
    speak({ text: currentWord });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    const correct = userInput.trim().toLowerCase() === currentWord;
    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct) {
      setScore(s => s + 1);
    }

    if (user && firestore) {
      try {
        const attemptsRef = collection(firestore, 'users', user.uid, 'spellingAttempts');
        await addDoc(attemptsRef, {
          word: currentWord,
          attemptedSpelling: userInput.trim().toLowerCase(),
          isCorrect: correct,
          timestamp: serverTimestamp(),
          level: level,
          difficulty: difficulty
        });
      } catch (error) {
        console.error("Error saving spelling attempt:", error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not save your attempt history.'
        });
      }
    }
  };

  const handleNextWord = () => {
    if (currentIndex < shuffledWords.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setIsLevelComplete(true);
    }
  };

  const handleGetClue = async () => {
    setIsClueLoading(true);
    setClue(null);
    try {
      const result = await generateFillInBlanksClue({ word: currentWord });
      setClue(result.clue);
    } catch (error) {
      console.error('Error generating clue:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not generate a clue. Please try again.',
      });
    }
    setIsClueLoading(false);
  };

  if (isLevelComplete) {
    const isCategoryComplete = isLastLevelOfCategory;
    return (
      <LevelCompleteCard
        level={level}
        score={score}
        totalWords={shuffledWords.length}
        onContinue={() => {
            if (isCategoryComplete) {
                onCategoryComplete(score);
            } else {
                onComplete(score);
            }
        }}
        isCategoryComplete={isCategoryComplete}
        onViewCertificate={() => onCategoryComplete(score)}
      />
    );
  }


  return (
    <Card className="w-full max-w-md text-center">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Spelling Bee - Level {level}</CardTitle>
        <CardDescription>Listen to the word and type the correct spelling. ({currentIndex + 1} of {shuffledWords.length})</CardDescription>
        <Progress value={((currentIndex + 1) / shuffledWords.length) * 100} className="mt-2" />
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
        {(isClueLoading || clue) && (
          <Alert className="text-left">
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>Clue</AlertTitle>
            <AlertDescription>
              {isClueLoading ? <span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin"/> Generating...</span> : clue}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
      <CardFooter className="flex justify-between">
        <Button variant="outline" onClick={onExit}><ArrowLeft className="mr-2" /> Back</Button>
        <div className="flex gap-2">
          {!isSubmitted && (
             <Button variant="secondary" onClick={handleGetClue} disabled={isClueLoading}>
              {isClueLoading ? <Loader2 className="mr-2 animate-spin"/> : <Lightbulb className="mr-2" />}
              Get a Clue
            </Button>
          )}
          {isSubmitted && (
            <Button onClick={handleNextWord}>Next Word <ArrowRight className="ml-2" /></Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
