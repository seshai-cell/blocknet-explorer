export type Wallet = {
  private_key: string;
  public_key: string;
  address: string;
};

export type TransactionPayload = {
  sender: string;
  recipient: string;
  amount: number;
};

export type Transaction = TransactionPayload & {
  signature: string;
};

export type Block = {
  index: number;
  timestamp: number;
  transactions: Transaction[];
  proof: number;
  previous_hash: string;
  hash: string;
};

export type ChainResponse = {
  length: number;
  chain: Block[];
};

export type MineResponse = {
  message: string;
  block: Block;
};

export type NewTransactionResponse = {
  message: string;
  next_block_index: number;
};

export type RegisterNodeResponse = {
  message: string;
  total_nodes: string[];
};

export type ConsensusResponse = {
  message: string;
  chain: Block[];
};

export type SignatureResponse = {
  signature: string;
};

export type TransactionRejection = {
  status: 'rejected';
  reason: string;
  rule_number: number;
};
