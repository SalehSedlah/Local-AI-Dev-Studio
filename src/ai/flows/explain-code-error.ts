'use server';

/**
 * @fileOverview A code error explanation AI agent.
 *
 * - explainCodeError - A function that handles the code error explanation process.
 * - ExplainCodeErrorInput - The input type for the explainCodeError function.
 * - ExplainCodeErrorOutput - The return type for the explainCodeError function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainCodeErrorInputSchema = z.object({
  codeError: z.string().describe('The code error message to explain.'),
});
export type ExplainCodeErrorInput = z.infer<typeof ExplainCodeErrorInputSchema>;

const ExplainCodeErrorOutputSchema = z.object({
  explanation: z.string().describe('The explanation of the code error.'),
  suggestedFixes: z.string().describe('The suggested fixes for the code error.'),
});
export type ExplainCodeErrorOutput = z.infer<typeof ExplainCodeErrorOutputSchema>;

export async function explainCodeError(input: ExplainCodeErrorInput): Promise<ExplainCodeErrorOutput> {
  return explainCodeErrorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainCodeErrorPrompt',
  input: {schema: ExplainCodeErrorInputSchema},
  output: {schema: ExplainCodeErrorOutputSchema},
  prompt: `You are an expert software developer specializing in debugging code.

You will be provided with a code error message. You will explain the error message in a way that is easy to understand, and you will suggest fixes for the error.

Error message: {{{codeError}}}`,
});

const explainCodeErrorFlow = ai.defineFlow(
  {
    name: 'explainCodeErrorFlow',
    inputSchema: ExplainCodeErrorInputSchema,
    outputSchema: ExplainCodeErrorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
