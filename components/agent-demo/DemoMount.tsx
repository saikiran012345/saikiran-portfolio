"use client";

import { useEffect, useState } from "react";
import { CollectionsDemo } from "./CollectionsDemo";
import { LeadsDemo } from "./LeadsDemo";
import { OrdersDemo } from "./OrdersDemo";

// The demos use today's date and random call times, so they render only in the browser.
export function DemoMount({ id }: { id: "orders" | "collections" | "leads" }) {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return <div className="panel h-[32rem] animate-pulse-soft" aria-hidden="true" />;
  if (id === "orders") return <OrdersDemo />;
  if (id === "collections") return <CollectionsDemo />;
  return <LeadsDemo />;
}
