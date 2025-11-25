'use client';

import type { ReactNode } from 'react';
import { createContext, useContext, useState, useMemo, useCallback } from 'react';

const DEFAULT_NODES = [
  'http://localhost:5001',
  'http://localhost:5002',
  'http://localhost:5003',
];

type NodeContextType = {
  nodes: string[];
  selectedNode: string;
  setNodes: (nodes: string[]) => void;
  setSelectedNode: (node: string) => void;
  addNode: (node: string) => void;
};

const NodeContext = createContext<NodeContextType | undefined>(undefined);

export function NodeProvider({ children }: { children: ReactNode }) {
  const [nodes, setNodes] = useState<string[]>(DEFAULT_NODES);
  const [selectedNode, setSelectedNode] = useState<string>(DEFAULT_NODES[0]);

  const addNode = useCallback((node: string) => {
    setNodes((prevNodes) => {
      const newSet = new Set([...prevNodes, node]);
      return Array.from(newSet);
    });
  }, []);

  const value = useMemo(
    () => ({
      nodes,
      selectedNode,
      setNodes,
      setSelectedNode,
      addNode,
    }),
    [nodes, selectedNode, addNode]
  );

  return <NodeContext.Provider value={value}>{children}</NodeContext.Provider>;
}

export function useNode() {
  const context = useContext(NodeContext);
  if (context === undefined) {
    throw new Error('useNode must be used within a NodeProvider');
  }
  return context;
}
