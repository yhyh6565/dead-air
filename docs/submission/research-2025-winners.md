# Research: Kiroween write-ups to learn from

## Limits of this research (read first)
- The official Devpost pages (`kiroween.devpost.com`, `/rules`, and the 2025 gallery and winners update at https://kiroween-2025.devpost.com/updates/39514-and-the-winner-is) all returned HTTP 403 to my fetch tool. The browser tool was not installed. So I could not read the rules, the prize list or the winners gallery.
- Only ONE 2025 winner is confirmed: the Grand Prize, from its own repo title. I could not confirm that any of the other posts below won anything. They are 2025 and 2026 entries with strong write-ups. I label each one by what I could verify.
- [TODO: owner] If you have two minutes, open the 2025 winners gallery and pick 2 more actual winners to read. Gallery: https://kiroween-2025.devpost.com/project-gallery

Quotes are under 25 words. The rest is paraphrase.

## 1. Kiro InteractionKit: Grand Prize, Kiroween 2025 (confirmed)
Link: https://github.com/Harpita-P/Kiro-InteractionKit
- Its README is built as one section per Kiro feature: Hooks, Steering Docs, MCP, Spec. Each says what that feature did in the project, in the project's own terms (for example, the 3 hooks wire in new gestures a spec asks for).
- It is a reusable foundation with two example apps, so a judge sees breadth fast. Dead Air has one product, so the equivalent for us is to show 11 agents and 9 specs as the breadth.
- It shows a worked example of a spec ("Example Spec for a Hand-Controlled Fruit Ninja Game"). Lesson: include one real excerpt from `.kiro/`, not only a description. I did this in the blog post.

## 2. Resurrecting Google Reader for the modern web (2025 entry, Resurrection; winner status not verified)
Link: https://dev.to/aws-builders/resurrecting-google-reader-for-the-modern-web-using-kiro-201k
- Opens with a TL;DR list of five lines, then a table of contents. A judge who reads only the top gets the project.
- Has one section per Kiro feature (spec-driven, vibe coding, hooks, steering, MCP) and then says which one it used for what: the author wrote a PRD by hand, loaded it as a spec, ran tasks one by one, and used vibe coding to debug the UI.
- That "which mode for which job" split is the honest version of spec vs vibe. Dead Air's equivalent: specs for rules and state, tests for content, iteration by feel for art and scares.
- It ends with "Lessons learnt". We do the same.

## 3. Signal Box (2026 entry, Resurrection; not a 2025 winner, shown because it matches our topic)
Links: https://dev.to/gggodlin/resurrecting-the-1856-victorian-signal-box-with-kiro-spec-driven-development-property-based-oae and https://devpost.com/software/kiroween-signal-box
- It names exact file paths for specs, steering, hooks and the MCP endpoint, so a judge can check each claim in the repo.
- It treats property-based testing as the headline, with real numbers: runs, assertions, and a counterexample shrunk to 3 steps. Our parallel: the 119.99999 clock bug, and 450 tests.
- It links the blog post from the Devpost page, and labels the link "Bonus Blog Prize". We should do the same.

## 4. AI Monster Courtroom (2026 entry, Frankenstein; draft blog post)
Link: https://dev.to/richard_chua_a60c48a2ea11/i-built-an-ai-courtroom-where-four-monsters-argue-with-each-other-built-with-kiro-for-the-4h59
- Quote: "The test suite caught a real accessibility bug in my own UI". It tells one concrete bug and what caught it, in one paragraph.
- Maps every spec criterion to a passing test and prints a count (47 criteria, 47 proven). Dead Air could print "450 tests, 10 property files" with the same effect.
- States the rule for the blog prize in its first lines (publish on a third-party site, mention the hackathon by name). Useful as second-hand evidence of the requirements.

## 5. Ghost Foreman (2026 entry, Frankenstein and Best Kiro Crew App; honesty model)
Link: https://dev.to/sw_d22bda9c33c1dd3f0e/ghost-foreman-your-agents-work-you-have-a-life-built-with-kiro-for-kiroween-2026-35p0
- Has a status table of "Works / Not built / Not confirmed" for every feature, in plain words. It admits that a push notification on a real iPhone is not confirmed.
- It says what Kiro features it did NOT use: quote: "I did not use hooks, powers or Kiro's spec workflow." It also says the specs were rebuilt afterwards from the PR history.
- Lesson for us: say where the specs were written after the code (the v7 specs were rewritten from the code) and where vibe work happened. Judges seem to reward that.

## The three strongest lessons for Dead Air
1. **One section per Kiro feature, each tied to a file the judge can open.** Do not describe hooks in general. Show the hook JSON and say what it caught. (Done in both texts.)
2. **Honest limits beat polish.** Ghost Foreman's status table and its list of unused features read as trustworthy. Dead Air has a real Known limits list in `HANDOFF.md`; use it.
3. **Numbers and one real bug per claim.** The Signal Box and Courtroom posts each give a count and one bug caught (shrunk counterexample, contrast ratio). Ours: 450 tests, the 119.99999 clock, the `inert` flood blocker.

Also: a TL;DR at the top (Google Reader post) and a Devpost page that links the blog post (Signal Box). Dead Air's blog hook is in its first 3 lines, and the blog link is a TODO in the Devpost text.
