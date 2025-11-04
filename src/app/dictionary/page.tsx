'use client';

import { useState, useMemo } from 'react';
import { Header } from '@/components/spellbound/Header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { wordsByDifficulty, type Difficulty } from '@/lib/words';
import { Volume2, Loader2, Lightbulb, BookUser, MessageSquareQuote, History, Wand2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useSpeechSynthesis } from '@/hooks/use-speech-synthesis';
import { generateWordDefinition } from '@/ai/flows/get-word-definition';
import { generateDictionaryEntry, type DictionaryEntryOutput } from '@/ai/flows/get-dictionary-entry';
import { useToast } from '@/hooks/use-toast';
import { useUser } from '@/firebase';
import { useRouter } from 'next/navigation';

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

function AiDictionary() {
  const [word, setWord] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DictionaryEntryOutput | null>(null);
  const { toast } = useToast();
  const { speak } = useSpeechSynthesis();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!word.trim()) {
      toast({ title: 'Please enter a word.' });
      return;
    }
    
    setIsLoading(true);
    setResult(null);
    try {
      const entry = await generateDictionaryEntry({ word: word.trim().toLowerCase() });
      setResult(entry);
    } catch (error) {
      console.error('Error getting dictionary entry:', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Could not fetch an entry for this word. Please try again.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
     <Card className="mb-8 bg-primary/10 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2"><Wand2 /> AI Dictionary</CardTitle>
        <CardDescription>Look up any word in the world to learn its meaning, usage, and origin.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSearch} className="flex items-center gap-2 mb-6">
          <Input 
            placeholder="e.g., 'serendipity'" 
            value={word}
            onChange={(e) => setWord(e.target.value)}
            className="text-base"
          />
          <Button type="submit" disabled={isLoading}>
            {isLoading ? <Loader2 className="animate-spin" /> : 'Search'}
          </Button>
        </form>

        {isLoading && (
          <div className="flex items-center justify-center p-8 gap-2 text-muted-foreground">
            <Loader2 className="animate-spin" /> Looking up "{word}"...
          </div>
        )}

        {result && (
          <div className="space-y-4 text-left">
             <div className="flex justify-between items-center">
              <h3 className="text-2xl font-bold text-primary">{word}</h3>
              <Button onClick={() => speak({text: word})} variant="outline" size="icon">
                <Volume2 />
              </Button>
            </div>
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-1"><BookUser/> Definition</h4>
                <p className="text-muted-foreground">{result.definition}</p>
              </div>
               <div>
                <h4 className="font-semibold flex items-center gap-2 mb-1"><MessageSquareQuote /> Example</h4>
                <p className="text-muted-foreground italic">"{result.example}"</p>
              </div>
               <div>
                <h4 className="font-semibold flex items-center gap-2 mb-1"><History /> Origin</h4>
                <p className="text-muted-foreground">{result.origin}</p>
              </div>
            </div>
          </div>
        )}

      </CardContent>
    </Card>
  )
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
        <AiDictionary />
        <Card>
          <CardHeader>
            <CardTitle>Game Word List</CardTitle>
            <CardDescription>Explore all the words from the game, learn their meanings, and practice pronunciation.</CardDescription>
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
