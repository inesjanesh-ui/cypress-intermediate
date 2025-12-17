/// <reference types="cypress" />
import { User, Account, LocalStorageUser, LocalStorageAccount } from './types';

declare global {
  namespace Cypress {
    interface Chainable {
      visitHomePage(): void;
      verifyUrlContains(text: string): void;
      graphql(query: string, variables?: Record<string, any>): Chainable<Cypress.Response<any>>;
      createUserViaGraphQL(fName: string, lName: string, postCd: string): Chainable<User>;
      createAccountViaGraphQL(userId: number, currency: string): Chainable<Account>;
      injectUserIntoLocalStorage(user: User): Chainable<void>;
      injectAccountIntoLocalStorage(account: Account): Chainable<void>;
      validateUserInLocalStorage(userId: number, expectedUser: Partial<User>): Chainable<void>;
      validateAccountInLocalStorage(accountNo: number, expectedAccount: Partial<Account>): Chainable<void>;
      loginAsCustomer(customerName: string): Chainable<void>;
      loginAsBankManager(): Chainable<void>;
      depositAmount(amount: number): Chainable<void>;
      withdrawAmount(amount: number): Chainable<void>;
    }

    interface Tasks {
      graphql(args: { query: string; variables?: Record<string, any> }): Promise<{ data: any; errors: any }>;
      getAllUsersForMock(): Promise<{ data: any; errors: any }>;
    }
  }
}

Cypress.Commands.add("visitHomePage", (): void => {
  cy.visit("");
})

Cypress.Commands.add("verifyUrlContains", (text: string): void => {
  cy.url().should("include", text);
})

Cypress.Commands.add("graphql", (query: string, variables = {}) => {
  const graphqlUrl = 'http://localhost:3000/graphql';
  return cy.request({
    method: "POST",
    url: graphqlUrl,
    body: {
      query,
      variables,
    },
    headers: {
      "Content-Type": "application/json"
    }
  })
})

Cypress.Commands.add("createUserViaGraphQL", (fName: string, lName: string, postCd: string) => {
  const addUserMutation = `
      mutation AddUser($fName: String!, $lName: String!, $postCd: String!, $accountNo: [Int!]) {
        addUser(fName: $fName, lName: $lName, postCd: $postCd, accountNo: $accountNo) {
          id
          fName
          lName
          postCd
          accountNo
          date
        }
      }
    `;

  return cy.task("graphql", {
    query: addUserMutation,
    variables: { fName, lName, postCd, accountNo: [] }
  }).then((result: any) => {
    expect(result.data?.addUser).to.exist;
    return result.data.addUser as User;
  }) as unknown as Cypress.Chainable<User>;
})

Cypress.Commands.add("createAccountViaGraphQL", (userId: number, currency: string) => {
  const addAccountMutation = `
      mutation AddAccount($userId: Int!, $currency: String!) {
        addAccount(userId: $userId, currency: $currency) {
          accountNo
          userId
          currency
          amount
          date
        }
      }
    `;

  return cy.task("graphql", {
    query: addAccountMutation,
    variables: { userId, currency }
  }).then((result: any) => {
    expect(result.data?.addAccount).to.exist;
    return result.data.addAccount as Account;
  }) as unknown as Cypress.Chainable<Account>;
})

Cypress.Commands.add("injectUserIntoLocalStorage", (user: User) => {
    return cy.window().then((win) => {
      const rawUsers = (win as any).localStorage.getItem("User");
    let usersObject: LocalStorageUser = {};
    usersObject = JSON.parse(rawUsers!);

    usersObject[String(user.id)] = {
      fName: user.fName,
      lName: user.lName,
      postCd: user.postCd,
      id: user.id,
      date: user.date ?? new Date().toISOString(),
      accountNo: user.accountNo ?? [],
    };

    (win as any).localStorage.setItem("User", JSON.stringify(usersObject));
  }) as unknown as Cypress.Chainable<void>;
})

Cypress.Commands.add("injectAccountIntoLocalStorage", (account: Account) => {
    return cy.window().then((win) => {
      const rawAccounts = (win as any).localStorage.getItem("Account");
    let accountsObject: LocalStorageAccount = {};
    accountsObject = JSON.parse(rawAccounts!);

    accountsObject[String(account.accountNo)] = {
      accountNo: account.accountNo,
      userId: account.userId,
      currency: account.currency,
      amount: account.amount,
      date: account.date ?? new Date().toISOString(),
    };

    (win as any).localStorage.setItem("Account", JSON.stringify(accountsObject));
    const rawUsers = (win as any).localStorage.getItem("User");
    const usersObject: LocalStorageUser = JSON.parse(rawUsers!);
    const user = usersObject[String(account.userId)];
    const accountNoArray = user?.accountNo;
    accountNoArray?.push(account.accountNo);
    user.accountNo = accountNoArray;
    (win as any).localStorage.setItem("User", JSON.stringify(usersObject));
  }) as unknown as Cypress.Chainable<void>;
})

Cypress.Commands.add("validateUserInLocalStorage", (userId: number, expectedUser: Partial<User>) => {
    return cy.window().then((win) => {
      const rawUsers = (win as any).localStorage.getItem("User");
    expect(rawUsers).to.exist;

    const usersObject: LocalStorageUser = JSON.parse(rawUsers!);
    const user = usersObject[String(userId)];
    expect(user.fName).to.eq(expectedUser.fName);
    expect(user.lName).to.eq(expectedUser.lName);
    expect(user.postCd).to.eq(expectedUser.postCd);
  }) as unknown as Cypress.Chainable<void>;
})

Cypress.Commands.add("validateAccountInLocalStorage", (accountNo: number, expectedAccount: Partial<Account>) => {
    return cy.window().then((win) => {
      const rawAccounts = (win as any).localStorage.getItem("Account");
    expect(rawAccounts).to.exist;

    const accountsObject: LocalStorageAccount = JSON.parse(rawAccounts!);
    const account = accountsObject[String(accountNo)];

    expect(account.accountNo).to.eq(accountNo);
    expect(account.userId).to.eq(expectedAccount.userId);
    expect(account.currency).to.eq(expectedAccount.currency);
    expect(account.amount).to.eq(expectedAccount.amount);
  }) as unknown as Cypress.Chainable<void>;
})

Cypress.Commands.add("loginAsCustomer", (customerName: string) => {
  cy.get('button').contains('Customer Login').should('be.visible').click();
  cy.verifyUrlContains("customer");

  cy.get('select#userSelect').should('be.visible');
  cy.get('select#userSelect option').then(($options) => {
    const optionTexts = Array.from($options)
      .map(opt => opt.textContent?.trim())
      .filter(opt => opt && opt !== '---Your Name---');

    const matchingOption = optionTexts.find((opt) => {
      if (!opt) return false;
      const optLower = opt.toLowerCase();
      return optLower.includes(customerName.toLowerCase());
    });

    expect(matchingOption).to.exist;
    cy.get('select#userSelect').select(matchingOption as string);
  });

  cy.get('button').contains('Login').should("be.visible").click();
  cy.verifyUrlContains("account");

});

Cypress.Commands.add("loginAsBankManager", () => {
  cy.get('button').contains('Bank Manager Login').should('be.visible').click();
  cy.verifyUrlContains("manager");
});

Cypress.Commands.add("depositAmount", (amount: number) => {
  cy.get('button').contains('Deposit').should('be.visible').click();
  cy.get('input[placeholder="amount"]', { timeout: 5000 }).should('be.visible');
  cy.get('input[placeholder="amount"]').should('be.visible').clear().type(amount.toString());
  cy.get('button[type="submit"]').should('be.visible').click();
});

Cypress.Commands.add("withdrawAmount", (amount: number) => {
  cy.get('button').contains('Withdrawl').should('be.visible').click();
  cy.get('input[placeholder="amount"]', { timeout: 5000 }).should('be.visible');
  cy.get('input[placeholder="amount"]').should('be.visible').clear().type(amount.toString());
  cy.get('button[type="submit"]').should('be.visible').click();
});

export { };

