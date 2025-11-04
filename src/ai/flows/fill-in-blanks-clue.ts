'use server';
/**
 * @fileOverview Generates a clue for a fill-in-the-blanks exercise using AI.
 *
 * - generateFillInBlanksClue - A function that generates a clue for a given word.
 * - FillInBlanksClueInput - The input type for the generateFillInBlanksClue function.
 * - FillInBlanksClueOutput - The return type for the generateFillInBlanksClue function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FillInBlanksClueInputSchema = z.object({
  word: z.string().describe('The word for which to generate a clue.'),
});
export type FillInBlanksClueInput = z.infer<typeof FillInBlanksClueInputSchema>;

const FillInBlanksClueOutputSchema = z.object({
  clue: z.string().describe('A clue for the word.'),
});
export type FillInBlanksClueOutput = z.infer<typeof FillInBlanksClueOutputSchema>;

export async function generateFillInBlanksClue(
  input: FillInBlanksClueInput
): Promise<FillInBlanksClueOutput> {
  return fillInBlanksClueFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fillInBlanksCluePrompt',
  input: {schema: FillInBlanksClueInputSchema},
  output: {schema: FillInBlanksClueOutputSchema},
  prompt: `You are a helpful assistant for students learning to spell.

  Provide a short, helpful clue for the following word:
  {{word}}`,
});

const fillInBlanksClueFlow = ai.defineFlow(
  {
    name: 'fillInBlanksClueFlow',
    inputSchema: FillInBlanksClueInputSchema,
    outputSchema: FillInBlanksClueOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
