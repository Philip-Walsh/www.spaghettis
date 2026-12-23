// Playwright E2E test
import { test, expect } from '@playwright/test';
import { RamenBuilderPage } from './pages/ramen-builder.page.js';

test.describe('Ramen Builder', () => {
  let ramenBuilderPage;

  test.beforeEach(async ({ page }) => {
    ramenBuilderPage = new RamenBuilderPage(page);
    await ramenBuilderPage.goto();
  });

  test('should build a complete ramen bowl', async () => {
    await ramenBuilderPage.selectNoodleBase('Forbidden Ramen');
    await ramenBuilderPage.selectProtein('Tofu');
    await ramenBuilderPage.selectBroth('Miso');

    await expect(ramenBuilderPage.totalPrice).toHaveText(/1\.75/);

    await ramenBuilderPage.addToCart();

    const cartItems = await ramenBuilderPage.getCartItems();
    expect(cartItems).toEqual(['Forbidden Ramen + Tofu + Miso']);
    await expect(ramenBuilderPage.cart).toContainText('$4.25');
  });

  test('should allow multiple protein selections', async () => {
    await ramenBuilderPage.selectNoodleBase('Forbidden Ramen');
    await ramenBuilderPage.selectProtein('Chicken');
    await ramenBuilderPage.selectProtein('Tofu');
    await ramenBuilderPage.selectBroth('Miso');

    await expect(ramenBuilderPage.totalPrice).toHaveText(/3\.75/);

    await ramenBuilderPage.addToCart();

    const cartItems = await ramenBuilderPage.getCartItems();
    expect(cartItems).toEqual(['Forbidden Ramen + Chicken, Tofu + Miso']);
    await expect(ramenBuilderPage.cart).toContainText('$6.25');
  });
});
