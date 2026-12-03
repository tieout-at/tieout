"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale, Messages } from "@/lib/i18n";
import { AppPreviewSidebar } from "@/components/ui/AppPreviewSidebar";
import { AppPreviewIcon, type AppPreviewIconName } from "@/components/ui/AppPreviewIcon";

type Copy = Messages["solution"]["lostWork"];
type Entry = Copy["items"][number];

const channelIcons: Record<string, AppPreviewIconName> = { email: "email", chat: "agent", site: "location", hours: "clock", plan: "plan", app: "ruler" };

function makeSequence(items: Entry[]) {
  let inbox: number[] = [];
  let lost: number[] = [];
  const sequence = [{ inbox, lost, leaving: -1, delay: 500 }];
  items.forEach((item, index) => {
    inbox = [index, ...inbox];
    sequence.push({ inbox, lost, leaving: -1, delay: 880 });
    if (item.drop !== null) {
      const leaving = item.drop;
      sequence.push({ inbox, lost, leaving, delay: 470 });
      lost = [leaving, ...lost];
      inbox = inbox.filter((id) => id !== leaving);
      sequence.push({ inbox, lost, leaving: -1, delay: 420 });
    }
  });
  const result = { inbox, lost, leaving: -1, delay: 5200 };
  return [...sequence, result];
}

export function InvoiceGap({ copy, locale, app }: { copy: Copy; locale: Locale; app: Messages["appPreview"] }) {
  const board = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [step, setStep] = useState(0);
  const sequence = makeSequence(copy.items);
  const end = sequence.length - 1;
  const { inbox, lost, leaving, delay } = sequence[reduced ? end : step];
  const format = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency", currency: "EUR", maximumFractionDigits: 0,
  });
  const total = inbox.reduce((sum, id) => sum + copy.items[id].amount, 0);
  const missed = lost.reduce((sum, id) => sum + copy.items[id].amount, 0);
  const finished = reduced || step === end;

  useEffect(() => {
    if (!board.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: .22 });
    observer.observe(board.current);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!visible || reduced) return;
    const timer = window.setTimeout(() => setStep((value) => value === end ? 0 : value + 1), delay);
    return () => clearTimeout(timer);
  }, [step, visible, reduced, delay, end]);

  return (
    <div className="inbox-demo app-preview" ref={board}>
      <AppPreviewSidebar t={app} active="inbox" />
      <div className="app-preview__main">
        <div className="inbox-demo__bar">
          <div><strong>{copy.sources}</strong><span>{copy.project}</span></div>
        </div>
        <div className="inbox-demo__body">
          <div className="inbox-demo__feed">
            <div className="inbox-demo__heading"><strong>{copy.incoming}</strong></div>
            <ul className="inbox-demo__list" aria-label={copy.incoming}>
              {inbox.map((id) => {
                const entry = copy.items[id];
                return <li key={id} className={id === leaving ? "is-leaving" : undefined}>
                  <span className="inbox-demo__icon" aria-hidden="true"><AppPreviewIcon name={channelIcons[entry.channel] ?? "inbox"} size={16} /></span>
                  <div><span>{entry.source}</span><strong>{entry.text}</strong></div>
                  <b>{format.format(entry.amount)}</b>
                </li>;
              })}
              {inbox.length === 0 && <li className="inbox-demo__empty">{copy.waiting}</li>}
            </ul>
          </div>
          <aside className="inbox-demo__totals">
            <div className="inbox-demo__amount"><span>{copy.tracked}</span><strong key={total}>{format.format(total)}</strong></div>
            <div className="inbox-demo__missing">
              <span>{copy.removed}</span>
              <ul>{lost.map((id) => <li key={id}><span>{copy.items[id].text}</span><b>− {format.format(copy.items[id].amount)}</b></li>)}</ul>
            </div>
            {finished && <div className="inbox-demo__result"><span>{copy.missed}</span><strong>{format.format(missed)}</strong></div>}
          </aside>
        </div>
      </div>
    </div>
  );
}
