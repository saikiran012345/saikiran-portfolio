// ElevenLabs post-call webhook: transcription result, or a call that never connected.
const AGENT_ID = 'agent_8501m9mcnta5e2cbvyjrmwq8553p';
const p = $input.first().json.body || $input.first().json;
const d = p.data || {};
if (d.agent_id && d.agent_id !== AGENT_ID) return [];
const ci = d.conversation_initiation_client_data || {};
const dv = ci.dynamic_variables || {};
const dc = (d.analysis || {}).data_collection_results || {};
const v = (k) => { const x = dc[k]; const val = x && x.value; return val === null || val === undefined ? '' : String(val).trim(); };

const failed = p.type === 'call_initiation_failure';
const email = (v('lead_email') || dv.lead_email || '').toLowerCase();
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return []; // no email, nothing to match in HubSpot

const now = Date.now();
const day = 86400000;
const ist = (t) => new Date(t + 330 * 60000).toISOString().slice(0, 10);
// next working day (skip Sunday) as YYYY-MM-DD
const workday = (t) => { let x = t; while (new Date(x + 330 * 60000).getUTCDay() === 0) x += day; return ist(x); };

const score = failed ? '' : (v('lead_score') || '').toLowerCase();
const booked = !failed && /^(true|yes)$/i.test(v('meeting_booked'));
const meetingTime = v('meeting_time');
const summary = failed ? '' : ((d.analysis || {}).transcript_summary || '');
const duration = ((d.metadata || {}).call_duration_secs) || 0;
const channel = dv.call_type === 'inbound' || !dv.call_type ? 'inbound_call' : 'website_form';

let priority = 'P3', status = 'CONNECTED', stage = 'lead', next = workday(now + 7 * day);
let task = { subject: '', body: '', due: now + day, level: 'LOW' };
if (failed) {
  status = 'ATTEMPTED_TO_CONTACT'; priority = 'P2'; next = workday(now + day);
  task = { subject: 'Missed call: Riya could not reach ' + (dv.lead_name || email), body: 'The call did not connect (' + ((d.failure_reason) || 'no answer') + '). Riya tries again on the next working day; call yourself if this lead matters today.', due: now + day, level: 'MEDIUM' };
} else if (booked) {
  priority = 'P1'; status = 'IN_PROGRESS'; stage = 'salesqualifiedlead'; next = '';
  task = { subject: 'Prepare for strategy call with ' + (v('lead_name') || dv.lead_name || email), body: 'Booked for ' + meetingTime + '. Read the call summary and check their website and ads before the meeting.', due: now + 2 * 3600000, level: 'HIGH' };
} else if (score === 'hot') {
  priority = 'P1'; stage = 'salesqualifiedlead'; next = ist(now);
  task = { subject: 'Hot lead, call back within 2 hours: ' + (v('lead_name') || dv.lead_name || email), body: 'Ready to start but did not book. Call back and offer a slot.', due: now + 2 * 3600000, level: 'HIGH' };
} else if (score === 'warm') {
  priority = 'P2'; stage = 'marketingqualifiedlead'; next = workday(now + 2 * day);
  task = { subject: 'Warm lead, follow up: ' + (v('lead_name') || dv.lead_name || email), body: 'Interested but not ready yet. Riya follows up in 2 working days; send a case study meanwhile.', due: now + day, level: 'MEDIUM' };
} else if (score === 'cold') {
  priority = 'P3'; status = 'BAD_TIMING'; next = workday(now + 14 * day);
  task = { subject: 'Cold lead, add to nurture: ' + (v('lead_name') || dv.lead_name || email), body: 'Not a fit right now. Add to the monthly newsletter.', due: now + 7 * day, level: 'LOW' };
}

const name = v('lead_name') || dv.lead_name || '';
const parts = name.split(/\s+/).filter(Boolean);
const props = {
  email, hs_lead_status: status, lead_priority: priority, lead_channel: channel,
  next_follow_up_date: next, last_call_id: d.conversation_id || '',
};
if (stage !== 'lead') props.lifecyclestage = stage;
if (parts.length) { props.firstname = parts[0]; if (parts.length > 1) props.lastname = parts.slice(1).join(' '); }
const phone = v('lead_phone') || dv.lead_phone || ((d.metadata || {}).phone_call || {}).external_number || '';
if (phone) props.phone = phone;
if (v('business_name') || dv.business_name) props.company = v('business_name') || dv.business_name;
if (v('business_type')) props.business_type = v('business_type');
if (v('start_timeline')) props.start_timeline = v('start_timeline');
if (score) props.ai_lead_score = score;
if (summary) props.call_summary = summary.slice(0, 5000);
if (booked && meetingTime && !isNaN(new Date(meetingTime))) props.strategy_call_time = new Date(meetingTime).toISOString();

const line = (label, key) => v(key) ? '<li><b>' + label + ':</b> ' + v(key) + '</li>' : '';
const noteHtml = failed
  ? '<p>Riya tried to call and could not connect.</p>'
  : '<p><b>Riya call</b> (' + Math.round(duration / 60) + ' min, ' + channel.replace('_', ' ') + ') · score <b>' + (score || 'unknown') + '</b> · ' + priority + (booked ? ' · meeting booked for ' + meetingTime : '') + '</p>'
    + '<p>' + summary + '</p><ul>'
    + line('Business', 'business_type') + line('Goal', 'main_goal') + line('Marketing now', 'current_marketing')
    + line('Main problem', 'main_problem') + line('Start', 'start_timeline') + '</ul>'
    + '<p>Conversation ID: ' + (d.conversation_id || '') + '</p>';

return [{ json: {
  email, priority, failed,
  upsertBody: { inputs: [{ idProperty: 'email', id: email, properties: props }] },
  noteHtml,
  task: Object.assign(task, { body: task.body + (summary ? '\n\nCall summary: ' + summary : '') }),
} }];
