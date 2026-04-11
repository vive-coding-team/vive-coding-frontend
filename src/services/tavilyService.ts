const TAVILY_API_KEY = import.meta.env.VITE_TAVILY_API_KEY as string;
const TAVILY_URL = 'https://api.tavily.com/search';

export interface TavilyResult {
  url: string;
  title: string;
  published_date?: string;
}

export async function searchTavily(query: string): Promise<TavilyResult | null> {
  try {
    const res = await fetch(TAVILY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: TAVILY_API_KEY,
        query,
        max_results: 1,
        search_depth: 'basic',
      }),
    });

    if (!res.ok) return null;

    const data = await res.json() as { results: TavilyResult[] };
    return data.results[0] ?? null;
  } catch {
    return null;
  }
}
