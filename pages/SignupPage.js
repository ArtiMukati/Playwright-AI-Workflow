const { expect } = require('@playwright/test');
const BasePage = require('./BasePage');

// Registration Page Object Model
class SignupPage extends BasePage {
    constructor(page) {
        super(page);
        // Signup Page Locators (camelCase naming)
        this.signupMessage = page.locator('h2:has-text("New User Signup!")');
        this.nameInput = page.locator('input[data-qa="signup-name"]');
        this.emailInput = page.locator('input[data-qa="signup-email"]');
        this.signupButton = page.locator('button[data-qa="signup-button"]');
        
        // Account Information Locators
        this.accountInfoMessage = page.locator('b:has-text("Enter Account Information")');
        this.titleMr = page.locator('#id_gender1');
        this.titleMrs = page.locator('#id_gender2');
        this.name = page.locator('#name');
        this.email = page.locator('#email');
        this.password = page.getByLabel('Password');
        this.day = page.locator('select[data-qa="days"]');
        this.month = page.locator('select[data-qa="months"]');
        this.year = page.locator('select[data-qa="years"]');
        this.newsletterCheckbox = page.locator('#newsletter');
        this.offersCheckbox = page.locator('#optin');
        
        // Address Information Locators
        this.firstName = page.locator('input[data-qa="first_name"]');
        this.lastName = page.locator('input[data-qa="last_name"]');
        this.company = page.locator('input[data-qa="company"]');
        this.address1 = page.locator('input[data-qa="address"]');
        this.address2 = page.locator('input[data-qa="address2"]');
        this.country = page.locator('select[data-qa="country"]');
        this.state = page.locator('input[data-qa="state"]');
        this.city = page.locator('input[data-qa="city"]');
        this.zipcode = page.locator('input[data-qa="zipcode"]');
        this.mobileNumber = page.locator('input[data-qa="mobile_number"]');
        
        // Confirmation Locators
        this.createAccountButton = page.locator('button[data-qa="create-account"]');
        this.confirmationMessage = page.getByText('Congratulations! Your new account has been successfully created!');
        this.continueButton = page.locator('a[data-qa="continue-button"]');
        this.loggedInUser = page.locator('a:has-text("Logged in as")');
        
        // Store user data for verification
        this.username = null;
        this.userEmail = null;
    }

    async navigate() {
        await this.navigateHome();
        await this.clickAndWait(this.page.locator('a:has-text("Signup / Login")'));
        await this.waitForElement(this.signupMessage);
    }

    /**
     * TC01: Enter signup details (name and email)
     */
    async enterSignupDetails(name, email) {
        await this.waitForElement(this.signupMessage);
        await this.assertVisible(this.signupMessage, 'Signup message');
        await this.nameInput.fill(name);
        await this.emailInput.fill(email);
        await this.clickAndWait(this.signupButton);
        this.username = name;
        this.userEmail = email;
    }

    /**
     * TC02: Fill account information (title, password, DOB, newsletters)
     */
    async fillAccountInformation(title, password, day, month, year, newsletter = false, offers = false) {
        await this.waitForElement(this.accountInfoMessage);
        
        // Select title
        if (title === 'Mr') {
            await this.titleMr.check();
        } else if (title === 'Mrs') {
            await this.titleMrs.check();
        }
        
        // Verify pre-filled fields
        await this.assertHasValue(this.name, this.username, 'Name field');
        await this.assertHasValue(this.email, this.userEmail, 'Email field');
        
        // Fill password and date of birth
        await this.password.fill(password);
        await this.day.selectOption(day.toString());
        await this.month.selectOption(month.toString());
        await this.year.selectOption(year.toString());
        
        // Select checkboxes
        if (newsletter) {
            await this.newsletterCheckbox.check();
        }
        if (offers) {
            await this.offersCheckbox.check();
        }
    }

    /**
     * TC03: Fill address information
     */
    async fillAddressInformation(firstName, lastName, company, address1, address2, country, state, city, zipcode, mobileNumber) {
        await this.firstName.fill(firstName);
        await this.lastName.fill(lastName);
        await this.company.fill(company);
        await this.address1.fill(address1);
        await this.address2.fill(address2);
        await this.country.selectOption(country);
        await this.state.fill(state);
        await this.city.fill(city);
        await this.zipcode.fill(zipcode);
        await this.mobileNumber.fill(mobileNumber);
    }

    /**
     * TC04: Submit registration form
     */
    async submitRegistration() {
        await this.clickAndWait(this.createAccountButton);
        await this.waitForLoadState('networkidle');
    }

    /**
     * Verification: Account successfully created
     */
    async verifyAccountCreation() {
        await this.waitForElement(this.confirmationMessage);
        await this.assertHasText(this.confirmationMessage, 'Congratulations! Your new account has been successfully created!', 'Confirmation message');
        await this.clickAndWait(this.continueButton);
        await this.assertVisible(this.loggedInUser, 'Logged in user indicator');
    }

    /**
     * Verification: Email validation error
     */
    async verifyInvalidEmailValidation() {
        const validationMessage = await this.emailInput.evaluate(el => el.validationMessage);
        expect(validationMessage).toContain("Please include an '@'");
    }
}

module.exports = SignupPage;