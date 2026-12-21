// Integration test - API routes
import { GET } from '../../app/quotes/random/route';
import quotes from '../../data/quotes.json';

describe('/api/quotes/random', () => {
  it('returns a random movie quote with its source', async () => {
    const request = new Request('http://localhost:3000/api/quotes/random');
    const response = await GET(request);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data).toHaveProperty('text');
    expect(data).toHaveProperty('character');
    expect(data).toHaveProperty('film');
    expect(data).toHaveProperty('year');
    expect(data.dataSource).toMatch(/^https:\/\/en\.wikipedia\.org\//);
    expect(quotes).toContainEqual(
      expect.objectContaining({ text: data.text, character: data.character, film: data.film })
    );
  });
});
