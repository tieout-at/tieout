import type { Messages } from "@/lib/i18n";
import { HeroVideo } from "./HeroVideo";

export function Hero({ t }: { t: Messages["hero"] }) {
  return (
    <section id="start" className="hero">
      <HeroVideo />
      <div className="wrap hero__layout">
        <div>
          <h1 className="h-display hero__title">{t.title1} <span>{t.title2}</span></h1>
          <p className="lead hero__sub">{t.sub}</p>
        </div>
      </div>
    </section>
  );
}
