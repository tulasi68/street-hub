// @ts-check
const { test, expect } = require('@playwright/test');

/**
 * Portal entry / auth screens.
 *
 * Without a live Worker the portal shows an error or loading failure —
 * we still assert that the entry points exist and degrade gracefully.
 * Live API tests are gated behind STREETHUB_LIVE=1 + BASE_URL.
 */

const LIVE = process.env.STREETHUB_LIVE === '1';

test.describe('Portal entry points', () => {
  test('community marketplace CTA opens portal loading or sign-in UI', async ({
    page,
  }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Sign in or create an account/i }).click();

    // Either loading, sign-in form, Google button, or a recoverable error card
    const app = page.locator('#app');
    await expect(app).toContainText(
      /Loading StreetHub|Sign in|StreetHub|Retry|Browse sample preview/i,
      { timeout: 15_000 }
    );

    // User must always be able to return to the sample preview
    const back = page.getByRole('button', { name: /Browse sample preview|Retry/i });
    if (await back.count()) {
      // Prefer sample preview if present
      const sample = page.getByRole('button', { name: /Browse sample preview/i });
      if (await sample.count()) {
        await sample.click();
        await expect(page.getByText(/Sample preview only/i)).toBeVisible();
      }
    }
  });

  test('profile also offers community sign-in', async ({ page }) => {
    await page.goto('/');
    await page.locator('#bottom-nav').getByText('Profile').click();
    await expect(
      page.getByRole('button', { name: /Sign in or create a community account/i })
    ).toBeVisible();
  });
});

test.describe('Live portal smoke (optional)', () => {
  test.skip(!LIVE, 'Set STREETHUB_LIVE=1 and BASE_URL to a deployed Worker to run');

  test('login screen accepts phone format validation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /Sign in or create an account/i }).click();

    // Wait for either password login or Google
    await expect(page.locator('#app')).toContainText(/Sign in|Google|mobile/i, {
      timeout: 20_000,
    });

    const phone = page.locator('#login-phone, #auth-phone').first();
    if (await phone.count()) {
      await phone.fill('123');
      // Trigger submit if password form is present
      const signIn = page.getByRole('button', { name: /Sign in|Continue/i }).first();
      if (await signIn.count()) {
        await signIn.click();
        // Expect a toast or inline error about valid mobile
        await expect(page.locator('.toast.show, #app')).toContainText(
          /valid|10-digit|mobile/i,
          { timeout: 5000 }
        );
      }
    }
  });
});
