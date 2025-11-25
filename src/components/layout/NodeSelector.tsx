'use client';

import { useNode } from '@/contexts/NodeContext';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Server } from 'lucide-react';

export function NodeSelector() {
  const { nodes, selectedNode, setSelectedNode } = useNode();

  return (
    <div className="flex items-center gap-2">
      <Server className="h-5 w-5 text-muted-foreground" />
      <Select value={selectedNode} onValueChange={setSelectedNode}>
        <SelectTrigger className="w-[180px]">
          <SelectValue placeholder="Select a node" />
        </SelectTrigger>
        <SelectContent>
          {nodes.map((node) => (
            <SelectItem key={node} value={node}>
              {node.replace('http://', '')}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
