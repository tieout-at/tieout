import type { Locale, Messages } from "@/lib/i18n";
import { AnimateInView } from "@/components/ui/AnimateInView";
import { AppPreviewIcon } from "@/components/ui/AppPreviewIcon";
import { AppPreviewSidebar } from "@/components/ui/AppPreviewSidebar";
import { LogoMark } from "@/components/ui/Logo";

export function Workflow({ t, locale, app }: { t: Messages["workflow"]; locale: Locale; app: Messages["appPreview"] }) {
  const currency = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  });
  const price = currency.format(780);

  return (
    <section id="ablauf" className="section" aria-labelledby="workflow-title">
      <div className="wrap">
        <h2 className="h-section" id="workflow-title">{t.title}</h2>
        <AnimateInView className="workflow">
          <article className="workflow__step">
            <h3>{t.capture}</h3>
            <div className="workflow__stage workflow__stage--chat">
              <div className="workflow__phone">
                <div className="workflow__phone-status" aria-hidden="true"><span>09:41</span><i /><span>▮▮▮ ▰</span></div>
                <div className="workflow__chat-head">
                  <div className="workflow__avatar"><LogoMark size={17} /></div>
                  <div><strong>{t.agent}</strong><span>WhatsApp</span></div>
                </div>
                <div className="workflow__chat-body">
                  <div className="workflow__message">
                    <img src="/hero/steckdose.jpg" alt="" width={1100} height={733} loading="lazy" />
                    <p>{t.chatProject}</p>
                  </div>
                  <div className="workflow__message"><p>{t.chatChange}</p></div>
                  <div className="workflow__message">
                    <p>{t.chatPrice.replace("{price}", price)}</p>
                    <span className="workflow__sent">{t.sent} <b aria-hidden="true">✓✓</b></span>
                  </div>
                </div>
                <div className="workflow__composer" aria-hidden="true">
                  <span>{t.composer}</span><b>➤</b>
                </div>
                <div className="workflow__home-indicator" aria-hidden="true" />
              </div>
            </div>
          </article>
          <article className="workflow__step">
            <h3>{t.record}</h3>
            <div className="workflow__stage workflow__stage--app">
              <div className="workflow__app">
                <div className="workflow__app-head">
                  <LogoMark size={18} />
                  <strong>tieout</strong>
                  <span><AppPreviewIcon name="agent" size={14} /> {app.reports}</span>
                </div>
                <div className="workflow__app-shell app-preview">
                  <AppPreviewSidebar t={app} active="reports" />
                  <div className="workflow__records">
                    <div className="workflow__bill-labels"><span>{t.position}</span><span>{t.price}</span></div>
                    {t.existing.map((entry) => (
                      <div className="workflow__existing" key={entry.text}><span>{entry.text}</span><b>{currency.format(entry.amount)}</b></div>
                    ))}
                    <div className="workflow__entry">
                      <strong>{t.item}</strong>
                      <dl>
                        <div><dt>{t.project}</dt><dd>{t.projectName}</dd></div>
                        <div><dt>{t.price}</dt><dd>{price}</dd></div>
                      </dl>
                      <div className="workflow__attachment"><img src="/hero/steckdose.jpg" alt="" loading="lazy" /><span>{t.photo}</span></div>
                      <span className="workflow__status"><AppPreviewIcon name="check" size={13} /> {t.recorded}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </article>
          <article className="workflow__step">
            <h3>{t.bill}</h3>
            <div className="workflow__stage workflow__stage--bill">
              <div className="workflow__app workflow__billing">
                <div className="workflow__app-head"><LogoMark size={18} /><strong>tieout</strong><span><AppPreviewIcon name="invoice" size={14} /> {t.invoice}</span></div>
                <div className="workflow__app-shell app-preview">
                  <AppPreviewSidebar t={app} active="invoices" />
                  <div className="workflow__paper">
                    <div className="workflow__paper-head"><strong>{t.projectName}</strong><span>{t.invoice}</span></div>
                    <div className="workflow__bill-labels"><span>{t.position}</span><span>{t.price}</span></div>
                    {t.existing.map((entry) => (
                      <div className="workflow__existing" key={entry.text}><span>{entry.text}</span><b>{currency.format(entry.amount)}</b></div>
                    ))}
                    <div className="workflow__line"><span>{t.item}</span><strong>{price}</strong></div>
                    <div className="workflow__total"><span>{t.additional}</span><strong>+ {price}</strong></div>
                  </div>
                </div>
              </div>
            </div>
          </article>
        </AnimateInView>
      </div>
    </section>
  );
}
