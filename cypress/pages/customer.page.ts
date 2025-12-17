class Customer {
  constructor() {}

  getCustomerNameSelector() {
    return cy.get("select#userSelect");
  }

  getLoginasCustomerButton() {
    return cy.get("button").contains("Login");
  }

  getCustomerWelcomeText() {
    return cy.get(".fontBig.ng-binding");
  }

  getAccountNumerText() {
    return cy.contains("Account Number : ");
  }

  getBalanceText() {
    return cy.contains("Balance : ");
  }

  getDepositButton() {
    return cy.get("button").contains("Deposit");
  }

  getWithdrawButton() {
    return cy.get("button").contains("Withdrawl");
  }

  getAmountInput() {
    return cy.get("input[placeholder='amount']");
  }

  getSubmitButton() {
    return cy.get("button[type='submit']");
  }

  getTransactionsButton() {
    return cy.get("button").contains("Transactions");
  }

  getTransactionsTable() {
    return cy.get("table");
  }
}
export default Customer;

