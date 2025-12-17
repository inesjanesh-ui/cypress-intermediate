# Cypress E2E Testing Project

This project contains end-to-end tests for a banking application using Cypress and TypeScript. The tests interact with a GraphQL backend API and test both customer and bank manager functionalities.

## Prerequisites

- Node.js and npm installed

## Setup

1. Install dependencies in the root directory:
   ```bash
   npm install
   ```

2. Install backend dependencies:
   ```bash
   cd backend
   npm install
   ```

## Running the Backend

The backend must be running before executing the tests. It provides a GraphQL API that the tests interact with.

**Important:** The backend needs to be run from the `backend` folder:

```bash
cd backend
npm start
```

The GraphQL server will start on `http://localhost:3000/graphql`.

## Running Tests

### Open Cypress Test Runner (Interactive Mode)
```bash
npm run cypress:open
```

### Run Tests Headless
```bash
npm run cypress:run
```

### Run Tests in Headed Mode
```bash
npm run cypress:run:headed
```

