// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Lightweight accessibility smoke checks.
 * Not a full axe scan — focuses on critical keyboard / focus / label issues
 * that matter for a mobile community app.
 */

test.describe('Accessibility smoke', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('primary interactive elements are focusable and have accessible names', async ({
    page,
  }) => {
    // Top bar actions
    for (const id of ['#search-btn', '#notif-btn']) {
      const btn = page.locator(id);
      await expect(btn).toBeVisible();
      const label = await btn.getAttribute('aria-label');
      expect(label, `${id} missing aria-label`).toBeTruthy();
    }

    // Category buttons
    const cat = page.locator('button.cat-item').first();
    await expect(cat).toBeVisible();
    await cat.focus();
    await expect(cat).toBeFocused();

    // Bottom nav links
    const homeNav = page.locator('#bottom-nav a').first();
    await homeNav.focus();
    await expect(homeNav).toBeFocused();
  });

  test('search overlay traps focus path reasonably and can be closed', async ({ page }) => {
    await page.locator('#search-btn').click();
    const input = page.locator('#search-input');
    await expect(input).toBeVisible();
    await input.focus();
    await expect(input).toBeFocused();

    // Escape path via Close button
    await page.getByRole('button', { name: /Close/i }).click();
    await expect(page.locator('#search-overlay.open')).toHaveCount(0);
  });

  test('form labels exist on profile screen', async ({ page }) => {
    await page.locator('#bottom-nav').getByText('Profile').click();
    await expect(page.locator('label', { hasText: /Your name/i })).toBeVisible();
    await expect(page.locator('label', { hasText: /Mobile number/i })).toBeVisible();
    await expect(page.locator('#prof-name')).toHaveAttribute('placeholder', /.+/);
  });

  test('reduced-motion preference does not break layout', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    await expect(page.locator('.logo')).toBeVisible();
    await expect(page.locator('button.cat-item').first()).toBeVisible();
  });
});
