// Page Object Model for Ramen Builder
const CART_SECTION_HEADINGS = ['Delivery Option', 'Special Instructions'];

export class RamenBuilderPage {
  constructor(page) {
    this.page = page;
    this.steps = page.getByRole('navigation', { name: 'Order steps' });
    this.totalPrice = page.getByRole('status');
    this.cart = page.locator('aside');
    this.addToCartButton = page.getByRole('button', { name: /add to cart/i });
  }

  async goto() {
    await this.page.goto('/ramen');
    await this.steps.waitFor();
  }

  async goToStep(number) {
    await this.steps.getByRole('button', { name: new RegExp(`^Step ${number}:`) }).click();
  }

  async selectNoodleBase(option) {
    await this.goToStep(1);
    await this.page.getByRole('radio', { name: option, exact: true }).check();
  }

  async selectProtein(option) {
    await this.goToStep(2);
    await this.page.getByRole('checkbox', { name: option, exact: true }).check();
  }

  async selectBroth(option) {
    await this.goToStep(4);
    await this.page.getByRole('radio', { name: option, exact: true }).check();
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async getCartItems() {
    const headings = await this.cart.getByRole('heading', { level: 3 }).allTextContents();
    return headings.filter((text) => !CART_SECTION_HEADINGS.includes(text));
  }

  async getTotalPrice() {
    const text = await this.totalPrice.textContent();
    return text.replace(/\s+/g, '');
  }
}
