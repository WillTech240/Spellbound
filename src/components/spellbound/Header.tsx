import { Sparkles } from 'lucide-react';

export function Header() {
  return (
    <header className="mb-8 text-center">
      <h1 className="font-headline text-5xl md:text-6xl font-bold text-foreground flex items-center justify-center gap-3">
        <Sparkles className="w-10 h-10 text-primary" />
        Spellbound
        <Sparkles className="w-10 h-10 text-primary" />
      </h1>
      <p className="text-muted-foreground mt-2 text-lg">Your magical journey into the world of words!</p>
    </header>
  );
}
