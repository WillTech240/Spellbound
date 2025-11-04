
"use client";

import { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, ArrowRight, Lightbulb, Loader2, Volume2 } from 'lucide-react';
import { createBlanks, wordsByDifficulty } from '@/lib/words';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { generateFillInBlanksClue } from '@/ai/flows/fill-in-blanks-clue';
import { cn } from '@/lib/utils';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { useFirestore, useUser } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { LevelCompleteCard } from './LevelCompleteCard';

type Difficulty = 'easy' | 'medium' | 'hard';

type FillInTheBlanksGameProps = {
  words: string[];
  level: number;
  difficulty: Difficulty;
  onExit: () => void;
  onComplete: (score: number) => void;
  onCategoryComplete: (score: number) => void;
};

export function FillInTheBlanksGame({ words, level, difficulty, onExit, onComplete, onCategoryComplete }: FillInTheBlanksGameProps) {
  const { toast } = useToast();
  const { speak, isSupported } = useSpeechSynthesis();
  const shuffledWords = useMemo(() => [...words].sort(() => 0.5 - Math.random()), [words]);

  const { user } = useUser();
  const firestore = useFirestore();
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [wordWithBlanks, setWordWithBlanks] = useState<(string | null)[]>([]);
  const [userInputs, setUserInputs] = useState<string[]>([]);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [clue, setClue] = useState<string | null>(null);
  const [isClueLoading, setIsClueLoading] = useState(false);
  const [clueUsed, setClueUsed] = useState(false);
  const [score, setScore] = useState(0);
  const [isLevelComplete, setIsLevelComplete] = useState(false);


  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const currentWord = shuffledWords[currentIndex];
  const blankIndices = useMemo(() => wordWithBlanks.flatMap((char, index) => (char === null ? [index] : [])), [wordWithBlanks]);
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
    const newWordWithBlanks = createBlanks(currentWord, difficulty);
    setWordWithBlanks(newWordWithBlanks);
    setUserInputs(new Array(newWordWithBlanks.length).fill(''));
    setIsSubmitted(false);
    setIsCorrect(false);
    setClue(null);
    setClueUsed(false);
    inputRefs.current = [];
    if (currentWord) {
      setTimeout(() => {
        speak({ text: currentWord });
        inputRefs.current.find(ref => ref)?.focus();
      }, 200);
    }
  }, [currentIndex, currentWord, difficulty, speak]);

  const handlePronounce = () => {
    speak({ text: currentWord });
  };

  const handleInputChange = (index: number, value: string) => {
    const newInputs = [...userInputs];
    newInputs[index] = value.slice(-1).toLowerCase();
    setUserInputs(newInputs);

    if (value) {
      const nextBlankIndex = blankIndices.find(i => i > index);
      if (nextBlankIndex !== undefined) {
        inputRefs.current[nextBlankIndex]?.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace' && !userInputs[index]) {
      const prevBlankIndex = [...blankIndices].reverse().find(i => i < index);
      if (prevBlankIndex !== undefined) {
        inputRefs.current[prevBlankIndex]?.focus();
      }
    }
  };
  
  const handleSubmit = async () => {
    const filledWord = wordWithBlanks.map((char, index) => char ?? userInputs[index]).join('');
    const correct = filledWord === currentWord;
    setIsCorrect(correct);
    setIsSubmitted(true);
    if(correct) {
      setScore(s => s + 1);
    }

    if (user && firestore) {
      try {
        const attemptsRef = collection(firestore, 'users', user.uid, 'fillInBlankAttempts');
        await addDoc(attemptsRef, {
          word: currentWord,
          attemptedAnswer: filledWord,
          isCorrect: correct,
          timestamp: serverTimestamp(),
          clueUsed: clueUsed,
          level: level,
          difficulty: difficulty,
        });
      } catch (error) {
        console.error("Error saving fill-in-the-blank attempt:", error);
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
    setClueUsed(true);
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
    <Card className="w-full max-w-2xl text-center">
      <CardHeader>
        <CardTitle className="font-headline text-3xl">Fill in the Blanks - Level {level}</CardTitle>
        <CardDescription>Complete the word by typing the missing letters. ({currentIndex + 1} of {shuffledWords.length})</CardDescription>
        <Progress value={((currentIndex + 1) / shuffledWords.length) * 100} className="mt-2" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-center items-center gap-2" aria-label={`Word to spell: ${currentWord.replace(/[a-z]/g, '_')}`}>
          {wordWithBlanks.map((char, index) => {
            if (char === null) {
              return (
                <input
                  key={index}
                  ref={el => (inputRefs.current[index] = el)}
                  type="text"
                  maxLength={1}
                  value={userInputs[index] || ''}
                  onChange={e => handleInputChange(index, e.target.value)}
                  onKeyDown={e => handleKeyDown(e, index)}
                  disabled={isSubmitted}
                  className={cn(
                    "w-12 h-14 text-center text-3xl font-bold rounded-md border-2 bg-background transition-colors focus:outline-none focus:ring-2 focus:ring-ring",
                    isSubmitted && (wordWithBlanks.map((c, i) => c ?? userInputs[i]).join('')[index] === currentWord[index] ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600')
                  )}
                  aria-label={`Letter ${blankIndices.indexOf(index) + 1} of ${blankIndices.length}`}
                />
              );
            }
            return (
              <span key={index} className="w-12 h-14 flex items-center justify-center text-3xl font-bold text-foreground">
                {char}
              </span>
            );
          })}
           <Button onClick={handlePronounce} variant="outline" size="icon" className="ml-4">
              <Volume2 />
              <span className="sr-only">Pronounce the word</span>
            </Button>
        </div>
        {isSubmitted && (
          <Alert variant={isCorrect ? 'default' : 'destructive'} className={cn(isCorrect ? "bg-green-100/80 dark:bg-green-900/30 border-green-500/50" : "")}>
            <AlertTitle className="font-bold">{isCorrect ? 'Correct!' : 'Not quite...'}</AlertTitle>
            {!isCorrect && <AlertDescription>The correct word was: <strong className="font-bold">{currentWord}</strong></AlertDescription>}
          </Alert>
        )}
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
          {isSubmitted ? (
            <Button onClick={handleNextWord}>Next Word <ArrowRight className="ml-2" /></Button>
          ) : (
            <Button onClick={handleSubmit}>Check Answer</Button>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
