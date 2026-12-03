import type { Locale, Messages } from "@/lib/i18n";
import { HouseModel } from "./HouseModel";

export function HouseComparison({ t, gap, locale }: {
  t: Messages["solution"]["house"];
  gap: Messages["solution"]["invoiceGap"];
  locale: Locale;
}) {
  const format = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });

  return (
    <HouseModel
      labels={t}
      findings={gap.events.filter((event) => !event.billed).map((event) => ({
        text: event.text,
        amount: `+ ${format.format(event.amount)}`,
      }))}
    />
  );
}
