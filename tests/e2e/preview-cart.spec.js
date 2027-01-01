// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Preview cart & checkout flows (localStorage only).
 * Assumes demo product data ships with the static app.
 */

test.describe('Preview cart & checkout', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // Clear any prior local state
    await page.evaluate(() => {
      localStorage.removeItem('sh_cart');
      localStorage.removeItem('sh_orders');
      localStorage.removeItem('sh_user');
    });
    await page.reload();
  });

  test('empty cart shows helpful empty state', async ({ page }) => {
    await page.locator('#bottom-nav').getByText('Cart').click();
    await expect(page.getByText(/cart is empty/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Browse shops/i })).toBeVisible();
  });

  test('add product → cart badge → quantity controls → checkout validation', async ({
    page,
  }) => {
    // Open first category that is likely to have products (Grocery or similar)
    const grocery = page.locator('button.cat-item').filter({ hasText: /Grocery|Vegetables|Food/i }).first();
    if (await grocery.count()) {
      await grocery.click();
    } else {
      await page.locator('button.cat-item').first().click();
    }

    // Open first shop
    const shopCard = page.locator('.shop-card').first();
    if ((await shopCard.count()) === 0) {
      test.skip(true, 'No demo shops available in this category');
      return;
    }
    await shopCard.click();

    // Add first product if present
    const addBtn = page.locator('button.btn-primary.btn-sm', { hasText: /Add/i }).first();
    if ((await addBtn.count()) === 0) {
      // Service / venue shops may not have product add buttons
      test.skip(true, 'No add-to-cart product buttons on this shop');
      return;
    }
    await addBtn.click();

    // Toast or cart bar should appear
    await expect(
      page.locator('.cart-bar, .toast.show').first()
    ).toBeVisible({ timeout: 5000 });

    // Open cart via bottom nav
    await page.locator('#bottom-nav').getByText('Cart').click();
    await expect(page.getByText(/Preview Cart/i)).toBeVisible();
    await expect(page.locator('.product-item').first()).toBeVisible();

    // Quantity stepper
    const qty = page.locator('.qty-control span').first();
    const before = Number(await qty.textContent());
    await page.locator('.qty-control button', { hasText: '+' }).first().click();
    await expect(qty).toHaveText(String(before + 1));

    // Checkout
    await page.getByRole('button', { name: /Proceed to Checkout/i }).click();
    await expect(page.getByRole('heading', { name: /Checkout/i })).toBeVisible();

    // Invalid mobile should be rejected
    await page.locator('#co-mobile').fill('123');
    await page.getByRole('button', { name: /Save preview order/i }).click();
    await expect(page.locator('.toast.show')).toContainText(/valid 10-digit/i);

    // Valid mobile → order saved
    await page.locator('#co-name').fill('Test Resident');
    await page.locator('#co-mobile').fill('9876543210');
    await page.locator('#co-address').fill('Tower A, 101');
    await page.getByRole('button', { name: /Save preview order/i }).click();

    await expect(page.getByText(/Preview order saved/i)).toBeVisible();
    await expect(page.getByText(/Reference/i)).toBeVisible();
  });

  test('mobile validation on profile form', async ({ page }) => {
    await page.locator('#bottom-nav').getByText('Profile').click();
    await page.locator('#prof-mobile').fill('12345');
    await page.getByRole('button', { name: /Save local preview profile/i }).click();
    await expect(page.locator('.toast.show')).toContainText(/valid 10-digit/i);
  });
});
