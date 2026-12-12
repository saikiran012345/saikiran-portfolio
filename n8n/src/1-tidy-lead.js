const KEY = 'YOUR_N8N_VOICE_DEMO_SECRET';
const AGENT_ID = 'agent_8501m9mcnta5e2cbvyjrmwq8553p';
const PHONE_ID = 'phnum_8401m9mgxad0f7cv1mbzjgwy1316';
const item = $input.first().json;
const h = item.headers || {};
const b = item.body || {};
const fail = (error, status) => [{ json: { valid: false, status, error } }];
if ((h['x-demo-key'] || '') !== KEY) return fail('unauthorised', 401);

const name = String(b.name || '').trim().slice(0, 120);
const email = String(b.email || '').trim().toLowerCase();
const phone = String(b.phone || '').replace(/[\s-]/g, '');
const business = String(b.business || '').trim().slice(0, 160);
if (name.length < 2) return fail('name missing', 400);
if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fail('email invalid', 400);
if (!/^\+\d{10,14}$/.test(phone)) return fail('phone invalid', 400);
if (!business) return fail('business missing', 400);
if (b.consent !== true && b.consent !== 'true') return fail('consent missing', 400);

const budget = String(b.budget || '');
const service = String(b.service || '');
// Priority before the call, from the form alone. The call result replaces it.
let priority = 'P3';
if (/5 lakh|1 lakh to/.test(budget)) priority = 'P1';
else if (/25,000 to/.test(budget)) priority = 'P2';

const parts = name.split(/\s+/);
const firstName = parts[0];
const lastName = parts.slice(1).join(' ');
const dv = Object.assign({
  call_type: 'outbound', lead_name: name, lead_email: email, lead_phone: phone,
  business_name: business, website: b.website || '', service_interest: service, monthly_budget: budget,
}, b.dynamic_variables || {});
const firstMessage = b.first_message || ("Hi, this is Riya, an AI assistant from Sai Kiran's demo agency. Am I speaking with " + firstName + "?");

return [{ json: {
  valid: true, email, phone, name, priority,
  hubspotBody: { inputs: [{ idProperty: 'email', id: email, properties: {
    email, firstname: firstName, lastname: lastName, phone, company: business, website: b.website || '',
    service_interest: service, monthly_budget: budget, lead_priority: priority, lead_channel: 'website_form',
    ai_lead_score: 'new', hs_lead_status: 'NEW', follow_up_attempts: '0',
  } }] },
  callBody: {
    agent_id: AGENT_ID, agent_phone_number_id: PHONE_ID, to_number: phone,
    conversation_initiation_client_data: {
      dynamic_variables: dv,
      conversation_config_override: { agent: { first_message: firstMessage } },
    },
  },
} }];
