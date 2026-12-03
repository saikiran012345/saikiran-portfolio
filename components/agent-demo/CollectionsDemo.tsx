"use client";

import { Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bubble, inr, Timeline, useStepper, type DemoStep } from "./Timeline";

const DAY = 86_400_000;
const today = () => new Date(new Date().toDateString());
const fmt = (d: Date) => d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });

// Sample invoices; due dates are relative to today so the demo always has overdue ones.
const seed = [
  { no: "INV-2140", customer: "Meera Stores", phone: "Mrs Meera", amount: 25000, dueIn: -12 },
  { no: "INV-2118", customer: "Kumar Supermarket", phone: "Mr Kumar", amount: 48600, dueIn: -21 },
  { no: "INV-2162", customer: "Sri Balaji Traders", phone: "Mr Venkat", amount: 18400, dueIn: -5 },
  { no: "INV-2171", customer: "Green Leaf Cafe", phone: "Ms Priya", amount: 9200, dueIn: -2 },
  { no: "INV-2185", customer: "City Medicals", phone: "Mr Rafiq", amount: 31750, dueIn: 4 },
  { no: "INV-2190", customer: "Lakshmi Bakery", phone: "Mrs Lakshmi", amount: 12300, dueIn: 9 },
];

type Status = "Overdue" | "Not due" | "Promised" | "Paid" | "With a person" | "Retry tomorrow";
type Invoice = (typeof seed)[number] & { status: Status; note?: string };

const replies = {
  promise: "Promises to pay on a date",
  paid: "Says it is already paid",
  dispute: "Disputes the amount",
  none: "Does not answer",
} as const;
type Reply = keyof typeof replies;

const initial = (): Invoice[] => seed.map((s) => ({ ...s, status: s.dueIn < 0 ? "Overdue" : "Not due" }));

export function CollectionsDemo() {
  const [invoices, setInvoices] = useState<Invoice[]>(initial);
  const overdue = invoices.filter((i) => i.status === "Overdue");
  const [pick, setPick] = useState(seed[0].no);
  const [reply, setReply] = useState<Reply>("promise");
  const [promiseIn, setPromiseIn] = useState(3);
  const [run, setRun] = useState<null | { inv: Invoice; reply: Reply; promiseDate: Date; overdueCount: number; overdueTotal: number }>(null);
  const applied = useRef(false);

  const steps = useMemo<DemoStep[]>(() => {
    if (!run) return [];
    const { inv, reply: r, promiseDate } = run;
    const late = -inv.dueIn;
    const first = inv.phone;
    const call: Record<Reply, string[]> = {
      promise: [`Agent: Namaste ${first}, calling from your supplier about invoice ${inv.no} for ${inv.amount.toLocaleString("en-IN")} rupees, ${late} days past due.`, `Customer: Yes, sorry. I'll pay by ${fmt(promiseDate)}.`, `Agent: Thank you, I've noted ${fmt(promiseDate)}. I'll send the payment link on WhatsApp.`],
      paid: [`Agent: Namaste ${first}, calling about invoice ${inv.no}, ${late} days past due.`, "Customer: We paid this last week by bank transfer.", "Agent: Thank you. Could you share the UTR number on WhatsApp? I'll match it with our bank."],
      dispute: [`Agent: Namaste ${first}, calling about invoice ${inv.no}.`, "Customer: The amount is wrong. Two cartons came damaged.", "Agent: I'm sorry about that. I'll pass this to the accounts team today so they can correct it."],
      none: [`Agent dialled ${inv.customer} twice. No answer.`],
    };
    const outcome: Record<Reply, { log: string; status: Status; note: string }> = {
      promise: { log: `Promise to pay ${inr(inv.amount)} on ${fmt(promiseDate)} · reminder set for ${fmt(new Date(promiseDate.getTime() - DAY))} 10:00`, status: "Promised", note: `Promised ${fmt(promiseDate)}` },
      paid: { log: "Customer says paid · UTR requested · bank statement checked: payment found and matched", status: "Paid", note: "Matched with bank" },
      dispute: { log: "Dispute: 2 damaged cartons · handed to the accounts team with call notes · follow-ups paused", status: "With a person", note: "Damaged goods claim" },
      none: { log: "No answer · WhatsApp reminder sent · will call again tomorrow 11:00", status: "Retry tomorrow", note: "Call again 11:00" },
    };
    const o = outcome[r];
    return [
      { title: "Overdue list built", log: `${run.overdueCount} invoices past due · ${inr(run.overdueTotal)} outstanding · starting with ${inv.no}` },
      {
        title: "Reminder sent",
        log: `WhatsApp reminder with UPI payment link sent to ${inv.customer}`,
        detail: <Bubble from="Your business (sent by the agent)">{`Hello ${first}, a gentle reminder: invoice ${inv.no} for ${inr(inv.amount)} was due on ${fmt(new Date(today().getTime() + inv.dueIn * DAY))}.\nPay by UPI: upi://pay?pa=business@upi&am=${inv.amount}`}</Bubble>,
      },
      {
        title: "Customer called",
        log: r === "none" ? "No answer after two tries" : "Call answered · conversation recorded",
        detail: (
          <div className="flex flex-col gap-1.5 rounded-xl border border-line-strong bg-white/[0.03] p-4 text-[0.8125rem]">
            {call[r].map((line) => <p key={line} className={line.startsWith("Customer") ? "text-fg" : "text-mute"}>{line}</p>)}
          </div>
        ),
      },
      { title: "Outcome recorded", log: o.log },
      { title: "Ledger updated", log: `${inv.no} marked "${o.status}" · owner gets a daily summary` },
    ];
  }, [run]);

  const { done, running, finished, start, reset } = useStepper(steps.length);

  useEffect(() => {
    if (!finished || !run || applied.current) return;
    applied.current = true;
    const status: Record<Reply, [Status, string]> = {
      promise: ["Promised", `Promised ${fmt(run.promiseDate)}`],
      paid: ["Paid", "Matched with bank"],
      dispute: ["With a person", "Damaged goods claim"],
      none: ["Retry tomorrow", "Call again 11:00"],
    };
    const [s, note] = status[run.reply];
    setInvoices((all) => all.map((i) => (i.no === run.inv.no ? { ...i, status: s, note } : i)));
  }, [finished, run]);

  const go = () => {
    const inv = invoices.find((i) => i.no === pick && i.status === "Overdue") ?? overdue[0];
    if (!inv) return;
    applied.current = false;
    setRun({
      inv,
      reply,
      promiseDate: new Date(today().getTime() + promiseIn * DAY),
      overdueCount: overdue.length,
      overdueTotal: overdue.reduce((t, i) => t + i.amount, 0),
    });
    reset();
    requestAnimationFrame(() => start());
  };

  const colour: Record<Status, string> = {
    Overdue: "text-amber", "Not due": "text-dim", Promised: "text-iris", Paid: "text-mint", "With a person": "text-fg", "Retry tomorrow": "text-mute",
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col gap-5">
        <div className="panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">Your invoices today</p>
            <button type="button" onClick={() => { setInvoices(initial()); setRun(null); reset(); }} className="flex items-center gap-1.5 text-xs text-mute hover:text-fg">
              <RotateCcw size={13} aria-hidden="true" /> Reset sample data
            </button>
          </div>
          <table className="mt-3 w-full text-[0.8125rem]">
            <thead className="text-left text-dim">
              <tr><th className="py-1.5 font-normal">Invoice</th><th className="py-1.5 text-right font-normal">Amount</th><th className="py-1.5 text-right font-normal">Due</th><th className="py-1.5 text-right font-normal">Status</th></tr>
            </thead>
            <tbody>
              {invoices.map((i) => (
                <tr key={i.no} className="border-t border-line">
                  <td className="py-1.5 pr-2">{i.no}<span className="block text-dim">{i.customer}</span></td>
                  <td className="py-1.5 text-right">{inr(i.amount)}</td>
                  <td className="py-1.5 text-right text-mute">{i.dueIn < 0 ? `${-i.dueIn} days late` : `in ${i.dueIn} days`}</td>
                  <td className={`py-1.5 text-right ${colour[i.status]}`}>{i.status}{i.note && <span className="block text-dim">{i.note}</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="panel p-5 sm:p-6">
          <p className="font-medium">1. Choose an invoice and how the customer reacts</p>
          <label htmlFor="inv" className="mt-4 block text-sm text-mute">Overdue invoice</label>
          <select id="inv" value={pick} onChange={(e) => setPick(e.target.value)} className="field mt-1.5">
            {overdue.map((i) => <option key={i.no} value={i.no} className="bg-panel">{i.no} · {i.customer} · {inr(i.amount)}</option>)}
          </select>
          <fieldset className="mt-4">
            <legend className="text-sm text-mute">When the agent calls, the customer…</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(Object.keys(replies) as Reply[]).map((k) => (
                <label key={k} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-sm transition-colors ${reply === k ? "border-mint/50 bg-mint/[0.06]" : "border-line-strong"}`}>
                  <input type="radio" name="reply" value={k} checked={reply === k} onChange={() => setReply(k)} className="accent-[#7fdcc7]" />
                  {replies[k]}
                </label>
              ))}
            </div>
          </fieldset>
          {reply === "promise" && (
            <label className="mt-4 block text-sm text-mute">
              Promises to pay in
              <select value={promiseIn} onChange={(e) => setPromiseIn(Number(e.target.value))} className="field mt-1.5">
                {[1, 2, 3, 5, 7].map((d) => <option key={d} value={d} className="bg-panel">{d} day{d > 1 ? "s" : ""} ({fmt(new Date(today().getTime() + d * DAY))})</option>)}
              </select>
            </label>
          )}
          <button type="button" onClick={go} disabled={running || overdue.length === 0} className="btn btn-primary mt-5 w-full">
            <Play size={15} aria-hidden="true" />
            {overdue.length === 0 ? "No overdue invoices left" : running ? "Agent is working…" : "Run the agent"}
          </button>
        </div>
      </div>

      <div className="panel p-5 sm:p-7" aria-live="polite">
        <p className="font-medium">2. Watch the agent follow up</p>
        {run ? (
          <div className="mt-5"><Timeline steps={steps} done={done} /></div>
        ) : (
          <p className="mt-5 text-mute">Pick an overdue invoice and a reaction, then press Run the agent. The ledger on the left updates when it finishes.</p>
        )}
      </div>
    </div>
  );
}
