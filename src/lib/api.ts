import type {
  Wallet,
  Transaction,
  ChainResponse,
  MineResponse,
  NewTransactionResponse,
  RegisterNodeResponse,
  ConsensusResponse,
  TransactionPayload,
  SignatureResponse,
} from './definitions';

async function fetchApi<T>(url: string, options: RequestInit = {}): Promise<T> {
  try {
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      let errorBody;
      try {
        errorBody = await response.json();
      } catch (e) {
        errorBody = { message: 'An unknown error occurred.' };
      }
      throw new Error(errorBody.reason || errorBody.message || `HTTP error! status: ${response.status}`);
    }
    return response.json();
  } catch (error: any) {
    console.error('API call failed:', error);
    throw new Error(error.message || 'Network request failed');
  }
}

export async function generateWallet(nodeUrl: string): Promise<Wallet> {
  return fetchApi<Wallet>(`${nodeUrl}/wallet/new`, { method: 'GET' });
}

export async function signTransaction(
  nodeUrl: string,
  privateKey: string,
  payload: TransactionPayload
): Promise<SignatureResponse> {
  return fetchApi<SignatureResponse>(`${nodeUrl}/wallet/sign`, {
    method: 'POST',
    body: JSON.stringify({
      private_key: privateKey,
      message: payload,
    }),
  });
}

export async function createTransaction(nodeUrl: string, transaction: Transaction): Promise<NewTransactionResponse> {
  return fetchApi<NewTransactionResponse>(`${nodeUrl}/transactions/new`, {
    method: 'POST',
    body: JSON.stringify(transaction),
  });
}

export async function mineBlock(nodeUrl: string): Promise<MineResponse> {
  return fetchApi<MineResponse>(`${nodeUrl}/mine`, { method: 'GET' });
}

export async function getChain(nodeUrl: string): Promise<ChainResponse> {
  return fetchApi<ChainResponse>(`${nodeUrl}/chain`, { method: 'GET' });
}

export async function registerNodes(nodeUrl: string, nodes: string[]): Promise<RegisterNodeResponse> {
  return fetchApi<RegisterNodeResponse>(`${nodeUrl}/nodes/register`, {
    method: 'POST',
    body: JSON.stringify({ nodes }),
  });
}

export async function resolveConsensus(nodeUrl: string): Promise<ConsensusResponse> {
  return fetchApi<ConsensusResponse>(`${nodeUrl}/nodes/resolve`, { method: 'GET' });
}
