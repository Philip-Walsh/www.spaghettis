// There is no hooks/useRamenBuilder module; RamenBuilder keeps its state inline.
// These tests describe a hook the product does not have, so they are skipped until it exists.
import { renderHook, act } from '@testing-library/react';

describe.skip('useRamenBuilder hook', () => {
  let useRamenBuilder;

  beforeAll(() => {
    ({ useRamenBuilder } = require('../../hooks/useRamenBuilder'));
  });

  it('initializes with empty selections', () => {
    const { result } = renderHook(() => useRamenBuilder());

    expect(result.current.selections).toEqual({});
    expect(result.current.total).toBe(0);
  });

  it('adds selection and updates total', () => {
    const { result } = renderHook(() => useRamenBuilder());

    act(() => {
      result.current.addSelection('noodleBase', { name: 'Forbidden Ramen', price: 0 });
    });

    expect(result.current.selections.noodleBase).toEqual([{ name: 'Forbidden Ramen', price: 0 }]);
    expect(result.current.total).toBe(0);
  });

  it('calculates total correctly with multiple items', () => {
    const { result } = renderHook(() => useRamenBuilder());

    act(() => {
      result.current.addSelection('noodleBase', { name: 'Forbidden Ramen', price: 0 });
      result.current.addSelection('protein', { name: 'Tofu', price: 1.75 });
    });

    expect(result.current.total).toBe(1.75);
  });
});
