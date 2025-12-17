class HomePage {
  constructor() {}

  getHomePageBtn() {
    return cy.contains("Home");
  }

  getHomePageTitle() {
    return cy.contains("XYZ Bank");
  }

  getCustomerLoginBtn() {
    return cy.get("button").contains("Customer Login");
  }

  getBankManagerLoginBtn() {
    return cy.get("button").contains("Bank Manager Login");
  }
}
export default HomePage;

