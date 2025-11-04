'use client';

import { AuthForm } from '@/components/spellbound/AuthForm';
import { Header } from '@/components/spellbound/Header';

export default function LoginPage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4 bg-background">
      <Header />
      <AuthForm mode="login" />
    </main>
  );
}
