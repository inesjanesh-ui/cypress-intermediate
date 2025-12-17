import { gql } from 'graphql-tag';

// Define schema
export const typeDefs = gql`
  type User {
    id: Int!
    fName: String!
    lName: String!
    postCd: String!
    date: String
    accountNo: [Int]
  }

  type Account {
    accountNo: Int!
    currency: String!
    userId: Int!
    date: String!
    amount: Float!
  }

  type Transactions {
    userId: String!
    accounts: [AccountTransactions!]!
  }

  type AccountTransactions {
    accountNo: String!
    transactions: [Transaction!]!
  }

  type Transaction {
    date: String!
    amount: Float!
    deposit: Boolean
    withdrawl: Boolean
    success: Boolean!
    type: String!
  }

  enum TransactionType {
    Credit
    Debit
  }

  type Query {
    users: [User!]!
    user(id: Int!): User
    accounts: [Account!]!
    account(id: Int!): Account
    transactions: [Transactions!]!
  }

  type Mutation {
    addUser(
      fName: String!
      lName: String!
      postCd: String!
      accountNo: [Int!]
    ): User
    deleteUser(id: Int!): Boolean
    addAccount(userId: Int!, currency: String!): Account
    deleteAccount(accountNo: Int!): Boolean
    addTransaction(
      userId: Int!
      accountNo: Int!
      amount: Float!
      deposit: Boolean
      withdrawl: Boolean
    ): Transaction
    resetTransactions(userId: Int!, accountNo: Int!): Boolean
  }
`;
