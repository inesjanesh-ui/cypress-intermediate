import { defineConfig } from 'cypress';
import * as dotenv from 'dotenv';
import { GraphQLClient } from 'graphql-request';

// Load environment variables from .env file
dotenv.config();

export default defineConfig({
  e2e: {
    baseUrl: 'https://www.globalsqa.com/angularJs-protractor/BankingProject/#/login',
    viewportWidth: 1280,
    viewportHeight: 720,
    setupNodeEvents(on, config) {
      // Load environment variables into Cypress config
      config.env.GRAPHQL_API_URL = process.env.GRAPHQL_API_URL || 'http://localhost:3000/graphql';
      
      // GraphQL task for executing mutations/queries via cy.task()
      on('task', {
        async graphql({ query, variables }: { query: string; variables?: Record<string, any> }) {
          const graphqlUrl = config.env.GRAPHQL_API_URL || 'http://localhost:3000/graphql';
          
          // Trim and clean the query string
          const cleanedQuery = query.trim();
          
          const client = new GraphQLClient(graphqlUrl);
          try {
            const data = await client.request(cleanedQuery, variables || {});
            return { data, errors: null };
          } catch (error: any) {
            // graphql-request throws errors for both network and GraphQL errors
            // Check if it's a GraphQL error (has response.data) or network error
            if (error.response) {
              // This is a GraphQL error response (might have data and errors)
              const responseData = error.response.data;
              const responseErrors = error.response.errors || [];
              
              console.error('GraphQL Error Response:');
              console.error('Status:', error.response.status);
              console.error('Data:', JSON.stringify(responseData, null, 2));
              console.error('Errors:', JSON.stringify(responseErrors, null, 2));
              console.error('Query:', query);
              console.error('Variables:', JSON.stringify(variables, null, 2));
              
              // Return the response even if there are errors
              return { 
                data: responseData || null, 
                errors: responseErrors.length > 0 ? responseErrors : [{ message: `HTTP ${error.response.status}: ${error.message || 'Unknown error'}` }]
              };
            }
            
            // Network or other error
            console.error('GraphQL Request Error:', error);
            console.error('Query:', query);
            console.error('Variables:', JSON.stringify(variables, null, 2));
            console.error('Error Message:', error.message);
            console.error('Error Stack:', error.stack);
            
            return { 
              data: null, 
              errors: [{ message: error.message || 'Unknown error occurred' }] 
            };
          }
        },
        // Task to get all users from GraphQL backend for mocking local storage
        async getAllUsersForMock() {
          const graphqlUrl = config.env.GRAPHQL_API_URL || 'http://localhost:3000/graphql';
          const client = new GraphQLClient(graphqlUrl);
          const query = `
            query GetAllUsers {
              users {
                id
                fName
                lName
                postCd
                accountNo
              }
            }
          `;
          try {
            const data = await client.request(query);
            return { data, errors: null };
          } catch (error: any) {
            if (error.response) {
              return { data: error.response.data, errors: error.response.errors };
            }
            throw error;
          }
        }
      });
      
      return config;
    },
    supportFile: 'cypress/support/e2e.ts',
    specPattern: 'cypress/e2e/**/*.cy.{js,jsx,ts,tsx}',
    fixturesFolder: 'cypress/fixtures',
    screenshotsFolder: 'cypress/screenshots',
    videosFolder: 'cypress/videos',
  },
});

