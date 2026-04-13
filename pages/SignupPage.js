import { Page, Locator, expect } from '@playwright/test';

//Registration  Page Object Model
class SignupPage {
    constructor(page) {
        this.page = page;
        // Signup Page Locators
        this.signupmessage = page.locator('h2:has-text("New User Signup!")');
        this.NameInput = page.locator('input[data-qa="signup-name"]');
        this.EmailInput = page.locator('input[data-qa="signup-email"]');
        this.SignupButton = page.locator('button[data-qa="signup-button"]');
        // Account Information Locators
        this.accountinfomessage = page.locator('b:has-text("Enter Account Information")');
        this.TitleMr = page.locator('#id_gender1');
        this.TitleMrs = page.locator('#id_gender2');
        this.Name = page.locator('#name');
        this.Email = page.locator('#email');
        this.Password = page.getByLabel('Password');
        this.Day = page.locator('select[data-qa="days"]');
        this.Month = page.locator('select[data-qa="months"]');
        this.Year = page.locator('select[data-qa="years"]');
        this.newsletterCheckbox = page.locator('#newsletter');
        this.OffersCheckbox = page.locator('#optin');
        this.FirstName = page.locator('input[data-qa="first_name"]');
        this.LastName = page.locator('input[data-qa="last_name"]');
        this.Company = page.locator('input[data-qa="company"]');
        this.Address1 = page.locator('input[data-qa="address"]');
        this.Address2 = page.locator('input[data-qa="address2"]');
        this.Country = page.locator('select[data-qa="country"]');
        this.State = page.locator('input[data-qa="state"]');
        this.City = page.locator('input[data-qa="city"]');
        this.Zipcode = page.locator('input[data-qa="zipcode"]');
        this.MobileNumber = page.locator('input[data-qa="mobile_number"]');
        this.CreateAccountButton = page.locator('button[data-qa="create-account"]');
        this.ConfrimationMessage = page.getByText('Congratulations! Your new account has been successfully created!');
        this.ContinueButton = page.locator('a[data-qa="continue-button"]');
        this.loggedInUser = page.locator('a:has-text("Logged in as")');
        this.username = null; 
        this.email = null; 
        
    }

    async navigate() {
        await this.page.goto('https://automationexercise.com/', { waitUntil: 'domcontentloaded' });
        await this.page.click('a:has-text("Signup / Login")');
    }

    async enterSignupDetails(name, email) {
        await this.signupmessage.waitFor({ state: 'visible' });
        await expect(this.signupmessage).toBeVisible();
        await this.NameInput.fill(name);
        await this.EmailInput.fill(email);
        await this.SignupButton.click();
        this.username = name;
        this.email = email;

    }
    async fillAccountInformation(title, password, day, month, year, newsletter, offers) {
        await this.accountinfomessage.waitFor({ state: 'visible' });
        if (title === "Mr") {
            await this.TitleMr.check();
        } else if (title === "Mrs") {
            await this.TitleMrs.check();
        }
        await expect(this.Name).toHaveValue(this.username);
        await expect(this.Email).toHaveValue(this.email);
        await this.Password.isEnabled();
        await this.Password.fill(password);
        await this.Day.selectOption(day);
        await this.Month.selectOption(month);
        await this.Year.selectOption(year);
        if (newsletter == true) {
            await this.newsletterCheckbox.check();
        }
        if (offers == true) {
            await this.OffersCheckbox.check();
        }
    }
    async fillAddressInformation(firstName, lastName, company, address1, address2, country, state, city, zipcode, mobileNumber) {
        await this.FirstName.fill(firstName);
        await this.LastName.fill(lastName);
        await this.Company.fill(company);
        await this.Address1.fill(address1);
        await this.Address2.fill(address2);
        await this.Country.selectOption(country);
        await this.State.fill(state);
        await this.City.fill(city);
        await this.Zipcode.fill(zipcode);
        await this.MobileNumber.fill(mobileNumber);
    }
    async submitRegistration() {
        await this.CreateAccountButton.click();
    }
    async verifyAccountCreation() {
        await this.ConfrimationMessage.waitFor({ state: 'visible' });
        // await this.page.pause();
        await expect(this.ConfrimationMessage).toHaveText('Congratulations! Your new account has been successfully created!');
        await this.ContinueButton.click();
        await expect(this.loggedInUser).toHaveText(`Logged in as ${this.username}`);

    }
    async expectInvalidEmailValidation() {
        const validationMessage = await this.EmailInput.evaluate(
            (el) => el.validationMessage);
        expect(validationMessage).toContain("Please include an '@'");
    }
}

module.exports = SignupPage;