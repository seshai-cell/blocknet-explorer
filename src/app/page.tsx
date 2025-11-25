'use client';

import { useEffect, useState } from 'react';
import { useNode } from '@/contexts/NodeContext';
import { getChain } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Blocks, Network, Server, Hourglass } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { selectedNode, nodes: peerNodes } = useNode();
  const [chainLength, setChainLength] = useState(0);
  const [pendingTransactions, setPendingTransactions] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      if (!selectedNode) return;
      setIsLoading(true);
      try {
        const data = await getChain(selectedNode);
        setChainLength(data.length);
        // Assuming the last block contains all transactions, and current_transactions is not on /chain
        // We'll fetch the mempool separately if an endpoint exists, or make an assumption
        // For this demo, let's assume the root of the API shows mempool length.
        const nodeInfo = await fetch(selectedNode).then(res => res.json()).catch(() => ({ current_transactions: [] }));
        setPendingTransactions(nodeInfo.current_transactions?.length || 0);

      } catch (error) {
        console.error('Failed to fetch chain data:', error);
        setChainLength(0);
        setPendingTransactions(0);
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [selectedNode]);

  const StatCard = ({ title, value, icon: Icon, isLoading }: { title: string; value: string | number; icon: React.ElementType; isLoading: boolean; }) => (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <div className="text-2xl font-bold">{value}</div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <div className="container mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Network Dashboard</h1>
        <p className="text-muted-foreground">Live statistics from the selected node.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Selected Node" value={selectedNode.replace('http://', '')} icon={Server} isLoading={!selectedNode} />
        <StatCard title="Total Blocks" value={chainLength} icon={Blocks} isLoading={isLoading} />
        <StatCard title="Peer Nodes" value={peerNodes.length} icon={Network} isLoading={isLoading} />
        <StatCard title="Pending Transactions" value={pendingTransactions} icon={Hourglass} isLoading={isLoading} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Welcome to BlockNet Explorer</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>
            This application is a visual interface for a simulated multi-node blockchain network. You can generate wallets, create and sign transactions, mine new blocks, and see how consensus works across different nodes in real-time.
          </p>
          <p>
            Use the navigation on the left to explore different features. Start by generating a new wallet.
          </p>
          <div className="flex gap-4">
            <Button asChild>
              <Link href="/wallet">Generate Wallet</Link>
            </Button>
            <Button variant="secondary" asChild>
              <Link href="/explorer">Explore Ledger</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
