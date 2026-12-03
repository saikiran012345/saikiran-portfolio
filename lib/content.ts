export type AgentStep = { title: string; log: string };

export type Agent = {
  id: string;
  name: string;
  kicker: string;
  summary: string;
  replaces: string;
  outcome: string;
  steps: AgentStep[];
};

// Every run shown on the site is simulated on sample data. No client data is used.
export const agents: Agent[] = [
  {
    id: "orders",
    name: "Order-to-invoice",
    kicker: "Ordering and billing",
    summary:
      "Reads orders from WhatsApp, email or a phone call, checks stock, raises the invoice and sends it to the customer.",
    replaces: "Manual order entry and invoice typing",
    outcome: "Orders billed in minutes, not the next morning",
    steps: [
      { title: "Order received", log: "WhatsApp · \"Need 40 cartons of 500ml, deliver Friday\"" },
      { title: "Items understood", log: "Matched SKU WTR-500 × 40 · customer: Sri Balaji Traders" },
      { title: "Stock checked", log: "Warehouse A · 212 cartons free · Friday slot open" },
      { title: "Invoice raised", log: "INV-2291 · ₹18,400 incl. GST · synced to accounts" },
      { title: "Customer notified", log: "Invoice and delivery slot sent on WhatsApp" },
    ],
  },
  {
    id: "collections",
    name: "Payment collections",
    kicker: "Accounts receivable",
    summary:
      "Follows up every overdue invoice by voice and message, records what the customer promises, and updates the ledger.",
    replaces: "Daily reminder calls and spreadsheet tracking",
    outcome: "Every overdue invoice followed up, every day",
    steps: [
      { title: "Overdue list built", log: "14 invoices past due · ₹3,86,200 outstanding" },
      { title: "Customer called", log: "Calling Meera Stores about INV-2140 (12 days late)" },
      { title: "Promise recorded", log: "\"Will pay ₹25,000 on Thursday\" · logged with recording" },
      { title: "Payment link sent", log: "UPI link sent on WhatsApp · reminder set for Thursday 10:00" },
      { title: "Ledger updated", log: "Payment received · INV-2140 closed · owner notified" },
    ],
  },
  {
    id: "leads",
    name: "Lead-to-appointment",
    kicker: "Sales follow-up",
    summary:
      "Calls each new enquiry within a minute, asks the qualifying questions, books the meeting and fills in the CRM.",
    replaces: "Slow call-backs and forgotten enquiries",
    outcome: "No enquiry waits longer than 60 seconds",
    steps: [
      { title: "Enquiry captured", log: "Website form · Arjun, clinic owner, wants a demo" },
      { title: "Call placed", log: "Dialled in 38 seconds · call answered" },
      { title: "Lead qualified", log: "2 branches · 60 appointments a day · decision maker" },
      { title: "Meeting booked", log: "Demo set for Tue 4:30 pm · calendar invite sent" },
      { title: "CRM updated", log: "Summary, recording and next step saved to the pipeline" },
    ],
  },
];

export const processSteps = [
  {
    title: "Map the process",
    text: "I sit with your team and write down one process exactly as it runs today: who does what, in which tool, and where it gets stuck.",
  },
  {
    title: "Build the agent",
    text: "I connect the agent to the tools you already use and give it your rules, price lists and scripts, so it works the way your staff do.",
  },
  {
    title: "Run it beside your team",
    text: "The agent works on real tasks while a person reviews its output. Nothing goes to a customer unchecked until you are happy.",
  },
  {
    title: "Maintain and improve",
    text: "I monitor every run, fix what breaks and send you a monthly report of work done, time saved and money collected.",
  },
];

export const industries = [
  { name: "Wholesale and distribution", use: "Orders, invoicing, payment follow-up" },
  { name: "Clinics and diagnostics", use: "Appointment booking, reminders, reports" },
  { name: "Manufacturing", use: "Purchase orders, dispatch updates, vendor bills" },
  { name: "Real estate", use: "Enquiry calls, site-visit booking, follow-up" },
  { name: "Education and coaching", use: "Admissions enquiries, fee reminders" },
  { name: "Home and field services", use: "Job booking, quotes, technician scheduling" },
];

export const ticker = [
  "order #1042 parsed from WhatsApp → invoice INV-2291 sent",
  "lead called in 38s → demo booked Tue 4:30 pm",
  "INV-2140 promise to pay logged → reminder set Thu 10:00",
  "vendor bill matched to PO-771 → posted to accounts",
  "stock low on WTR-500 → reorder draft sent for approval",
  "payment ₹25,000 received → ledger updated",
  "missed call returned in 52s → site visit booked",
];

// Narration script for the walkthrough. The same text is used to generate the voice-over.
export const scenes = [
  {
    kicker: "The problem",
    headline: "Your team spends its day moving information around.",
    narration:
      "In most businesses, people spend hours copying orders into billing software, calling customers about late payments, and returning enquiries. The work is necessary, but it does not grow the business.",
    visual: "inbox",
    video: "/media/scene-1.mp4",
    vertical: false,
  },
  {
    kicker: "The idea",
    headline: "An agent does the whole process, not one step of it.",
    narration:
      "An AI agent is not a chatbot. It reads the order, checks the stock, raises the invoice and tells the customer. It finishes the job, and it shows you what it did.",
    visual: "flow",
    video: "/media/scene-2.mp4",
    vertical: false,
  },
  {
    kicker: "The speed",
    headline: "It responds in seconds, at any hour.",
    narration:
      "A new enquiry gets a phone call within a minute. An overdue invoice gets a follow-up every single day. Nothing is forgotten because someone was busy or on leave.",
    visual: "clock",
    video: "/media/scene-3.mp4",
    vertical: false,
  },
  {
    kicker: "The cost",
    headline: "You pay for work done, not for hours spent.",
    narration:
      "A routine task that takes a person several minutes costs an agent a few rupees. Your staff move to the work that needs judgment: customers, suppliers and growth.",
    visual: "bars",
    video: "/media/scene-4.mp4",
    vertical: false,
  },
  {
    kicker: "The partnership",
    headline: "I build it, run it and keep it working.",
    narration:
      "I start with one process, prove it next to your team, and then look after it month after month. Tell me where your team loses the most time, and my agent will call you back.",
    visual: "loop",
    video: "/media/scene-5.mp4",
    vertical: true,
  },
] as const;

export type Scene = (typeof scenes)[number];
