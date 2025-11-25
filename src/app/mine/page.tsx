'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useNode } from '@/contexts/NodeContext';
import { mineBlock } from '@/lib/api';
import type { Block } from '@/lib/definitions';
import { Loader2, Pickaxe } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { format } from 'date-fns';

export default function MinePage() {
  const [minedBlock, setMinedBlock] = useState<Block | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [timeTaken, setTimeTaken] = useState<number | null>(null);
  const { toast } = useToast();
  const { selectedNode } = useNode();

  const handleMineBlock = async () => {
    setIsLoading(true);
    setMinedBlock(null);
    setTimeTaken(null);
    const startTime = Date.now();

    try {
      const response = await mineBlock(selectedNode);
      const endTime = Date.now();
      setTimeTaken(endTime - startTime);
      setMinedBlock(response.block);
      toast({
        title: 'Block Mined!',
        description: `Block #${response.block.index} was successfully added to the chain.`,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Mining Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const DetailItem = ({ label, value }: { label: string; value: string | number }) => (
    <div className="flex justify-between items-center text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-mono text-right break-all">{value}</span>
    </div>
  );

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">Mine a New Block</h1>
        <p className="text-muted-foreground">
          Execute the proof-of-work algorithm on the selected node to mine the next block.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Mining Control</CardTitle>
          <CardDescription>
            Clicking "Start Mining" will reward you and include all pending transactions in a new block.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button onClick={handleMineBlock} disabled={isLoading} className="w-full md:w-auto">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mining...
              </>
            ) : (
              <>
                <Pickaxe className="mr-2 h-4 w-4" />
                Start Mining
              </>
            )}
          </Button>

          {minedBlock && (
            <Card className="mt-6 bg-card/50">
                <CardHeader>
                    <CardTitle>Block #{minedBlock.index} Mined</CardTitle>
                    {timeTaken !== null && (
                         <CardDescription>Mined in {timeTaken} ms.</CardDescription>
                    )}
                </CardHeader>
                <CardContent className="space-y-4">
                    <DetailItem label="Timestamp" value={format(new Date(minedBlock.timestamp * 1000), "PPpp")} />
                    <DetailItem label="Proof" value={minedBlock.proof} />
                    <DetailItem label="Hash" value={minedBlock.hash} />
                    <DetailItem label="Previous Hash" value={minedBlock.previous_hash} />
                    
                    <div>
                        <h4 className="text-sm font-semibold mb-2">Transactions ({minedBlock.transactions.length})</h4>
                        <ScrollArea className="h-40 w-full rounded-md border p-4 font-mono text-xs">
                           {minedBlock.transactions.map((tx, idx) => (
                             <div key={idx} className="mb-2 p-2 bg-background/50 rounded">
                               <p><strong>From:</strong> {tx.sender === '0' ? 'MINING REWARD' : tx.sender}</p>
                               <p><strong>To:</strong> {tx.recipient}</p>
                               <p><strong>Amount:</strong> {tx.amount}</p>
                             </div>
                           ))}
                        </ScrollArea>
                    </div>
                </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
