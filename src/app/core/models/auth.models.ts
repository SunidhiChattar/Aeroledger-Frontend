export interface AuthUser {
  id: string;
  email: string;
  role: string;
  kycStatus: string;
}

export interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

export interface Wallet {
  id: string;
  userId: string;
  currency: string;
  balance: string;
  createdAt: string;
  updatedAt: string;
}

export interface PortfolioSummary {
  totalWallets: number;
  balances: Wallet[];
  totalUsdEstimate: number;
}
