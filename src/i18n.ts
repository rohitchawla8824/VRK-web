import en from './translations.en';
import hi from './translations.hi';
import { applyArtworkLanguage } from './brandArtwork';

export type Language = 'hi' | 'en';
type Catalog = { [K in keyof typeof en]: (typeof en)[K] extends readonly string[] ? readonly string[] : string };
type TranslationKey = keyof Catalog;

const catalogs: Record<Language, Catalog> = { en, hi };
const titleMeta = 'meta[property="og:title"]';
const descriptionMeta = 'meta[name="description"]';
const ogDescriptionMeta = 'meta[property="og:description"]';

export function getLanguage(): Language {
  try {
    return localStorage.getItem('vrk-language') === 'en' ? 'en' : 'hi';
  } catch {
    return 'hi';
  }
}

export function getMessage<K extends TranslationKey>(key: K, language: Language): Catalog[K] {
  return catalogs[language][key];
}

function setText(root: ParentNode, selector: string, text: string) {
  const element = root.querySelector<HTMLElement>(selector);
  if (element) element.textContent = text;
}

function setList(root: ParentNode, selector: string, key: TranslationKey, language: Language, repeat = false) {
  const texts = getMessage(key, language);
  if (typeof texts === 'string') return;
  root.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
    const textIndex = repeat ? index % texts.length : index;
    if (texts[textIndex] !== undefined) element.textContent = texts[textIndex];
  });
}

export function applyLanguage(root: HTMLElement | null, language: Language) {
  document.documentElement.lang = language;
  document.documentElement.dataset.language = language;
  if (!root) return;
  applyArtworkLanguage(root, language);
  document.title = getMessage('seoTitle', language) as string;
  const description = document.querySelector<HTMLMetaElement>(descriptionMeta);
  const ogTitle = document.querySelector<HTMLMetaElement>(titleMeta);
  const ogDescription = document.querySelector<HTMLMetaElement>(ogDescriptionMeta);
  if (description) description.content = getMessage('seoDescription', language) as string;
  if (ogTitle) ogTitle.content = getMessage('seoTitle', language) as string;
  if (ogDescription) ogDescription.content = getMessage('seoDescription', language) as string;
  setText(root, '.intro-tagline', getMessage('introTagline', language) as string);
  setText(root, '.hero-copy .eyebrow', getMessage('heroEyebrow', language) as string);
  const heroTitle = root.querySelector<HTMLElement>('.hero h1');
  if (heroTitle) {
    const emphasis = document.createElement('em');
    const first = getMessage('brandTaglineFirst', language) as string;
    const second = getMessage('brandTaglineSecond', language) as string;
    const line = document.createElement('span');
    line.textContent = first;
    const accentStart = language === 'en' ? second.lastIndexOf(' ') + 1 : 0;
    emphasis.textContent = second.slice(accentStart);
    heroTitle.replaceChildren(line);
    if (accentStart) {
      const middle = document.createElement('span');
      middle.textContent = second.slice(0, accentStart).trimEnd();
      heroTitle.append(' ', middle);
    }
    heroTitle.append(' ', emphasis);
  }
  setText(root, '[data-hero-motto]', `${getMessage('heroTitleFirst', language)} ${getMessage('heroTitleSecond', language)}`);
  setText(root, '.hero-copy > p', getMessage('heroDescription', language) as string);
  setText(root, '[data-monitoring-availability]', language === 'hi'
    ? '24/7 निगरानी कंपनी के नियमों और शर्तों के अनुसार उपलब्ध है।'
    : 'Monitoring options available around the clock');

  setText(root, '.about-copy .eyebrow', getMessage('aboutEyebrow', language) as string);
  setText(root, '.about-copy h2', getMessage('aboutTitle', language) as string);
  setText(root, '.about-copy .lead', getMessage('aboutLead', language) as string);
  setText(root, '.about-copy > p:not(.lead)', getMessage('aboutDescription', language) as string);
  setText(root, '.about-workflow-heading h3', getMessage('aboutWorkflowHeading', language));
  setList(root, '.about-workflow-list h4', 'aboutWorkflowTitles', language);
  setList(root, '.about-workflow-list p', 'aboutWorkflowDescriptions', language);

  setText(root, '[data-tagline-first]', getMessage('brandTaglineFirst', language));
  setText(root, '[data-tagline-second]', getMessage('brandTaglineSecond', language));
  setText(root, '.brand-tagline p', getMessage('brandTaglineSupport', language));

  setText(root, '.services .section-heading .eyebrow', getMessage('servicesEyebrow', language) as string);
  setText(root, '.services .section-heading h2', getMessage('servicesTitle', language) as string);
  setText(root, '.services .section-heading > p', getMessage('servicesDescription', language) as string);
  setList(root, '.service-card h3', 'serviceTitles', language);
  setList(root, '.service-card p', 'serviceDescriptions', language);
  setText(root, '[data-core-title-accent]', getMessage('coreTitleAccent', language));
  setText(root, '[data-core-title-rest]', getMessage('coreTitleRest', language));
  setList(root, '.core-solution h3', 'coreSolutionTitles', language);
  setList(root, '.core-solution-info p', 'coreSolutionDescriptions', language);

  setText(root, '.industries .section-heading .eyebrow', getMessage('industriesEyebrow', language) as string);
  setText(root, '.industries .section-heading h2', getMessage('industriesTitle', language) as string);
  setText(root, '.industries .section-heading > p', getMessage('industriesDescription', language) as string);
  setList(root, '.industry-grid > div > span', 'industries', language);
  setText(root, '.industries .disclaimer', getMessage('industriesDisclaimer', language) as string);

  setText(root, '.process .section-heading .eyebrow', getMessage('processEyebrow', language) as string);
  setText(root, '.process .section-heading h2', getMessage('processTitle', language) as string);
  setText(root, '.process .section-heading > p', getMessage('processDescription', language) as string);
  setList(root, '.process-grid h3', 'processTitles', language);
  setList(root, '.process-grid p', 'processDescriptions', language);

  setText(root, '.showcase-copy .eyebrow', getMessage('showcaseEyebrow', language) as string);
  setText(root, '.showcase-copy h2', getMessage('showcaseTitle', language) as string);
  setText(root, '[data-showcase-description]', getMessage('showcaseDescription', language));
  setText(root, '[data-showcase-support]', getMessage('showcaseSupport', language));
  setText(root, '.showcase-copy .demo-tag', getMessage('showcaseDemoLabel', language) as string);

  setText(root, '.benefits .section-heading .eyebrow', getMessage('benefitsEyebrow', language) as string);
  setText(root, '.benefits .section-heading h2', getMessage('benefitsTitle', language) as string);
  setText(root, '.benefits .section-heading > p', getMessage('benefitsDescription', language) as string);
  setList(root, '.benefit-list h3', 'benefitTitles', language);
  setList(root, '.benefit-list p', 'benefitDescriptions', language);

  setText(root, '.plans .section-heading .eyebrow', getMessage('plansEyebrow', language) as string);
  setText(root, '.plans .section-heading h2', getMessage('plansTitle', language) as string);
  setText(root, '.plans .section-heading > p', getMessage('plansDescription', language) as string);
  setText(root, '#plan-installation-title', getMessage('installationChargeTitle', language));
  setText(root, '[data-installation-notice]', getMessage('installationChargeNotice', language));
  setText(root, '[data-installation-estimate]', getMessage('installationChargeEstimate', language));
  setList(root, '.plan-grid ul li', 'planFeatures', language, true);

  setText(root, '.careers .eyebrow', getMessage('careersEyebrow', language) as string);
  setText(root, '.careers h2', getMessage('careersTitle', language) as string);
  setText(root, '.careers-inner p', getMessage('careersDescription', language) as string);

  setText(root, '.faq .section-heading .eyebrow', getMessage('faqEyebrow', language) as string);
  setText(root, '.faq .section-heading h2', getMessage('faqTitle', language) as string);
  setText(root, '.faq .section-heading > p', getMessage('faqDescription', language) as string);
  setList(root, '.faq-list details > summary', 'faqQuestions', language);
  setList(root, '.faq-list .faq-answer > p', 'faqAnswers', language);

  setText(root, '.contact-copy .eyebrow', getMessage('contactEyebrow', language) as string);
  setText(root, '.contact-copy h2', getMessage('contactTitle', language) as string);
  setText(root, '.contact-copy > p', getMessage('contactDescription', language) as string);
  setText(root, '.enquiry-form .form-head > b', language === 'hi' ? 'पूछताछ' : 'ENQUIRY');
  setText(root, '.enquiry-form .form-head > span', language === 'hi' ? 'संपर्क फॉर्म' : 'PUBLIC CONTACT');

  root.querySelectorAll<HTMLLabelElement>('.form-grid label').forEach((label, index) => {
    const textNode = Array.from(label.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
    const labelText = (getMessage('formLabels', language) as readonly string[])[index];
    if (textNode && labelText) textNode.textContent = `${labelText}`;
  });
  setList(root, 'select[name="property"] option', 'propertyOptions', language);
  setList(root, 'select[name="service"] option', 'serviceOptions', language);
  const consent = root.querySelector<HTMLElement>('.consent span');
  if (consent) {
    const link = consent.querySelector('a');
    consent.replaceChildren(document.createTextNode(`${getMessage('consentText', language)} `));
    if (link) {
      link.textContent = getMessage('consentLink', language) as string;
      consent.append(link, document.createTextNode('.'));
    }
  }
  setText(root, '.form-footnote', getMessage('formFootnote', language) as string);
  setText(root, '.footer-about > p', getMessage('footerDescription', language) as string);
  root.querySelectorAll<HTMLElement>('.language-switch [data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-language') === language));
  });
}

export function applyLegalLanguage(language: Language) {
  applyLanguage(null, language);
  const policy = document.querySelector<HTMLElement>('.policy-page');
  if (!policy) return;
  const isPrivacy = Boolean(policy.querySelector('[data-policy="privacy"]'));
  setText(policy, 'h1', getMessage(isPrivacy ? 'privacyTitle' : 'termsTitle', language) as string);
  document.title = `${getMessage(isPrivacy ? 'privacyTitle' : 'termsTitle', language)} | Virtual Raksha Kavach`;
  const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (description) description.content = getMessage(isPrivacy ? 'privacySeoDescription' : 'termsSeoDescription', language) as string;
  const eyebrow = policy.querySelector<HTMLElement>('.policy-page > .eyebrow');
  if (eyebrow) eyebrow.textContent = language === 'hi' ? 'वेबसाइट की जानकारी' : 'WEBSITE INFORMATION';
  const paragraphs = getMessage(isPrivacy ? 'privacyParagraphs' : 'termsParagraphs', language) as readonly string[];
  policy.querySelectorAll('p[data-policy-copy]').forEach((paragraph, index) => {
    if (paragraphs[index]) paragraph.textContent = paragraphs[index];
  });
  policy.querySelectorAll<HTMLElement>('.language-switch [data-language]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.getAttribute('data-language') === language));
  });
}
