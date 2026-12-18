import { type Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import {
  PRODUCTS, VALID_CUSTOMER, login, startCheckout, fillCustomer, addButton, cartBadge, cartIcon,
  listedItems, expectListed,
} from './support/sauce';
import { pdfLines } from './support/pdf';

// Checkout: the High cases from test-cases.md (CHECKOUT-01, 02, 04, 05, 06).
// Each test starts in a fresh browser, so the cart starts empty. Each test
// runs once per test user.

/** The three totals on the checkout overview. */
async function expectTotals(page: Page, itemTotal: string, tax: string, total: string) {
  await expect(page.getByTestId('subtotal-label')).toHaveText(`Item total: ${itemTotal}`);
  await expect(page.getByTestId('tax-label')).toHaveText(`Tax: ${tax}`);
  await expect(page.getByTestId('total-label')).toHaveText(`Total: ${total}`);
}

/** A date the way the receipt writes it, e.g. "December 18, 2026". */
function receiptDate(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

test.describe('Checkout', () => {
  test.beforeEach(async ({ page, user }) => {
    await login(page, user);
  });

  test('CHECKOUT-01: Place an order for one item, from start to finish', async ({ page, user }, testInfo) => {
    expectKnownBugs('CHECKOUT-01', user);
    await startCheckout(page, ['Sauce Labs Bolt T-Shirt']);

    await test.step('1. Fill in the valid data set', async () => {
      await fillCustomer(page, VALID_CUSTOMER);
    });
    await test.step('2. Continue: the overview lists the Bolt T-Shirt, with payment and shipping', async () => {
      await page.getByTestId('continue').click();
      await expect(page.getByTestId('title')).toHaveText('Checkout: Overview');
      await expect(listedItems(page)).toHaveCount(1);
      await expectListed(page, 'Sauce Labs Bolt T-Shirt');
      await expect(page.getByTestId('payment-info-value')).not.toBeEmpty();
      await expect(page.getByTestId('shipping-info-value')).not.toBeEmpty();
    });
    await test.step('3. Totals: $15.99, tax $1.28, total $17.27', async () => {
      await expectTotals(page, '$15.99', '$1.28', '$17.27');
    });
    await test.step('4. Finish: "Thank you for your order!", cart icon has no number', async () => {
      await page.getByTestId('finish').click();
      await expect(page.getByTestId('title')).toHaveText('Checkout: Complete!');
      await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
      await expect(cartBadge(page)).toHaveCount(0);
    });
    await test.step('5. Generate PDF order: the receipt has the order', async () => {
      // Note today's date before and after, in case the run crosses midnight.
      const dateBefore = receiptDate(new Date());

      // Start waiting for the download before clicking, so it isn't missed.
      const downloadStarted = page.waitForEvent('download');
      await page.getByTestId('generate-pdf-order').click();
      const download = await downloadStarted;

      const pdfPath = testInfo.outputPath(download.suggestedFilename());
      await download.saveAs(pdfPath);
      await testInfo.attach('order receipt', { path: pdfPath, contentType: 'application/pdf' });
      const lines = await pdfLines(pdfPath);
      testInfo.annotations.push({ type: 'receipt', description: lines.join(' | ') });

      const dateAfter = receiptDate(new Date());
      const orderDateLine = lines.find((line) => line.startsWith('Order Date')) ?? '(no Order Date line)';
      const isToday = orderDateLine.startsWith(`Order Date ${dateBefore}`) || orderDateLine.startsWith(`Order Date ${dateAfter}`);

      expect(lines).toContain('Order Receipt');
      expect(isToday, `the order date is today: "${orderDateLine}"`).toBe(true);
      // The receipt spaces out its headings ("S H I P TO"), so ignore spaces
      // to find the Ship To heading. The name and zip are the two lines under it.
      const shipToHeading = lines.findIndex((line) => line.replaceAll(' ', '') === 'SHIPTO');
      expect(lines[shipToHeading + 1], 'Ship To name').toBe('Test Customer');
      expect(lines[shipToHeading + 2], 'Ship To zip').toBe('12345');
      expect(lines).toContain('Sauce Labs Bolt T-Shirt $15.99');
      expect(lines).toContain('Item total $15.99');
      expect(lines).toContain('Tax $1.28');
      expect(lines).toContain('Total $17.27');
    });
    await test.step('6. Back Home: the product list, every product "Add to cart"', async () => {
      await page.getByTestId('back-to-products').click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      for (const product of PRODUCTS) {
        await expect(addButton(page, product.name)).toBeVisible();
      }
    });
    await test.step('7. Open the cart: it is empty', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(0);
    });
  });

  test('CHECKOUT-02: Totals are right with several items', async ({ page, user }) => {
    expectKnownBugs('CHECKOUT-02', user);
    await startCheckout(page, ['Sauce Labs Backpack', 'Sauce Labs Bike Light', 'Sauce Labs Onesie']);

    await test.step('1. Fill in the valid data set and continue: the three items are listed', async () => {
      await fillCustomer(page, VALID_CUSTOMER);
      await page.getByTestId('continue').click();
      await expect(listedItems(page)).toHaveCount(3);
      await expectListed(page, 'Sauce Labs Backpack');
      await expectListed(page, 'Sauce Labs Bike Light');
      await expectListed(page, 'Sauce Labs Onesie');
    });
    await test.step('2. Totals: $47.97, tax $3.84, total $51.81', async () => {
      await expectTotals(page, '$47.97', '$3.84', '$51.81');
    });
  });

  // CHECKOUT-04 to 06 are the same test with a different field left empty,
  // so they're written once and run for each row of this table.
  const requiredFields = [
    {
      caseId: 'CHECKOUT-04', label: 'First Name', emptyField: 'firstName',
      fillIn: { lastName: 'Customer', postalCode: '12345' },
      message: 'Error: First Name is required',
    },
    {
      caseId: 'CHECKOUT-05', label: 'Last Name', emptyField: 'lastName',
      fillIn: { firstName: 'Test', postalCode: '12345' },
      message: 'Error: Last Name is required',
    },
    {
      caseId: 'CHECKOUT-06', label: 'Zip/Postal Code', emptyField: 'postalCode',
      fillIn: { firstName: 'Test', lastName: 'Customer' },
      message: 'Error: Postal Code is required',
    },
  ];

  for (const required of requiredFields) {
    test(`${required.caseId}: ${required.label} is required`, async ({ page, user }) => {
      expectKnownBugs(required.caseId, user);
      await startCheckout(page, ['Sauce Labs Backpack']);

      await test.step(`1. Fill in everything except ${required.label}`, async () => {
        await fillCustomer(page, required.fillIn);
        await expect(page.getByTestId(required.emptyField)).toHaveValue('');
      });
      await test.step(`2. Continue: the page stays, "${required.message}"`, async () => {
        await page.getByTestId('continue').click();
        await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
        await expect(page.getByTestId('error')).toHaveText(required.message);
      });
    });
  }
});
