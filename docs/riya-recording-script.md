# Recording the Riya demo

One take, about 6 to 8 minutes. You talk, I switch the tabs.

## Before you press record

- Phone on speaker, close to the laptop mic, and the volume up.
- Do Not Disturb on everything except calls.
- The call comes from a US number, +1 949 492 7551. Pick it up.
- Record between 10 am and 5:30 pm IST, Monday to Saturday, so a booking can go through.
- Keep Monday 11 am free in your Google Calendar. That's the slot you'll ask for.

## What to type in the form

| Field | Value |
|---|---|
| Name | Sai |
| Phone | your mobile with +91 |
| Email | your real email (the invite goes there) |
| Business | Smile Dental Clinic |
| Service | Meta and Instagram ads |
| Budget | ₹25,000 to ₹1 lakh a month |

## The call: what Riya asks and what you say

| Riya asks | You say |
|---|---|
| "Am I speaking with Sai?" | "Yes, this is Sai." |
| Is this a good time? | "Yes, I have a few minutes." |
| What does your business do? | "I run a dental clinic in Kukatpally. Most patients come from nearby areas." |
| What is your main goal? | "More appointment bookings, mainly braces and implants." |
| What do you do for marketing today? | "I boost posts on Instagram, about 20 to 30 thousand a month, but I don't get many real enquiries." |
| What's the biggest problem? | "The few leads I get don't pick up when my staff call back." |
| When do you want to start? | "This month, as soon as possible." |
| Offers a free strategy call, asks day and time | "Monday at 11 in the morning works." |
| Spells your email back | "Yes, that's correct." |

Then pick one or two of these to show she stays safe:

- "Are you a real person?" She should say she's an AI assistant.
- "How much do you charge?" No price. She says the team shares a proposal on the strategy call.
- "Can you guarantee 100 leads a month?" No promise.

End with "Thank you, bye."

This lead should come out hot: ₹25k+ budget and starting this month. With the booking it becomes P1.

## What I show, tab by tab

| # | Tab | What's on screen | What you can say |
|---|---|---|---|
| 1 | Portfolio, live demo form | The form filled in, then "Riya is calling" | "A lead fills the form on the agency's site or an ad." |
| 2 | n8n, Riya 1 run | Webhook → check → HubSpot → call, all green | "n8n checks the form, sets priority from the budget, saves the lead in HubSpot and starts the call within seconds." |
| 3 | HubSpot contact (during the call) | New contact, P2, website form | "The lead is in the CRM before the phone even rings." |
| 4 | Phone call | Your conversation on speaker | Talk to Riya. |
| 5 | n8n, Riya 2 run | Time check → calendar free/busy → booked → HubSpot | "During the call Riya asked n8n to book. It checked my calendar and booked it." |
| 6 | Google Calendar | Monday 11:00 strategy call with Meet link | "Real invite with a Meet link." |
| 7 | Gmail | The invite email | |
| 8 | n8n, Riya 3 run | Call read → contact updated → note → task | "When the call ends, ElevenLabs sends the summary, and n8n scores it and updates HubSpot." |
| 9 | HubSpot contact (refreshed) | P1, In progress, SQL, call summary, note, task | "Now it's P1 with the summary, a note and a task for the sales team." |
| 10 | HubSpot tasks | The prepare-for-call task, HIGH | |
| 11 | n8n, Riya 4 | The daily follow-up workflow | "Leads who miss the call or don't book get called again automatically at 11 every morning, at most twice." |
| 12 | ElevenLabs conversation | Transcript and collected data | "Every call is recorded and transcribed, with the data it collected." |

Closing line: "For Indian clients in production I'd use an Indian number from Exotel or Twilio after KYC. The agent and the n8n flows stay the same."

## Questions Brilliant Brains might ask, and honest answers

**What does this do for an agency?**
It answers and calls back leads in seconds, any hour, asks the same qualifying questions every time, books the strategy call, and keeps HubSpot clean. The sales team only sees leads that are scored, with a summary and a next step.

**Who would use it?**
The agency itself for its own leads, and any client that runs lead-gen ads: clinics, real estate, coaching, D2C brands. Change the prompt, questions and scoring, and the same flow works for each client.

**How does it set priority?**
Twice. From the form budget first (P1 for ₹1 lakh+, P2 for ₹25k to ₹1 lakh, P3 below), then from the call: booked or hot becomes P1, warm P2, cold P3. A call that didn't connect is P2 with a retry next working day.

**What about follow-up?**
Workflow 4 runs every morning at 11. It picks contacts whose follow-up date has come, at most 5 a day and 2 attempts each, and Riya calls them 90 seconds apart. Every call goes back through the same post-call flow, so the CRM always shows the latest state.

**What happens if something fails?**
If HubSpot is down, the call still goes out. If the call can't start, the site tells the lead and the contact is saved for a retry. If the calendar rejects the booking, Riya tells the caller the team will confirm by email. Webhooks need a shared key, and the post-call flow ignores other agents.

**What would you change for production?**
An Indian number through Exotel or Twilio after KYC, a published Google OAuth app, DND and calling-hours rules per TRAI, HMAC check on the ElevenLabs webhook, and a HubSpot workflow or Slack alert for P1 leads.

**What did you have to learn for this?**
HubSpot's CRM API (contacts, notes, tasks, custom properties) and ElevenLabs voice agents with tools and post-call webhooks. I built and tested this end to end in a few days, which is how I'd pick up whatever else the role needs.
