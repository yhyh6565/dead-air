# Demo video: storyboard and recording

Length target 2:30-2:50 (hard limit 3:00). Recorded automatically: headless Chromium (Playwright `recordVideo`, 1440x900) plays the local build of the live code, then ffmpeg cuts and joins the shots.

The recorder adds two things in the recording only, as a page overlay (`data-rec`): a drawn mouse cursor (headless video has none, and the spotlight needs one to read) and the captions. The game itself is not changed. Headless video has no sound, so the video is silent. That also keeps it free of music. No voice-over.

## Storyboard

| # | Time | Start | Action (what the script does) | On screen | Caption |
|---|---|---|---|---|---|
| 1 | 0:00-0:10 | `/` fresh context | Hold on the desktop, the cursor drifts over the email, presses "Open the staff portal" | 2026 desktop, Mail with the offer email | "Your first night on the radio station's night desk." |
| 2 | 0:10-0:35 | `/` then the portal | Confirms each detail in turn, Continue, Sign in, "Turn sound on" | HR portal: 212 Hale St 4B, bus, cat, coat. Then Desk and Chat open | "The station wants to know where you live." |
| 3 | 0:35-0:55 | `?press=1` | Waits for R.'s file, presses it (0.9 s download), scrolls Notes, rests on R5 to show the comment | Notes with R1-R9, R7 struck out, "Slow hands. I mean it." | "The last night desk left you rules. Then they stopped signing out." |
| 4 | 0:55-1:05 | `?press=1` | Opens the first letter with a hidden line, reads down, sweeps the spotlight across it | Words change only inside the light | "Some lines only say what they say when you're looking." |
| 5 | 1:05-1:25 | `?press=1&act=2` | Waits, then a fast mouse spell until the desk is loud | ON AIR, mic meter red, text shakes, the 0.65 s break, the desktop falls to 1998 | "Keep the desk quiet. The mic is on." then "Every mistake pushes the machine back in time." |
| 6 | 1:25-1:45 | `?press=1&act=2&exposure=2` | Fast spell again: falls from 1986 to 1974; the second Browser opens by itself; the cursor rests on "Last confirmed 04:45." | Amber, then red and broken; your own details | "It knows the address. It knows the cat." |
| 7 | 1:45-2:15 | `?press=1&act=4` | Reads the letter from 212 Hale St, Apt 4B, presses Approve, waits for the Team page | Vic reads it, silence, "ND-07 ... Missing" at the top, "ND-08 sign in" | "If a letter comes from your address, it isn't from you." then "Don't approve it." |
| 8 | 2:15-2:20 | title card | Black card | "Dead Air / Built with Kiro / yhyh6565.github.io/dead-air" | - |

## How to record

1. `cd /Users/yeonhee/.kiro/crew/workspace/dead-air && npm run build`
2. `node /Users/yeonhee/.kiro/crew/workspace/.era-shots/video/record.cjs` (all shots; about 4 minutes)
3. Retake one shot: `node .../record.cjs 6` (the join step always uses every shot recorded so far).
4. Output: `/Users/yeonhee/.kiro/crew/workspace/.era-shots/video/out/dead-air-demo.mp4`. The script prints the length and warns if it is over 3:00.
5. Check frames: `ffmpeg -ss <s> -i out/dead-air-demo.mp4 -frames:v 1 frame.png`.

The recorder script lives outside the repo because it points at a machine-specific Playwright path.

## Upload (a person)
YouTube, visibility Public. Title "Dead Air - Kiroween 2026 (Costume Contest)". Description: the live link, the `?press=1` judge link and the repo link.
