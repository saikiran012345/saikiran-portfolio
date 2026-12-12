// Called by Riya's book_meeting tool during the call.
const KEY = 'YOUR_N8N_VOICE_DEMO_SECRET';
const item = $input.first().json;
const h = item.headers || {};
const b = item.body || {};
const IST = 330 * 60000;
const toIst = (d) => new Date(d.getTime() + IST); // read UTC fields as IST wall clock
const say = (d) => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }).format(d);
const inHours = (d) => { const t = toIst(d); const mins = t.getUTCHours() * 60 + t.getUTCMinutes(); return t.getUTCDay() !== 0 && mins >= 600 && mins <= 1050; };
const nextOpen = (d) => {
  let s = new Date(Math.ceil(d.getTime() / 1800000) * 1800000);
  for (let i = 0; i < 400 && !inHours(s); i++) s = new Date(s.getTime() + 1800000);
  return s;
};
const no = (reason, from) => { const s = nextOpen(from); return [{ json: { ok: false, reason, suggested_time: s.toISOString(), suggested_time_spoken: say(s) } }]; };

if ((h['x-demo-key'] || '') !== KEY) return [{ json: { ok: false, reason: 'unauthorised' } }];
const email = String(b.email || '').trim().toLowerCase();
const start = new Date(b.start_time || '');
if (isNaN(start)) return no('I could not read that time.', new Date(Date.now() + 3600000));
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return [{ json: { ok: false, reason: 'I need a valid email address to send the invite.' } }];
if (start.getTime() < Date.now() + 30 * 60000) return no('That time has already passed or is too soon.', new Date(Date.now() + 3600000));
if (!inHours(start)) return no('We take calls Monday to Saturday, 10 am to 6 pm IST.', start);

const end = new Date(start.getTime() + 30 * 60000);
return [{ json: {
  ok: true, email,
  name: String(b.name || '').trim(),
  phone: String(b.phone || '').replace(/[\s-]/g, ''),
  business_name: String(b.business_name || '').trim(),
  notes: String(b.notes || '').trim(),
  start: start.toISOString(), end: end.toISOString(), spoken: say(start),
  freeBusyBody: { timeMin: start.toISOString(), timeMax: end.toISOString(), timeZone: 'Asia/Kolkata', items: [{ id: 'primary' }] },
} }];
