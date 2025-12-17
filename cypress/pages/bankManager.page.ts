class BankManager {
  constructor() {}

  getAddCustomerTab() {
    return cy.contains("Add Customer");
  }

  getOpenAccountTab() {
    return cy.contains("Open Account");
  }

  getCustomersTab() {
    return cy.contains("Customers");
  }

  getFirstNameInput() {
    return cy.get('input[placeholder="First Name"]');
  }

  getLastNameInput() {
    return cy.get('input[placeholder="Last Name"]');
  }

  getPostCodeInput() {
    return cy.get('input[placeholder="Post Code"]');
  }

  getSubmitButton() {
    return cy.get('button[type="submit"]');
  }

  getCustomerSelect() {
    return cy.get('select#userSelect');
  }

  getCurrencySelect() {
    return cy.get('select#currency');
  }

  getProcessButton() {
    return cy.get('button').contains("Process");
  }
}

export default BankManager;

