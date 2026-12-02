import { useGame } from './state/store';
import { TokenPreview } from './ui/TokenPreview';
import { PublicSite } from './public/PublicSite';
import { Desk } from './desk/Desk';
import { EndingScreen } from './endings/EndingScreen';
import { SoundToggle } from './audio/SoundToggle';
import { useAudioBridge } from './audio/useAudioBridge';

const showTokens = new URLSearchParams(window.location.search).has('tokens');

// Routing is one store value (phase). No router library (public-site design).
export function App() {
  const phase = useGame((g) => g.phase);
  useAudioBridge();
  const screen = showTokens ? <TokenPreview /> : phase === 'desk' ? <Desk /> : phase === 'ending' ? <EndingScreen /> : <PublicSite offer />;
  return (
    <>
      {screen}
      <SoundToggle />
    </>
  );
}
