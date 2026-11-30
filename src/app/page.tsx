'use client';

import { useState } from 'react';

type AnswerResult = {
  answer: string;
  citations: string[];
  insufficientContext: boolean;
};

export default function Home() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    const res = await fetch('/api/ask', {
      method: 'POST',
      body: JSON.stringify({ question }),
    });

    if (!res.ok) {
      const body = await res.json();
      setError(body.error ?? 'Something went wrong.');
      setLoading(false);
      return;
    }

    setResult(await res.json());
    setLoading(false);
  }

  return (
    <main style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Next.js Docs Q&amp;A</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question about the Next.js App Router docs"
          style={{ width: '100%', padding: '0.5rem' }}
        />
        <button type="submit" disabled={loading} style={{ marginTop: '0.5rem' }}>
          {loading ? 'Asking...' : 'Ask'}
        </button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {result && (
        <div style={{ marginTop: '1.5rem' }}>
          {result.insufficientContext ? (
            <p>Not enough information in the docs to answer that.</p>
          ) : (
            <>
              <p>{result.answer}</p>
              <ul>
                {result.citations.map((citation) => (
                  <li key={citation}>{citation}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </main>
  );
}
