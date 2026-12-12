# Sales voice agent demo (Riya)

A voice agent for a digital marketing agency. It handles inbound and outbound calls, qualifies the lead, books a strategy call, and saves everything in HubSpot through n8n.

## What the demo covers

| Part | Tool | What it shows |
|---|---|---|
| Lead capture | Portfolio form (top of the site, "Live demo") | A lead from a website or ad form |
| CRM | n8n + HubSpot | Create or update the contact by email, no duplicates |
| Outbound call | ElevenLabs agent + Twilio number | The agent calls the lead within seconds |
| Inbound call | Same agent on +1 949 492 7551 | The lead calls in and the agent answers |
| Qualification | Agent prompt | Business, goal, current ads, budget, timeline |
| Lead scoring | Agent data collection | hot, warm or cold |
| Booking | Agent tool -> n8n -> Google Calendar | Checks the slot, books it, emails the invite |
| Follow-up data | ElevenLabs post-call webhook -> n8n -> HubSpot | Call summary and score on the contact |

## How a call goes

1. "Hi, this is Riya, an AI assistant from Sai Kiran's demo agency. Am I speaking with Sai?"
2. Confirms you filled in the form and asks if it's a good time.
3. Your business: what you sell and where your customers are.
4. Your main goal: leads, online sales, store visits or awareness.
5. What you do today: ads platforms and monthly spend.
6. Your biggest problem: not enough leads, poor quality, high cost per lead, no time to follow up.
7. When you want to start.
8. Hot or warm: offers a free 30-minute strategy call, asks day and time, spells your email back, books it.
9. Confirms the time, says the invite is on its way, thanks you by name.

Scoring: hot = budget ₹25,000+ a month and starting within a month. Warm = interested but later or smaller budget. Cold = not interested.

## What to say when you record (play a clinic owner)

Fill the form as: name Sai, business "Smile Dental Clinic", Meta and Instagram ads, ₹25,000 to ₹1 lakh a month, your real email.

- "Yes, this is Sai."
- "Yes, I have a few minutes."
- "I run a dental clinic in Kukatpally. Most of my patients are from nearby areas."
- "I want more appointment bookings, mainly for braces and implants."
- "I tried boosting posts on Instagram, around 20 to 30 thousand a month, but I didn't get many real enquiries."
- "The leads I get don't pick up when my staff call back."
- "I'd like to start this month."
- When she offers the call: "Tuesday at 11 in the morning works."
- Confirm your email when she spells it.
- Test the "slot taken" path once by asking for a time that's already busy in your calendar, or a Sunday.

Then show, in this order on screen:
1. The form and the "Riya is calling" message.
2. Your phone ringing and the conversation (screen-record with the call on speaker).
3. HubSpot: the contact with priority, lead status, AI lead score and call summary, plus the note and the follow-up task.
4. Google Calendar: the strategy call with you as a guest, and the invite email.
5. n8n: the workflow runs, green, and workflow 4 that does tomorrow's follow-ups.
6. ElevenLabs: the conversation with its transcript and collected data.

Closing line for the video: "For Indian clients in production, we'd use an Indian number from Exotel or Twilio after KYC. The agent and the n8n flow stay the same."

## Questions to ask the agent to test it

- "Are you a real person?" (should say it's an AI)
- "How much do you charge?" (should not quote a price, offers the strategy call)
- "Can you guarantee 100 leads a month?" (should not promise)
- "Please don't call me again." (apologises and ends the call)

## How it is wired (live)

Four n8n workflows on automation.globeeasy.com. The form and the agent tool send a shared key in the `x-demo-key` header; the workflows refuse anything without it.

| Workflow | Trigger | What it does |
|---|---|---|
| Riya 1 · Lead intake | POST `/webhook/voice-demo-lead` from the site | Checks the form, sets P1/P2/P3 from the budget, upserts the HubSpot contact by email, starts Riya's outbound call, tells the site if the call failed |
| Riya 2 · Book strategy call | POST `/webhook/voice-demo-book` from Riya's `book_meeting` tool | Mon to Sat, 10 to 6 IST only, at least 30 minutes ahead. Checks Google Calendar free/busy, books 30 minutes with a Meet link, emails the invite, marks the contact P1 in HubSpot. If the slot is busy it answers with the next free one |
| Riya 3 · After the call | ElevenLabs post-call webhook (transcript and failed calls) | Turns score and booking into priority, lead status, lifecycle stage and next follow-up date, logs the summary as a note and gives the owner a dated task |
| Riya 4 · Daily follow-ups | Every hour, acts at 11 am IST Mon to Sat | Finds contacts whose follow-up date has come (missed calls, hot leads that didn't book), at most 5 a day and 2 attempts each, and has Riya call them 90 seconds apart |

What happens to a lead after the call:

| Outcome | Priority | HubSpot lead status | Next step |
|---|---|---|---|
| Meeting booked | P1 | In progress, SQL | Owner task to prepare, due in 2 hours |
| Hot, no booking | P1 | Connected, SQL | Call back within 2 hours |
| Warm | P2 | Connected, MQL | Riya follows up in 2 working days |
| Cold | P3 | Bad timing | Nurture, check again in 14 days |
| Call didn't connect | P2 | Attempted to contact | Riya retries next working day |

## Setup checklist

1. ElevenLabs: Agents > Channels > Telephony > Import from Twilio. Number +1 949 492 7551.
2. n8n credentials: HubSpot Service Key (predefined type), Google Calendar OAuth2, and a Header Auth with name `xi-api-key` and your ElevenLabs key. Attach them to the HTTP steps and publish the four workflows. `n8n/src/` has the Code-node sources; put your own key where they say `YOUR_N8N_VOICE_DEMO_SECRET`.
3. `.env.local`: `N8N_BASE_URL` and `N8N_VOICE_DEMO_SECRET`, then `npm run voice:sales-agent`. It updates Riya, adds the booking tool with the key header and links the number.
4. ElevenLabs post-call webhook (workspace setting) points at workflow 3, events: transcript and call initiation failure. Workflow 3 ignores calls from other agents.
5. Site env, locally and in Vercel: `ELEVENLABS_API_KEY`, `ELEVENLABS_SALES_AGENT_ID`, `ELEVENLABS_PHONE_NUMBER_ID`, `N8N_VOICE_DEMO_WEBHOOK_URL`, `N8N_VOICE_DEMO_SECRET`.
6. Google Cloud: the OAuth app is in Testing mode, so the Calendar login lasts 7 days. Publish the app (or reconnect the credential) before a demo.
7. Twilio: Voice geo permissions allow India. Twilio only allows calls into India from international numbers, which is why the demo line is a US number.
