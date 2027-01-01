// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Preview (unauthenticated) home & discovery flows.
 * These run against the static frontend only — no Worker required.
 */

test.describe('Preview home & discovery', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.logo')).toContainText('StreetHub');
  });

  test('shows sample-preview banner and community entry CTA', async ({ page }) => {
    await expect(page.getByText(/Sample preview only/i)).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Sign in or create an account/i })
    ).toBeVisible();
  });

  test('renders category grid with accessible buttons', async ({ page }) => {
    const cats = page.locator('button.cat-item');
    await expect(cats.first()).toBeVisible();
    const count = await cats.count();
    expect(count).toBeGreaterThanOrEqual(4);

    // Each category button should have an accessible name
    for (let i = 0; i < Math.min(count, 6); i++) {
      const name = await cats.nth(i).getAttribute('aria-label');
      expect(name, `category ${i} missing aria-label`).toBeTruthy();
    }
  });

  test('opens a category and shows shop cards or empty state', async ({ page }) => {
    const firstCat = page.locator('button.cat-item').first();
    await firstCat.click();

    // Back control present
    await expect(page.getByRole('button', { name: /Back/i })).toBeVisible();

    // Either shop cards or an empty message
    const hasShops = (await page.locator('.shop-card').count()) > 0;
    const hasEmpty = await page.locator('.empty').isVisible().catch(() => false);
    expect(hasShops || hasEmpty).toBeTruthy();
  });

  test('quick-search chips open the search overlay', async ({ page }) => {
    const milkChip = page.getByRole('button', { name: /^Milk$/i });
    if (await milkChip.isVisible()) {
      await milkChip.click();
      await expect(page.locator('#search-overlay.open')).toBeVisible();
      await expect(page.locator('#search-input')).toHaveValue(/milk/i);
      await page.getByRole('button', { name: /Close/i }).click();
      await expect(page.locator('#search-overlay.open')).toHaveCount(0);
    }
  });

  test('search overlay requires at least 2 characters', async ({ page }) => {
    await page.locator('#search-btn').click();
    await expect(page.locator('#search-overlay.open')).toBeVisible();
    await page.locator('#search-input').fill('a');
    await expect(page.getByText(/at least 2 characters/i)).toBeVisible();
  });

  test('bottom nav highlights Home and navigates to Cart / Profile', async ({ page }) => {
    const nav = page.locator('#bottom-nav');
    await expect(nav.getByText('Home')).toBeVisible();

    await nav.getByText('Cart').click();
    await expect(page.getByText(/cart is empty|Preview Cart/i)).toBeVisible();

    await nav.getByText('Profile').click();
    await expect(page.getByRole('heading', { name: /Profile/i })).toBeVisible();
    await expect(
      page.getByRole('button', { name: /Sign in or create a community account/i })
    ).toBeVisible();
  });

  test('Favourites shows coming-soon empty state', async ({ page }) => {
    await page.locator('#bottom-nav').getByText('Saved').click();
    await expect(page.getByText(/Coming in the next version/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Explore shops/i })).toBeVisible();
  });
});
