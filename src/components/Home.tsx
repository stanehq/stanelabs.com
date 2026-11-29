'use client';

import { lazy, Suspense, useState, type ReactNode } from 'react';
import config from '../../project-config.json';
import { useI18n } from '../i18n/I18nProvider';
import { Rich } from '../i18n/Rich';
import { CONTACT_HASH, CONTACT_TOPIC_EVENT } from '../lib/events';
import { Icon, type IconName } from './Icon';
import { DataMockup, ExposureMockup, IdentityMockup } from './Mockups';
import { HexArt, ShapesArt } from './PromoArt';
import { Button } from './ui/button';

const LiquidField = lazy(() => import('./LiquidField'));

/** Structure of the specialties; their texts live in the messages, under the same id. */
const services = [
  { id: 'cyber', icon: 'shield', Mockup: ExposureMockup },
  { id: 'opsec', icon: 'eye-off', Mockup: IdentityMockup },
  { id: 'data', icon: 'lock', Mockup: DataMockup },
] as const satisfies readonly { id: string; icon: IconName; Mockup: (props: { title: string }) => ReactNode }[];
type Service = (typeof services)[number];
type ServiceId = Service['id'];

/** One icon per question of the FAQ, in order. */
const faqIcons = ['file-text', 'lock', 'shield'] as const satisfies readonly IconName[];

// `data-build` marks the blocks that LiveBuild assembles on scroll; its value
// is the layer type shown in the editor tag (heading, text, button, image or frame).

/** Keeps fragments from earlier versions of the page pointing at the current section. */
function LegacyAnchor({ id }: { id: string }) {
  return <span id={id} className="legacy-anchor" aria-hidden="true" />;
}

function Banner() {
  const { t, href } = useI18n();
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div className="banner" data-build="frame">
      <p>{t.home.banner.text} <a href={href('/purchase')}>{t.home.banner.link}<Icon name="arrow-up-right" size={16} /></a></p>
      <button type="button" className="banner-close" aria-label={t.home.banner.close} onClick={() => setOpen(false)}>
        <Icon name="x" size={16} />
      </button>
    </div>
  );
}

/** The headline next to the 3D sculpture, with a few glass cards floating around it. */
function Hero() {
  const { t } = useI18n();
  const [first, second, accent] = t.home.heroTitle;
  const [descriptionStart, descriptionEnd] = t.home.heroDescription;
  return (
    <section className="hero-shell" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-panel" data-build="frame">
          <div className="hero-copy">
            <h1 id="hero-heading" className="hero-title">
              <span data-build="heading">{first}</span>
              <span data-build="heading">{second}</span>
              <span className="hero-title-accent" data-build="heading">{accent}</span>
            </h1>
            <p className="hero-description" data-build="text">{descriptionStart}<br />{descriptionEnd}</p>
            <div className="hero-actions" data-build="button">
              <Button asChild><a href="#servicios">{t.home.heroCta}<Icon name="arrow-down" size={16} /></a></Button>
              <a className="text-link" href={CONTACT_HASH}>{t.header.contactButton}<Icon name="arrow-up-right" size={16} /></a>
            </div>
          </div>
          <div className="hero-stage" aria-hidden="true" data-build="image">
            <svg className="hero-rings" viewBox="0 0 560 560">
              <circle cx="280" cy="280" r="270" className="ring-outer" />
              <circle cx="280" cy="280" r="214" className="ring-mid" />
              <circle cx="280" cy="280" r="158" className="ring-inner" />
            </svg>
            <div className="hero-canvas"><Suspense fallback={null}><LiquidField palette="aurora" /></Suspense></div>
            <div className="hero-chip hero-chip-exposure" data-level="critical">
              <span className="hero-chip-icon"><Icon name="shield" size={16} /></span>
              <span className="hero-chip-text"><b>backup.store</b><span className="mock-meter"><i style={{ width: '93%' }} /></span></span>
              <span className="mock-chip">critical</span>
            </div>
            <div className="hero-chip hero-chip-vault" data-level="low">
              <span className="hero-chip-icon"><Icon name="lock" size={16} /></span>
              <span className="hero-chip-text"><b>credentials</b><span>never stored</span></span>
            </div>
            <div className="hero-chip hero-chip-identity" data-level="medium">
              <span className="hero-chip-icon"><Icon name="eye-off" size={16} /></span>
              <span className="hero-chip-text"><b>identities</b><span>3 contexts separated</span></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** A specialty as a card: a glass orb, its name and one line, linking to its detail below. */
function ToolCard({ id, icon }: Service) {
  const { t } = useI18n();
  const service = t.home.services[id];
  return (
    <a className="tool-card" href={`#${id}`} data-build="frame">
      <span className="tool-orb"><Icon name={icon} size={24} /></span>
      <span className="tool-chip">{service.context}</span>
      <span className="tool-name">{service.title}</span>
      <span className="tool-summary">{service.summary}</span>
      <span className="tool-arrow"><Icon name="arrow-up-right" size={16} /></span>
    </a>
  );
}

/** A specialty in detail: its text on the left, marked by a vertical bar, and a window showing the work on the right. */
function ServiceRow({ id, icon, Mockup }: Service) {
  const { t } = useI18n();
  const service = t.home.services[id as ServiceId];
  const headingId = `heading-${id}`;
  // The contact form listens for this event and preselects the topic.
  const selectTopic = () => window.dispatchEvent(new CustomEvent(CONTACT_TOPIC_EVENT, { detail: id }));
  return (
    <article id={id} className="service-card" aria-labelledby={headingId}>
      <LegacyAnchor id={`service-panel-${id}`} />
      <div className="service-text">
        <div className="service-top" data-build="heading">
          <p className="service-context">{service.context}</p>
          <h3 id={headingId}>{service.title}</h3>
        </div>
        <p className="service-summary" data-build="text">{service.summary}</p>
        <ul className="service-points" data-build="text">
          {service.items.map(item => <li key={item}><Icon name="check" size={16} />{item}</li>)}
        </ul>
        <div className="service-result" data-build="frame"><Icon name="file-text" size={16} /><p>{service.deliverable}</p></div>
        <a className="text-link service-link" href={CONTACT_HASH} onClick={selectTopic} data-build="button">
          {t.home.serviceLink}
          <Icon name="arrow-up-right" size={16} />
        </a>
      </div>
      <div className="service-shot" data-build="image">
        <span className="shot-chip"><span className="shot-chip-icon"><Icon name={icon} size={16} /></span>{service.title}</span>
        <Mockup title={service.title} />
      </div>
    </article>
  );
}

function Services() {
  const { t } = useI18n();
  const [titleStart, titleEnd] = t.home.servicesTitle;
  return (
    <section id="servicios" className="services-section container" aria-labelledby="services-heading">
      <LegacyAnchor id="panel-especialidades" />
      <div className="section-heading" data-build="heading">
        <p className="section-label">{t.home.servicesLabel}</p>
        <h2 id="services-heading">{titleStart} <span>{titleEnd}</span></h2>
      </div>
      <div className="tools-grid">
        {services.map(service => <ToolCard key={service.id} {...service} />)}
      </div>
      <div className="service-list">
        {services.map(service => <ServiceRow key={service.id} {...service} />)}
      </div>
    </section>
  );
}

/** A wide card with text on the left and artwork on the right. */
function Promo({ id, variant, art, children }: { id?: string; variant: 'hex' | 'knot' | 'shapes'; art: ReactNode; children: ReactNode }) {
  return (
    <div id={id} className={`promo promo-${variant}`} data-build="frame">
      <div className="promo-text">{children}</div>
      {art}
    </div>
  );
}

function Promos() {
  const { t, href } = useI18n();
  const [contactStart, contactEnd] = t.home.contactTitle;
  const purchase = t.legal.pages['/purchase'];
  return (
    <section className="promo-section container">
      <Promo id="enfoque" variant="hex" art={<HexArt />}>
        <LegacyAnchor id="panel-enfoque" />
        <LegacyAnchor id="entregables" />
        <LegacyAnchor id="panel-entregables" />
        <p className="section-label" data-build="text">{t.home.approachLabel}</p>
        <h2 id="approach-heading" data-build="heading">{t.home.approachTitle}</h2>
        <p className="promo-lead" data-build="text">{t.home.workflow[2].text}</p>
        <Button asChild data-build="button"><a href={CONTACT_HASH}>{t.header.contactButton}</a></Button>
      </Promo>

      <div id="preguntas" className="tools-card faq-card" aria-labelledby="questions-heading" data-build="frame">
        <LegacyAnchor id="panel-preguntas" />
        <h3 id="questions-heading" className="tools-card-title" data-build="text">{t.home.faqTitle}</h3>
        <div className="tools-grid">
          {t.home.faq.map((entry, index) => (
            <article key={entry.question} className="faq-entry">
              <span className="faq-icon"><Icon name={faqIcons[index]} size={24} /></span>
              <h3>{entry.question}</h3>
              <p><Rich text={entry.answer} email={config.securityEmail} /></p>
              {entry.link && <a className="text-link" href={href(entry.link.href)}>{entry.link.label}<Icon name="arrow-up-right" size={16} /></a>}
            </article>
          ))}
        </div>
      </div>

      <Promo variant="knot" art={<div className="promo-canvas"><Suspense fallback={null}><LiquidField palette="iridescent" /></Suspense></div>}>
        <p className="section-label" data-build="text">{t.home.contactLabel}</p>
        <h2 data-build="heading">{contactStart} <span>{contactEnd}</span></h2>
        <p className="promo-lead" data-build="text">{t.home.contactLead}</p>
        <a className="contact-email" href={`mailto:${config.contactEmail}`} data-build="button">
          <span className="contact-email-label">{t.home.emailLabel}</span>
          <span>{config.contactEmail}<Icon name="arrow-up-right" size={20} /></span>
        </a>
      </Promo>

      <Promo variant="shapes" art={<ShapesArt />}>
        <h2 data-build="heading">{purchase.title}</h2>
        <p className="promo-lead" data-build="text">{purchase.lead}</p>
        <Button asChild data-build="button"><a href={href('/purchase')}>{t.home.banner.link}</a></Button>
      </Promo>
    </section>
  );
}

export function Home() {
  return <><Banner /><Hero /><Services /><Promos /></>;
}
