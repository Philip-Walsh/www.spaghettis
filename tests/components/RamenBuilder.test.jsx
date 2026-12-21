import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RamenBuilder from '../../components/RamenBuilder';

// Option names and prices come from the mocked menuOptions in jest.setup.js.
// The price display shows the add-on total; cart prices add the 2.50 noodle base.

const radio = (name) => screen.findByRole('radio', { name });
const checkbox = (name) => screen.findByRole('checkbox', { name });
const button = (name) => screen.findByRole('button', { name });

async function expectPrice(text) {
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(text));
}

describe('RamenBuilder', () => {
  let user;

  beforeEach(() => {
    user = userEvent.setup();
    render(<RamenBuilder />);
  });

  it('renders the initial state correctly', async () => {
    expect(await screen.findByRole('heading', { name: /Build Your Perfect Ramen/i })).toBeInTheDocument();
    expect(await screen.findByRole('radiogroup', { name: 'Choose Your Noodle Base' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('$0.00');
  });

  it('renders all step buttons with their icons', () => {
    const stepButtons = screen.getAllByRole('button', { name: /^Step \d:/ });
    expect(stepButtons).toHaveLength(5);
    expect(stepButtons[0]).toHaveTextContent('🍜');
    expect(stepButtons[1]).toHaveTextContent('🍗');
    expect(stepButtons[2]).toHaveTextContent('🥬');
    expect(stepButtons[3]).toHaveTextContent('🍲');
    expect(stepButtons[4]).toHaveTextContent('🌿');
    expect(stepButtons[0]).toHaveAttribute('aria-current', 'step');
  });

  it('updates price when selecting options', async () => {
    await user.click(await radio('Quantum Soba'));
    await expectPrice('$1.75');

    await user.click(await button('Next'));
    await user.click(await checkbox('Tofu'));
    await expectPrice('$3.50');
  });

  it('prevents navigation without a noodle selection', async () => {
    const nextButton = await button('Next');
    expect(nextButton).toBeDisabled();
    expect(await button('Back')).toBeDisabled();

    await user.click(await radio('Quantum Soba'));
    await waitFor(() => expect(nextButton).not.toBeDisabled());
  });

  it('marks a single-select option as checked', async () => {
    const soba = await radio('Quantum Soba');
    await user.click(soba);
    expect(soba).toHaveAttribute('aria-checked', 'true');
    expect(await radio('Forbidden Ramen')).toHaveAttribute('aria-checked', 'false');

    await user.click(await radio('Forbidden Ramen'));
    expect(soba).toHaveAttribute('aria-checked', 'false');
    await expectPrice('$0.00');
  });

  it('allows selecting and deselecting multiple vegetables', async () => {
    await user.click(await radio('Forbidden Ramen'));
    await user.click(await button('Next'));
    await user.click(await button('Next'));

    expect(await screen.findByRole('group', { name: 'Choose Your Garden Picks' })).toBeInTheDocument();
    await user.click(await checkbox('Bok Choy'));
    await user.click(await checkbox('Mushrooms'));
    expect(await checkbox('Bok Choy')).toHaveAttribute('aria-checked', 'true');
    expect(await checkbox('Mushrooms')).toHaveAttribute('aria-checked', 'true');
    await expectPrice('$1.75');

    await user.click(await checkbox('Bok Choy'));
    expect(await checkbox('Bok Choy')).toHaveAttribute('aria-checked', 'false');
    await expectPrice('$1.00');
  });

  it('hides non-vegetarian proteins in vegetarian mode', async () => {
    await user.click(await checkbox('Vegetarian Only'));
    await user.click(await radio('Rice Noodles'));
    await user.click(await button('Next'));

    expect(await checkbox('Tofu')).toBeInTheDocument();
    expect(await checkbox('Edamame')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Chicken' })).not.toBeInTheDocument();
  });

  it('shows only gluten-free options when the gluten-free filter is enabled', async () => {
    await user.click(await checkbox('Gluten Free Only'));

    expect(await radio('Rice Noodles')).toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Forbidden Ramen' })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Neo Udon' })).not.toBeInTheDocument();
    expect(screen.queryByRole('radio', { name: 'Quantum Soba' })).not.toBeInTheDocument();

    await user.click(await radio('Rice Noodles'));
    await user.click(await button('Next'));

    expect(await checkbox('Edamame')).toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Chicken' })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: 'Tofu' })).not.toBeInTheDocument();
  });

  it('shows all noodles when only the vegetarian filter is enabled', async () => {
    await user.click(await checkbox('Vegetarian Only'));

    expect(await radio('Forbidden Ramen')).toBeInTheDocument();
    expect(await radio('Neo Udon')).toBeInTheDocument();
    expect(await radio('Quantum Soba')).toBeInTheDocument();
    expect(await radio('Rice Noodles')).toBeInTheDocument();
  });

  it('keeps filter state when navigating between steps', async () => {
    const veggieToggle = await checkbox('Vegetarian Only');
    const glutenFreeToggle = await checkbox('Gluten Free Only');
    await user.click(veggieToggle);
    await user.click(glutenFreeToggle);

    await user.click(await radio('Rice Noodles'));
    const nextButton = await button('Next');
    await user.click(nextButton);
    await user.click(nextButton);

    const backButton = await button('Back');
    await user.click(backButton);
    await user.click(backButton);

    expect(veggieToggle).toBeChecked();
    expect(glutenFreeToggle).toBeChecked();
    expect(await radio('Rice Noodles')).toHaveAttribute('aria-checked', 'true');
  });

  it('prevents adding to cart without noodles and broth', async () => {
    const addToCartButton = screen.getByRole('button', { name: /^add to cart$/i });
    expect(addToCartButton).toBeDisabled();

    await user.click(await radio('Rice Noodles'));
    expect(addToCartButton).toBeDisabled();

    const nextButton = await button('Next');
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(await radio('Miso'));

    await waitFor(() => expect(addToCartButton).not.toBeDisabled());
  });

  it('prices the minimum order from noodles and broth', async () => {
    await user.click(await radio('Rice Noodles'));
    const nextButton = await button('Next');
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(await radio('Miso'));

    await expectPrice('$1.50');
  });

  it('prices a full selection', async () => {
    await user.click(await radio('Rice Noodles'));
    const nextButton = await button('Next');

    await user.click(nextButton);
    await user.click(await checkbox('Tofu'));

    await user.click(nextButton);
    await user.click(await checkbox('Mushrooms'));
    await user.click(await checkbox('Bean Sprouts'));

    await user.click(nextButton);
    await user.click(await radio('Spicy Miso'));

    await user.click(nextButton);
    await user.click(await checkbox('Seaweed'));

    // 1.50 + 1.75 + 1.00 + 0.50 + 0.50 + 0.50
    await expectPrice('$5.75');
    expect(await button('Finish')).toBeInTheDocument();
  });

  it('adds the order to the cart with its details and resets the form', async () => {
    await user.click(await radio('Rice Noodles'));
    const nextButton = await button('Next');
    await user.click(nextButton);
    await user.click(await checkbox('Tofu'));
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(await radio('Miso'));

    await user.click(screen.getByRole('button', { name: /^add to cart$/i }));

    // Cart item: 2.50 base + 1.50 noodles + 1.75 tofu
    expect(await screen.findByRole('heading', { name: 'Rice Noodles + Tofu + Miso' })).toBeInTheDocument();
    expect(screen.getAllByText('$5.75').length).toBeGreaterThan(0);

    // Builder returns to the first step with nothing selected.
    expect(await screen.findByRole('radiogroup', { name: 'Choose Your Noodle Base' })).toBeInTheDocument();
    expect(await radio('Rice Noodles')).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByRole('status')).toHaveTextContent('$0.00');
  });

  it('allows removing items from the cart', async () => {
    await user.click(await radio('Forbidden Ramen'));
    const nextButton = await button('Next');
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(nextButton);
    await user.click(await radio('Miso'));
    await user.click(screen.getByRole('button', { name: /^add to cart$/i }));

    await user.click(await screen.findByRole('button', { name: /remove/i }));
    expect(await screen.findByText(/your cart is empty/i)).toBeInTheDocument();
  });

  it('starts a new order from the reset button', async () => {
    await user.click(await radio('Quantum Soba'));
    await user.click(await button('Next'));
    await user.click(await checkbox('Tofu'));
    await expectPrice('$3.50');

    await user.click(await button('Start New Order'));

    expect(await screen.findByRole('radiogroup', { name: 'Choose Your Noodle Base' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('$0.00');
  });
});
