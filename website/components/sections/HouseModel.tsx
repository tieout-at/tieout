"use client";

import { useEffect, useRef } from "react";
import type { Messages } from "@/lib/i18n";
import type { HouseViews } from "@/lib/house-views";

export function HouseModel({ labels, findings }: {
  labels: Messages["solution"]["house"];
  findings: { text: string; amount: string }[];
}) {
  const comparison = useRef<HTMLDivElement>(null);
  const original = useRef<HTMLDivElement>(null);
  const twin = useRef<HTMLDivElement>(null);
  const diagram = useRef<HTMLDivElement>(null);
  const leaders = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const elements = {
      comparison: comparison.current,
      original: original.current,
      twin: twin.current,
      diagram: diagram.current,
      leaders: leaders.current,
    };
    if (!elements.comparison || !elements.original || !elements.twin || !elements.diagram || !elements.leaders) return;
    const { comparison: section, original: originalHost, twin: twinHost, diagram: overlay, leaders: svg } = elements;
    let cancelled = false;
    let rendering: HouseViews | undefined;
    let introObserver: IntersectionObserver | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void import("@/lib/house-views").then(async ({ createHouseViews }) => {
        if (cancelled) return;
        const views = await createHouseViews(originalHost, twinHost, overlay, svg);
        if (cancelled) views.dispose();
        else {
          rendering = views;
          const originalBounds = originalHost.getBoundingClientRect();
          const twinBounds = twinHost.getBoundingClientRect();
          section.style.setProperty("--model-overlap-y", `${originalBounds.top - twinBounds.top}px`);
          section.dataset.ready = "";
          introObserver = new IntersectionObserver(([entry]) => {
            if (entry.intersectionRatio < .68) return;
            section.dataset.split = "";
            introObserver?.disconnect();
          }, { threshold: .68 });
          introObserver.observe(originalHost);
        }
      }).catch(() => {
        if (!cancelled) section.dataset.modelUnavailable = "true";
      });
    }, { rootMargin: "400px" });
    observer.observe(section);
    return () => {
      cancelled = true;
      observer.disconnect();
      introObserver?.disconnect();
      rendering?.dispose();
    };
  }, []);

  return (
    <div className="house-comparison" ref={comparison}>
      <figure className="house-card house-card--real">
        <figcaption>{labels.site}</figcaption>
        <div className="house-model house-model--original" ref={original} aria-hidden="true" />
        <p>{labels.siteNote}</p>
      </figure>
      <figure className="house-card house-card--twin">
        <div className="house-card__blueprint blueprint blueprint--dark" aria-hidden="true" />
        <figcaption>{labels.twin}</figcaption>
        <p className="twin-caption">{labels.missing}</p>
        <div className="twin-diagram" ref={diagram}>
          <div className="house-model house-model--twin" ref={twin} aria-hidden="true" />
          <svg className="twin-diagram__lines" ref={leaders} aria-hidden="true">
            {findings.map(({ text }) => <path key={text} pathLength="1" />)}
            {findings.map(({ text }) => <circle key={text} r="3" />)}
          </svg>
          {findings.map(({ text, amount }) => (
            <div className="twin-callout" key={text}>
              <span>{text}</span>
              <strong>{amount}</strong>
            </div>
          ))}
        </div>
      </figure>
      <p className="house-model__error">{labels.unavailable}</p>
    </div>
  );
}
