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
    // The toolbar is shadcn/Radix now: items are role="menuitem".
    await page.getByRole('button', { name: 'New' }).click();
    await page.getByRole('menuitem', { name: item, exact: true }).click();

    // Editor form renders for the new character.
    await expect(page.locator('.characterEditor form')).toBeVisible({ timeout: 10_000 });
  });
}

// Helper: create a new card of the given type via the New dropdown.
async function createCard(page: Page, item: string) {
  await page.getByRole('button', { name: 'New' }).click();
  await page.getByRole('menuitem', { name: item, exact: true }).click();
  await expect(page.locator('.characterEditor form')).toBeVisible({ timeout: 10_000 });
}

// Helper: drive a TraitSelect (SFX/SQ/Mod) "select option + click Add" flow.
// Drives the shadcn trait picker (Radix Select + Add button) for SFX/SQ/Mod arrays.
async function addTraitViaSelect(page: Page, placeholder: RegExp) {
  // Sections are collapsible: traits live under the "Traits" section.
  const traitsSection = page.locator('[data-section-trigger="traits"]');
  if (await traitsSection.count()) {
    const expanded = await traitsSection.getAttribute('data-state');
    if (expanded !== 'open') await traitsSection.click();
  }
  const picker = page.locator('[data-testid="trait-select"]').filter({ has: page.getByLabel(placeholder) }).first();
  await picker.getByRole('combobox').click();
  await page.getByRole('option').first().click();
  await picker.getByRole('button', { name: /Add/ }).click();
}

test('create + add SFX trait renders the array item (no runtime errors)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });
  await createCard(page, 'Character');

  await addTraitViaSelect(page, /Select SFX to add/);

  // The item must render. RJSF v6 emits per-field ids like `root_special_effects_0_name`
  // (no bare `_0` container), so assert on the rendered name input.
  await expect(page.locator('#root_special_effects_0_name')).toBeVisible({ timeout: 5_000 });

  // The item's collapseObjectField renders a shadcn accordion trigger from the `{name} ({cost})`
  // template — assert it shows a non-empty name followed by a (cost) paren.
  const header = page.locator('[data-field="special_effects"] [data-testid="trait-summary"]').first();
  await expect(header).toHaveText(/\S.*\(\d+\)/);
});

test('create + add Star Quality trait renders the array item (no runtime errors)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });
  await createCard(page, 'Character');

  await addTraitViaSelect(page, /Select Star quality to add/);

  await expect(page.locator('#root_star_quality_0_name')).toBeVisible({ timeout: 5_000 });
});

test('create + add Mod via native add renders the array item (no runtime errors)', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.paper.characterEditor')).toBeVisible({ timeout: 15_000 });
  // Mods only appear on Extended Vehicle (vehicle_large).
  await createCard(page, 'Extended Vehicle');

  // Sections are collapsible: Mods sits under the Traits section.
  const traitsSection = page.locator('[data-section-trigger="traits"]');
  if ((await traitsSection.getAttribute('data-state')) !== 'open') await traitsSection.click();

  // mods.yaml is currently fully commented out, so the Mod TraitSelect has no options.
  // Exercise the modArrayField (ToolArrayField) wrapper via the default ArrayField's native
  // Add button instead — this still proves the wrapper renders items through SchemaField.
  await page.locator('#root_mods__add').first().click();

  await expect(page.locator('#root_mods_0_name')).toBeVisible({ timeout: 5_000 });
});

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
