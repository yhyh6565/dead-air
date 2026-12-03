/** Shift clock wheel: the whole dial is the 01:00-05:00 shift (240 minutes). The hand sits at the shift clock;
 *  the red mark is 04:45 (minute 225). Decoration for sighted readers; the 'Shift hh:mm' text carries the time. */
const SPAN = 240;
const MARK = 225;
const at = (min: number, r: number) => {
  const a = (min / SPAN) * 2 * Math.PI - Math.PI / 2;
  return { x: 20 + r * Math.cos(a), y: 20 + r * Math.sin(a) };
};

export function ClockWheel({ clock }: { clock: number }) {
  const m = Math.max(0, Math.min(SPAN, clock));
  const hand = at(m, 11);
  const mark = [at(MARK, 12), at(MARK, 18.5)];
  return (
    <svg className="desk-wheel" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" focusable="false" data-testid="clock-wheel">
      <circle cx="20" cy="20" r="15" fill="none" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <circle cx="20" cy="20" r="15" fill="none" stroke="var(--color-text)" strokeWidth="3" pathLength={SPAN}
        strokeDasharray={`${m} ${SPAN - m}`} transform="rotate(-90 20 20)" data-testid="clock-elapsed" />
      {[0, 60, 120, 180].map((t) => {
        const a = at(t, 12.5), b = at(t, 18);
        return <line key={t} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="var(--color-text)" strokeWidth="1" />;
      })}
      <line x1={mark[0]!.x} y1={mark[0]!.y} x2={mark[1]!.x} y2={mark[1]!.y} stroke="var(--color-accent-onair)" strokeWidth="2.5" data-mark="04:45" data-testid="clock-mark" />
      <line x1="20" y1="20" x2={hand.x} y2={hand.y} stroke="var(--color-text)" strokeWidth="1.5" strokeLinecap="round" data-testid="clock-hand" />
      <circle cx="20" cy="20" r="1.6" fill="var(--color-text)" />
    </svg>
  );
}
