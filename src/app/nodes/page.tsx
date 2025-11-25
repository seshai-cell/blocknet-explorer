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
import { registerNodes, resolveConsensus } from '@/lib/api';
import { GitMerge, Loader2, Plus } from 'lucide-react';

const formSchema = z.object({
  nodes: z.string().min(1, 'Node address is required.').transform(val => val.split(',').map(s => s.trim()).filter(Boolean)),
});

export default function NodesPage() {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const { toast } = useToast();
  const { selectedNode, nodes: peerNodes, addNode } = useNode();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { nodes: [] },
  });

  const handleRegisterNodes = async (values: z.infer<typeof formSchema>) => {
    setIsRegistering(true);
    try {
      const response = await registerNodes(selectedNode, values.nodes);
      values.nodes.forEach(node => addNode(node));
      toast({
        title: 'Nodes Registered',
        description: response.message,
      });
      form.reset();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Registration Failed',
        description: error.message,
      });
    } finally {
      setIsRegistering(false);
    }
  };
  
  const handleResolveConsensus = async () => {
    setIsResolving(true);
    try {
      const response = await resolveConsensus(selectedNode);
      toast({
        title: 'Consensus Resolved',
        description: response.message,
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Resolution Failed',
        description: error.message,
      });
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">Node Management</h1>
        <p className="text-muted-foreground">
          Manage the network by registering peer nodes and resolving chain conflicts.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Register New Nodes</CardTitle>
            <CardDescription>Add new nodes to the network. Use comma-separated addresses.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(handleRegisterNodes)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="nodes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Node Addresses</FormLabel>
                      <FormControl>
                        <Input placeholder="http://localhost:5004, http://localhost:5005" {...field} onChange={e => field.onChange(e.target.value)} value={Array.isArray(field.value) ? field.value.join(', ') : ''} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isRegistering}>
                  {isRegistering ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                  Register
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Network Peers & Consensus</CardTitle>
            <CardDescription>View all known peers and resolve chain discrepancies.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold text-sm mb-2">Known Nodes:</h3>
              <div className="space-y-2 rounded-md border p-4 max-h-40 overflow-y-auto">
                {peerNodes.map((node, i) => (
                  <p key={i} className="font-mono text-sm">{node}</p>
                ))}
              </div>
            </div>
            <Button onClick={handleResolveConsensus} disabled={isResolving} className="w-full">
              {isResolving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <GitMerge className="mr-2 h-4 w-4" />}
              Resolve Conflicts
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
