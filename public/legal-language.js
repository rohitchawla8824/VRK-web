(() => {
  const content = {
    hi: {
      privacyTitle: 'निजता की जानकारी',
      privacyDescription: 'वर्चुअल रक्षा कवच की सार्वजनिक वेबसाइट की निजता से जुड़ी जानकारी।',
      privacyParagraphs: [
        'इस वेबसाइट का पूछताछ फॉर्म आपकी ईमेल ऐप खोलता है। यह जानकारी इस वेबसाइट पर जमा या सेव नहीं होती। आप ईमेल से जो जानकारी भेजते हैं, उसका उपयोग आपके सवाल का जवाब देने के लिए किया जाता है।',
        'ग्राहकों के कैमरा और सेवा संबंधी जानकारी तक पहुँच और उसे कितने समय तक रखा जाएगा, यह संबंधित सेवा समझौते में तय किया जाना चाहिए।',
        'निजता से जुड़े सवाल इस पते पर भेजें: <a href="mailto:virtualrakshakavach@gmail.com">virtualrakshakavach@gmail.com</a>.',
      ],
      termsTitle: 'वेबसाइट की शर्तें',
      termsDescription: 'वर्चुअल रक्षा कवच की सार्वजनिक वेबसाइट के उपयोग की शर्तें।',
      termsParagraphs: [
        'वेबसाइट पर सेवाओं के बारे में जानकारी और चर्चा के विकल्प दिए गए हैं। सेवा का दायरा, उपलब्धता, कीमत, जवाब देने की प्रक्रिया और अन्य वादे सीधे Virtual Raksha Kavach के साथ तय किए जाते हैं।',
        'वेबसाइट पर दिखाई गई निगरानी स्क्रीन केवल एक काल्पनिक नमूना है। इसमें कैमरों की लाइव तस्वीरें या ग्राहकों के कामकाज की जानकारी नहीं दिखाई जाती।',
      ],
      eyebrow: 'वेबसाइट की जानकारी',
    },
    en: {
      privacyTitle: 'Privacy information',
      privacyDescription: 'Privacy information for the Virtual Raksha Kavach public website.',
      privacyParagraphs: [
        'This website’s enquiry form opens your email application and does not submit or store form information on this website. Information you choose to email is used to respond to your enquiry.',
        'For customer CCTV and service data handling, access and retention arrangements should be confirmed in the applicable service agreement.',
        'Contact us with privacy questions at <a href="mailto:virtualrakshakavach@gmail.com">virtualrakshakavach@gmail.com</a>.',
      ],
      termsTitle: 'Website terms',
      termsDescription: 'Terms for using the Virtual Raksha Kavach public website.',
      termsParagraphs: [
        'Website content describes service areas and options for discussion. Service scope, availability, pricing, response procedures, and any commitments are confirmed directly with Virtual Raksha Kavach.',
        'The monitoring console shown on this website is a fictional demonstration. It does not display camera feeds or customer operational information.',
      ],
      eyebrow: 'WEBSITE INFORMATION',
    },
  };

  const page = document.querySelector('.policy-page');
  if (!page) return;
  const kind = page.dataset.policy;
  const apply = (language) => {
    const selected = content[language];
    const privacy = kind === 'privacy';
    const title = privacy ? selected.privacyTitle : selected.termsTitle;
    document.documentElement.lang = language;
    document.documentElement.dataset.language = language;
    document.title = `${title} | Virtual Raksha Kavach`;
    const description = document.querySelector('meta[name="description"]');
    if (description) description.content = privacy ? selected.privacyDescription : selected.termsDescription;
    page.querySelector('h1').textContent = title;
    page.querySelector('.eyebrow').textContent = selected.eyebrow;
    const paragraphs = privacy ? selected.privacyParagraphs : selected.termsParagraphs;
    page.querySelectorAll('[data-policy-copy]').forEach((paragraph, index) => {
      if (paragraphs[index]) paragraph.innerHTML = paragraphs[index];
    });
    page.querySelectorAll('[data-language]').forEach((button) => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
  };

  let language = document.documentElement.dataset.language === 'en' ? 'en' : 'hi';
  try {
    const saved = localStorage.getItem('vrk-language');
    if (saved === 'en' || saved === 'hi') language = saved;
  } catch {
    // Keep the language selected by the page bootstrap script.
  }
  apply(language);
  page.querySelectorAll('[data-language]').forEach((button) => {
    button.addEventListener('click', () => {
      language = button.dataset.language === 'en' ? 'en' : 'hi';
      try { localStorage.setItem('vrk-language', language); } catch { /* Keep the language for this visit. */ }
      apply(language);
    });
  });
})();
