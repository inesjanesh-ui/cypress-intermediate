export enum TransactionType {
  Credit = 'Credit',
  Debit = 'Debit',
}

export interface Transaction {
  date: string;
  amount: number;
  deposit?: boolean; // Optional, mutually exclusive with withdrawl
  withdrawl?: boolean; // Optional, mutually exclusive with deposit
  success: boolean;
  type: TransactionType;
}

export interface Transactions {
  [userId: string]: {
    [accountNo: string]: Transaction[];
  };
}

export interface AddTransactionInput {
  userId: number;
  accountNo: number;
  amount: number;
  deposit?: boolean;
  withdrawl?: boolean;
  type: TransactionType;
}
