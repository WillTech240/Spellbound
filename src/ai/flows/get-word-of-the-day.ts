'use server';
/**
 * @fileOverview Generates a "Word of the Day" using AI.
 *
 * - generateWordOfTheDay - A function that returns a word of the day with its definition, example, and origin.
 * - WordOfTheDayOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WordOfTheDayOutputSchema = z.object({
  word: z.string().describe('The word of the day.'),
  definition: z.string().describe('The primary definition of the word.'),
  example: z.string().describe('A sentence that uses the word in context.'),
  origin: z.string().describe('The etymology or origin of the word.'),
});
export type WordOfTheDayOutput = z.infer<typeof WordOfTheDayOutputSchema>;

export async function generateWordOfTheDay(): Promise<WordOfTheDayOutput> {
  return getWordOfTheDayFlow();
}

const prompt = ai.definePrompt({
  name: 'getWordOfTheDayPrompt',
  output: {schema: WordOfTheDayOutputSchema},
  prompt: `You are an expert lexicographer running a "Word of the Day" feature for students.

  Provide a "Word of the Day" that is interesting and educational for a young student.

  For the word you choose, provide the following information:
  1.  **Word**: The word itself.
  2.  **Definition**: A clear and easy-to-understand definition.
  3.  **Example**: A single, simple sentence showing how the word is used.
  4.  **Origin**: A brief, interesting explanation of the word's etymology.`,
});

const getWordOfTheDayFlow = ai.defineFlow(
  {
    name: 'getWordOfTheDayFlow',
    outputSchema: WordOfTheDayOutputSchema,
  },
  async () => {
    const {output} = await prompt();
    return output!;
  }
);
