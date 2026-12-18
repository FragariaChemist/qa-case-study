import { type Page } from '@playwright/test';
import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import {
  VALID_CUSTOMER, login, startCheckout, fillCustomer, checkoutField, addButton, cartBadge, cartIcon, cartRows,
  PRODUCTS, type ProductName,
} from './support/sauce';
import { pdfLines } from './support/pdf';

// Written cases: test-cases.md, Checkout section (the High cases). Each test
// starts in a new browser context, so the cart starts empty. Each test runs
// once per test user and is marked as expected to fail where the user
// coverage table lists a bug (support/known-bugs.ts).

const overviewRows = (page: Page) => page.locator('[data-test="cart-list"] [data-test="inventory-item"]');

/** The overview lists exactly these items, each quantity 1 at its price. */
async function expectOverviewItems(page: Page, items: ProductName[]) {
  await expect(overviewRows(page)).toHaveCount(items.length);
  for (const name of items) {
    const row = overviewRows(page).filter({ has: page.locator('[data-test="inventory-item-name"]', { hasText: name }) });
    await expect(row.locator('[data-test="item-quantity"]')).toHaveText('1');
    await expect(row.locator('[data-test="inventory-item-price"]')).toHaveText(PRODUCTS.find((p) => p.name === name)!.price);
  }
}

async function expectTotals(page: Page, itemTotal: string, tax: string, total: string) {
  await expect(page.locator('[data-test="subtotal-label"]')).toHaveText(`Item total: ${itemTotal}`);
  await expect(page.locator('[data-test="tax-label"]')).toHaveText(`Tax: ${tax}`);
  await expect(page.locator('[data-test="total-label"]')).toHaveText(`Total: ${total}`);
}

/** Today's date as the receipt writes it, e.g. "December 18, 2026". */
const receiptDate = (d = new Date()) => d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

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
      await page.locator('[data-test="continue"]').click();
      await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Overview');
      await expectOverviewItems(page, ['Sauce Labs Bolt T-Shirt']);
      await expect(page.locator('[data-test="payment-info-value"]')).not.toBeEmpty();
      await expect(page.locator('[data-test="shipping-info-value"]')).not.toBeEmpty();
    });
    await test.step('3. Totals: $15.99, tax $1.28, total $17.27', async () => {
      await expectTotals(page, '$15.99', '$1.28', '$17.27');
    });
    await test.step('4. Finish: "Thank you for your order!", cart icon has no number', async () => {
      await page.locator('[data-test="finish"]').click();
      await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Complete!');
      await expect(page.locator('[data-test="complete-header"]')).toHaveText('Thank you for your order!');
      await expect(cartBadge(page)).toHaveCount(0);
    });
    await test.step('5. Generate PDF order: the receipt has the order', async () => {
      const dateBefore = receiptDate();
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        page.locator('[data-test="generate-pdf-order"]').click(),
      ]);
      const path = testInfo.outputPath(download.suggestedFilename());
      await download.saveAs(path);
      await testInfo.attach('order receipt', { path, contentType: 'application/pdf' });
      const lines = await pdfLines(path);
      const text = lines.join('\n');
      testInfo.annotations.push({ type: 'receipt', description: lines.join(' | ') });

      expect(text).toContain('Order Receipt');
      // Accept the date at the start or end of the step, in case the run crosses midnight.
      expect(text).toMatch(new RegExp(`Order Date (${dateBefore}|${receiptDate()}) at `));
      const shipTo = lines.findIndex((l) => l.replace(/ /g, '') === 'SHIPTO');
      expect(lines.slice(shipTo + 1, shipTo + 3), 'Ship To').toEqual(['Test Customer', '12345']);
      expect(lines).toContain('Sauce Labs Bolt T-Shirt $15.99');
      expect(lines).toContain('Item total $15.99');
      expect(lines).toContain('Tax $1.28');
      expect(lines).toContain('Total $17.27');
    });
    await test.step('6. Back Home: the product list, every product "Add to cart"', async () => {
      await page.locator('[data-test="back-to-products"]').click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      for (const p of PRODUCTS) await expect(addButton(page, p.name)).toBeVisible();
    });
    await test.step('7. Open the cart: it is empty', async () => {
      await cartIcon(page).click();
      await expect(cartRows(page)).toHaveCount(0);
    });
  });

  test('CHECKOUT-02: Totals are right with several items', async ({ page, user }) => {
    expectKnownBugs('CHECKOUT-02', user);
    const items: ProductName[] = ['Sauce Labs Backpack', 'Sauce Labs Bike Light', 'Sauce Labs Onesie'];
    await startCheckout(page, items);

    await test.step('1. Fill in the valid data set and continue: the three items are listed', async () => {
      await fillCustomer(page, VALID_CUSTOMER);
      await page.locator('[data-test="continue"]').click();
      await expectOverviewItems(page, items);
    });
    await test.step('2. Totals: $47.97, tax $3.84, total $51.81', async () => {
      await expectTotals(page, '$47.97', '$3.84', '$51.81');
    });
  });

  // CHECKOUT-04 to 06: one required field left empty each time.
  const required = [
    { id: 'CHECKOUT-04', label: 'First Name', field: 'firstName', message: 'Error: First Name is required' },
    { id: 'CHECKOUT-05', label: 'Last Name', field: 'lastName', message: 'Error: Last Name is required' },
    { id: 'CHECKOUT-06', label: 'Zip/Postal Code', field: 'postalCode', message: 'Error: Postal Code is required' },
  ] as const;

  for (const c of required) {
    test(`${c.id}: ${c.label} is required`, async ({ page, user }) => {
      expectKnownBugs(c.id, user);
      await startCheckout(page, ['Sauce Labs Backpack']);

      await test.step(`1. Fill in everything except ${c.label}`, async () => {
        const { [c.field]: _left, ...others } = VALID_CUSTOMER;
        await fillCustomer(page, others);
        await expect(checkoutField(page, c.field)).toHaveValue('');
      });
      await test.step(`2. Continue: the page stays, "${c.message}"`, async () => {
        await page.locator('[data-test="continue"]').click();
        await expect(page.locator('[data-test="title"]')).toHaveText('Checkout: Your Information');
        await expect(page.locator('[data-test="error"]')).toHaveText(c.message);
      });
    });
  }
});
