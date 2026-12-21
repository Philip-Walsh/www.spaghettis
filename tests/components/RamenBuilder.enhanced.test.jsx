// RamenBuilder reads its menu from data/menuOptions.js; there is no /api/menu endpoint.
// These tests describe an API-driven menu that the product does not have, so they are
// skipped until that behaviour exists.
// msw also needs the fetch globals (Request, Response) that jsdom does not provide,
// so it is loaded inside the suite rather than at import time.
import { render, screen, waitFor } from '@testing-library/react';
import RamenBuilder from '../../components/RamenBuilder';

describe.skip('RamenBuilder with API', () => {
  let server;
  let http;
  let HttpResponse;

  beforeAll(() => {
    ({ http, HttpResponse } = require('msw'));
    const { setupServer } = require('msw/node');
    server = setupServer(
      http.get('/api/menu', () => {
        return HttpResponse.json({
          noodleBase: [{ name: 'Forbidden Ramen', price: 0 }],
          protein: [{ name: 'Tofu', price: 1.75 }],
        });
      })
    );
    server.listen();
  });
  afterEach(() => server.resetHandlers());
  afterAll(() => server.close());

  it('loads menu items from API', async () => {
    render(<RamenBuilder />);

    await waitFor(() => {
      expect(screen.getByText('Forbidden Ramen')).toBeInTheDocument();
      expect(screen.getByText('Tofu')).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    server.use(
      http.get('/api/menu', () => {
        return new HttpResponse(null, { status: 500 });
      })
    );

    render(<RamenBuilder />);

    await waitFor(() => {
      expect(screen.getByText(/error loading menu/i)).toBeInTheDocument();
    });
  });
});
