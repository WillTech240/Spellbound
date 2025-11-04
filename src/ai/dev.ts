'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/fill-in-blanks-clue.ts';
import '@/ai/flows/get-word-definition.ts';
