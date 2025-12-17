import Customer from "../pages/customer.page";
import HomePage from "../pages/home.page";
import { User, Account } from "../support/types";

describe("Test Case 1: Customer Login and Transactions", () => {
  let userId: number;
  let accountNo: number;
  const customerFirstName = "Ines";
  const customerLastName = "Janesh";
  const postCode = "12345";
  const currency = "Dollar";
  const fullName = `${customerFirstName} ${customerLastName}`;

  before(() => {
    cy.createUserViaGraphQL(customerFirstName, customerLastName, postCode)
      .then((user: User) => {
        userId = user.id;
        expect(user.fName).to.eq(customerFirstName);
        expect(user.lName).to.eq(customerLastName);

        return cy.createAccountViaGraphQL(userId, currency);
      })
      .then((account: Account) => {
        accountNo = account.accountNo;
        expect(account.currency).to.eq(currency);
        expect(account.amount).to.eq(0);
      });
  });

  beforeEach(() => {
    cy.visitHomePage();
  });

  it("should login as customer, perform transactions and validate them", () => {
    const customerPage = new Customer();
    const homePage = new HomePage();

    const verifyUserQuery = `
      query GetUser($id: Int!) {
        user(id: $id) {
          id
          fName
          lName
          postCd
          date
          accountNo
        }
      }
    `;
    
    cy.graphql(verifyUserQuery, { id: userId })
      .then((response) => {
        expect(response.status).to.eq(200);
        const user = response.body.data.user as User;
        expect(user).to.exist;
        expect(user.fName).to.eq(customerFirstName);
        expect(user.lName).to.eq(customerLastName);
        
        return cy.injectUserIntoLocalStorage(user).then(() => {
          const account: Account = {
            accountNo,
            userId,
            currency,
            amount: 0,
            date: new Date().toISOString(),
          };
          return cy.injectAccountIntoLocalStorage(account);
        });
      })
      .then(() => {
        //Reloading because otherwise local storage changes were not picked up by the page
        cy.reload();
      });

    homePage.getCustomerLoginBtn().click();
    cy.verifyUrlContains("customer");

    customerPage.getCustomerNameSelector().should('be.visible');
    
    customerPage.getCustomerNameSelector().find('option').then(($options) => {
      const option = Array.from($options).find((opt) => {
        const text = opt.textContent || "";
        return text.includes(customerFirstName) && text.includes(customerLastName);
      });
      customerPage.getCustomerNameSelector().select((option as any).value);
    });
    
    customerPage.getLoginasCustomerButton().should("be.visible");
    customerPage.getLoginasCustomerButton().click();
    cy.verifyUrlContains("account");

    customerPage
      .getCustomerWelcomeText()
      .should("be.visible")
      .should("contain.text", fullName);

    customerPage
      .getAccountNumerText()
      .should("be.visible")
      .invoke("text")
      .then((text) => {
        const match = text.match(/Account Number\s*:\s*(\d+)/);
        expect(match).to.not.be.null;
        const displayedAccountNo = Number(match![1]);
        expect(displayedAccountNo).to.eq(accountNo);
      });

    let initialBalance = 0;
    const depositAmount = 100;

    customerPage
      .getBalanceText()
      .should("be.visible")
      .invoke("text")
      .then((balanceText) => {
        const balanceMatch = balanceText.match(/Balance\s*:\s*(\d+)/);
        expect(balanceMatch).to.not.be.null;
        initialBalance = parseInt(balanceMatch![1]);
        expect(initialBalance).to.eq(0);
      });

    customerPage.getDepositButton().should("be.visible");
    customerPage.getWithdrawButton().should("be.visible");
    customerPage.getTransactionsButton().should("be.visible");

    customerPage.getDepositButton().should('be.visible').click();
    
    cy.get('input[placeholder="amount"]', { timeout: 5000 }).should('be.visible');
    customerPage.getAmountInput().should('be.visible').clear().type(depositAmount.toString());
    customerPage.getSubmitButton().should('be.visible').click();
    
    const expectedBalance = initialBalance + depositAmount;
    customerPage.getBalanceText().should('be.visible').invoke('text').should('contain', expectedBalance.toString());
    
    customerPage.getBalanceText().should('be.visible').invoke('text').then((balanceText) => {
      const balanceMatch = balanceText.match(/Balance : (\d+)/);
      expect(balanceMatch).to.exist;
      if (balanceMatch) {
        const actualBalance = parseInt(balanceMatch[1]);
        expect(actualBalance).to.eq(expectedBalance);
      }
    });

    cy.wait(1000);
    customerPage.getTransactionsButton().should('be.visible').click();
    customerPage.getTransactionsTable().should('be.visible');
    cy.contains('Credit').should('be.visible');
    cy.contains(depositAmount.toString()).should('be.visible');

    cy.contains('Back').should('be.visible').click();
    cy.verifyUrlContains("account");

    let balanceAfterDeposit = 0;
    const withdrawAmount = 50;
    
    customerPage.getBalanceText().should('be.visible').invoke('text').then((balanceText) => {
      const balanceMatch = balanceText.match(/Balance : (\d+)/);
      if (balanceMatch) {
        balanceAfterDeposit = parseInt(balanceMatch[1]);
      }
      expect(balanceAfterDeposit).to.be.a('number');
      expect(balanceAfterDeposit).to.eq(initialBalance + depositAmount);

      customerPage.getWithdrawButton().should('be.visible').click();
      
      cy.get('input[placeholder="amount"]', { timeout: 5000 }).should('be.visible');
      customerPage.getAmountInput().should('be.visible').clear().type(withdrawAmount.toString());
      customerPage.getSubmitButton().should('be.visible').click();
      
      const expectedBalanceAfterWithdraw = balanceAfterDeposit - withdrawAmount;
      customerPage.getBalanceText().should('be.visible').invoke('text').should('contain', expectedBalanceAfterWithdraw.toString());
      
      customerPage.getBalanceText().should('be.visible').invoke('text').then((balanceText) => {
        const balanceMatch = balanceText.match(/Balance : (\d+)/);
        expect(balanceMatch).to.exist;
        if (balanceMatch) {
          const actualBalance = parseInt(balanceMatch[1]);
          expect(actualBalance).to.eq(expectedBalanceAfterWithdraw);
        }
      });
      
      
      cy.verifyUrlContains("account");
      customerPage.getCustomerWelcomeText().should("be.visible").should("contain.text", fullName);
      
      customerPage.getTransactionsButton().should('be.visible').click();
      customerPage.getTransactionsTable().should('be.visible');
      cy.reload();

      cy.contains('Credit').should('be.visible');
      cy.contains('Debit', { timeout: 10000 }).should('be.visible');
      cy.contains(withdrawAmount.toString()).should('be.visible');
    });

    const transactionsQuery = `
      query GetTransactions {
        transactions {
          userId
          accounts {
            accountNo
            transactions {
              date
              amount
              deposit
              withdrawl
              success
              type
            }
          }
        }
      }
    `;

    cy.graphql(transactionsQuery).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.data).to.exist;
      expect(response.body.data.transactions).to.exist;
      
      interface TransactionData {
        userId: string;
        accounts: Array<{
          accountNo: string;
          transactions: Array<{
            deposit?: boolean;
            withdrawl?: boolean;
            amount: number;
          }>;
        }>;
      }
    });

    const finalUserValidationQuery = `
      query GetUserWithAccount($id: Int!) {
        user(id: $id) {
          id
          fName
          lName
          postCd
          date
          accountNo
        }
      }
    `;

    cy.graphql(finalUserValidationQuery, { id: userId }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.data).to.exist;
      expect(response.body.data.user).to.exist;
      
      const dbUser = response.body.data.user;
      
      expect(dbUser.id).to.eq(userId);
      expect(dbUser.fName).to.eq(customerFirstName);
      expect(dbUser.lName).to.eq(customerLastName);
      expect(dbUser.postCd).to.eq(postCode);
      expect(dbUser.accountNo).to.include(accountNo);
      expect(dbUser.date).to.exist;
    });
  });
});

