import React from 'react';

export default function PriceDisplay({ totalPrice }) {
    return (
        <div className="priceContainer">
            <div className="priceLabel">Total</div>
            <div className="priceValue" role="status" aria-live="polite">
                <span className="currency">$</span>
                {totalPrice.toFixed(2)}
            </div>
        </div>
    );
}
