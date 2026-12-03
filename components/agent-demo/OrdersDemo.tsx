"use client";

import { Play, RotateCcw } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Bubble, inr, Timeline, useStepper, type DemoStep } from "./Timeline";

// Sample catalogue. The real agent would read this from the business's billing software.
const products = [
  { sku: "WTR-500", name: "Packaged water 500 ml", unit: "carton of 24", price: 230, stock: 212, match: /500\s*ml|half\s*lit/i },
  { sku: "WTR-1L", name: "Packaged water 1 litre", unit: "carton of 12", price: 210, stock: 96, match: /\b1\s*(l|lt|ltr|litre|liter)\b/i },
  { sku: "SODA-300", name: "Soda 300 ml", unit: "crate of 24", price: 360, stock: 40, match: /soda/i },
  { sku: "JUICE-200", name: "Mango juice 200 ml", unit: "carton of 30", price: 450, stock: 25, match: /juice|mango/i },
  { sku: "CUP-150", name: "Paper cups 150 ml", unit: "pack of 100", price: 85, stock: 300, match: /\bcups?\b/i },
  { sku: "TIS-100", name: "Tissue box", unit: "box of 100", price: 55, stock: 18, match: /tissues?/i },
];

const customers = ["Sri Balaji Traders, Hyderabad", "Meera Stores, Secunderabad", "Kumar Supermarket, Kukatpally"];

const examples = [
  "Hi, need 40 cartons of 500ml water and 10 boxes of tissues. Deliver Friday please.",
  "Send 15 crates soda, 30 mango juice and 20 packs of cups tomorrow",
  "Bhai 60 cartons 1 litre water and 25 tissue boxes, Saturday delivery",
];

const days = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "tomorrow", "today"];

type Line = { sku: string; name: string; unit: string; price: number; asked: number; sent: number; short: number };

// A simple matcher that runs in the browser. In the real agent an AI model reads the message.
function readOrder(message: string, stock: Record<string, number>) {
  const lines: Line[] = [];
  for (const chunk of message.split(/,|\band\b|\n|\./i)) {
    const product = products.find((p) => p.match.test(chunk));
    if (!product || lines.some((l) => l.sku === product.sku)) continue;
    const qty = Number(chunk.replace(product.match, " ").match(/\b(\d{1,4})\b/)?.[1] ?? 0);
    if (!qty) continue;
    const sent = Math.min(qty, stock[product.sku]);
    lines.push({ sku: product.sku, name: product.name, unit: product.unit, price: product.price, asked: qty, sent, short: qty - sent });
  }
  const day = days.find((d) => message.toLowerCase().includes(d)) ?? "tomorrow";
  return { lines, day: day[0].toUpperCase() + day.slice(1) };
}

export function OrdersDemo() {
  const [stock, setStock] = useState<Record<string, number>>(() => Object.fromEntries(products.map((p) => [p.sku, p.stock])));
  const [customer, setCustomer] = useState(customers[0]);
  const [message, setMessage] = useState(examples[0]);
  const [invoiceNo, setInvoiceNo] = useState(2291);
  const [run, setRun] = useState<null | { message: string; customer: string; invoice: number; lines: Line[]; day: string }>(null);
  const applied = useRef(false);

  const steps = useMemo<DemoStep[]>(() => {
    if (!run) return [];
    const { lines } = run;
    const received: DemoStep = { title: "Order received", log: `WhatsApp from ${run.customer.split(",")[0]}`, detail: <Bubble from={run.customer} side="in">{run.message}</Bubble> };
    if (!lines.length) {
      return [received, { title: "Items understood", log: "No product in the catalogue matched. The order is passed to a person to check." }];
    }
    const subtotal = lines.reduce((t, l) => t + l.sent * l.price, 0);
    const gst = subtotal * 0.18;
    const shortages = lines.filter((l) => l.short > 0);
    return [
      received,
      {
        title: "Items understood",
        log: lines.map((l) => `${l.sku} × ${l.asked}`).join(" · "),
        detail: (
          <ul className="flex flex-col gap-1 text-[0.875rem]">
            {lines.map((l) => (
              <li key={l.sku}>
                <span className="text-fg">{l.asked} × {l.name}</span> <span className="text-dim">({l.unit})</span>
              </li>
            ))}
          </ul>
        ),
      },
      {
        title: "Stock checked",
        log: shortages.length
          ? `Short on ${shortages.map((l) => `${l.sku} (only ${l.sent} free)`).join(", ")} · rest available`
          : `All items in stock · ${run.day} delivery slot open`,
      },
      {
        title: "Invoice raised",
        log: `INV-${run.invoice} · ${inr(subtotal + gst)} incl. GST · synced to accounts`,
        detail: (
          <div className="rounded-xl border border-line-strong bg-white/[0.03] p-4 text-[0.8125rem]">
            <div className="flex justify-between gap-3 text-mute">
              <span>Tax invoice INV-{run.invoice}</span>
              <span>Bill to: {run.customer.split(",")[0]}</span>
            </div>
            <table className="mt-3 w-full">
              <tbody>
                {lines.filter((l) => l.sent > 0).map((l) => (
                  <tr key={l.sku} className="border-t border-line">
                    <td className="py-1.5 pr-2">{l.name}</td>
                    <td className="py-1.5 pr-2 text-right text-mute">{l.sent} × {inr(l.price)}</td>
                    <td className="py-1.5 text-right">{inr(l.sent * l.price)}</td>
                  </tr>
                ))}
                <tr className="border-t border-line text-mute"><td className="py-1.5" colSpan={2}>CGST 9% + SGST 9%</td><td className="py-1.5 text-right">{inr(gst)}</td></tr>
                <tr className="border-t border-line-strong font-medium"><td className="py-1.5" colSpan={2}>Total</td><td className="py-1.5 text-right text-mint">{inr(subtotal + gst)}</td></tr>
              </tbody>
            </table>
          </div>
        ),
      },
      {
        title: "Customer notified",
        log: "Invoice and delivery slot sent on WhatsApp",
        detail: (
          <Bubble from="Your business (sent by the agent)">
            {`Thank you! Your order is confirmed for ${run.day}.\nInvoice INV-${run.invoice}: ${inr(subtotal + gst)} (incl. GST).`}
            {shortages.length
              ? `\n${shortages.map((l) => `${l.name}: we have ${l.sent} of ${l.asked} now, the rest follows in the next delivery.`).join("\n")}`
              : ""}
          </Bubble>
        ),
      },
    ];
  }, [run]);

  const { done, running, finished, start, reset } = useStepper(steps.length);

  // Take the delivered items out of stock once the run completes.
  useEffect(() => {
    if (!finished || !run || applied.current) return;
    applied.current = true;
    setStock((s) => {
      const next = { ...s };
      for (const l of run.lines) next[l.sku] -= l.sent;
      return next;
    });
  }, [finished, run]);

  const go = () => {
    const { lines, day } = readOrder(message, stock);
    applied.current = false;
    if (lines.length) setInvoiceNo((n) => n + 1);
    setRun({ message, customer, invoice: invoiceNo, lines, day });
    reset();
    requestAnimationFrame(() => start());
  };

  const resetAll = () => {
    setStock(Object.fromEntries(products.map((p) => [p.sku, p.stock])));
    setRun(null);
    reset();
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
      <div className="flex flex-col gap-5">
        <div className="panel p-5 sm:p-6">
          <p className="font-medium">1. Send an order, the way a customer would</p>
          <label htmlFor="customer" className="mt-4 block text-sm text-mute">Customer</label>
          <select id="customer" value={customer} onChange={(e) => setCustomer(e.target.value)} className="field mt-1.5">
            {customers.map((c) => <option key={c} className="bg-panel">{c}</option>)}
          </select>
          <label htmlFor="order" className="mt-4 block text-sm text-mute">WhatsApp message</label>
          <textarea id="order" rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className="field mt-1.5 resize-y" />
          <div className="mt-3 flex flex-wrap gap-2">
            {examples.map((ex, i) => (
              <button key={ex} type="button" onClick={() => setMessage(ex)} className="rounded-full border border-line-strong px-3 py-1.5 text-xs text-mute transition-colors hover:border-mint/50 hover:text-fg">
                Example {i + 1}
              </button>
            ))}
          </div>
          <button type="button" onClick={go} disabled={running || !message.trim()} className="btn btn-primary mt-5 w-full">
            <Play size={15} aria-hidden="true" />
            {running ? "Agent is working…" : "Run the agent"}
          </button>
        </div>

        <div className="panel p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <p className="font-medium">Stock in the warehouse</p>
            <button type="button" onClick={resetAll} className="flex items-center gap-1.5 text-xs text-mute hover:text-fg">
              <RotateCcw size={13} aria-hidden="true" /> Reset sample data
            </button>
          </div>
          <table className="mt-3 w-full text-[0.8125rem]">
            <thead className="text-left text-dim">
              <tr><th className="py-1.5 font-normal">Product</th><th className="py-1.5 text-right font-normal">Price</th><th className="py-1.5 text-right font-normal">In stock</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.sku} className="border-t border-line">
                  <td className="py-1.5 pr-2">{p.name} <span className="text-dim">· {p.unit}</span></td>
                  <td className="py-1.5 text-right text-mute">{inr(p.price)}</td>
                  <td className={`py-1.5 text-right font-mono ${stock[p.sku] < 30 ? "text-amber" : ""}`}>{stock[p.sku]}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-dim">Prices exclude GST. Try ordering more than is in stock.</p>
        </div>
      </div>

      <div className="panel p-5 sm:p-7" aria-live="polite">
        <p className="font-medium">2. Watch the agent handle it</p>
        {run ? (
          <div className="mt-5"><Timeline steps={steps} done={done} /></div>
        ) : (
          <p className="mt-5 text-mute">Pick a customer, write or pick an order, and press Run the agent. Every step it takes will appear here.</p>
        )}
      </div>
    </div>
  );
}
