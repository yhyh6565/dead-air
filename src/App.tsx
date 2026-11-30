import { useGame } from './state/store';
import { TokenPreview } from './ui/TokenPreview';
import { PublicSite } from './public/PublicSite';
import { Desk } from './desk/Desk';
import { EndingScreen } from './endings/EndingScreen';

const showTokens = new URLSearchParams(window.location.search).has('tokens');

// Routing is one store value (phase). No router library (public-site design).
export function App() {
  const phase = useGame((g) => g.phase);
  if (showTokens) return <TokenPreview />;
  if (phase === 'desk') return <Desk />;
  if (phase === 'ending') return <EndingScreen />;
  return <PublicSite />;
}
