import express from 'express';
import { ApolloServer } from 'apollo-server-express';
import { typeDefs } from './schema';
import { resolvers } from './resolvers';
import usersData from '../data/users.json';
import accountsData from '../data/accounts.json';
import transactionsData from '../data/transactions.json';

// Variables to store data
let users = usersData;
let accounts = accountsData;
let transactions = transactionsData;

// Synchronous server start after resetData is done
async function startServer() {
  // Initialize the Express app and Apollo Server
  const app = express() as any;
  const server = new ApolloServer({
    typeDefs,
    resolvers,
    context: () => ({ users, accounts, transactions }),
  });

  await server.start();
  server.applyMiddleware({ app });

  // Start listening after server is ready
  app.listen({ port: 3000 }, () => {
    console.log(
      `🚀 Server ready at http://localhost:3000${server.graphqlPath}`
    );
  });
}

startServer();
