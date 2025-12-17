/// <reference types="cypress" />

/**
 * Type definitions for the Cypress test project
 */

export interface GraphQLRequestOptions {
  query: string;
  variables?: Record<string, any>;
}

export interface GraphQLResponse<T = any> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
  }>;
}

export interface User {
  id: number;
  fName: string;
  lName: string;
  postCd: string;
  date?: string;
  accountNo?: number[];
}

export interface Account {
  accountNo: number;
  userId: number;
  currency: string;
  amount: number;
  date?: string;
}

export interface Transaction {
  date: string;
  amount: number;
  deposit?: boolean;
  withdrawl?: boolean;
  success: boolean;
  type: string;
}

export interface AddUserResponse {
  addUser: User;
}

export interface AddAccountResponse {
  addAccount: Account;
}

export interface GetUserResponse {
  user: User;
}

export interface GetTransactionsResponse {
  transactions: Array<{
    userId: string;
    accounts: Array<{
      accountNo: string;
      transactions: Transaction[];
    }>;
  }>;
}

export interface LocalStorageUser {
  [key: string]: User;
}

export interface LocalStorageAccount {
  [key: string]: Account;
}



