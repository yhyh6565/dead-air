// Stub. Replaced by T07 (public Home, Archive, SendLetter, HrPortal, SignIn).
import { useGame } from '../state/store';

export function PublicSite() {
  const signIn = useGame((g) => g.signIn);
  return (
    <main data-surface="public">
      <h1>Night Signal FM</h1>
      <button type="button" onClick={signIn}>Sign in</button>
    </main>
  );
}
