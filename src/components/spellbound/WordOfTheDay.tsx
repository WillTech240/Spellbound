
'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Volume2, BookUser, MessageSquareQuote, History, Gift } from 'lucide-react';
import { generateWordOfTheDay, type WordOfTheDayOutput } from '@/ai/flows/get-word-of-the-day';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { useToast } from '@/hooks/use-toast';

export function WordOfTheDay() {
  const [wordData, setWordData] = useState<WordOfTheDayOutput | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { speak } = useSpeechSynthesis();
  const { toast } = useToast();

  useEffect(() => {
    const fetchWordOfTheDay = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const result = await generateWordOfTheDay();
        setWordData(result);
      } catch (error) {
        console.error('Error fetching Word of the Day:', error);
        setError('Could not fetch the Word of the Day. Please try again later.');
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not fetch the Word of the Day. Please try again later.',
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchWordOfTheDay();
    // We only want to run this once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (isLoading) {
    return (
      <Card className="w-full max-w-md shadow-lg animate-pulse">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Gift /> Word of the Day</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center justify-center h-24">
          <Loader2 className="animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
       <Card className="w-full max-w-md shadow-lg bg-destructive/10 border-destructive/20">
         <CardHeader>
           <CardTitle className="flex items-center gap-2 text-destructive"><Gift /> Word of the Day</CardTitle>
         </CardHeader>
         <CardContent>
            <p className="text-center text-destructive/80">{error}</p>
         </CardContent>
       </Card>
    )
  }

  if (!wordData) {
    return null;
  }

  return (
    <Card className="w-full max-w-md shadow-lg bg-primary/10 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Gift /> Word of the Day</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4 text-left">
        <div className="flex justify-between items-center">
            <h3 className="text-2xl font-bold text-primary">{wordData.word}</h3>
            <Button onClick={() => speak({text: wordData.word})} variant="outline" size="icon">
                <Volume2 />
            </Button>
        </div>
        <div className="space-y-4">
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-1"><BookUser /> Definition</h4>
            <p className="text-muted-foreground">{wordData.definition}</p>
          </div>
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-1"><MessageSquareQuote /> Example</h4>
            <p className="text-muted-foreground italic">"{wordData.example}"</p>
          </div>
          <div>
            <h4 className="font-semibold flex items-center gap-2 mb-1"><History /> Origin</h4>
            <p className="text-muted-foreground">{wordData.origin}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
