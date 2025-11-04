'use server';
/**
 * @fileOverview Generates a full dictionary entry for a word using AI.
 *
 * - generateDictionaryEntry - A function that gets the definition, an example sentence, and origin for a word.
 * - DictionaryEntryInput - The input type for the function.
 * - DictionaryEntryOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DictionaryEntryInputSchema = z.object({
  word: z.string().describe('The word to look up in the dictionary.'),
});
export type DictionaryEntryInput = z.infer<typeof DictionaryEntryInputSchema>;

const DictionaryEntryOutputSchema = z.object({
  definition: z.string().describe('The primary definition of the word.'),
  example: z
    .string()
    .describe('A sentence that uses the word in context.'),
  origin: z.string().describe('The etymology or origin of the word.'),
});
export type DictionaryEntryOutput = z.infer<typeof DictionaryEntryOutputSchema>;

export async function generateDictionaryEntry(
  input: DictionaryEntryInput
): Promise<DictionaryEntryOutput> {
  return getDictionaryEntryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getDictionaryEntryPrompt',
  input: {schema: DictionaryEntryInputSchema},
  output: {schema: DictionaryEntryOutputSchema},
  prompt: `You are an expert lexicographer running a dictionary for students.

  For the given word, "{{word}}", provide the following information:
  1.  **Definition**: A clear and easy-to-understand definition.
  2.  **Example**: A single, simple sentence showing how the word is used.
  3.  **Origin**: A brief explanation of the word's etymology.`,
});

const getDictionaryEntryFlow = ai.defineFlow(
  {
    name: 'getDictionaryEntryFlow',
    inputSchema: DictionaryEntryInputSchema,
    outputSchema: DictionaryEntryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
