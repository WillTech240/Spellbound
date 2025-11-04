'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/fill-in-blanks-clue.ts';
import '@/ai/flows/get-word-definition.ts';
import '@/ai/flows/get-dictionary-entry.ts';
import '@/ai/flows/get-word-of-the-day.ts';
