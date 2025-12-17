import { saveToFile, loadFromFile } from './helpers/utils';
import { Users, User } from './types/User';
import { Accounts, Account } from './types/Account';
import {
  Transactions,
  Transaction,
  TransactionType,
  AddTransactionInput,
} from './types/Transaction';
import usersData from '../data/users.json';
import accountsData from '../data/accounts.json';
import transactionsData from '../data/transactions.json';

let users: Users = usersData as Users;
let accounts: Accounts = accountsData as Accounts;
let transactions: Transactions = transactionsData as Transactions;

// Helpers to save data to file
const saveUsersToFile = () => saveToFile('/data/users.json', users);
const saveAccountsToFile = () => saveToFile('/data/accounts.json', accounts);
const saveTransactionsToFile = () =>
  saveToFile('/data/transactions.json', transactions);

// Helper functions to load data
const loadUsers = (): Users => loadFromFile('/data/users.json') as Users;
const loadAccounts = (): Accounts =>
  loadFromFile('/data/accounts.json') as Accounts;
const loadTransactions = (): Transactions =>
  loadFromFile('/data/transactions.json') as Transactions;

// Define resolvers
export const resolvers = {
  Query: {
    users: () => Object.values(users),
    user: (_: any, { id }: { id: number }) => users[id.toString()],
    accounts: () => Object.values(accounts),
    account: (_: any, { id }: { id: number }) => accounts[id.toString()],

    transactions: () => {
      return Object.entries(transactions).map(
        ([userId, accountTransactions]) => ({
          userId,
          accounts: Object.entries(accountTransactions).map(
            ([accountNo, transactionList]) => ({
              accountNo,
              transactions: transactionList,
            })
          ),
        })
      );
    },
  },

  Mutation: {
    addUser: (
      _: any,
      { fName, lName, postCd, accountNo }: Omit<User, 'id' | 'date'>
    ) => {
      const id = Math.max(...Object.keys(users).map(Number)) + 1;
      const newUser: User = {
        id,
        fName,
        lName,
        postCd,
        accountNo: accountNo || [],
        date: new Date().toISOString(),
      };
      users[id] = newUser;
      saveUsersToFile(); // Persist changes
      return newUser;
    },
    deleteUser: (_: any, { id }: { id: number }) => {
      // Check if the user exists
      const user = users[id.toString()];
      if (!user) return false; // Return false if user does not exist

      // Remove associated accounts for the user
      if (user.accountNo && user.accountNo.length > 0) {
        user.accountNo.forEach((accountNo) => {
          // Delete the account from the accounts object
          delete accounts[accountNo.toString()];

          // Remove transactions related to this account
          const userTransactions = transactions[id.toString()];
          if (userTransactions && userTransactions[accountNo.toString()]) {
            delete userTransactions[accountNo.toString()];

            // If there are no other transactions for the user, remove the user from the transactions object
            if (Object.keys(userTransactions).length === 0) {
              delete transactions[id.toString()];
            }
          }
        });
      }

      // Remove the user from the users object
      delete users[id.toString()];

      // Persist changes
      saveUsersToFile();
      saveAccountsToFile();
      saveTransactionsToFile();

      return true;
    },
    addAccount: (
      _: any,
      { userId, currency }: Omit<Account, 'accountNo' | 'date' | 'amount'>
    ) => {
      const accountNo = Math.max(...Object.keys(accounts).map(Number)) + 1;
      const newAccount: Account = {
        accountNo,
        userId,
        currency,
        amount: 0, // Default amount
        date: new Date().toISOString(),
      };
      accounts[accountNo] = newAccount;

      // Add account to the user's list of accounts
      const user = users[userId.toString()];
      if (user) {
        if (!user.accountNo) {
          user.accountNo = [];
        }
        user.accountNo.push(accountNo);

        console.log(
          `Updated user with account number: ${JSON.stringify(user)}`
        );

        saveUsersToFile(); // Save updated users
        saveAccountsToFile(); // Save updated accounts
      } else {
        throw new Error(`User with ID ${userId} not found.`);
      }

      return newAccount;
    },

    deleteAccount: (_: any, { accountNo }: { accountNo: number }) => {
      const account = accounts[accountNo.toString()];
      if (!account) return false;

      // Get the userId from the account object
      const userId = account.userId;
      const user = users[userId.toString()];

      if (user) {
        // Ensure that the user's account list exists and remove the account from it
        user.accountNo = (user.accountNo || []).filter(
          (accNo) => accNo !== accountNo
        );
        saveUsersToFile();
      }

      // Remove the account from the global accounts object
      delete accounts[accountNo.toString()];
      saveAccountsToFile();

      // Remove transactions related to this account for the user
      const userTransactions = transactions[userId.toString()];
      if (userTransactions && userTransactions[accountNo.toString()]) {
        // Delete all transactions for this account
        delete userTransactions[accountNo.toString()];

        // If the user has no other transactions, remove them from the transactions object
        if (Object.keys(userTransactions).length === 0) {
          delete transactions[userId.toString()];
        }

        // Save updated transactions
        saveTransactionsToFile();
      }

      return true;
    },
    addTransaction: (
      _: any,
      { userId, accountNo, amount, deposit, withdrawl }: AddTransactionInput
    ) => {
      if (deposit && withdrawl) {
        throw new Error(
          'A transaction cannot be both a deposit and a withdrawl.'
        );
      }

      // Find the account for the given accountNo
      const account = accounts[accountNo.toString()];

      if (!account) {
        throw new Error('Account not found');
      }

      // Check if the account belongs to the provided userId
      if (account.userId !== userId) {
        throw new Error('This account does not belong to the provided user');
      }

      const newTransaction: Transaction = {
        date: new Date().toISOString(),
        amount,
        deposit: deposit || false,
        withdrawl: withdrawl || false,
        success: true,
        type: deposit ? TransactionType.Credit : TransactionType.Debit,
      };

      // Update account balance
      if (deposit) {
        account.amount += amount; // Add amount for deposits
      } else if (withdrawl) {
        account.amount -= amount; // Subtract amount for withdrawals
      }

      // Ensure the user has transactions for this account
      if (!transactions[userId.toString()]) {
        transactions[userId.toString()] = {};
      }

      if (!transactions[userId.toString()][accountNo.toString()]) {
        transactions[userId.toString()][accountNo.toString()] = [];
      }

      // Add the new transaction to the user's account
      transactions[userId.toString()][accountNo.toString()].push(
        newTransaction
      );

      // Save updated transactions and account balance
      saveTransactionsToFile();
      saveAccountsToFile(); // Save updated account balance

      return newTransaction;
    },

    resetTransactions: (
      _: any,
      { userId, accountNo }: { userId: string; accountNo: string }
    ) => {
      const userTransactions = transactions[userId];

      if (!userTransactions) {
        throw new Error('User transactions not found');
      }

      // Check if the account exists under the user's transactions
      if (!userTransactions[accountNo]) {
        throw new Error('Account transactions not found');
      }

      // Reset (clear) the transactions for the given account
      userTransactions[accountNo] = [];

      // Reset the account amount to 0
      const account = accounts[accountNo];
      if (!account) {
        throw new Error('Account not found');
      }

      account.amount = 0; // Clear the account balance

      // Save the updated global transactions and accounts objects to the file
      saveTransactionsToFile(); // Save updated transactions
      saveAccountsToFile(); // Save updated account balances

      return true; // Return true if the transactions and balance were successfully reset
    },
  },
};
