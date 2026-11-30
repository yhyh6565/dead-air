import { TokenPreview } from './ui/TokenPreview';

// Placeholder shell. ui-builder replaces this in T07/T08.
export function App() {
  if (new URLSearchParams(window.location.search).get('tokens') === '1') {
    return <TokenPreview />;
  }
  return (
    <main>
      <h1>Night Signal FM</h1>
      <p>The overnight show is back soon. On air since 1974.</p>
    </main>
  );
}
