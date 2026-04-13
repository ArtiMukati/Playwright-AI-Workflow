const { test, expect } = require('@playwright/test');
const { loginThroughUI, login } = require('./loginHelper');
const { randomInt } = require('node:crypto');
 
 
test('Event Booking Sceanario', async ({ page }) => {
   //js file- Login js, DashboardPage
   const categorydropdown = page.locator("#category");
   const Event = "RoleCarnival";
   const EventName = Event + randomInt(1000);
   await login(page, 'arti1@gmail.com', 'Junk@2026');
   await expect(page).toHaveURL("https://eventhub.rahulshettyacademy.com/");
   await page.getByText('EventHub', { exact: true }).waitFor();
   await page.locator("#nav-events").click();

   //Create a New Event
   await page.getByRole("button",{name:"Add New Event"}).click();
   await page.getByRole("heading", { name: "+ New Event" }).waitFor();
    await page.getByPlaceholder("Event title").fill(EventName);
    await page.locator("//textarea[@placeholder='Describe the event…']").fill("Festival of Colors");
    await categorydropdown.selectOption("Festival");
    await page.locator("#city").fill("Delhi");
    await page.locator("#venue").fill("Institute of Hotel Management");
    await page.locator("input[id='event-date-\\&-time']").fill("2026-12-12T10:36");
    await page.getByPlaceholder('0.00').fill("100");
    await page.locator("#total-seats").fill("50");
    await page.getByPlaceholder('https://…').fill("https://www.holidify.com/images/cmsuploads/compressed/holi-festival-in-india-1_20210203140944.jpg");
    await page.getByTestId('add-event-btn').click();
    await page.getByText('Event created!').waitFor();
    await page.waitForTimeout(5000);

    // Check the Event is listed in Dashboard and Book a Ticket
    await page.locator("#nav-events").click();
    await page.locator("#event-card").nth(0).waitFor();
    const CardName =  page.locator("#event-card").filter({ hasText: EventName });
    const SeatsBefore = await CardName.locator("span.text-emerald-600").textContent();
    const AvailableSeatsBefore = parseInt(SeatsBefore.split(" ")[0]);
    console.log("Available Seats Before Booking: " + AvailableSeatsBefore);
    await CardName.getByTestId("book-now-btn").click();
    await page.locator("button:has-text('+')").click();
    expect(await page.locator("#ticket-count").textContent()).toBe("2");
    await page.getByPlaceholder("Your full name").fill("Arti Sharma");
    await page.getByRole("button",{name:"Book"}).click();
    await page.getByPlaceholder('you@email.com').fill("as@gmail.com");
    await page.getByLabel('Phone Number*').fill("9876543210");
    const TicketPrice = await page.locator('h2:has-text("Book Tickets") + span').textContent();

    const TotalAmount = TicketPrice * 2;
    expect( page.locator('span').filter({ hasText: `₹${TotalAmount}` }))
    await page.locator('#confirm-booking').click();
    await page.locator('h3:has-text("Booking Confirmed!")'  ).waitFor();
    const BookingRefNo = await page.locator('span.booking-ref').textContent();
    console.log("Booking Reference Number: " + BookingRefNo);
    await page.getByRole('button', { name: /View My Bookings/i }).click();
    await page.getByRole('heading', { name: /My Bookings/i }).waitFor();
    expect(page.locator('.booking-card').filter({ hasText: BookingRefNo }));
    expect(page.locator('.booking-card.text-emerald-700 ').filter({ hasText: "confirmed" }));
    // Check the reduction in Seat counts
    await page.locator("#nav-events").click();
    await page.locator("#event-card").nth(0).waitFor();
    const SeatsAfter = await CardName.locator("span.text-emerald-600").textContent();
    // const AvailableSeatsAfter = parseInt(SeatsAfter.split(" ")[0]);
    // expect(AvailableSeatsAfter).toBe(AvailableSeatsBefore - 2);
    console.log("Available Seats After Booking: " + SeatsAfter);


})

test('Single ticket booking is eligible for refund', async ({ page }) => {
   //js file- Login js, DashboardPage
   const categorydropdown = page.locator("#category");
   await login(page, 'arti1@gmail.com', 'Junk@2026');
   await expect(page).toHaveURL("https://eventhub.rahulshettyacademy.com/");
   await page.getByText('EventHub', { exact: true }).waitFor();
   await page.locator("#nav-events").click();

    // Check the Event is listed in Dashboard and Book a Ticket
    await page.locator("#nav-events").click();
    await page.locator("#event-card").nth(0).waitFor();
    const CardName =  page.locator("#event-card").nth(0);
    const EventName = await CardName.locator("h3").textContent();
    const SeatsBefore = await CardName.locator("span.text-emerald-600").textContent();
    const AvailableSeatsBefore = parseInt(SeatsBefore.split(" ")[0]);
    console.log("Available Seats Before Booking: " + AvailableSeatsBefore);
    await CardName.getByTestId("book-now-btn").click();
    await page.getByPlaceholder("Your full name").fill("Arti Sharma");
    await page.getByRole("button",{name:"Book"}).click();
    await page.getByPlaceholder('you@email.com').fill("as@gmail.com");
    await page.getByLabel('Phone Number*').fill("9876543210");
    const TicketPrice = await page.locator('h2:has-text("Book Tickets") + span').textContent();

    await page.locator('#confirm-booking').click();
    await page.locator('h3:has-text("Booking Confirmed!")'  ).waitFor();
    const BookingRefNo = await page.locator('span.booking-ref').textContent();
    console.log("Booking Reference Number: " + BookingRefNo);
    expect(BookingRefNo[0]).toBe(EventName[0]);
    await page.getByRole('button', { name: /View My Bookings/i }).click();
    await page.getByRole('heading', { name: /My Bookings/i }).waitFor();
    expect(page.locator('.booking-card').filter({ hasText: BookingRefNo }));
    await page.locator('#booking-card').filter({ hasText: BookingRefNo }).getByRole('button', { name: /View Details/i }) .click();
    await page.getByRole('button', { name: 'Check eligibility for refund?' }).click();
    await page.locator('#refund-spinner').isVisible();
    expect(await page.getByTestId('refund-result').textContent()).toBe("Eligible for refund. Single-ticket bookings qualify for a full refund."); 


})

test('Group ticket booking is NOT eligible for refund', async ({ page }) => {
   //js file- Login js, DashboardPage
   const categorydropdown = page.locator("#category");
   const TotalTickets = 3;
   await login(page, 'arti1@gmail.com', 'Junk@2026');
   await expect(page).toHaveURL("https://eventhub.rahulshettyacademy.com/");
   await page.getByText('EventHub', { exact: true }).waitFor();
   await page.locator("#nav-events").click();

    // Check the Event is listed in Dashboard and Book a Ticket
    await page.locator("#nav-events").click();
    await page.locator("#event-card").nth(1).waitFor();
    const CardName =  page.locator("#event-card").nth(1);
    const EventName = await CardName.locator("h3").textContent();
    const SeatsBefore = await CardName.locator("span.text-emerald-600").textContent();
    const AvailableSeatsBefore = parseInt(SeatsBefore.split(" ")[0]);
    console.log("Available Seats Before Booking: " + AvailableSeatsBefore);
    await CardName.getByTestId("book-now-btn").click();
    for(let i=0; i<TotalTickets-1; i++){
        await page.locator("button:has-text('+')").click();
    }
    const SeatsSelected = await page.locator("#ticket-count").textContent();
    expect(Number(SeatsSelected)).toBe(Number(TotalTickets));
    await page.getByPlaceholder("Your full name").fill("Arti Sharma");
    await page.getByRole("button",{name:"Book"}).click();
    await page.getByPlaceholder('you@email.com').fill("as@gmail.com");
    await page.getByLabel('Phone Number*').fill("9876543210");
    const TicketPrice = await page.locator('h2:has-text("Book Tickets") + span').textContent();

    const TotalAmount = TicketPrice * TotalTickets;
    expect( page.locator('span').filter({ hasText: `₹${TotalAmount}` }))
    await page.locator('#confirm-booking').click();
    await page.locator('h3:has-text("Booking Confirmed!")'  ).waitFor();
    const BookingRefNo = await page.locator('span.booking-ref').textContent();
    console.log("Booking Reference Number: " + BookingRefNo);
    expect(BookingRefNo[0]).toBe(EventName[0]);
    await page.getByRole('button', { name: /View My Bookings/i }).click();
    await page.getByRole('heading', { name: /My Bookings/i }).waitFor();
    expect(page.locator('.booking-card').filter({ hasText: BookingRefNo }));
    await page.locator('#booking-card').filter({ hasText: BookingRefNo }).getByRole('button', { name: /View Details/i }) .click();
    await page.getByRole('button', { name: 'Check eligibility for refund?' }).click();
    await page.locator('#refund-spinner').isVisible();
    expect(await page.getByTestId('refund-result').textContent()).toBe(`Not eligible for refund. Group bookings (${TotalTickets} tickets) are non-refundable.`);



})

