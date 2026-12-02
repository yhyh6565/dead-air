import { Desktop } from './shell/Desktop';
import { WindowFrame } from './shell/WindowFrame';
import { TokenPreview } from './ui/TokenPreview';
import { Desk } from './desk/Desk';
import { Chat } from './desk/Chat';
import { NotesApp } from './apps/NotesApp';
import { MailApp } from './apps/MailApp';
import { FilesApp } from './apps/FilesApp';
import { BrowserApp } from './apps/BrowserApp';
import { DetailsPage } from './apps/DetailsPage';
import { useAudioBridge } from './audio/useAudioBridge';

const showTokens = new URLSearchParams(window.location.search).has('tokens');

// One desktop. Windows sit in a fixed DOM order (desk, chat, notes, mail, files, browser, browser2); stacking is z-index only.
// The game phase still lives in useGame; which windows are open lives in useDesktop (the bridge connects them).
export function App() {
  useAudioBridge();
  if (showTokens) return <TokenPreview />;
  return (
    <Desktop>
      <WindowFrame id="desk"><Desk /></WindowFrame>
      <WindowFrame id="chat"><Chat /></WindowFrame>
      <WindowFrame id="notes"><NotesApp /></WindowFrame>
      <WindowFrame id="mail"><MailApp /></WindowFrame>
      <WindowFrame id="files"><FilesApp /></WindowFrame>
      <WindowFrame id="browser"><BrowserApp /></WindowFrame>
      <WindowFrame id="browser2"><DetailsPage /></WindowFrame>
    </Desktop>
  );
}
