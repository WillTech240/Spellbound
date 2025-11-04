'use server';
/**
 * @fileOverview Generates a definition for a word using AI.
 *
 * - generateWordDefinition - A function that generates a definition for a given word.
 * - WordDefinitionInput - The input type for the generateWordDefinition function.
 * - WordDefinitionOutput - The return type for the generateWordDefinition function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const WordDefinitionInputSchema = z.object({
  word: z.string().describe('The word for which to generate a definition.'),
});
export type WordDefinitionInput = z.infer<typeof WordDefinitionInputSchema>;

const WordDefinitionOutputSchema = z.object({
  definition: z.string().describe('A simple definition for the word.'),
});
export type WordDefinitionOutput = z.infer<typeof WordDefinitionOutputSchema>;

export async function generateWordDefinition(
  input: WordDefinitionInput
): Promise<WordDefinitionOutput> {
  return getWordDefinitionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWordDefinitionPrompt',
  input: {schema: WordDefinitionInputSchema},
  output: {schema: WordDefinitionOutputSchema},
  prompt: `You are a helpful assistant for students learning to spell.

  Provide a short, simple, and easy-to-understand definition for the following word:
  "{{word}}"
  
  The definition should be suitable for a young student.`,
});

const getWordDefinitionFlow = ai.defineFlow(
  {
    name: 'getWordDefinitionFlow',
    inputSchema: WordDefinitionInputSchema,
    outputSchema: WordDefinitionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
