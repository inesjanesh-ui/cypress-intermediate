export interface Account {
  accountNo: number;
  currency: string;
  userId: number;
  date: string;
  amount: number;
}

export interface Accounts {
  [key: string]: Account;
}
