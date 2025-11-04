import { HomePage } from '@/components/spellbound/HomePage';
import { Suspense } from 'react';

export default function Home() {
  return (
    <Suspense>
      <HomePage />
    </Suspense>
  );
}
