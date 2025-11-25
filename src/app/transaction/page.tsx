'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useNode } from '@/contexts/NodeContext';
import { createTransaction, signTransaction } from '@/lib/api';
import type { Transaction, TransactionRejection } from '@/lib/definitions';
import { Loader2, Send, Key } from 'lucide-react';
import { TransactionRejectionExplainer } from '@/components/TransactionRejectionExplainer';

const formSchema = z.object({
  sender: z.string().min(1, 'Sender public key is required.'),
  recipient: z.string().min(1, 'Recipient public key is required.'),
  amount: z.coerce.number().positive('Amount must be a positive number.'),
  privateKey: z.string().min(1, 'Your private key is required to sign.'),
});

type TransactionFormValues = z.infer<typeof formSchema>;

export default function TransactionPage() {
  const [signature, setSignature] = useState<string | null>(null);
  const [isSigning, setIsSigning] = useState(false);
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const [rejectionInfo, setRejectionInfo] = useState<{ transaction: Transaction; reason: string; ruleNumber: number; } | null>(null);
  const [transactionResult, setTransactionResult] = useState<string | null>(null);

  const { toast } = useToast();
  const { selectedNode } = useNode();

  const form = useForm<TransactionFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      sender: '',
      recipient: '',
      amount: 0,
      privateKey: '',
    },
  });

  const handleSign = async (values: TransactionFormValues) => {
    setIsSigning(true);
    setSignature(null);
    setRejectionInfo(null);
    setTransactionResult(null);
    try {
      const payload = {
        sender: values.sender,
        recipient: values.recipient,
        amount: values.amount,
      };
      const response = await signTransaction(selectedNode, values.privateKey, payload);
      setSignature(response.signature);
      toast({
        title: 'Transaction Signed',
        description: 'You can now broadcast the transaction to the network.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Signing Failed',
        description: error.message,
      });
    } finally {
      setIsSigning(false);
    }
  };

  const handleBroadcast = async () => {
    if (!signature) {
      toast({
        variant: 'destructive',
        title: 'Broadcast Failed',
        description: 'You must sign the transaction first.',
      });
      return;
    }
    
    setIsBroadcasting(true);
    setRejectionInfo(null);
    setTransactionResult(null);

    const transaction: Transaction = {
      ...form.getValues(),
      amount: Number(form.getValues().amount),
      signature,
    };

    try {
      const response = await createTransaction(selectedNode, transaction);
      setTransactionResult(`Success! Transaction will be added to Block ${response.next_block_index}.`);
      toast({
        title: 'Transaction Broadcast',
        description: 'Your transaction has been sent to the mempool.',
      });
      form.reset();
      setSignature(null);
    } catch (error: any) {
       try {
        const parsedError: TransactionRejection = JSON.parse(error.message);
        if(parsedError.status === 'rejected') {
          setRejectionInfo({
            transaction,
            reason: parsedError.reason,
            ruleNumber: parsedError.rule_number,
          });
        }
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Broadcast Failed',
          description: error.message || 'An unknown error occurred.',
        });
      }
    } finally {
      setIsBroadcasting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">Create Transaction</h1>
        <p className="text-muted-foreground">
          Fill out the details below, sign with your private key, and broadcast to the network.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New Transaction</CardTitle>
          <CardDescription>All fields are required. The signature is generated on the backend for security.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleSign)} className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="sender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sender Public Key</FormLabel>
                      <FormControl>
                        <Input placeholder="0x..." {...field} className="font-code" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="recipient"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Recipient Public Key</FormLabel>
                      <FormControl>
                        <Input placeholder="0x..." {...field} className="font-code" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Amount</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="privateKey"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Private Key</FormLabel>
                    <FormControl>
                      <Input type="password" placeholder="Keep this secret" {...field} className="font-code" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button type="submit" disabled={isSigning || isBroadcasting} className="flex-1">
                  {isSigning ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Key className="mr-2 h-4 w-4" />}
                  Sign Transaction
                </Button>
                <Button onClick={handleBroadcast} disabled={!signature || isBroadcasting || isSigning} className="flex-1 bg-accent hover:bg-accent/90 text-accent-foreground">
                  {isBroadcasting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
                  Broadcast Transaction
                </Button>
              </div>
            </form>
          </Form>

          {signature && (
            <div className="mt-6 space-y-2 pt-4 border-t">
              <h3 className="font-semibold">Transaction Signature:</h3>
              <p className="font-code text-sm break-all p-4 bg-muted rounded-md">{signature}</p>
            </div>
          )}

          {rejectionInfo && (
            <div className="mt-6">
              <TransactionRejectionExplainer 
                transaction={rejectionInfo.transaction}
                rejectionReason={rejectionInfo.reason}
                ruleNumber={rejectionInfo.ruleNumber}
              />
            </div>
          )}

          {transactionResult && (
            <div className="mt-6 p-4 bg-green-900/50 text-green-200 border border-green-700 rounded-md">
                <p>{transactionResult}</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
