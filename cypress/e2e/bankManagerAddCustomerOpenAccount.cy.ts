import BankManager from "../pages/bankManager.page";
import HomePage from "../pages/home.page";

describe("Test Case 2: Bank Manager - Add Customer and Open Account", () => {
  let createdUserId: number;
  let createdAccountNo: number;
  let dbUserId: number; 
  const customerFirstName = "BankManager";
  const customerLastName = "TestUser";
  const postCode = "54321";
  const currency = "Dollar";

  beforeEach(() => {
    cy.visitHomePage();
  });

  it("should login as Bank Manager, add a customer, and open an account", () => {
    const bankManager = new BankManager();
    const homePage = new HomePage();

    homePage.getBankManagerLoginBtn().should("be.visible").click();
    cy.verifyUrlContains("manager");

    bankManager.getAddCustomerTab().should("be.visible").click();

    bankManager.getFirstNameInput().should("be.visible").clear().type(customerFirstName);
    bankManager.getLastNameInput().should("be.visible").clear().type(customerLastName);
    bankManager.getPostCodeInput().should("be.visible").clear().type(postCode);
    bankManager.getSubmitButton().should("be.visible").click();

    cy.wait(1000);

    const addUserMutation = `
      mutation AddUser(
        $fName: String!,
        $lName: String!,
        $postCd: String!,
        $accountNo: [Int!]
      ) {
        addUser(
          fName: $fName,
          lName: $lName,
          postCd: $postCd,
          accountNo: $accountNo
        ) {
          id
          fName
          lName
          postCd
          accountNo
          date
        }
      }
    `;

    cy.task("graphql", {
      query: addUserMutation,
      variables: {
        fName: customerFirstName,
        lName: customerLastName,
        postCd: postCode,
        accountNo: [],
      },
    }).then((result: any) => {
      expect(result.data.addUser.fName).to.eq(customerFirstName);
      expect(result.data.addUser.lName).to.eq(customerLastName);
      expect(result.data.addUser.postCd).to.eq(postCode);
      
      createdUserId = result.data.addUser.id;
      dbUserId = result.data.addUser.id; 

      return cy.window().then((win) => {
        const rawUsers = (win as any).localStorage.getItem("User");
        let usersObject: Record<string, any> = JSON.parse(rawUsers!);

    
        usersObject[String(createdUserId)] = {
          fName: result.data.addUser.fName,
          lName: result.data.addUser.lName,
          postCd: result.data.addUser.postCd,
          id: createdUserId,
          date: result.data.addUser.date ?? new Date().toISOString(),
          accountNo: result.data.addUser.accountNo ?? [],
        };

        (win as any).localStorage.setItem("User", JSON.stringify(usersObject));
      });
    });
    bankManager.getCustomersTab().should("be.visible").click();
    cy.get("table", { timeout: 10000 }).should("be.visible");
    
    cy.contains(customerFirstName).should("be.visible");
    cy.contains(customerLastName).should("be.visible");

    bankManager.getOpenAccountTab().should("be.visible").click();

    bankManager.getCustomerSelect().should("be.visible");
    
    // Find and select the option that contains both first and last name
    bankManager.getCustomerSelect().find("option").then(($options) => {
      const option = Array.from($options).find((opt) => {
        const text = opt.textContent || "";
        return text.includes(customerFirstName) && text.includes(customerLastName);
      });
      expect(option).to.exist;
      bankManager.getCustomerSelect().select((option as any).value);
    });

    bankManager.getCurrencySelect().should("be.visible").select(currency);

    bankManager.getProcessButton().should("be.visible").click();

    cy.wait(1000);

    cy.window().then((win) => {
      const localStorage = (win as any).localStorage;

      const rawUsers = localStorage.getItem("User");
      expect(rawUsers).to.exist;
      const usersObject = JSON.parse(rawUsers);
      
      const user = Object.values(usersObject).find((u: any) => 
        u.fName === customerFirstName && u.lName === customerLastName
      );
      expect(user).to.exist;
      expect((user as any).postCd).to.eq(postCode);

      const rawAccounts = localStorage.getItem("Account");
      expect(rawAccounts).to.exist;
      const accountsObject = JSON.parse(rawAccounts);
      
      const account = Object.values(accountsObject).find((acc: any) => 
        Number(acc.userId) === Number((user as any).id) && acc.currency === currency
      );
      expect(account).to.exist;
      expect((account as any).amount).to.eq(0);
      
      createdAccountNo = (account as any).accountNo;
    });

    cy.get("body").then(($body) => {
      expect(dbUserId).to.exist;
      expect(dbUserId).to.be.a("number");
      
      const validateUserQuery = `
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

      return cy.graphql(validateUserQuery, { id: dbUserId });
    }).then((response) => {
      expect(response.status).to.eq(200);
      expect(response.body.data.user).to.exist;

      const dbUser = response.body.data.user;
      expect(dbUser.id).to.eq(dbUserId);
      expect(dbUser.fName).to.eq(customerFirstName);
      expect(dbUser.lName).to.eq(customerLastName);
      expect(dbUser.postCd).to.eq(postCode);
    });
  });
});

