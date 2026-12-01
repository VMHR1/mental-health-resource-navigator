import { test, expect } from '@playwright/test';

test.describe('Crisis paths give numbers to call', () => {
  test('"View crisis resources" shows crisis lines with call buttons', async ({ page }) => {
    await page.goto('/');
    await page.locator('#viewCrisisResources').click();

    const panel = page.locator('#crisisLines');
    await expect(panel).toBeVisible();
    await expect(panel.locator('a[href="tel:988"]')).toBeVisible();
    await expect(panel.locator('a[href="tel:911"]')).toBeVisible();

    // Local lines load from programs.json: at least one mobile crisis team with a real tel: link.
    await expect(panel.getByRole('heading', { name: /Mobile crisis teams/ })).toBeVisible();
    const localCalls = panel.locator('#crisisLinesMore a[href^="tel:"]');
    await expect(localCalls.first()).toBeVisible();
    expect(await localCalls.count()).toBeGreaterThan(3);
    await expect(panel.locator('#crisisLinesMore a[href^="sms:"]').first()).toBeVisible();
  });

  test('crisis panel hides when another intent is chosen', async ({ page }) => {
    await page.goto('/');
    await page.locator('#viewCrisisResources').click();
    await expect(page.locator('#crisisLines')).toBeVisible();
    await page.locator('#heroHelpChoose').click();
    await expect(page.locator('#crisisLines')).toBeHidden();
  });

  test('"Is the child safe at home tonight?" = No shows tap-to-call 988 right under the question', async ({ page }) => {
    await page.goto('/');
    await page.locator('#heroHelpChoose').click();
    await page.locator('#guidedSafeTonight').selectOption('no');

    const slot = page.locator('#guidedCrisisSlot');
    await expect(slot.locator('a[href="tel:988"]')).toBeVisible();
    await expect(slot.locator('a[href="sms:988"]')).toBeVisible();
    await expect(slot.locator('a[href="tel:911"]')).toBeVisible();

    await page.locator('#guidedSafeTonight').selectOption('yes');
    await expect(slot.locator('a')).toHaveCount(0);
  });

  test('immediate danger = Yes shows tap-to-call 911', async ({ page }) => {
    await page.goto('/');
    await page.locator('#heroHelpChoose').click();
    await page.locator('#guidedDanger').selectOption('yes');
    await expect(page.locator('#guidedCrisisSlot a[href="tel:911"]')).toBeVisible();
  });
});
