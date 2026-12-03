import type { Messages } from "@/lib/i18n";
import { LogoMark } from "@/components/ui/Logo";
import { AppPreviewIcon, type AppPreviewIconName } from "./AppPreviewIcon";

export function AppPreviewSidebar({ t, active }: {
  t: Messages["appPreview"];
  active: "inbox" | "reports" | "invoices";
}) {
  const labels: { id: string; icon: AppPreviewIconName; text: string }[] = [
    { id: "project", icon: "projects", text: t.projects },
    { id: "inbox", icon: "inbox", text: t.inbox },
    { id: "reports", icon: "agent", text: t.reports },
    { id: "evidence", icon: "evidence", text: t.evidence },
    { id: "invoices", icon: "invoice", text: t.invoices },
  ];

  return (
    <aside className="app-preview__sidebar">
      <div className="app-preview__brand"><LogoMark size={16} /><strong>tieout</strong></div>
      <div className="app-preview__search"><AppPreviewIcon name="search" /> <span>{t.search}</span></div>
      {labels.map(({ id, icon, text }) => <div key={id} className={id === active ? "is-active" : undefined}><AppPreviewIcon name={icon} /> <span>{text}</span></div>)}
    </aside>
  );
}
