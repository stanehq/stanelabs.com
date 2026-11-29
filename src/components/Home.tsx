'use client';

import { lazy, Suspense, useState, type ReactNode } from 'react';
import config from '../../project-config.json';
import { useI18n } from '../i18n/I18nProvider';
import { Rich } from '../i18n/Rich';
import { CONTACT_HASH, CONTACT_TOPIC_EVENT } from '../lib/events';
import { Icon, type IconName } from './Icon';
import { DataMockup, ExposureMockup, IdentityMockup, PlanMockup } from './Mockups';
import { Button } from './ui/button';

const LiquidField = lazy(() => import('./LiquidField'));

/** Structure of the specialties; their texts live in the messages, under the same id. */
const services = [
  { id: 'cyber', icon: 'shield', Mockup: ExposureMockup },
  { id: 'opsec', icon: 'eye-off', Mockup: IdentityMockup },
  { id: 'data', icon: 'lock', Mockup: DataMockup },
] as const satisfies readonly { id: string; icon: IconName; Mockup: (props: { title: string }) => ReactNode }[];
type ServiceId = (typeof services)[number]['id'];

/** One icon per question of the FAQ, in order. */
const faqIcons = ['file-text', 'lock', 'shield'] as const satisfies readonly IconName[];

const stepNumber = (index: number) => `0${index + 1}`;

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

function Hero() {
  const { t } = useI18n();
  const [first, second, accent] = t.home.heroTitle;
  const [descriptionStart, descriptionEnd] = t.home.heroDescription;
  return (
    <section className="hero-shell" aria-labelledby="hero-heading">
      <div className="container">
        <div className="hero-frame" data-build="image">
          <img className="hero-scene" src="/hero/control-room.png" width={1184} height={704} alt="" fetchPriority="high" />
          <div className="hero-art" aria-hidden="true">
            <Suspense fallback={null}><LiquidField /></Suspense>
          </div>
          <div className="hero-copy">
            <h1 id="hero-heading" className="hero-title">
              <span data-build="heading">{first}</span>{' '}
              <span data-build="heading">{second}</span>{' '}
              <span className="hero-title-accent" data-build="heading">{accent}</span>
            </h1>
            <p className="hero-description" data-build="text">{descriptionStart}<br />{descriptionEnd}</p>
            <div className="hero-actions" data-build="button">
              <Button asChild><a href="#servicios">{t.home.heroCta}<Icon name="arrow-down" size={16} /></a></Button>
              <a className="text-link" href={CONTACT_HASH}>{t.header.contactButton}<Icon name="arrow-up-right" size={16} /></a>
            </div>
          </div>
        </div>
        <div className="hero-tabs" data-build="frame">
          {services.map(({ id }) => (
            <a key={id} className="hero-tab" href={`#${id}`}>
              <span className="hero-tab-title">{t.home.services[id].title}</span>
              <span className="hero-tab-context">{t.home.services[id].context}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/** A specialty: its text on the left, marked by a vertical bar, and a window showing the work on the right. */
function ServiceRow({ id, icon, Mockup }: (typeof services)[number]) {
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
      <div className="service-list">
        {services.map(service => <ServiceRow key={service.id} {...service} />)}
      </div>
      <div id="enfoque" className="approach-panel" aria-labelledby="approach-heading">
        <LegacyAnchor id="panel-enfoque" />
        <LegacyAnchor id="entregables" />
        <LegacyAnchor id="panel-entregables" />
        <div className="approach-text">
          <div className="approach-heading" data-build="heading">
            <p className="section-label">{t.home.approachLabel}</p>
            <h2 id="approach-heading">{t.home.approachTitle}</h2>
          </div>
          <ol className="workflow-list">
            {t.home.workflow.map(({ title, text }, index) => (
              <li key={title} data-build="frame">
                <span className="step-number">{stepNumber(index)}</span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </ol>
        </div>
        <div className="service-shot" data-build="image">
          <span className="shot-chip"><span className="shot-chip-icon"><Icon name="check" size={16} /></span>{t.home.workflow[2].title}</span>
          <PlanMockup title={t.home.workflow[2].title} />
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const { t, href } = useI18n();
  const [titleStart, titleEnd] = t.home.contactTitle;
  return (
    <section className="contact-section container">
      <div className="contact-banner">
        <p className="section-label" data-build="text">{t.home.contactLabel}</p>
        <h2 data-build="heading">{titleStart} <span>{titleEnd}</span></h2>
        <p className="contact-lead" data-build="text">{t.home.contactLead}</p>
        <a className="contact-email" href={`mailto:${config.contactEmail}`} data-build="button">
          <span className="contact-email-label">{t.home.emailLabel}</span>
          <span>{config.contactEmail}<Icon name="arrow-up-right" size={20} /></span>
        </a>
      </div>
      <div id="preguntas" className="faq-card" aria-labelledby="questions-heading" data-build="frame">
        <LegacyAnchor id="panel-preguntas" />
        <h3 id="questions-heading" className="questions-title" data-build="text">{t.home.faqTitle}</h3>
        <div className="faq-list">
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
    </section>
  );
}

export function Home() {
  return <><Banner /><Hero /><Services /><Contact /></>;
}
