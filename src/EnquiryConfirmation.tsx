import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import type { Language } from './i18n';

const confirmed = 'vrk-enquiry-confirmed';
export function confirmEnquiry(enquiryId: string) {
  window.dispatchEvent(new CustomEvent<string>(confirmed, { detail: enquiryId }));
}

const copy = {
  en: {
    title: 'Thank you for choosing Virtual Raksha Kavach.',
    message: 'Your enquiry has been submitted successfully. Our team will contact you soon.',
    reference: 'Enquiry ID',
    copy: 'Copy Enquiry ID',
    copied: 'Enquiry ID copied.',
    copyFailed: 'You can select and copy the ID above.',
    close: 'Close',
    home: 'Back to Home',
  },
  hi: {
    title: 'वर्चुअल रक्षा कवच को चुनने के लिए धन्यवाद।',
    message: 'आपकी जानकारी सफलतापूर्वक प्राप्त हो गई है। हमारी टीम जल्द ही आपसे संपर्क करेगी।',
    reference: 'पूछताछ क्रमांक',
    copy: 'पूछताछ क्रमांक कॉपी करें',
    copied: 'पूछताछ क्रमांक कॉपी हो गया।',
    copyFailed: 'आप ऊपर दिया गया क्रमांक चुनकर कॉपी कर सकते हैं।',
    close: 'बंद करें',
    home: 'मुखपृष्ठ पर लौटें',
  },
};

export function EnquiryConfirmation({ language }: { language: Language }) {
  const [id, setId] = useState('');
  const [copyStatus, setCopyStatus] = useState<'copied' | 'copyFailed'>();
  const dialog = useRef<HTMLDialogElement>(null);
  const t = copy[language];
  useEffect(() => {
    const show = (event: Event) => {
      setId((event as CustomEvent<string>).detail);
      setCopyStatus(undefined);
    };
    window.addEventListener(confirmed, show);
    return () => window.removeEventListener(confirmed, show);
  }, []);
  useEffect(() => {
    if (id && !dialog.current?.open) dialog.current?.showModal();
  }, [id]);

  return (
    <dialog ref={dialog} className="vrk-enquiry-confirmation" lang={language}
      aria-labelledby="vrk-confirmation-title" aria-describedby="vrk-confirmation-message" onClose={() => setId('')}>
      <Check className="vrk-confirmation-check" aria-hidden="true" />
      <h2 id="vrk-confirmation-title">{t.title}</h2>
      <p id="vrk-confirmation-message">{t.message}</p>
      <p className="vrk-confirmation-id">{t.reference}: <strong dir="ltr">{id}</strong></p>
      <div className="vrk-confirmation-actions">
        <button type="button" className="button button-red" onClick={async () => {
          try {
            await navigator.clipboard.writeText(id);
            setCopyStatus('copied');
          } catch {
            setCopyStatus('copyFailed');
          }
        }}>{t.copy}</button>
        <button type="button" autoFocus className="button button-dark" onClick={() => dialog.current?.close()}>{t.close}</button>
        <a className="button" href="#home" onClick={() => dialog.current?.close()}>{t.home}</a>
      </div>
      <div className="vrk-confirmation-copy-status" role="status">{copyStatus ? t[copyStatus] : ''}</div>
    </dialog>
  );
}
