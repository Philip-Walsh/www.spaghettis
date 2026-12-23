// Cucumber step definitions
import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { RamenBuilderPage } from '../pages/ramen-builder.page.js';

let ramenBuilderPage;

Given('I am on the ramen builder page', async function () {
  ramenBuilderPage = new RamenBuilderPage(this.page);
  await ramenBuilderPage.goto();
});

When('I select {string} as noodle base', async function (option) {
  await ramenBuilderPage.selectNoodleBase(option);
});

When('I select {string} as protein', async function (option) {
  await ramenBuilderPage.selectProtein(option);
});

When('I select {string} as broth', async function (option) {
  await ramenBuilderPage.selectBroth(option);
});

Then('I should see the total price updated', async function () {
  const totalPrice = await ramenBuilderPage.getTotalPrice();
  expect(totalPrice).not.toBe('$0.00');
});

Then('I should see my selections in the cart', async function () {
  await ramenBuilderPage.addToCart();
  const cartItems = await ramenBuilderPage.getCartItems();
  expect(cartItems).toEqual(['Forbidden Ramen + Tofu + Miso']);
});

Then('I should see both proteins in my cart', async function () {
  await ramenBuilderPage.selectBroth('Miso');
  await ramenBuilderPage.addToCart();
  const cartItems = await ramenBuilderPage.getCartItems();
  expect(cartItems).toEqual(['Forbidden Ramen + Chicken, Tofu + Miso']);
});

Then('the total should reflect both protein prices', async function () {
  await expect(ramenBuilderPage.cart).toContainText('$6.25');
});
