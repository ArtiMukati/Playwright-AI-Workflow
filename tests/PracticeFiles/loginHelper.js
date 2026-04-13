
async function login(page, username, password) {
  try {
    // Navigate to login page
    await page.goto('https://eventhub.rahulshettyacademy.com/login', { waitUntil: 'domcontentloaded' });

    // Wait for username field and fill it
    await page.locator('#email').fill(username);

    // Wait for password field and fill it
    await page.locator('#password').fill(password);

    // Click the login button
    await page.locator('button[type="submit"]').click();

    // Wait for navigation or a specific element that indicates login success
   await page.locator("main").waitFor();

    // Optional: Verify login success
   await page.getByText('EventHub', { exact: true }).waitFor();

    console.log('✅ Login successful');
  } catch (error) {
    console.error('❌ Login failed:', error.message);
    throw error; // Rethrow so tests fail if login fails
  }
}

module.exports = { login };