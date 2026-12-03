import type { Locale, Messages } from "@/lib/i18n";
import { HouseComparison } from "@/components/sections/HouseComparison";
import { InvoiceGap } from "@/components/problem/InvoiceGap";

export function Problem({ t, locale, app }: { t: Messages["solution"]; locale: Locale; app: Messages["appPreview"] }) {
  return (
    <section id="problem" className="section">
      <div className="wrap">
        <div className="problem__head">
          <h2 className="h-section">{t.title}</h2>
          <p className="ps__problem">{t.problem}</p>
        </div>
        <InvoiceGap copy={t.lostWork} locale={locale} app={app} />
      </div>
    </section>
  );
}

export function Solution({ t, locale }: { t: Messages["solution"]; locale: Locale }) {
  return (
    <section id="loesung" className="section">
      <div className="wrap">
        <div className="problem__head">
          <h2 className="h-section">{t.solutionTitle}</h2>
          <p className="ps__problem">{t.solution}</p>
        </div>
        <HouseComparison t={t.house} gap={t.invoiceGap} locale={locale} />
      </div>
    </section>
  );
}
