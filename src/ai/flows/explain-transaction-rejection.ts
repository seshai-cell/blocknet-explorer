'use server';

/**
 * @fileOverview Explains why a transaction was rejected based on smart contract rules.
 *
 * - explainTransactionRejection - A function that takes a transaction and returns the rejection reason and rule number.
 * - ExplainTransactionRejectionInput - The input type for the explainTransactionRejection function.
 * - ExplainTransactionRejectionOutput - The return type for the explainTransactionRejection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExplainTransactionRejectionInputSchema = z.object({
  transaction: z.any().describe('The transaction object that was rejected.'),
  rules: z.array(z.string()).describe('The list of smart contract rules.'),
  rejectionReason: z.string().describe('The reason why the transaction was rejected.'),
  ruleNumber: z.number().describe('The rule number that was violated.'),
});

export type ExplainTransactionRejectionInput = z.infer<
  typeof ExplainTransactionRejectionInputSchema
>;

const ExplainTransactionRejectionOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of why the transaction was rejected based on the violated rule.'),
});

export type ExplainTransactionRejectionOutput = z.infer<
  typeof ExplainTransactionRejectionOutputSchema
>;

export async function explainTransactionRejection(
  input: ExplainTransactionRejectionInput
): Promise<ExplainTransactionRejectionOutput> {
  return explainTransactionRejectionFlow(input);
}

const explainTransactionRejectionPrompt = ai.definePrompt({
  name: 'explainTransactionRejectionPrompt',
  input: {schema: ExplainTransactionRejectionInputSchema},
  output: {schema: ExplainTransactionRejectionOutputSchema},
  prompt: `You are an expert in blockchain smart contract rules.
  A transaction was rejected, and you need to explain why based on the provided information.

  Transaction:
  {{JSON.stringify transaction}}

  Rejection Reason:
  {{rejectionReason}}

  Rule Number:
  {{ruleNumber}}

  Rules:
  {{#each rules}}
    {{@index}}. {{this}}
  {{/each}}

  Explain in detail why the transaction was rejected, referencing the specific rule and providing context from the transaction data.
  The explanation should be clear and easy to understand for a non-technical user.
  Make sure to mention rule number and the exact reason for rejection.
  The output should be a single paragraph.
  `,
});

const explainTransactionRejectionFlow = ai.defineFlow(
  {
    name: 'explainTransactionRejectionFlow',
    inputSchema: ExplainTransactionRejectionInputSchema,
    outputSchema: ExplainTransactionRejectionOutputSchema,
  },
  async input => {
    const {output} = await explainTransactionRejectionPrompt(input);
    return output!;
  }
);
