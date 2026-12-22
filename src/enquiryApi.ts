/// <reference types="vite/client" />
import type { Language } from './i18n';

const errors = {
  en: {
    required: 'Please complete this field.',
    phone: 'Enter a valid 10-digit Indian mobile number, with or without +91.',
    email: 'Enter a valid email address.',
    cameras: 'Enter a whole number from 1 to 10,000.',
    length: 'Please check the length of this field.',
    invalid: 'Please check your details and try again.',
    limit: 'Too many enquiries were sent. Please wait a few minutes and try again.',
    unavailable: 'The enquiry service is temporarily unavailable. Please try again later.',
    offline: 'Your browser is offline. Reconnect and try again.',
    timeout: 'We did not receive confirmation in time. You can retry without re-entering your details.',
    server: 'We could not confirm your enquiry. Please try again.',
  },
  hi: {
    required: 'कृपया यह जानकारी भरें।',
    phone: 'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर भरें। +91 भी लगा सकते हैं।',
    email: 'कृपया सही ईमेल पता भरें।',
    cameras: 'कृपया 1 से 10,000 तक की पूरी संख्या भरें।',
    length: 'कृपया जाँचें कि इस जानकारी में कितने अक्षर हैं।',
    invalid: 'कृपया अपनी जानकारी जाँचें और फिर कोशिश करें।',
    limit: 'बहुत ज़्यादा पूछताछ भेजी गई हैं। कुछ मिनट बाद फिर कोशिश करें।',
    unavailable: 'पूछताछ सेवा अभी उपलब्ध नहीं है। कृपया बाद में फिर कोशिश करें।',
    offline: 'आपका ब्राउज़र ऑफ़लाइन है। इंटरनेट से जुड़कर फिर कोशिश करें।',
    timeout: 'समय पर पुष्टि नहीं मिली। आप जानकारी दोबारा भरे बिना फिर कोशिश कर सकते हैं।',
    server: 'आपकी पूछताछ की पुष्टि नहीं हो सकी। कृपया फिर कोशिश करें।',
  },
};

export function normalizeMobile(value: string) {
  const number = value.trim().replace(/[\s()-]/g, '').replace(/^(?:\+91|91)(?=\d{10}$)/, '');
  return /^[6-9]\d{9}$/.test(number) ? `+91${number}` : null;
}

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

export function clearEnquiryValidation(event: { target: EventTarget | null }) {
  const field = event.target;
  if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
    field.setCustomValidity('');
  }
}

export function validateEnquiry(form: HTMLFormElement, language: Language) {
  for (const field of form.querySelectorAll<FormField>('input, select, textarea')) {
    field.setCustomValidity('');
    if (!field.willValidate) continue;
    const value = field.value.trim();
    const error = errors[language];
    if (field.validity.valueMissing || (field.required && !value)) field.setCustomValidity(error.required);
    else if (field.name === 'phone' && !normalizeMobile(value)) field.setCustomValidity(error.phone);
    else if (field.name === 'email' && value && field.validity.typeMismatch) field.setCustomValidity(error.email);
    else if (field.name === 'cameras' && (field.validity.badInput || (value && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 10000)))) {
      field.setCustomValidity(error.cameras);
    } else if (field.validity.tooLong || field.validity.tooShort || (['name', 'location', 'address'].includes(field.name) && value.length < 2)) {
      field.setCustomValidity(error.length);
    }
  }
  return form.reportValidity();
}

export function enquiryPayload(form: HTMLFormElement, plan?: { id: string; service: string }) {
  const data = new FormData(form);
  const read = (name: string) => String(data.get(name) ?? '').trim();
  const property = read('property');
  const other = read('otherProperty');
  return {
    fullName: read('name'),
    mobileNumber: normalizeMobile(read('phone')) ?? '',
    email: read('email'),
    companyName: read('company'),
    propertyType: property === 'Other' && other ? `Other: ${other}` : property,
    location: read('location') || read('address'),
    numberOfCameras: read('cameras') ? Number(read('cameras')) : null,
    serviceInterest: plan?.service ?? read('service'),
    selectedPlan: plan?.id ?? '',
    message: plan ? read('requirements') : read('message'),
    consent: data.has('consent'),
  };
}

export function createEnquirySubmission() {
  let previous: { body: string; key: string } | undefined;
  return async (payload: ReturnType<typeof enquiryPayload>, language: Language): Promise<string> => {
    const copy = errors[language];
    const origin = import.meta.env.VITE_PORTAL_API_URL?.trim();
    let endpoint: string | URL = '/api/enquiries';
    if (!import.meta.env.DEV) try {
      endpoint = new URL(origin || '');
      const localHttp = endpoint.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname);
      if ((!localHttp && endpoint.protocol !== 'https:') || endpoint.username || endpoint.password || endpoint.pathname !== '/' || endpoint.search || endpoint.hash) {
        throw new Error();
      }
      endpoint.pathname = '/api/enquiries';
    } catch {
      throw new Error(copy.unavailable);
    }

    const body = JSON.stringify(payload);
    if (!previous || previous.body !== body) previous = { body, key: crypto.randomUUID() };
    const signal = AbortSignal.timeout(25_000);
    let response: Response;
    let result: { success?: boolean; enquiryId?: unknown } | null = null;
    try {
      response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'omit',
        redirect: 'error',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': previous.key },
        body,
        signal,
      });
      if (response.status === 201) {
        result = await response.json().catch(() => null);
        if (signal.aborted) throw signal.reason;
      }
    } catch {
      throw new Error(signal.aborted ? copy.timeout : navigator.onLine === false ? copy.offline : copy.unavailable);
    }
    if (response.status === 201 && result?.success === true && typeof result.enquiryId === 'string' && /^VRK-ENQ-\d{4}-\d{6,}$/.test(result.enquiryId)) {
      previous = undefined;
      return result.enquiryId;
    }
    if ([400, 409, 422].includes(response.status)) throw new Error(copy.invalid);
    if (response.status === 429) throw new Error(copy.limit);
    if ([403, 404, 500, 502, 503, 504].includes(response.status)) throw new Error(copy.unavailable);
    throw new Error(copy.server);
  };
}
