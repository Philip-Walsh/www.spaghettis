import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Cart from '../../components/Cart';

// Item details use option names from the mocked menuOptions in jest.setup.js.
const mockItems = [
    {
        name: 'Forbidden Ramen + Chicken + Miso',
        price: 15.99,
        details: {
            base: 'Forbidden Ramen',
            protein: ['Chicken'],
            vegetables: ['Bok Choy', 'Mushrooms'],
            broth: 'Miso',
            garnish: ['Green Onions'],
        },
    },
];

describe('Cart', () => {
    let onRemoveItem;

    beforeEach(() => {
        onRemoveItem = jest.fn();
    });

    test('renders empty cart message when no items', () => {
        render(<Cart items={[]} onRemoveItem={onRemoveItem} />);
        expect(screen.getByText(/your cart is empty/i)).toBeInTheDocument();
    });

    test('displays item name and price', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        expect(screen.getByText('Forbidden Ramen + Chicken + Miso')).toBeInTheDocument();
        // Item total, subtotal and total all show the item price for takeout.
        expect(screen.getAllByText('$15.99')).toHaveLength(3);
    });

    test('shows detailed price breakdown', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);

        // Base noodles: 2.50 base price plus the noodle price (0 for Forbidden Ramen).
        expect(screen.getByText('Forbidden Ramen')).toBeInTheDocument();
        expect(screen.getByText('$2.50')).toBeInTheDocument();

        expect(screen.getByText('Chicken')).toBeInTheDocument();
        expect(screen.getByText('$2.00')).toBeInTheDocument();

        expect(screen.getByText('Bok Choy')).toBeInTheDocument();
        expect(screen.getByText('$0.75')).toBeInTheDocument();
        expect(screen.getByText('Mushrooms')).toBeInTheDocument();
        expect(screen.getByText('$1.00')).toBeInTheDocument();

        expect(screen.getByText('Miso')).toBeInTheDocument();
        expect(screen.getByText('$0.00')).toBeInTheDocument();

        expect(screen.getByText('Green Onions')).toBeInTheDocument();
        expect(screen.getByText('$0.50')).toBeInTheDocument();
    });

    test('allows selecting delivery option', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        const takeoutRadio = screen.getByRole('radio', { name: /takeout/i });
        const deliveryRadio = screen.getByRole('radio', { name: /delivery/i });

        expect(takeoutRadio).toBeChecked();
        expect(deliveryRadio).not.toBeChecked();

        fireEvent.click(deliveryRadio);
        expect(deliveryRadio).toBeChecked();
        expect(takeoutRadio).not.toBeChecked();
    });

    test('calculates total with delivery fee', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        fireEvent.click(screen.getByRole('radio', { name: /delivery/i }));

        const total = 15.99 + 3.99;
        expect(screen.getByText(`$${total.toFixed(2)}`)).toBeInTheDocument();
    });

    test('allows entering special instructions', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        const instructionsInput = screen.getByPlaceholderText(/special instructions/i);
        const testInstructions = 'Extra spicy, no onions';

        fireEvent.change(instructionsInput, { target: { value: testInstructions } });
        expect(instructionsInput).toHaveValue(testInstructions);
    });

    test('calls onRemoveItem when remove button is clicked', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        fireEvent.click(screen.getByRole('button', { name: /remove/i }));
        expect(onRemoveItem).toHaveBeenCalledWith(0);
    });

    test('disables checkout button when cart is empty', () => {
        render(<Cart items={[]} onRemoveItem={onRemoveItem} />);
        expect(screen.getByRole('button', { name: /proceed to checkout/i })).toBeDisabled();
    });

    test('enables checkout button when cart has items', () => {
        render(<Cart items={mockItems} onRemoveItem={onRemoveItem} />);
        expect(screen.getByRole('button', { name: /proceed to checkout/i })).not.toBeDisabled();
    });
});
