'use client';

import { useEffect, useState } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal, Lightbulb, Loader2 } from 'lucide-react';
import { explainTransactionRejection } from '@/ai/flows/explain-transaction-rejection';
import type { Transaction } from '@/lib/definitions';

interface ExplainerProps {
  transaction: Transaction | null;
  rejectionReason: string;
  ruleNumber: number;
}

const SMART_CONTRACT_RULES = [
  "Amount must be greater than 0.",
  "Amount cannot exceed the contract limit of 1000.",
  "The transaction signature must be valid.",
  "Sender and recipient addresses cannot be the same.",
];

export function TransactionRejectionExplainer({
  transaction,
  rejectionReason,
  ruleNumber,
}: ExplainerProps) {
  const [explanation, setExplanation] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (transaction && rejectionReason && ruleNumber) {
      const getExplanation = async () => {
        setIsLoading(true);
        try {
          const result = await explainTransactionRejection({
            transaction,
            rules: SMART_CONTRACT_RULES,
            rejectionReason,
            ruleNumber,
          });
          setExplanation(result.explanation);
        } catch (error) {
          console.error('AI explanation failed:', error);
          setExplanation('Could not get an AI-powered explanation. Please refer to the standard reason provided.');
        } finally {
          setIsLoading(false);
        }
      };
      getExplanation();
    }
  }, [transaction, rejectionReason, ruleNumber]);

  return (
    <Alert variant="destructive">
      <Terminal className="h-4 w-4" />
      <AlertTitle>Transaction Rejected</AlertTitle>
      <AlertDescription className="space-y-2">
        <p><strong>Reason:</strong> {rejectionReason}</p>
        <div className="mt-4 p-4 bg-destructive/20 rounded-lg">
          <div className="flex items-center gap-2 font-semibold">
            <Lightbulb className="h-4 w-4" />
            <span>AI Explanation</span>
          </div>
          {isLoading ? (
            <div className="flex items-center gap-2 mt-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Generating explanation...</span>
            </div>
          ) : (
            <p className="mt-2 text-sm">{explanation}</p>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}
