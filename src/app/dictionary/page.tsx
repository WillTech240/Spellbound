'use client';

import { useState, useMemo } from 'react';
import { Header } from '@/components/spellbound/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { wordsByDifficulty, type Difficulty } from '@/lib/words';
import { Volume2, Loader2, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { generateWordDefinition } from '@/ai/flows/get-word-definition';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

type DefinitionsCache = {
  [word: string]: string;
};

function WordDefinition({ word }: { word: string }) {
  const [definition, setDefinition] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { speak } = useSpeechSynthesis();
  const { toast } = useToast();

  const handleFetchDefinition = async () => {
    if (definition) return; // Don't fetch if we already have it

    setIsLoading(true);
    try {
      const result = await generateWordDefinition({ word });
      setDefinition(result.definition);
    } catch (error) {
      console.error('Error getting definition:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch the definition for this word.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AccordionItem value={word}>
      <AccordionTrigger onClick={handleFetchDefinition}>
        <div className="flex items-center gap-4 w-full">
          <Button
            variant="ghost"
            size="icon"
            onClick={(e) => {
              e.stopPropagation();
              speak({ text: word });
            }}
            asChild
          >
            <div><Volume2 /></div>
          </Button>
          <span className="text-lg">{word}</span>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 text-base text-muted-foreground">
        {isLoading && (
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin" /> Fetching definition...
          </div>
        )}
        {definition && (
            <div className="flex items-start gap-3">
                <Lightbulb className="w-5 h-5 text-yellow-500 mt-1" />
                <p>{definition}</p>
            </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}

export default function DictionaryPage() {
    const { user, isUserLoading } = useUser();
    const router = useRouter();
  const allWords = useMemo(() => {
    const difficulties = Object.keys(wordsByDifficulty) as Difficulty[];
    const words: { [key in Difficulty]: string[] } = { easy: [], medium: [], hard: [] };
    difficulties.forEach(diff => {
      // Flatten the array of arrays, create a Set to get unique words, convert back to array, and sort alphabetically
      words[diff] = Array.from(new Set(wordsByDifficulty[diff].flat())).sort();
    });
    return words;
  }, []);

  if (isUserLoading) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
        <Loader2 className="animate-spin" />
        <p>Loading Dictionary...</p>
      </main>
    );
  }

  if (!user) {
    router.push('/login');
    return null;
  }

  return (
    <main className="min-h-screen flex flex-col items-center p-4 bg-background">
      <div className="w-full max-w-4xl mx-auto pt-8">
        <Header />
        <Card>
          <CardHeader>
            <CardTitle>Word Dictionary</CardTitle>
            <CardDescription>Explore all the words, learn their meanings, and practice pronunciation.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="easy">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="easy">Easy</TabsTrigger>
                <TabsTrigger value="medium">Medium</TabsTrigger>
                <TabsTrigger value="hard">Hard</TabsTrigger>
              </TabsList>
              <TabsContent value="easy">
                <Accordion type="single" collapsible className="w-full">
                  {allWords.easy.map(word => <WordDefinition key={word} word={word} />)}
                </Accordion>
              </TabsContent>
              <TabsContent value="medium">
                <Accordion type="single" collapsible className="w-full">
                  {allWords.medium.map(word => <WordDefinition key={word} word={word} />)}
                </Accordion>
              </TabsContent>
              <TabsContent value="hard">
                <Accordion type="single" collapsible className="w-full">
                  {allWords.hard.map(word => <WordDefinition key={word} word={word} />)}
                </Accordion>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
