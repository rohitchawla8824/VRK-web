import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Building2,
  House,
  Mail,
  MapPin,
  Phone,
  Store,
  Warehouse,
  Grid2X2,
  ChevronDown,
  ArrowRight,
  Check,
} from 'lucide-react';

type Language = 'en' | 'hi';

const propertyOptions = {
  Home: {
    icon: House, image: 'home-surveillance.webp',
    en: { label: 'Home', title: 'Home Surveillance', description: 'Protect your home, family and surroundings with intelligent security monitoring.' },
    hi: { label: 'घर', title: 'घर की निगरानी', description: 'कैमरों से अपने घर, परिवार और आसपास के क्षेत्र की सुरक्षा करें।' },
  },
  Shop: {
    icon: Store, image: 'shop-surveillance.webp',
    en: { label: 'Shop', title: 'Shop Surveillance', description: 'Keep your business, inventory and customers protected with reliable surveillance.' },
    hi: { label: 'दुकान', title: 'दुकान की निगरानी', description: 'अपनी दुकान, सामान और ग्राहकों की सुरक्षा के लिए भरोसेमंद निगरानी पाएं।' },
  },
  Office: {
    icon: Building2, image: 'office-surveillance.webp',
    en: { label: 'Office', title: 'Office Surveillance', description: 'Monitor your workplace, employees and important access points.' },
    hi: { label: 'दफ़्तर', title: 'दफ़्तर की निगरानी', description: 'काम की जगह, कर्मचारियों और मुख्य प्रवेश द्वारों पर नज़र रखें।' },
  },
  Warehouse: {
    icon: Warehouse, image: 'warehouse-surveillance.webp',
    en: { label: 'Warehouse', title: 'Warehouse Surveillance', description: 'Secure your inventory, storage areas and loading zones with continuous monitoring.' },
    hi: { label: 'गोदाम', title: 'गोदाम की निगरानी', description: 'माल, भंडारण और लोडिंग वाले हिस्सों की लगातार निगरानी करें।' },
  },
  Other: {
    icon: Grid2X2, image: 'other-surveillance.webp',
    en: { label: 'Other', title: 'Custom Surveillance', description: 'Get a customized security solution designed around your specific requirements.' },
    hi: { label: 'अन्य', title: 'ज़रूरत के अनुसार निगरानी', description: 'अपनी जगह और ज़रूरत के अनुसार सुरक्षा व्यवस्था चुनें।' },
  },
} as const;

type PropertyType = keyof typeof propertyOptions;
const propertyTypes = Object.keys(propertyOptions) as PropertyType[];

const copy = {
  en: {
    location: 'JODHPUR / RAJASTHAN',
    headingFirst: 'Your security,',
    headingSecond: 'our priority.',
    formTitle: 'Request a security quote',
    propertyLegend: 'What would you like to protect?',
    otherProperty: 'Specify your property type',
    name: 'Full name',
    phone: 'Mobile number',
    city: 'City or location',
    service: 'Service of interest',
    message: 'How can we help?',
    optional: '(optional)',
    additional: 'Additional details',
    email: 'Email address',
    company: 'Company or business',
    cameras: 'Number of cameras',
    consent: 'I agree that VRK may contact me about this enquiry.',
    privacy: 'Privacy information',
    submit: 'Send Enquiry',
    sending: 'Sending…',
    success: 'Thank you. Your enquiry was sent to the VRK team.',
    placeholders: {
      name: 'Your name',
      phone: '10-digit number',
      city: 'e.g. Ratanada, Jodhpur',
      service: 'Select a service',
      message: 'Tell us about the areas or hours you need covered.',
      email: 'name@example.com',
      company: 'Company or business name',
      otherProperty: 'e.g. Hospital, School, Hotel, Factory, Farmhouse',
    },
  },
  hi: {
    location: 'जोधपुर / राजस्थान',
    headingFirst: 'आपकी सुरक्षा,',
    headingSecond: 'हमारी ज़िम्मेदारी।',
    formTitle: 'सुरक्षा सेवा की जानकारी लें',
    propertyLegend: 'आपको कहाँ निगरानी चाहिए?',
    otherProperty: 'अपनी जगह का प्रकार बताएं',
    name: 'पूरा नाम',
    phone: 'मोबाइल नंबर',
    city: 'शहर या इलाका',
    service: 'कौन सी सेवा चाहिए?',
    message: 'आपकी ज़रूरत',
    optional: '(वैकल्पिक)',
    additional: 'अतिरिक्त जानकारी',
    email: 'ईमेल',
    company: 'व्यवसाय का नाम',
    cameras: 'कैमरों की संख्या',
    consent: 'मैं सहमत हूँ कि VRK इस पूछताछ के लिए मुझसे संपर्क कर सकती है।',
    privacy: 'गोपनीयता की जानकारी',
    submit: 'Send Enquiry',
    sending: 'भेजा जा रहा है…',
    success: 'धन्यवाद। आपकी पूछताछ हमारी टीम को भेज दी गई है।',
    placeholders: {
      name: 'अपना नाम लिखें',
      phone: '10 अंकों का नंबर',
      city: 'जैसे रातानाडा, जोधपुर',
      service: 'सेवा चुनें',
      message: 'किन जगहों पर और किस समय निगरानी चाहिए?',
      email: 'name@example.com',
      company: 'कंपनी या दुकान का नाम',
      otherProperty: 'जैसे अस्पताल, स्कूल, होटल, फैक्ट्री, फार्महाउस',
    },
  },
} as const;

export function EnquirySection() {
  const [language, setLanguage] = useState<Language>(() =>
    localStorage.getItem('vrk-language') === 'en' ? 'en' : 'hi',
  );
  const [property, setProperty] = useState<PropertyType>('Home');
  const [lastLoadedProperty, setLastLoadedProperty] = useState<PropertyType>('Home');
  const [loadedImages, setLoadedImages] = useState<Partial<Record<PropertyType, boolean>>>({});
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const [statusKind, setStatusKind] = useState<'idle' | 'success' | 'error'>('idle');
  const submittingRef = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);
  const t = copy[language];
  const surveillance = propertyOptions[property][language];
  const visibleProperty = loadedImages[property] ? property : lastLoadedProperty;

  useEffect(() => {
    if (loadedImages[property]) setLastLoadedProperty(property);
  }, [loadedImages, property]);

  useEffect(() => {
    const handleLanguageChange = (event: Event) => {
      const detail = (event as CustomEvent<{ language?: Language }>).detail;
      if (detail?.language) setLanguage(detail.language);
    };
    window.addEventListener('vrk-language-change', handleLanguageChange);
    return () => window.removeEventListener('vrk-language-change', handleLanguageChange);
  }, []);

  const submitEnquiry = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submittingRef.current) return;
    if (!event.currentTarget.reportValidity()) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const otherProperty = String(data.get('otherProperty') || '').trim();
    const consent = form.querySelector<HTMLInputElement>('input[name="consent"]');
    const payload = {
      name: String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
      email: String(data.get('email') || ''),
      company: String(data.get('company') || ''),
      property: property === 'Other' && otherProperty ? `Other: ${otherProperty}` : property,
      location: String(data.get('location') || ''),
      service: String(data.get('service') || ''),
      message: String(data.get('message') || ''),
      cameras: String(data.get('cameras') || ''),
      consent: Boolean(consent?.checked),
    };

    submittingRef.current = true;
    setSubmitting(true);
    setStatus('');
    setStatusKind('idle');

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null) as { message?: string } | null;
      if (!response.ok) throw new Error(result?.message || (language === 'hi'
        ? 'आपकी पूछताछ भेजी नहीं जा सकी। कृपया फिर कोशिश करें।'
        : 'The enquiry could not be submitted.'));

      form.reset();
      setProperty('Home');
      setDetailsOpen(false);
      setStatusKind('success');
      setStatus(t.success);
    } catch (error) {
      setStatusKind('error');
      setStatus(error instanceof Error
        ? error.message
        : (language === 'hi'
          ? 'आपकी पूछताछ भेजी नहीं जा सकी। कृपया फिर कोशिश करें।'
          : 'The enquiry could not be submitted.'));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <section className="vrk-enquiry" id="contact" aria-label={language === 'hi' ? 'सुरक्षा पूछताछ' : 'Security enquiry'}>
      <div className="vrk-enquiry-card">
        <aside className="vrk-contact-panel">
          <div className="vrk-contact-top">
            <p className="vrk-location"><MapPin aria-hidden="true" />{t.location}</p>
            <h2 className="vrk-contact-heading">
              {t.headingFirst}<br />
              <em>{t.headingSecond}</em>
            </h2>
          </div>
          <div className="vrk-surveillance-photos" aria-hidden="true">
            {propertyTypes.map((type) => (
              <img
                key={type}
                className={type === visibleProperty && loadedImages[type] ? 'is-visible' : undefined}
                src={`/images/enquiry/${propertyOptions[type].image}`}
                width={512}
                height={512}
                alt=""
                loading="lazy"
                decoding="async"
                onLoad={() => setLoadedImages((loaded) => ({ ...loaded, [type]: true }))}
              />
            ))}
          </div>
          <div className="vrk-contact-info">
            <div className="vrk-surveillance-summary" aria-live="polite" aria-atomic="true">
              <h3 className="vrk-surveillance-heading">{surveillance.title}</h3>
              <p className="vrk-contact-description">{surveillance.description}</p>
            </div>
            <div className="vrk-contact-links">
              <a href="tel:+917014438908"><Phone aria-hidden="true" /><span>+91 70144 38908</span></a>
              <a href="mailto:virtualrakshakavach@gmail.com"><Mail aria-hidden="true" /><span>virtualrakshakavach@gmail.com</span></a>
            </div>
          </div>
          <div className="vrk-contact-bottom">
            <div className="vrk-direct-channels" aria-label={language === 'hi' ? 'सीधे संपर्क के विकल्प' : 'Direct contact options'}>
              <a href="https://wa.me/917014438908?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20VRK%20security%20services." target="_blank" rel="noopener noreferrer" aria-label="WhatsApp VRK">
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2a9.84 9.84 0 0 0-8.4 14.98L2.4 22l5.15-1.35A9.86 9.86 0 1 0 12.04 2Zm0 17.95a8.1 8.1 0 0 1-4.12-1.13l-.3-.18-3.06.8.82-2.98-.2-.31A8.1 8.1 0 1 1 12.04 19.95Zm4.45-6.08c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.94-1.2-.72-.64-1.2-1.43-1.34-1.67-.14-.24-.01-.37.11-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.39 1.37.5.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z"/></svg>
              </a>
              <a href="https://www.instagram.com/rakshakavach_/" target="_blank" rel="noopener noreferrer" aria-label="Instagram VRK">
                <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg>
              </a>
            </div>
            <address><MapPin aria-hidden="true" />5XVV+7RW, Phase 1st, Sangriya, Jodhpur, Sangariya, Rajasthan 342013, India</address>
          </div>
        </aside>

        <form className="vrk-enquiry-form" ref={formRef} onSubmit={submitEnquiry} noValidate={false}>
          <h1>{t.formTitle}</h1>
          <fieldset className="vrk-property-fieldset">
            <legend>{t.propertyLegend}</legend>
            <div className="vrk-property-grid">
              {propertyTypes.map((type) => {
                const option = propertyOptions[type];
                const Icon = option.icon;
                const selected = property === type;
                return (
                  <label className={`vrk-property-option${selected ? ' is-selected' : ''}`} key={type}>
                    <input
                      type="radio"
                      name="property"
                      value={type}
                      checked={selected}
                      onChange={() => setProperty(type)}
                    />
                    <Icon aria-hidden="true" />
                    <span>{option[language].label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div className="vrk-form-grid">
            <div className="vrk-other-property" hidden={property !== 'Other'}>
              <label>
                <span>{t.otherProperty}</span>
                <input name="otherProperty" maxLength={73} disabled={property !== 'Other'} placeholder={t.placeholders.otherProperty} />
              </label>
            </div>
            <label>
              <span>{t.name}</span>
              <input name="name" autoComplete="name" maxLength={100} required placeholder={t.placeholders.name} />
            </label>
            <label>
              <span>{t.phone}</span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={20} required placeholder={t.placeholders.phone} />
            </label>
            <label>
              <span>{t.city}</span>
              <input name="location" autoComplete="address-level2" maxLength={250} required placeholder={t.placeholders.city} />
            </label>
            <label>
              <span>{t.service}</span>
              <select name="service" required defaultValue="">
                <option value="" disabled>{t.placeholders.service}</option>
                <option value="Live CCTV monitoring">{language === 'hi' ? 'कैमरों से लाइव निगरानी' : 'Live CCTV monitoring'}</option>
                <option value="Camera installation">{language === 'hi' ? 'कैमरे लगवाना' : 'Camera installation'}</option>
                <option value="Monitoring and field support">{language === 'hi' ? 'निगरानी और मौके पर सहायता' : 'Monitoring and field support'}</option>
                <option value="Help me choose">{language === 'hi' ? 'सही सेवा चुनने में मदद' : 'Help me choose'}</option>
              </select>
            </label>
            <label className="vrk-message-field">
              <span>{t.message} <i>{t.optional}</i></span>
              <textarea name="message" rows={3} maxLength={1500} placeholder={t.placeholders.message} />
            </label>
          </div>

          <div className={`vrk-details${detailsOpen ? ' is-open' : ''}`}>
            <button type="button" className="vrk-details-toggle" aria-expanded={detailsOpen} onClick={() => setDetailsOpen((open) => !open)}>
              <span>{t.additional} <i>{t.optional}</i></span>
              <ChevronDown aria-hidden="true" />
            </button>
            <div className="vrk-details-content" inert={!detailsOpen}>
              <div className="vrk-form-grid">
                <label>
                  <span>{t.email}</span>
                  <input name="email" type="email" autoComplete="email" maxLength={254} placeholder={t.placeholders.email} />
                </label>
                <label>
                  <span>{t.company}</span>
                  <input name="company" autoComplete="organization" maxLength={120} placeholder={t.placeholders.company} />
                </label>
                <label>
                  <span>{t.cameras}</span>
                  <input name="cameras" type="number" min={0} max={10000} inputMode="numeric" />
                </label>
              </div>
            </div>
          </div>

          <label className="vrk-consent">
            <input name="consent" type="checkbox" required />
            <span>
              {t.consent}{' '}
              <a href="/privacy-policy.html">{t.privacy}</a>.
            </span>
          </label>

          <button type="submit" className="vrk-submit" disabled={submitting}>
            {submitting ? <span className="vrk-spinner" aria-hidden="true" /> : null}
            <span>{submitting ? t.sending : t.submit}</span>
            {!submitting ? <ArrowRight aria-hidden="true" /> : null}
          </button>

          <p className={`vrk-form-status${status ? ` is-${statusKind}` : ''}`} aria-live="polite">
            {statusKind === 'success' ? <Check aria-hidden="true" /> : null}
            {status}
          </p>
        </form>
      </div>
    </section>
  );
}
