import { useState } from 'react';
import { HANDOFF } from '../data/handoff';
import type { HandoffComment, HandoffRule } from '../data/types';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '30 Nov 01:00'. Tonight is today's real date; last shift is a week back (R.'s last night). */
export function stampText(stamp: HandoffComment['stamp'], now = new Date()): string {
  const d = new Date(now);
  if (stamp === 'last-shift') d.setDate(d.getDate() - 7);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} 01:00`;
}

function Comment({ c }: { c: HandoffComment }) {
  return (
    <span className="desk-doc__comment">
      <span className="desk-doc__by">{c.by}</span> {c.text} <time className="desk-muted">{stampText(c.stamp)}</time>
    </span>
  );
}

// Comments use a focusable rule that shows its comment beside it, not RevealLine: RevealLine overlays one
// nowrap line, which would hide or clip these multi-line rules. Here the rule stays readable while the comment shows.
function Rule({ rule }: { rule: HandoffRule }) {
  const [open, setOpen] = useState(false);
  const c = rule.comment;
  return (
    <li
      className="desk-doc__rule"
      data-rule={rule.id}
      data-struck={rule.struck ? 'true' : undefined}
      tabIndex={c ? 0 : undefined}
      onPointerEnter={c ? () => setOpen(true) : undefined}
      onPointerLeave={c ? () => setOpen(false) : undefined}
      onFocus={c ? () => setOpen(true) : undefined}
      onBlur={c ? () => setOpen(false) : undefined}
    >
      <span className="desk-doc__id">{rule.id}</span>
      {rule.struck ? <s>{rule.text}</s> : <span>{rule.text}</span>}
      {c && open && <Comment c={c} />}
    </li>
  );
}

/** How many times R.'s notes can be opened before the message is deleted. */
export const NOTES_OPENS = 3;
/** Rules lost on each reopen, in order. R8 and R9 are never lost before the file is gone. */
export const NOTES_FADE = ['R7', 'R4'] as const;
/** Rule ids missing on the given open (1 = first open, nothing missing). */
export const notesMissing = (opens: number): string[] => NOTES_FADE.slice(0, Math.max(0, opens - 1));

export function HandoffDoc({ missing = [] }: { missing?: string[] }) {
  return (
    <>
      <h2 className="desk-h">{HANDOFF.title}</h2>
      {HANDOFF.normal.map((t) => (
        <p key={t}>{t}</p>
      ))}
      <h3 className="desk-doc__rules-h">{HANDOFF.rulesHeading}</h3>
      <ol className="desk-doc__rules">
        {HANDOFF.rules.filter((r) => !missing.includes(r.id)).map((r) => (
          <Rule key={r.id} rule={r} />
        ))}
      </ol>
      <p className="desk-doc__final">
        <Comment c={HANDOFF.finalComment} />
      </p>
    </>
  );
}
