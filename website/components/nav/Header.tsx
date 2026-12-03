"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { homePath, legalPath, type Locale, type Messages } from "@/lib/i18n";
import { LogoMark } from "@/components/ui/Logo";

const sectionById = {
  start: "start", problem: "problem", ablauf: "ablauf",
  loesung: "ablauf", video: "video", team: "team", demo: "demo",
} as const;

type LegalPage = "impressum" | "datenschutz";
type ScrollHandoff = { path: string; section: string; offset: number; hash: string; created: number };
const SCROLL_HANDOFF = "tieout:language-scroll";

function currentSection() {
  const readingLine = Math.max(130, window.innerHeight * .3);
  return Object.keys(sectionById).reduce<HTMLElement | undefined>((current, id) => {
    const section = document.getElementById(id);
    return section && section.getBoundingClientRect().top <= readingLine ? section : current;
  }, undefined);
}

export function Header({ locale, t, page }: { locale: Locale; t: Messages["nav"]; page?: LegalPage }) {
  const home = homePath(locale);
  const [active, setActive] = useState<string>();
  const links = [
    { id: "start", label: t.start }, { id: "problem", label: t.problem },
    { id: "ablauf", label: t.workflow }, { id: "video", label: t.video },
    { id: "team", label: t.team }, { id: "demo", label: t.contact },
  ];

  useLayoutEffect(() => {
    try {
      const raw = sessionStorage.getItem(SCROLL_HANDOFF);
      if (!raw) return;
      const saved = JSON.parse(raw) as ScrollHandoff;
      if (saved.path !== window.location.pathname) return;
      sessionStorage.removeItem(SCROLL_HANDOFF);
      const section = document.getElementById(saved.section);
      if (!section || Date.now() - saved.created > 15000 || !Number.isFinite(saved.offset)) return;
      const bounds = section.getBoundingClientRect();
      const offset = Math.min(saved.offset, Math.max(0, bounds.height - 140));
      window.scrollTo({ top: window.scrollY + bounds.top + offset, behavior: "instant" });
      if (saved.hash === `#${section.id}`) history.replaceState(history.state, "", saved.hash);
    } catch { /* The regular links still work when browser storage is disabled. */ }
  }, []);

  useEffect(() => {
    let frame = 0;
    function update() {
      const id = currentSection()?.id as keyof typeof sectionById | undefined;
      setActive(id ? sectionById[id] : undefined);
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

  function switchLanguage(event: React.MouseEvent<HTMLAnchorElement>, target: Locale) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (target === locale) {
      event.preventDefault();
      return;
    }
    const section = currentSection();
    if (!section || page) return;
    const path = homePath(target);
    try {
      const saved: ScrollHandoff = {
        path,
        section: section.id,
        offset: -section.getBoundingClientRect().top,
        hash: window.location.hash,
        created: Date.now(),
      };
      sessionStorage.setItem(SCROLL_HANDOFF, JSON.stringify(saved));
      event.preventDefault();
      window.location.assign(path);
    } catch {
      event.preventDefault();
      window.location.assign(`${path}#${section.id}`);
    }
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
          <div className="header__languages" role="group" aria-label={t.lang}>
            {(["de", "en"] as const).map((language) => (
              <a key={language} href={page ? legalPath(language, page) : homePath(language)} hrefLang={language} lang={language}
                aria-label={language === "de" ? "Deutsch" : "English"} aria-current={language === locale ? "true" : undefined}
                onClick={(event) => switchLanguage(event, language)}>
                {language.toUpperCase()}
              </a>
            ))}
          </div>
          <a className="btn btn--sm header__demo" href={`${home}#demo`}>{t.cta}</a>
        </div>
      </div>
    </header>
  );
}
