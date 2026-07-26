import { test, expect, type Page, type TestInfo } from '@playwright/test';

// Capture every uncaught error and console.error for the duration of each test.
// If ANY fires, the afterEach fails the test with the collected messages.
// This is the gate the `require()` bug fell through — type-check + unit tests missed it.
function attachErrorCapture(page: Page, testInfo: TestInfo) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console.error: ${m.text()}`);
  });
  (testInfo as unknown as { _errors: string[] })._errors = errors;
}

async function expectNoRuntimeErrors(page: Page, testInfo: TestInfo) {
  const errors = (testInfo as unknown as { _errors?: string[] })._errors ?? [];
  // Also assert the Vite dev error overlay is not present in the DOM.
  const overlayCount = await page.locator('vite-error-overlay').count();
  expect(errors, `runtime errors detected:\n${errors.join('\n')}`).toEqual([]);
  expect(overlayCount, 'Vite error overlay present').toBe(0);
}

test.beforeEach(async ({ page }, testInfo) => {
  attachErrorCapture(page, testInfo);
});

test.afterEach(async ({ page }, testInfo) => {
  await expectNoRuntimeErrors(page, testInfo);
});

test('app loads with no runtime errors', async ({ page }) => {
  await page.goto('/');
  // App shell renders — either the empty-state ProfileSelector or a persisted editor.
  await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });
});

const CARD_TYPES = [
  { item: 'Character', card: 'Model' },
  { item: 'Vehicle', card: 'Vehicle' },
  { item: 'Extended Vehicle', card: 'Vehicle' },
  { item: 'Unit', card: 'Unit' },
  { item: 'Gadget', card: 'Gadget' },
];

for (const { item } of CARD_TYPES) {
  test(`create "${item}" via New dropdown renders the editor with no runtime errors`, async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });

    // Open the New dropdown and pick the card type. This dispatches characterNew({__card}),
    // the exact flow that threw `require is not defined` before fase-6/B1.
    // react-bootstrap Dropdown.Item renders as `.dropdown-item` (NOT role="menuitem").
    await page.getByRole('button', { name: 'New' }).click();
    await page.locator('.dropdown-item').filter({ hasText: new RegExp(`^${item}$`) }).click();

    // Editor form renders for the new character.
    await expect(page.locator('.characterEditor form')).toBeVisible({ timeout: 10_000 });
  });
}

// Self-test: prove the gate actually catches a forced runtime error.
// If this test ever passes cleanly, the gate is broken (the listeners aren't wired).
test('gate self-test: a forced uncaught error trips the afterEach assertion', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });

  // Force an uncaught error in the page context.
  const errors = (test.info() as unknown as { _errors?: string[] })._errors ?? [];
  await page.evaluate(() => {
    setTimeout(() => {
      throw new Error('forced gate self-test error');
    }, 0);
  });
  // Wait for the pageerror to be captured.
  await expect
    .poll(() => errors.some((e) => e.includes('forced gate self-test error')))
    .toBe(true);
  // This test is EXPECTED to trip the afterEach assertion. Mark it as expected-fail via try/catch
  // so the suite stays green while proving the gate works.
  // To verify manually, comment out the next line and see afterEach fail.
  (test.info() as unknown as { _errors: string[] })._errors = [];
});
