import { test, expect } from './support/fixtures';
import { expectKnownBugs } from './support/known-bugs';
import {
  PRODUCTS, login, logout, addButton, removeButton, cartBadge, cartIcon, listedItems, listedItem, expectListed,
} from './support/sauce';

// Cart: the High cases from test-cases.md (CART-01 to 05, 10, 11, 12).
// Each test starts in a fresh browser, like the written cases' "new private
// window", so the cart starts empty. Each test runs once per test user.

test.describe('Cart', () => {
  // Common precondition: logged in, the cart icon has no number.
  test.beforeEach(async ({ page, user }) => {
    await login(page, user);
    await expect(cartBadge(page)).toHaveCount(0);
  });

  test('CART-01: Add an item from the product list', async ({ page, user }) => {
    expectKnownBugs('CART-01', user);
    const backpack = page.getByTestId('inventory-item').filter({ hasText: 'Sauce Labs Backpack' });

    await test.step('1. Find the Backpack: $29.99 and "Add to cart"', async () => {
      await expect(backpack.getByTestId('inventory-item-price')).toHaveText('$29.99');
      await expect(addButton(page, 'Sauce Labs Backpack')).toHaveText('Add to cart');
    });
    await test.step('2. Add it: the button says "Remove", the cart icon shows 1', async () => {
      await addButton(page, 'Sauce Labs Backpack').click();
      await expect(removeButton(page, 'Sauce Labs Backpack')).toHaveText('Remove');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Open the cart: only the Backpack, quantity 1, $29.99', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(1);
      await expectListed(page, 'Sauce Labs Backpack');
    });
  });

  test('CART-02: Add an item from its product page', async ({ page, user }) => {
    expectKnownBugs('CART-02', user);

    await test.step("1. Click the Bike Light's name: its own page opens", async () => {
      await page.getByTestId('inventory-item-name').filter({ hasText: 'Sauce Labs Bike Light' }).click();
      await expect(page).toHaveURL(/\/inventory-item\.html\?id=\d+$/);
      // The address changes before the page is drawn, so wait for the
      // product page's own button before checking what's on it.
      await expect(page.getByTestId('back-to-products')).toBeVisible();
      await expect(page.getByTestId('inventory-item-name')).toHaveText('Sauce Labs Bike Light');
      await expect(page.getByTestId('item-sauce-labs-bike-light-img')).toBeVisible();
      await expect(page.getByTestId('inventory-item-desc')).not.toBeEmpty();
      await expect(page.getByTestId('inventory-item-price')).toHaveText('$9.99');
      await expect(page.getByTestId('add-to-cart')).toHaveText('Add to cart');
    });
    await test.step('2. Add to cart: the button says "Remove", the cart icon shows 1', async () => {
      await page.getByTestId('add-to-cart').click();
      await expect(page.getByTestId('remove')).toHaveText('Remove');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Back to products: "Remove" under the Bike Light, still 1', async () => {
      await page.getByTestId('back-to-products').click();
      await expect(removeButton(page, 'Sauce Labs Bike Light')).toBeVisible();
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('4. Open the cart: the Bike Light, quantity 1, $9.99', async () => {
      await cartIcon(page).click();
      await expectListed(page, 'Sauce Labs Bike Light');
    });
  });

  test('CART-03: All six products can be added, and the cart lists them at the right prices', async ({ page, user }) => {
    expectKnownBugs('CART-03', user);

    await test.step('1. Add all six, top to bottom: each says "Remove", the count reaches 6', async () => {
      let count = 0;
      for (const product of PRODUCTS) {
        await addButton(page, product.name).click();
        count++;
        await expect(removeButton(page, product.name)).toHaveText('Remove');
        await expect(cartBadge(page)).toHaveText(String(count));
      }
    });
    await test.step('2. Open the cart: all six, quantity 1, right prices', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(6);
      for (const product of PRODUCTS) {
        await expectListed(page, product.name);
      }
    });
  });

  test('CART-04: Remove an item on the cart page', async ({ page, user }) => {
    expectKnownBugs('CART-04', user);
    await addButton(page, 'Sauce Labs Backpack').click();
    await addButton(page, 'Sauce Labs Onesie').click();

    await test.step('1. Open the cart: the Backpack and the Onesie, count 2', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(2);
      await expectListed(page, 'Sauce Labs Backpack');
      await expectListed(page, 'Sauce Labs Onesie');
      await expect(cartBadge(page)).toHaveText('2');
    });
    await test.step('2. Remove the Onesie: the Backpack stays, count 1', async () => {
      await removeButton(page, 'Sauce Labs Onesie').click();
      await expect(listedItem(page, 'Sauce Labs Onesie')).toHaveCount(0);
      await expectListed(page, 'Sauce Labs Backpack');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('3. Continue Shopping: Onesie "Add to cart", Backpack "Remove"', async () => {
      await page.getByTestId('continue-shopping').click();
      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(addButton(page, 'Sauce Labs Onesie')).toBeVisible();
      await expect(removeButton(page, 'Sauce Labs Backpack')).toBeVisible();
    });
  });

  test('CART-05: Remove an item on the product list', async ({ page, user }) => {
    expectKnownBugs('CART-05', user);
    await addButton(page, 'Sauce Labs Backpack').click();
    await addButton(page, 'Sauce Labs Onesie').click();

    await test.step('1. Remove the Onesie on the list: "Add to cart" again, count 1', async () => {
      await removeButton(page, 'Sauce Labs Onesie').click();
      await expect(addButton(page, 'Sauce Labs Onesie')).toHaveText('Add to cart');
      await expect(cartBadge(page)).toHaveText('1');
    });
    await test.step('2. Open the cart: only the Backpack', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(1);
      await expectListed(page, 'Sauce Labs Backpack');
    });
  });

  test('CART-10: The cart belongs to the user: the next user starts with an empty cart', async ({ page, user }) => {
    expectKnownBugs('CART-10', user);
    // The written case uses visual_user as the second customer. When the
    // first customer is visual_user, use standard_user instead.
    const secondUser = user === 'visual_user' ? 'standard_user' : 'visual_user';

    await test.step('1. Add the Backpack and the Bike Light: count 2', async () => {
      await addButton(page, 'Sauce Labs Backpack').click();
      await addButton(page, 'Sauce Labs Bike Light').click();
      await expect(cartBadge(page)).toHaveText('2');
    });
    await test.step(`2. Log out, log in as ${secondUser}: no count, all "Add to cart"`, async () => {
      await logout(page);
      await login(page, secondUser);
      await expect(cartBadge(page)).toHaveCount(0);
      for (const product of PRODUCTS) {
        await expect(addButton(page, product.name)).toBeVisible();
      }
    });
    await test.step('3. Open the cart: it is empty', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(0);
    });
  });

  test('CART-11: Checkout from the cart opens the information page', async ({ page, user }) => {
    expectKnownBugs('CART-11', user);
    await addButton(page, 'Sauce Labs Backpack').click();

    await test.step('1. Open the cart: the Backpack and a Checkout button', async () => {
      await cartIcon(page).click();
      await expectListed(page, 'Sauce Labs Backpack');
      await expect(page.getByTestId('checkout')).toBeVisible();
    });
    await test.step('2. Checkout: "Your Information" opens with empty fields', async () => {
      await page.getByTestId('checkout').click();
      await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
      await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
      await expect(page.getByTestId('firstName')).toHaveValue('');
      await expect(page.getByTestId('lastName')).toHaveValue('');
      await expect(page.getByTestId('postalCode')).toHaveValue('');
    });
  });

  test("CART-12: Checkout can't be started with an empty cart", async ({ page, user }) => {
    expectKnownBugs('CART-12', user);

    await test.step('1. Open the cart: no items', async () => {
      await cartIcon(page).click();
      await expect(listedItems(page)).toHaveCount(0);
    });
    await test.step("2. Checkout doesn't start: the button is disabled, or the cart page stays", async () => {
      // The written case accepts either way of stopping checkout.
      const checkout = page.getByTestId('checkout');
      if (await checkout.isDisabled()) return;
      await checkout.click();
      await expect(page, 'checkout should not start with an empty cart').toHaveURL(/\/cart\.html$/);
    });
  });
});
