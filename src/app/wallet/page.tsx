'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useNode } from '@/contexts/NodeContext';
import { generateWallet } from '@/lib/api';
import type { Wallet } from '@/lib/definitions';
import { CopyButton } from '@/components/CopyButton';
import { Download, Loader2 } from 'lucide-react';

export default function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { selectedNode } = useNode();

  const handleGenerateWallet = async () => {
    setIsLoading(true);
    try {
      const newWallet = await generateWallet(selectedNode);
      setWallet(newWallet);
      toast({
        title: 'Wallet Generated',
        description: 'Your new wallet has been successfully created.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: error.message,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadPrivateKey = () => {
    if (!wallet) return;
    const element = document.createElement('a');
    const file = new Blob([wallet.private_key], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = 'private_key.txt';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const KeyDisplay = ({ label, value }: { label: string; value: string }) => (
    <div className="space-y-2">
      <Label htmlFor={label.toLowerCase().replace(' ', '-')}>{label}</Label>
      <div className="flex items-center gap-2">
        <Input
          id={label.toLowerCase().replace(' ', '-')}
          type="text"
          value={value}
          readOnly
          className="font-code text-sm"
        />
        <CopyButton textToCopy={value} />
      </div>
    </div>
  );

  return (
    <div className="container mx-auto max-w-4xl space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline">Wallet Generator</h1>
        <p className="text-muted-foreground">
          Create a new secure wallet. Keys are generated on the selected node and are not stored here.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Wallet</CardTitle>
          <CardDescription>
            Click the button below to generate a new wallet. Make sure to save your private key securely.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Button onClick={handleGenerateWallet} disabled={isLoading} className="w-full md:w-auto">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate New Wallet'
            )}
          </Button>

          {wallet && (
            <div className="space-y-4 pt-4 border-t">
                <KeyDisplay label="Address (Public Key)" value={wallet.address} />
                <div className="space-y-2">
                    <Label htmlFor="private-key">Private Key (Keep this secret!)</Label>
                    <div className="flex items-center gap-2">
                        <Input
                          id="private-key"
                          type="password"
                          value={wallet.private_key}
                          readOnly
                          className="font-code text-sm"
                        />
                        <CopyButton textToCopy={wallet.private_key} />
                        <Button variant="outline" size="icon" onClick={handleDownloadPrivateKey}>
                            <Download className="h-4 w-4" />
                            <span className="sr-only">Download Private Key</span>
                        </Button>
                    </div>
                </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
