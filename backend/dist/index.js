"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const apollo_server_express_1 = require("apollo-server-express");
const schema_1 = require("./schema");
const resolvers_1 = require("./resolvers");
const users_json_1 = __importDefault(require("../data/users.json"));
const accounts_json_1 = __importDefault(require("../data/accounts.json"));
const transactions_json_1 = __importDefault(require("../data/transactions.json"));
// Variables to store data
let users = users_json_1.default;
let accounts = accounts_json_1.default;
let transactions = transactions_json_1.default;
// Synchronous server start after resetData is done
function startServer() {
    return __awaiter(this, void 0, void 0, function* () {
        // Initialize the Express app and Apollo Server
        const app = (0, express_1.default)();
        const server = new apollo_server_express_1.ApolloServer({
            typeDefs: schema_1.typeDefs,
            resolvers: resolvers_1.resolvers,
            context: () => ({ users, accounts, transactions }),
        });
        yield server.start();
        server.applyMiddleware({ app });
        // Start listening after server is ready
        app.listen({ port: 3000 }, () => {
            console.log(`🚀 Server ready at http://localhost:3000${server.graphqlPath}`);
        });
    });
}
startServer();
