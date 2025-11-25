'use client';

import { useEffect, useState } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { useNode } from '@/contexts/NodeContext';
import { getChain } from '@/lib/api';
import type { Block, Transaction } from '@/lib/definitions';
import { RefreshCw, Blocks, Hash, Clock, FileText, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { CopyButton } from '@/components/CopyButton';

export default function ExplorerPage() {
  const [chain, setChain] = useState<Block[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { selectedNode } = useNode();

  const fetchChain = async () => {
    setIsLoading(true);
    try {
      const response = await getChain(selectedNode);
      // The API returns blocks in ascending order, reverse for display
      setChain(response.chain.slice().reverse());
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Failed to Fetch Chain',
        description: error.message,
      });
      setChain([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedNode) {
      fetchChain();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedNode]);

  const DetailRow = ({ label, value, isHash = false }: { label: React.ReactNode; value: string; isHash?: boolean }) => (
    <div className="flex items-center justify-between py-2 border-b border-dashed">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">{label}</div>
      <div className="flex items-center gap-2">
        <span className={`font-code text-sm ${isHash ? 'truncate' : ''}`}>{value}</span>
        {isHash && <CopyButton textToCopy={value} />}
      </div>
    </div>
  );

  const TransactionItem = ({ tx, idx }: { tx: Transaction; idx: number }) => (
    <div className="p-3 bg-muted/50 rounded-lg space-y-2">
      <div className="flex justify-between items-center">
        <h4 className="font-semibold text-sm">Transaction {idx + 1}</h4>
        {tx.sender === '0' && <span className="text-xs font-medium bg-primary/20 text-primary px-2 py-1 rounded-full">Mining Reward</span>}
      </div>
      <div className="font-code text-xs space-y-1">
        <div className="flex items-center gap-2">
            <span className="text-muted-foreground w-20 shrink-0">Sender:</span>
            <p className="truncate">{tx.sender}</p>
            <CopyButton textToCopy={tx.sender} className="h-5 w-5 ml-auto" />
        </div>
        <div className="flex items-center justify-center text-muted-foreground">
            <ArrowRight className="h-3 w-3" />
        </div>
        <div className="flex items-center gap-2">
            <span className="text-muted-foreground w-20 shrink-0">Recipient:</span>
            <p className="truncate">{tx.recipient}</p>
            <CopyButton textToCopy={tx.recipient} className="h-5 w-5 ml-auto" />
        </div>
        <div className="flex items-center gap-2 pt-1">
            <span className="text-muted-foreground w-20 shrink-0">Amount:</span>
            <p className="font-semibold">{tx.amount}</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">Ledger Explorer</h1>
          <p className="text-muted-foreground">View all blocks in the blockchain of the selected node.</p>
        </div>
        <Button onClick={fetchChain} disabled={isLoading}>
          <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Blockchain</CardTitle>
          <CardDescription>A total of {chain.length} blocks found. The latest block is shown first.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : chain.length > 0 ? (
            <Accordion type="single" collapsible className="w-full">
              {chain.map((block) => (
                <AccordionItem value={`item-${block.index}`} key={block.index}>
                  <AccordionTrigger className="hover:no-underline">
                    <div className="flex items-center gap-4">
                      <Blocks className="h-5 w-5 text-primary" />
                      <div className="text-left">
                        <p className="font-semibold">Block #{block.index}</p>
                        <p className="text-xs text-muted-foreground font-normal">
                          {block.transactions.length} transaction(s)
                        </p>
                      </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="p-4 space-y-4 bg-muted/20">
                    <DetailRow label={<><Clock className="h-4 w-4" /> Timestamp</>} value={format(new Date(block.timestamp * 1000), "PPpp")} />
                    <DetailRow label={<><FileText className="h-4 w-4" /> Proof</>} value={String(block.proof)} />
                    <DetailRow label={<><Hash className="h-4 w-4" /> Hash</>} value={block.hash} isHash />
                    <DetailRow label={<><Hash className="h-4 w-4" /> Previous Hash</>} value={block.previous_hash} isHash />
                    
                    <div>
                      <h3 className="font-semibold mb-2">Transactions</h3>
                      <div className="space-y-2">
                        {block.transactions.length > 0 ? (
                          block.transactions.map((tx, idx) => <TransactionItem tx={tx} idx={idx} key={idx} />)
                        ) : (
                          <p className="text-sm text-muted-foreground">No transactions in this block.</p>
                        )}
                      </div>
                    </div>

                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <p className="text-center text-muted-foreground py-8">No blocks found in the chain.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
