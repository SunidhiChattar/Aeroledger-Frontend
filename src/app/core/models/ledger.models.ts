export type TransactionStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'FAILED'
  | 'REVERSED';

export interface LedgerTransaction {
  id: string;
  senderWalletId: string;
  receiverWalletId: string;
  amount: string;
  currency: string;
  status: TransactionStatus;
  createdAt: string;
}

export interface MarketTicker {
  symbol: string;
  price: number;
  currency: string;
  timestamp: number;
}

export interface PortfolioSnapshot {
  totalValue: number;
  currency: string;
  transactions: LedgerTransaction[];
}
