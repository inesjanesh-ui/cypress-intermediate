// ***********************************************************
// This example support/e2e.ts is processed and
// loaded automatically before your test files.
//
// This is a great place to put global configuration and
// behavior that modifies Cypress.
//
// You can change the location of this file or turn off
// automatically serving support files with the
// 'supportFile' configuration option.
//
// You can read more here:
// https://on.cypress.io/configuration
// ***********************************************************

// Import commands.js using ES2015 syntax:
import './commands';

// Alternatively you can use CommonJS syntax:
// require('./commands')

// ============================================
// Cypress Event Listeners
// ============================================

// Catch and log uncaught exceptions (without failing the test)
Cypress.on('uncaught:exception', (err, runnable) => {
    // Log the error but don't fail the test
    console.error('⚠️ Uncaught exception detected:', err.message);
    console.error('Stack:', err.stack);
    
    // Return false to prevent the test from failing
    // Only suppress known non-critical errors
    if (err.message.includes('ResizeObserver loop limit exceeded') ||
        err.message.includes('Non-Error promise rejection captured') ||
        err.message.includes('Script error')) {
        return false; // Suppress these known issues
    }
    
    // For other errors, let the test fail normally
    return true;
});

// Log important test steps to console
Cypress.on('test:after:run', (attributes) => {
    console.log(`✅ Test completed: ${attributes.title}`);
    if (attributes.state === 'passed') {
        console.log('✅ Test passed successfully');
    } else if (attributes.state === 'failed') {
        console.error('❌ Test failed:', attributes.title);
    }
});

// Log command execution for important steps
Cypress.on('command:start', (command) => {
    // Log important commands
    const importantCommands = ['click', 'type', 'select', 'task', 'request'];
    if (importantCommands.includes(command.name)) {
        console.log(`🔧 Executing: ${command.name}`, command.args || '');
    }
});

// Handle network error simulation for GraphQL requests
// This can be used to test retry logic
Cypress.on('fail', (err, runnable) => {
    // Check if it's a network error
    if (err.message.includes('network') || err.message.includes('ECONNREFUSED') || err.message.includes('timeout')) {
        console.error('🌐 Network error detected:', err.message);
        console.log('💡 Consider implementing retry logic for flaky network requests');
    }
    // Re-throw to allow normal error handling
    throw err;
});



