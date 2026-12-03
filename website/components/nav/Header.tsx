"use client";

import { useEffect, useState } from "react";
import { homePath, type Locale, type Messages } from "@/lib/i18n";
import { LogoMark } from "@/components/ui/Logo";

const sectionById = {
  start: "start", problem: "problem", ablauf: "ablauf",
  loesung: "ablauf", video: "video", team: "team", demo: "demo",
} as const;

export function Header({ locale, t }: { locale: Locale; t: Messages["nav"] }) {
  const home = homePath(locale);
  const targetLocale = locale === "de" ? "en" : "de";
  const [active, setActive] = useState<string>();
  const links = [
    { id: "start", label: t.start }, { id: "problem", label: t.problem },
    { id: "ablauf", label: t.workflow }, { id: "video", label: t.video },
    { id: "team", label: t.team }, { id: "demo", label: t.contact },
  ];

  useEffect(() => {
    const sections = Object.entries(sectionById).map(([id, key]) => ({ element: document.getElementById(id), key }));
    let frame = 0;
    function update() {
      const readingLine = Math.max(130, window.innerHeight * .3);
      let current: string | undefined;
      for (const { element, key } of sections) {
        if (element && element.getBoundingClientRect().top <= readingLine) current = key;
      }
      setActive(current);
    }
    function onScroll() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  function switchLanguage(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !window.location.hash) return;
    event.preventDefault();
    window.location.href = homePath(targetLocale) + window.location.hash;
  }

  return (
    <header className="header">
      <a className="skip" href="#inhalt">{t.skip}</a>
      <div className="header__inner">
        <a className="wordmark" href={home} aria-label="tieout"><LogoMark size={26} /><span>tieout</span></a>
        <nav className="header__nav" aria-label={t.sections}>
          {links.map(({ id, label }) => <a key={id} href={`${home}#${id}`} aria-current={active === id ? "location" : undefined}>{label}</a>)}
        </nav>
        <div className="header__right">
          <a className="btn btn--line btn--sm header__language" href={homePath(targetLocale)} onClick={switchLanguage} hrefLang={targetLocale} aria-label={t.lang}>
            {targetLocale.toUpperCase()}
          </a>
          <a className="btn btn--sm header__demo" href={`${home}#demo`}>{t.cta}</a>
        </div>
      </div>
    </header>
  );
}
