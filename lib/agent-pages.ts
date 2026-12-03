// Plain-English copy for each working agent page (/agents/[id]).

export const agentPages = {
  orders: {
    title: "Order-to-invoice agent",
    problem:
      "Shops and distributors get orders on WhatsApp all day. Someone has to read each message, type it into the billing software, check stock and send the invoice. Orders wait, and typing mistakes creep in.",
    does: [
      "Reads the order message and works out which products and how many",
      "Checks stock, and says clearly if something is short",
      "Raises a GST invoice with the right prices",
      "Replies to the customer with the invoice and delivery day",
    ],
    real: "In a real business it connects to WhatsApp Business and the billing software (for example Tally or Zoho Books), and an AI model reads the messages, including mixed Hindi, Telugu and English.",
    built: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  collections: {
    title: "Payment collections agent",
    problem:
      "Overdue invoices need a reminder, a call and a note of what the customer promised. When the team is busy, these calls slip, and money stays stuck with customers.",
    does: [
      "Builds the list of overdue invoices every morning",
      "Sends a polite WhatsApp reminder with a UPI payment link",
      "Calls the customer and records what they say",
      "Handles each answer: a promise, already paid, a dispute or no answer",
      "Updates the ledger and tells the owner",
    ],
    real: "In a real business the calls are made by a voice agent (like the guide on my portfolio), and the ledger is the business's own accounts software.",
    built: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
  leads: {
    title: "Lead-to-appointment agent",
    problem:
      "A new enquiry goes cold within minutes. If nobody calls back quickly, the customer calls a competitor. Sales teams also lose time on enquiries that were never serious.",
    does: [
      "Calls every new enquiry within a minute",
      "Asks a few simple questions",
      "Scores the lead with clear rules you can see",
      "Books a demo in the next free slot, or plans a follow-up",
      "Fills in the CRM so nothing is forgotten",
    ],
    real: "In a real business the call is a live AI voice call, the calendar is Google Calendar, and the CRM is whatever the team already uses.",
    built: ["Next.js", "React", "TypeScript", "Tailwind CSS"],
  },
} as const;

export type AgentPageId = keyof typeof agentPages;
