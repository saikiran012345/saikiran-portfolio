// Turn HubSpot search results into follow-up calls. Max 5 a day, only Mon-Sat.
const AGENT_ID = 'agent_8501m9mcnta5e2cbvyjrmwq8553p';
const PHONE_ID = 'phnum_8401m9mgxad0f7cv1mbzjgwy1316';
const istNow = new Date(Date.now() + 330 * 60000);
if (istNow.getUTCDay() === 0) return [];
const today = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date());
const rows = $input.first().json.results || [];
return rows
  .filter((r) => /^\+\d{10,14}$/.test(String(r.properties.phone || '').replace(/[\s-]/g, '')))
  .slice(0, 5)
  .map((r) => {
    const p = r.properties;
    const first = (p.firstname || 'there').split(' ')[0];
    const attempts = Number(p.follow_up_attempts || 0);
    return { json: {
      contactId: r.id,
      attempts: attempts + 1,
      callBody: {
        agent_id: AGENT_ID, agent_phone_number_id: PHONE_ID,
        to_number: String(p.phone).replace(/[\s-]/g, ''),
        conversation_initiation_client_data: {
          dynamic_variables: {
            call_type: 'outbound', lead_name: [p.firstname, p.lastname].filter(Boolean).join(' '), lead_email: p.email || '',
            lead_phone: p.phone || '', business_name: p.company || '', website: p.website || '',
            service_interest: p.service_interest || '', monthly_budget: p.monthly_budget || '', today_ist: today,
          },
          conversation_config_override: { agent: { first_message: 'Hi ' + first + ", this is Riya from Sai Kiran's demo agency, following up on our last chat. Is now a good time for two minutes?" } },
        },
      },
      patchBody: { properties: { follow_up_attempts: String(attempts + 1), next_follow_up_date: new Date(Date.now() + 2 * 86400000 + 330 * 60000).toISOString().slice(0, 10) } },
    } };
  });
