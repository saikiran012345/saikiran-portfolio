const slot = $('Check the requested time').first().json;
const cal = ($input.first().json.calendars || {}).primary || {};
const busy = cal.busy || [];
const IST = 330 * 60000;
const say = (d) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(d);
const inHours = (d) => { const t = new Date(d.getTime() + IST); const m = t.getUTCHours() * 60 + t.getUTCMinutes(); return t.getUTCDay() !== 0 && m >= 600 && m <= 1050; };
if (busy.length === 0) {
  const who = slot.name || 'Lead';
  return [{ json: { free: true, eventBody: {
    summary: 'Strategy call: ' + who + (slot.business_name ? ' (' + slot.business_name + ')' : ''),
    description: 'Booked by Riya, the AI sales agent, during a phone call.\n\nPhone: ' + slot.phone + '\nEmail: ' + slot.email + '\n\nNotes from the call:\n' + (slot.notes || 'none'),
    start: { dateTime: slot.start, timeZone: 'Asia/Kolkata' },
    end: { dateTime: slot.end, timeZone: 'Asia/Kolkata' },
    attendees: [{ email: slot.email, displayName: who }],
    conferenceData: { createRequest: { requestId: 'riya-' + Date.now(), conferenceSolutionKey: { type: 'hangoutsMeet' } } },
    reminders: { useDefault: false, overrides: [{ method: 'email', minutes: 60 }, { method: 'popup', minutes: 10 }] },
  } } }];
}
// Busy: offer the first free half hour after the clash.
let s = new Date(Math.max(...busy.map((x) => new Date(x.end).getTime())));
for (let i = 0; i < 400 && !inHours(s); i++) s = new Date(s.getTime() + 1800000);
return [{ json: { free: false, reason: 'That slot is already taken.', suggested_time: s.toISOString(), suggested_time_spoken: say(s) } }];
