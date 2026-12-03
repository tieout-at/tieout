import { getMessages, type Locale } from "@/lib/i18n";
import { Header } from "@/components/nav/Header";
import { Hero } from "@/components/sections/Hero";
import { Workflow } from "@/components/sections/Workflow";
import { Problem, Solution } from "@/components/sections/Solution";
import { Video } from "@/components/sections/Video";
import { Team } from "@/components/sections/Team";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/Footer";

export function Site({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  return (
    <>
      <Header locale={locale} t={t.nav} />
      <main id="inhalt">
        <Hero t={t.hero} />
        <Problem t={t.solution} locale={locale} app={t.appPreview} />
        <Workflow t={t.workflow} locale={locale} app={t.appPreview} />
        <Solution t={t.solution} locale={locale} />
        <Video t={t.video} />
        <Team t={t.team} />
        <Contact t={t.contact} locale={locale} email={t.footer.mail} />
      </main>
      <Footer t={t.footer} locale={locale} />
    </>
  );
}
