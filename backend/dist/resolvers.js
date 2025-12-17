"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolvers = void 0;
const utils_1 = require("./helpers/utils");
const Transaction_1 = require("./types/Transaction");
const users_json_1 = __importDefault(require("../data/users.json"));
const accounts_json_1 = __importDefault(require("../data/accounts.json"));
const transactions_json_1 = __importDefault(require("../data/transactions.json"));
let users = users_json_1.default;
let accounts = accounts_json_1.default;
let transactions = transactions_json_1.default;
// Helpers to save data to file
const saveUsersToFile = () => (0, utils_1.saveToFile)('/data/users.json', users);
const saveAccountsToFile = () => (0, utils_1.saveToFile)('/data/accounts.json', accounts);
const saveTransactionsToFile = () => (0, utils_1.saveToFile)('/data/transactions.json', transactions);
// Helper functions to load data
const loadUsers = () => (0, utils_1.loadFromFile)('/data/users.json');
const loadAccounts = () => (0, utils_1.loadFromFile)('/data/accounts.json');
const loadTransactions = () => (0, utils_1.loadFromFile)('/data/transactions.json');
// Define resolvers
exports.resolvers = {
    Query: {
        users: () => Object.values(users),
        user: (_, { id }) => users[id.toString()],
        accounts: () => Object.values(accounts),
        account: (_, { id }) => accounts[id.toString()],
        transactions: () => {
            return Object.entries(transactions).map(([userId, accountTransactions]) => ({
                userId,
                accounts: Object.entries(accountTransactions).map(([accountNo, transactionList]) => ({
                    accountNo,
                    transactions: transactionList,
                })),
            }));
        },
    },
    Mutation: {
        addUser: (_, { fName, lName, postCd, accountNo }) => {
            const id = Math.max(...Object.keys(users).map(Number)) + 1;
            const newUser = {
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
        deleteUser: (_, { id }) => {
            // Check if the user exists
            const user = users[id.toString()];
            if (!user)
                return false; // Return false if user does not exist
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
        addAccount: (_, { userId, currency }) => {
            const accountNo = Math.max(...Object.keys(accounts).map(Number)) + 1;
            const newAccount = {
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
                console.log(`Updated user with account number: ${JSON.stringify(user)}`);
                saveUsersToFile(); // Save updated users
                saveAccountsToFile(); // Save updated accounts
            }
            else {
                throw new Error(`User with ID ${userId} not found.`);
            }
            return newAccount;
        },
        deleteAccount: (_, { accountNo }) => {
            const account = accounts[accountNo.toString()];
            if (!account)
                return false;
            // Get the userId from the account object
            const userId = account.userId;
            const user = users[userId.toString()];
            if (user) {
                // Ensure that the user's account list exists and remove the account from it
                user.accountNo = (user.accountNo || []).filter((accNo) => accNo !== accountNo);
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
        addTransaction: (_, { userId, accountNo, amount, deposit, withdrawl }) => {
            if (deposit && withdrawl) {
                throw new Error('A transaction cannot be both a deposit and a withdrawl.');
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
            const newTransaction = {
                date: new Date().toISOString(),
                amount,
                deposit: deposit || false,
                withdrawl: withdrawl || false,
                success: true,
                type: deposit ? Transaction_1.TransactionType.Credit : Transaction_1.TransactionType.Debit,
            };
            // Update account balance
            if (deposit) {
                account.amount += amount; // Add amount for deposits
            }
            else if (withdrawl) {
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
            transactions[userId.toString()][accountNo.toString()].push(newTransaction);
            // Save updated transactions and account balance
            saveTransactionsToFile();
            saveAccountsToFile(); // Save updated account balance
            return newTransaction;
        },
        resetTransactions: (_, { userId, accountNo }) => {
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
