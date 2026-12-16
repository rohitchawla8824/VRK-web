import { ENGLISH_UI } from './englishUi';
import { setupCctvDemo } from './cctvDemo';
import { setupProcessSteps } from './processSteps';
import { setupScrollReveals } from './scrollMotion';
import { setupFaq } from './faq';
import { applyLanguage, getLanguage, getMessage, type Language } from './i18n';

function setLeadingLabel(element: Element | null, label: string) {
  if (!element) return;
  const textNode = Array.from(element.childNodes).find((node) => node.nodeType === Node.TEXT_NODE);
  if (textNode) textNode.textContent = `${label} `;
  else element.prepend(document.createTextNode(label));
}

function enforceEnglishControls(page: HTMLElement) {
  const labels: Array<[string, string]> = [
    ['.main-nav > a[href="#home"]', ENGLISH_UI.navigation.home],
    ['.main-nav > a[href="#about"]', ENGLISH_UI.navigation.about],
    ['.main-nav > a[href="#services"]', ENGLISH_UI.navigation.services],
    ['.main-nav > a[href="#process"]', ENGLISH_UI.navigation.process],
    ['.main-nav > a[href="#plans"]', ENGLISH_UI.navigation.plans],
    ['.main-nav > a[href="#careers"]', ENGLISH_UI.navigation.careers],
    ['.main-nav > a[href="#contact"]', ENGLISH_UI.navigation.contact],
  ];
  labels.forEach(([selector, label]) => setLeadingLabel(page.querySelector(selector), label));
  const portalLabel = page.querySelector<HTMLElement>('.main-nav .nav-login span');
  if (portalLabel) portalLabel.textContent = ENGLISH_UI.navigation.portal;
  setLeadingLabel(page.querySelector('.main-nav .nav-quote'), ENGLISH_UI.navigation.quote);
  setLeadingLabel(page.querySelector('.hero-actions .button-red'), ENGLISH_UI.actions.getProtected);
  setLeadingLabel(page.querySelector('.hero-actions .button-ghost'), ENGLISH_UI.actions.exploreServices);
  page.querySelectorAll('.service-card > a').forEach((link) => setLeadingLabel(link, ENGLISH_UI.actions.enquire));
  setLeadingLabel(page.querySelector('.showcase-copy .button'), ENGLISH_UI.actions.getProtected);
  page.querySelectorAll('.plan-grid article > a').forEach((link) => setLeadingLabel(link, ENGLISH_UI.actions.requestQuote));
  setLeadingLabel(page.querySelector('.careers-inner > a'), ENGLISH_UI.actions.askAboutCareers);
  setLeadingLabel(page.querySelector('#enquiry-form button[type="submit"]'), ENGLISH_UI.actions.sendEnquiry);
  setLeadingLabel(page.querySelector('.intro-skip'), ENGLISH_UI.actions.skipIntro);
  setLeadingLabel(page.querySelector('.footer-bottom > a'), ENGLISH_UI.actions.backToTop);
  page.querySelectorAll<HTMLButtonElement>('.language-switch [data-language]').forEach((button) => {
    const key = button.dataset.language === 'hi' ? ENGLISH_UI.language.hindi : ENGLISH_UI.language.english;
    button.textContent = key;
  });
}

export function setupPublicWebsite(page: HTMLDivElement | null) {
  if (!page) return;

  let currentLanguage: Language = getLanguage();
  const cctvDemo = setupCctvDemo(page, currentLanguage);
  applyLanguage(page, currentLanguage);
  enforceEnglishControls(page);
  const disposeProcessSteps = setupProcessSteps(page);
  const disposeScrollReveals = setupScrollReveals(page);
  const disposeFaq = setupFaq(page);

  const coreCards = page.querySelector<HTMLElement>('.core-solutions-grid');
  const corePreviewEvents = new AbortController();
  const previewOptions = { signal: corePreviewEvents.signal };
  coreCards?.querySelectorAll<HTMLDetailsElement>('.core-solution').forEach((card) => {
    const summary = card.querySelector('summary');
    const info = card.querySelector('.core-solution-info');
    let openedOnTouch = false;
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') card.open = true;
    }, previewOptions);
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType === 'mouse' && !info?.contains(document.activeElement)) card.open = false;
    }, previewOptions);
    card.addEventListener('focusout', (event) => {
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
      if (!card.matches(':hover')) card.open = false;
    }, previewOptions);
    summary?.addEventListener('pointerdown', (event) => {
      openedOnTouch = event.pointerType === 'touch' && !card.open;
      if (openedOnTouch) card.open = true;
    }, previewOptions);
    summary?.addEventListener('pointercancel', () => {
      if (openedOnTouch) card.open = false;
      openedOnTouch = false;
    }, previewOptions);
    summary?.addEventListener('click', (event) => {
      if (openedOnTouch && event.detail > 0) event.preventDefault();
      openedOnTouch = false;
    }, previewOptions);
    card.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape' || !card.open) return;
      card.open = false;
      summary?.focus();
    }, previewOptions);
  });
  const corePrevious = page.querySelector<HTMLButtonElement>('[data-core-step="-1"]');
  const coreNext = page.querySelector<HTMLButtonElement>('[data-core-step="1"]');
  const updateCoreControls = () => {
    if (!coreCards || !corePrevious || !coreNext) return;
    corePrevious.disabled = coreCards.scrollLeft < 2;
    coreNext.disabled = coreCards.scrollLeft + coreCards.clientWidth >= coreCards.scrollWidth - 2;
  };
  const moveCoreCards = (direction: number) => {
    if (!coreCards) return;
    const current = coreCards.scrollLeft;
    const max = coreCards.scrollWidth - coreCards.clientWidth;
    const inset = parseFloat(getComputedStyle(coreCards).scrollPaddingInlineStart) || 0;
    const origin = coreCards.getBoundingClientRect().left + coreCards.clientLeft + inset;
    const stops = Array.from(coreCards.children, card =>
      Math.min(max, Math.max(0, current + card.getBoundingClientRect().left - origin)));
    const stop = direction > 0
      ? stops.find(position => position > current + 2)
      : stops.reverse().find(position => position < current - 2);
    if (stop === undefined) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    coreCards.scrollTo({ left: stop, behavior: reducedMotion ? 'instant' : 'smooth' });
  };
  const showPreviousCoreCard = () => moveCoreCards(-1);
  const showNextCoreCard = () => moveCoreCards(1);
  corePrevious?.addEventListener('click', showPreviousCoreCard);
  coreNext?.addEventListener('click', showNextCoreCard);
  coreCards?.addEventListener('scroll', updateCoreControls, { passive: true });
  window.addEventListener('resize', updateCoreControls);
  updateCoreControls();

  const securityPlans = {
    monthly: { name: 'Monthly Plan', duration: '1 Month', price: 3000 },
    quarterly: { name: 'Quarterly Plan', duration: '3 Months', price: 9000 },
    'half-yearly': { name: 'Half-Yearly Plan', duration: '6 Months', price: 18000 },
    annual: { name: 'Annual Plan', duration: '12 Months', price: 36000 },
  } as const;
  type PlanId = keyof typeof securityPlans;

  const planCards = Array.from(page.querySelectorAll<HTMLElement>('.security-plan-card'));
  const planButtons = Array.from(page.querySelectorAll<HTMLButtonElement>('[data-select-plan]'));
  const planModal = page.querySelector<HTMLElement>('#plan-modal');
  const planForm = page.querySelector<HTMLFormElement>('#plan-enquiry-form');
  const planChoice = page.querySelector<HTMLSelectElement>('#plan-choice');
  const planModalStatus = page.querySelector<HTMLElement>('#plan-modal-status');
  const planModalDuration = page.querySelector<HTMLElement>('[data-modal-duration]');
  const planModalPrice = page.querySelector<HTMLElement>('[data-modal-price]');
  const planWhatsApp = page.querySelector<HTMLAnchorElement>('#plan-whatsapp');
  let selectedPlan: PlanId = 'monthly';
  let lastPlanTrigger: HTMLElement | null = null;

  const formatRupees = (value: number) => `₹${value.toLocaleString('en-IN')}`;
  const planLabels = [
    ['.plan-selection-summary label', 'Selected Plan', 'चुनी हुई योजना'],
    ['.plan-modal-fields label:has([name="name"])', 'Full name', 'पूरा नाम'],
    ['.plan-modal-fields label:has([name="phone"])', 'Mobile number', 'मोबाइल नंबर'],
    ['.plan-modal-fields label:has([name="email"])', 'Email address', 'ईमेल पता'],
    ['.plan-modal-fields label:has([name="address"])', 'Property address', 'जहाँ सुरक्षा चाहिए, वहाँ का पता'],
    ['.plan-modal-fields label:has([name="cameras"])', 'Number of cameras', 'कैमरों की संख्या'],
    ['.plan-modal-fields label:has([name="requirements"])', 'Additional requirements', 'आपकी दूसरी जरूरतें'],
  ];
  const updatePlanLanguage = () => {
    const isHindi = currentLanguage === 'hi';
    const heading = page.querySelector<HTMLElement>('[data-plans-heading]');
    const description = page.querySelector<HTMLElement>('[data-plans-description]');
    if (heading) heading.textContent = isHindi ? getMessage('plansTitle', 'hi') : 'Choose the Security Plan that fits your needs';
    if (description) description.textContent = isHindi
      ? getMessage('plansDescription', 'hi')
      : 'Choose a plan duration and submit your security requirements to our team.';
    planLabels.forEach(([selector, en, hi]) => setLeadingLabel(planForm?.querySelector(selector) ?? null, isHindi ? hi : en));
    const optional = planForm?.querySelector('.plan-modal-fields small');
    if (optional) optional.textContent = isHindi ? '(भरना जरूरी नहीं)' : '(optional)';
    const eyebrow = planModal?.querySelector('.plan-modal-heading .eyebrow');
    if (eyebrow) eyebrow.textContent = isHindi ? 'सुरक्षा योजना के बारे में पूछें' : 'SECURITY PLAN ENQUIRY';
    const close = planModal?.querySelector('.plan-modal-close');
    close?.setAttribute('aria-label', isHindi ? 'सुरक्षा योजना का फॉर्म बंद करें' : 'Close plan enquiry');
    planForm?.querySelectorAll('input').forEach((input) => {
      input.setCustomValidity('');
    });
  };

  planButtons.forEach((button) => { button.lang = 'en'; });

  const updatePlanSelection = (planId: PlanId) => {
    selectedPlan = planId;
    planCards.forEach((card) => {
      const selected = card.dataset.planId === planId;
      card.classList.toggle('selected', selected);
      card.setAttribute('aria-selected', String(selected));
    });
    if (planChoice) planChoice.value = planId;
    const plan = securityPlans[planId];
    if (planModalDuration) planModalDuration.textContent = plan.duration;
    if (planModalPrice) planModalPrice.textContent = formatRupees(plan.price);
    if (planWhatsApp) {
      const message = currentLanguage === 'hi'
        ? `नमस्कार, मुझे Virtual Raksha Kavach की ${plan.name} (${plan.duration}, ${formatRupees(plan.price)}) के बारे में जानकारी चाहिए। कृपया मुझसे संपर्क करें।`
        : `Hello, I am interested in the Virtual Raksha Kavach ${plan.name} for ${plan.duration} at ${formatRupees(plan.price)}. Please contact me.`;
      planWhatsApp.href = `https://wa.me/917014438908?text=${encodeURIComponent(message)}`;
    }
  };

  const openPlanModal = (planId: PlanId, trigger: HTMLElement) => {
    lastPlanTrigger = trigger;
    updatePlanSelection(planId);
    if (!planModal) return;
    planModal.hidden = false;
    document.body.classList.add('plan-modal-open');
    planChoice?.focus();
  };
  const closePlanModal = () => {
    if (!planModal) return;
    planModal.hidden = true;
    document.body.classList.remove('plan-modal-open');
    lastPlanTrigger?.focus();
  };

  planButtons.forEach((button) => {
    button.addEventListener('click', () => openPlanModal(button.dataset.selectPlan as PlanId, button));
  });
  planChoice?.addEventListener('change', () => updatePlanSelection(planChoice.value as PlanId));
  page.querySelectorAll<HTMLElement>('[data-close-plan-modal]').forEach((element) => {
    element.addEventListener('click', closePlanModal);
  });
  page.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && planModal && !planModal.hidden) closePlanModal();
  });

  planForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (currentLanguage === 'hi') {
      planForm.querySelectorAll('input').forEach((input) => {
        input.setCustomValidity('');
        if (input.validity.valueMissing) input.setCustomValidity(getMessage('validationRequired', 'hi'));
        else if (input.validity.typeMismatch) input.setCustomValidity(getMessage('validationEmail', 'hi'));
        else if (input.name === 'cameras' && !input.validity.valid) {
          input.setCustomValidity('कृपया कैमरों की संख्या 0 से 10000 के बीच पूर्ण अंक में भरें।');
        }
      });
    }
    if (!planForm.reportValidity()) return;
    const plan = securityPlans[selectedPlan];
    const data = new FormData(planForm);
    const payload = {
      name: String(data.get('name') || ''),
      phone: String(data.get('phone') || ''),
      email: String(data.get('email') || ''),
      property: 'Security Plan Enquiry',
      address: String(data.get('address') || ''),
      location: String(data.get('address') || ''),
      cameras: String(data.get('cameras') || ''),
      requirements: String(data.get('requirements') || ''),
      planId: selectedPlan,
      duration: plan.duration,
      price: plan.price,
      consent: true,
    };
    const submitButton = planForm.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    if (planModalStatus) planModalStatus.textContent = currentLanguage === 'hi' ? getMessage('formSending', 'hi') : 'Sending your enquiry…';
    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null);
        throw new Error(result?.message || 'Enquiry could not be submitted.');
      }
      if (planModalStatus) planModalStatus.textContent = currentLanguage === 'hi'
        ? 'धन्यवाद। सुरक्षा योजना के बारे में आपकी पूछताछ हमारी टीम को भेज दी गई है।'
        : 'Thank you. Your plan enquiry was sent to the VRK team.';
      planForm.reset();
      updatePlanSelection(selectedPlan);
    } catch (error) {
      if (planModalStatus) planModalStatus.textContent = currentLanguage === 'hi'
        ? 'आपकी पूछताछ नहीं भेजी जा सकी। फिर से कोशिश करें या WhatsApp Enquiry से हमसे संपर्क करें।'
        : error instanceof Error ? error.message : 'Enquiry could not be submitted.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });

  updatePlanLanguage();
  const languageButtons = Array.from(page.querySelectorAll<HTMLButtonElement>('.language-switch [data-language]'));
  const switchLanguage = (event: Event) => {
    const button = event.currentTarget as HTMLButtonElement;
    const nextLanguage = button.dataset.language === 'en' ? 'en' : 'hi';
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    currentLanguage = nextLanguage;
    applyLanguage(page, currentLanguage);
    cctvDemo?.setLanguage(currentLanguage);
    enforceEnglishControls(page);
    updatePlanLanguage();
    if (planModal && !planModal.hidden) updatePlanSelection(selectedPlan);
    try { localStorage.setItem('vrk-language', currentLanguage); } catch { /* Keep the selected language for this visit. */ }
    window.scrollTo({ left: scrollX, top: scrollY, behavior: 'auto' });
    document.documentElement.style.scrollBehavior = previousScrollBehavior;
  };
  languageButtons.forEach((button) => button.addEventListener('click', switchLanguage));

  const header = page.querySelector<HTMLElement>('.site-header');
  const menuButton = page.querySelector<HTMLButtonElement>('.menu-toggle');
  const menu = page.querySelector<HTMLElement>('.main-nav');
  const languageSwitch = menu?.querySelector<HTMLElement>('.language-switch');
  const languageNextSibling = languageSwitch?.nextElementSibling ?? null;
  const mobileLanguageBar = page.querySelector<HTMLElement>('.mobile-language-bar');
  const mobileHeader = window.matchMedia('(width < 960px)');
  const menuLinks = menu?.querySelectorAll<HTMLAnchorElement>(':scope > a');
  menuLinks?.forEach((link, index) => link.style.setProperty('--mobile-nav-stagger', `${index * 24}ms`));

  const placeLanguageSwitch = () => {
    if (!languageSwitch || !menu || !mobileLanguageBar) return;
    if (mobileHeader.matches) {
      mobileLanguageBar.append(languageSwitch);
    } else {
      menu.insertBefore(languageSwitch, languageNextSibling);
    }
  };
  const closeMenu = () => {
    menuButton?.setAttribute('aria-expanded', 'false');
    menuButton?.setAttribute('aria-label', 'Open menu');
    menu?.classList.remove('open');
    if (menu) menu.inert = mobileHeader.matches;
  };
  const toggleMenu = () => {
    if (!menuButton || !menu) return;
    if (menuButton.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      return;
    }
    menu.inert = false;
    menuButton.setAttribute('aria-expanded', 'true');
    menuButton.setAttribute('aria-label', 'Close menu');
    menu.classList.add('open');
  };
  const syncMobileHeader = () => {
    placeLanguageSwitch();
    closeMenu();
  };
  const handleMenuEscape = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || menuButton?.getAttribute('aria-expanded') !== 'true') return;
    closeMenu();
    menuButton.focus();
  };
  syncMobileHeader();
  mobileHeader.addEventListener('change', syncMobileHeader);
  header?.addEventListener('keydown', handleMenuEscape);
  menuButton?.addEventListener('click', toggleMenu);
  menu?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMenu));

  const directChannelLinks = Array.from(page.querySelectorAll<HTMLAnchorElement>('.direct-channel'));
  const selectDirectChannel = (event: MouseEvent) => {
    const selected = event.currentTarget;
    directChannelLinks.forEach((link) => link.classList.toggle('is-selected', link === selected));
  };
  directChannelLinks.forEach((link) => link.addEventListener('click', selectDirectChannel));

  const sectionLinks = Array.from(
    menu?.querySelectorAll<HTMLAnchorElement>('a[href^="#"]:not(.nav-quote)') ?? [],
  ).filter((link) => link.hash && page.querySelector(link.hash));
  const setActiveLink = (hash: string) => {
    sectionLinks.forEach((link) => {
      const isActive = link.hash === hash;
      link.classList.toggle('active', isActive);
      link.classList.remove('is-active');
      if (isActive) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  const hashChange = () => setActiveLink(window.location.hash || '#home');
  const activateClickedLink = (link: HTMLAnchorElement) => () => setActiveLink(link.hash);
  const sectionLinkHandlers = sectionLinks.map((link) => ({
    link,
    handler: activateClickedLink(link),
  }));
  sectionLinkHandlers.forEach(({ link, handler }) => link.addEventListener('click', handler));
  let scrollFrame = 0;
  const updateActiveSection = () => {
    scrollFrame = 0;
    const { scrollHeight, clientHeight } = document.documentElement;
    const scrollRange = scrollHeight - clientHeight;
    const progress = scrollRange > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollRange)) : 0;
    header?.style.setProperty('--page-scroll-progress', String(progress));
    const offset = 130;
    let currentHash = '#home';
    const sections = sectionLinks
      .map((link) => ({ hash: link.hash, section: page.querySelector<HTMLElement>(link.hash) }))
      .filter((item): item is { hash: string; section: HTMLElement } => Boolean(item.section));
    for (const item of sections) {
      if (item.section.getBoundingClientRect().top <= offset) {
        currentHash = item.hash;
      }
    }
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4) {
      const contact = sections.find((item) => item.hash === '#contact');
      if (contact) currentHash = '#contact';
    }
    setActiveLink(currentHash);
  };
  const handleScroll = () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(updateActiveSection);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  window.addEventListener('hashchange', hashChange);
  window.addEventListener('resize', handleScroll);
  const pageSizeObserver = new ResizeObserver(handleScroll);
  pageSizeObserver.observe(page);
  hashChange();
  updateActiveSection();

  const developerCredit = page.querySelector<HTMLElement>('.footer-developer-credit');
  const signatureObserver = new IntersectionObserver(([entry]) => {
    developerCredit?.classList.toggle('is-signature-visible', entry.isIntersecting);
  });
  const replaySignature = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse' || !developerCredit?.classList.contains('is-signature-visible')) return;
    developerCredit.getAnimations({ subtree: true }).forEach(animation => {
      if (animation instanceof CSSAnimation && animation.animationName.startsWith('developer-signature-')) {
        animation.currentTime = 0;
      }
    });
  };
  if (developerCredit) {
    signatureObserver.observe(developerCredit);
    developerCredit.addEventListener('pointerenter', replaySignature);
  }

  const year = page.querySelector('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  const form = page.querySelector<HTMLFormElement>('#enquiry-form');
  const status = page.querySelector<HTMLElement>('#form-status');
  const phoneInput = form?.querySelector<HTMLInputElement>('input[name="phone"]');
  if (phoneInput) phoneInput.pattern = String.raw`[0-9+\(\)\s\-]{7,20}`;
  const validateForm = () => {
    if (!form) return false;
    const fields = Array.from(form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>('input, select, textarea'));
    fields.forEach((field) => {
      field.setCustomValidity('');
      if (field.validity.valid) return;
      if (field.validity.valueMissing) field.setCustomValidity(String(getMessage('validationRequired', currentLanguage)));
      else if (field instanceof HTMLInputElement && field.type === 'email') field.setCustomValidity(String(getMessage('validationEmail', currentLanguage)));
      else if (field === phoneInput) field.setCustomValidity(String(getMessage('validationPhone', currentLanguage)));
    });
    return form.reportValidity();
  };
  const clearFieldValidation = (event: Event) => {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement) {
      event.target.setCustomValidity('');
    }
  };
  const submitEnquiry = async (event: SubmitEvent) => {
    event.preventDefault();
    if (!form || !validateForm()) return;

    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    const consent = form.querySelector<HTMLInputElement>('.consent input[type="checkbox"]');
    Object.assign(payload, { cameras: String(payload.cameras || ''), consent: Boolean(consent?.checked) });
    const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (button) button.disabled = true;
    if (status) status.textContent = String(getMessage('formSending', currentLanguage));

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error('The enquiry could not be saved.');
      form.reset();
      if (status) status.textContent = String(getMessage('formSuccess', currentLanguage));
    } catch {
      const body = [...data.entries()].map(([name, value]) => `${name}: ${value}`).join('\n');
      window.location.href = `mailto:virtualrakshakavach@gmail.com?subject=${encodeURIComponent('VRK security enquiry')}&body=${encodeURIComponent(body)}`;
      if (status) status.textContent = String(getMessage('formFallback', currentLanguage));
    } finally {
      if (button) button.disabled = false;
    }
  };
  form?.addEventListener('submit', submitEnquiry);
  form?.addEventListener('input', clearFieldValidation);
  form?.addEventListener('change', clearFieldValidation);

  const canonical = document.createElement('link');
  canonical.rel = 'canonical';
  canonical.href = window.location.href.split('#')[0];
  document.head.append(canonical);

  return () => {
    cctvDemo?.dispose();
    disposeProcessSteps?.();
    disposeScrollReveals?.();
    disposeFaq?.();
    corePreviewEvents.abort();
    corePrevious?.removeEventListener('click', showPreviousCoreCard);
    coreNext?.removeEventListener('click', showNextCoreCard);
    coreCards?.removeEventListener('scroll', updateCoreControls);
    window.removeEventListener('resize', updateCoreControls);
    menuButton?.removeEventListener('click', toggleMenu);
    mobileHeader.removeEventListener('change', syncMobileHeader);
    header?.removeEventListener('keydown', handleMenuEscape);
    header?.style.removeProperty('--page-scroll-progress');
    if (menu) menu.inert = false;
    menuLinks?.forEach(link => link.style.removeProperty('--mobile-nav-stagger'));
    if (languageSwitch && menu) menu.insertBefore(languageSwitch, languageNextSibling);
    menu?.querySelectorAll('a').forEach((link) => link.removeEventListener('click', closeMenu));
    directChannelLinks.forEach((link) => link.removeEventListener('click', selectDirectChannel));
    languageButtons.forEach((button) => button.removeEventListener('click', switchLanguage));
    sectionLinkHandlers.forEach(({ link, handler }) => link.removeEventListener('click', handler));
    window.removeEventListener('scroll', handleScroll);
    window.removeEventListener('hashchange', hashChange);
    window.removeEventListener('resize', handleScroll);
    if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
    pageSizeObserver.disconnect();
    signatureObserver.disconnect();
    developerCredit?.removeEventListener('pointerenter', replaySignature);
    developerCredit?.classList.remove('is-signature-visible');
    form?.removeEventListener('submit', submitEnquiry);
    form?.removeEventListener('input', clearFieldValidation);
    form?.removeEventListener('change', clearFieldValidation);
    canonical.remove();
  };
}
