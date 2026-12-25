import { securityPlans, formatRupees } from "./securityPlans";
import en from "./translations.en";

import { cctvConsoleMarkup } from "./cctvDemo";
import { artworkFigure } from "./brandArtwork";
import { ENGLISH_UI } from "./englishUi";

const whatsappIcon = `<svg class="whatsapp-mark" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.174.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.611-.916-2.206-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.095 3.2 5.075 4.487.709.306 1.262.489 1.693.625.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.174-1.413-.075-.124-.273-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374A9.86 9.86 0 0 1 2.167 11.9C2.17 6.45 6.605 2.014 12.054 2.014c2.64 0 5.122 1.029 6.988 2.897a9.821 9.821 0 0 1 2.893 6.994c-.003 5.45-4.437 9.88-9.884 9.88m8.413-18.298A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.893c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.894a11.821 11.821 0 0 0-3.48-8.413Z" />
</svg>`;

const faqItems = en.faqQuestions
  .map(
    (question, index) =>
      `<details style="--faq-index: ${index}"${index === 0 ? " open" : ""}><summary>${question}</summary><div class="faq-answer"><p>${en.faqAnswers[index]}</p></div></details>`,
  )
  .join("");

export const siteMarkup = String.raw`
    <div class="brand-intro" id="brand-intro" role="dialog" aria-modal="true" aria-label="Virtual Raksha Kavach introduction" aria-hidden="true">
      <div class="intro-grid" aria-hidden="true"></div>
      <div class="intro-radar" aria-hidden="true"><span></span><i></i><b></b></div>
      <div class="intro-pulse pulse-a" aria-hidden="true"></div>
      <div class="intro-pulse pulse-b" aria-hidden="true"></div>
      <div class="intro-scan" aria-hidden="true"></div>
      <div class="intro-content">
        <div class="intro-logo-mask"><img class="intro-logo" src="/virtuallogo-intro.png" width="575" height="758" alt="Virtual Raksha Kavach shield and camera logo" fetchpriority="high" decoding="async" /></div>
        <div class="intro-brand-name" role="img" aria-label="Virtual Raksha Kavach"></div>
        <p class="intro-tagline">Your Security. Our Responsibility.</p>
        <span class="intro-accent-line" aria-hidden="true"></span>
      </div>
      <button class="intro-skip" id="intro-skip" type="button">Skip intro <span aria-hidden="true">↗</span></button>
      <span class="intro-coordinates" aria-hidden="true">VRK / SECURITY SYSTEM INITIALIZING</span>
    </div>
    <header class="site-header">
      <a class="brand" href="#home" aria-label="Virtual Raksha Kavach home"><img src="/virtuallogo-intro.png" width="575" height="758" decoding="async" alt="Virtual Raksha Kavach shield and camera logo" /><span><b>Virtual <span class="brand-accent">Raksha</span> Kavach</b><small>SECURITY · WITH PURPOSE</small></span></a>
      <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-navigation"><span></span><span></span><span></span></button>
      <nav lang="en" class="main-nav" id="site-navigation" aria-label="Main navigation">
        <a href="#home">Home</a><a href="#about">About</a><a href="#services">Services</a><a href="#process">How It Works</a><a href="#plans">Security Plans</a><a href="#faq">FAQ</a><a href="#careers">Careers</a><a href="#contact">Contact Us</a>
        <a class="nav-login" href="https://portal.virtualrakshakavach.in/" aria-label="${ENGLISH_UI.navigation.portal}"><svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><rect x="4.5" y="10" width="15" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 1 1 8 0v3"></path><circle cx="12" cy="15.5" r="1"></circle></svg><span>${ENGLISH_UI.navigation.portal}</span></a><a class="nav-quote" href="#contact">Get a quote <span>↗</span></a>
      </nav>
    </header>
    <div class="site-language-strip">
      <div class="language-switch" role="group" aria-label="Website language">
        <button type="button" data-language="hi" lang="hi" aria-label="Switch to Hindi" aria-pressed="true">हिंदी</button>
        <button type="button" data-language="en" lang="en" aria-label="Switch to English" aria-pressed="false">English</button>
      </div>
    </div>
    <main class="public-main">

      <section class="hero hero-cinema dark-section" id="home">
        <div class="cinema-media" aria-hidden="true">
          <img srcset="/hero-cinema/fort-768.webp 768w, /hero-cinema/fort-1200.webp 1200w, /hero-cinema/VRK-Jodhpur.webp 1672w" sizes="100vw" src="/hero-cinema/VRK-Jodhpur.webp" width="1672" height="941" alt="" fetchpriority="high" decoding="async">
        </div>
        <div class="hero-copy">
          <span class="eyebrow">VIRTUAL SECURITY · HUMAN ATTENTION</span>
          <h1><span>आप चैन से सो सकें,</span> <span>इसलिए <em>हम जागते हैं।</em></span></h1>
          <p>Professional virtual security, real-time CCTV surveillance, and round-the-clock monitoring to protect what matters most.</p>
          <div lang="en" class="hero-actions"><a class="button button-red" href="#contact">Get protected now <span>↗</span></a><a class="button button-ghost" href="#services">Explore our services <span>↓</span></a></div>
        </div>
        
      </section>
      <section class="about about-company section-pad" id="about" aria-labelledby="about-company-title">
        <div class="about-copy artwork-copy reveal">
          <span class="eyebrow red">${en.aboutEyebrow}</span>
          <h2 id="about-company-title">${en.aboutTitle}</h2>
          <p class="lead">${en.aboutLead}</p>
          <p>${en.aboutDescription}</p>
          <a class="button button-red" href="#contact">Discuss Your Security <span aria-hidden="true">↗</span></a>
        </div>
        ${artworkFigure("controlRoom")}
        <div class="about-workflow reveal">
          <div class="about-workflow-heading">
            <img src="/virtuallogo.jpeg" alt="" width="52" height="52" loading="lazy" decoding="async" />
            <h3>${en.aboutWorkflowHeading}</h3>
          </div>
          <ol class="about-workflow-list">
            ${en.aboutWorkflowTitles.map((title, index) => `<li><h4>${title}</h4><p>${en.aboutWorkflowDescriptions[index]}</p></li>`).join("")}
          </ol>
        </div>
      </section>
      <section class="brand-tagline" aria-labelledby="brand-tagline-title">
        <div class="section-wrap brand-artwork-layout">
          <div class="artwork-copy reveal">
            <h2 id="brand-tagline-title"><span data-tagline-first>${en.brandTaglineFirst}</span> <span data-tagline-second>${en.brandTaglineSecond}</span></h2>
            <p>${en.brandTaglineSupport}</p>
          </div>
          ${artworkFigure("jodhpur")}
        </div>
      </section>
      <section class="services section-pad dark-section" id="services"><div class="section-wrap"><div class="section-heading reveal"><span class="eyebrow red">WHAT WE DO</span><h2>Security shaped around your site.</h2><p>Explore service areas with our team. Coverage and response procedures are confirmed during assessment.</p></div><p data-monitoring-availability></p><div class="service-grid">
          ${en.serviceTitles
            .map(
              (title, i) => `
            <article class="service-card">
              <b class="card-number" aria-hidden="true">0${i + 1}</b>
              <h3>${title}</h3>
              <p>${en.serviceDescriptions[i]}</p>
              <a lang="en" href="#contact">Enquire <span aria-hidden="true">↗</span></a>
            </article>`,
            )
            .join("")}
        </div></div></section>
      <section class="core-solutions" aria-labelledby="core-solutions-title">
        <div class="core-solutions-inner">
          <h2 id="core-solutions-title"><span data-core-title-accent>Our Core</span> <span data-core-title-rest>Security Solutions</span></h2>
          <ul class="core-solutions-grid" id="core-solutions-cards">
            <li>
              <details class="core-solution" name="core-security-solutions">
                <summary><img src="/security-solutions/monitoring-center.webp" width="650" height="400" alt="" loading="lazy" decoding="async" /><h3>24/7 CCTV Monitoring</h3></summary>
                <div class="core-solution-info"><p></p><a href="#contact">Contact Us <span aria-hidden="true">↗</span></a></div>
              </details>
            </li>
            <li>
              <details class="core-solution" name="core-security-solutions">
                <summary><img src="/security-solutions/property-surveillance.webp" width="1200" height="940" alt="" loading="lazy" decoding="async" /><h3>Remote Property Surveillance</h3></summary>
                <div class="core-solution-info"><p></p><a href="#contact">Contact Us <span aria-hidden="true">↗</span></a></div>
              </details>
            </li>
            <li>
              <details class="core-solution" name="core-security-solutions">
                <summary><img src="/security-solutions/security-camera.webp" width="650" height="400" alt="" loading="lazy" decoding="async" /><h3>Smart CCTV Technology</h3></summary>
                <div class="core-solution-info"><p></p><a href="#contact">Contact Us <span aria-hidden="true">↗</span></a></div>
              </details>
            </li>
          </ul>
          <div class="core-solutions-controls">
            <button type="button" data-core-step="-1" aria-label="Previous security solution" aria-controls="core-solutions-cards" disabled>‹</button>
            <button type="button" data-core-step="1" aria-label="Next security solution" aria-controls="core-solutions-cards">›</button>
          </div>
          <div class="cinema-technology">
            <div data-cinema-camera></div>

          </div>
        </div>
      </section>
      <section class="industries section-pad"><div class="section-wrap"><div class="section-heading reveal"><span class="eyebrow red">WHERE WE CAN HELP</span><h2>Built for places that matter.</h2><p>Potential use cases across homes, workplaces, and operating environments.</p></div><div class="industry-grid">${en.industries.map((title) => `<div><span>${title}</span></div>`).join("")}</div><p class="disclaimer">Service suitability depends on your site and requirements. These categories are examples, not a client list.</p></div></section>
      <section class="process section-pad" id="process"><div class="section-wrap"><div class="section-heading reveal"><span class="eyebrow red">A CLEAR PROCESS</span><h2>From first conversation to ongoing care.</h2><p>A straightforward process, built around your site and the way your team works.</p></div><div class="process-grid"><article><b>01</b><i></i><h3>Contact our team</h3><p>Tell us what you want to protect and what matters most at your site.</p></article><article><b>02</b><i></i><h3>Assess requirements</h3><p>We discuss your location, cameras, operating hours, and preferred notifications.</p></article><article><b>03</b><i></i><h3>Connect with authorization</h3><p>Where suitable, we coordinate authorized access to your existing CCTV system.</p></article><article><b>04</b><i></i><h3>Monitor professionally</h3><p>Monitoring follows the schedule and procedures agreed with you.</p></article><article><b>05</b><i></i><h3>Notify and follow up</h3><p>We notify your nominated contact using the agreed process.</p></article></div></div></section>
      <section class="showcase section-pad dark-section">
        <div class="section-wrap showcase-layout">
          <div class="showcase-copy reveal">
            <span class="eyebrow red">${en.showcaseEyebrow}</span>
            <h2>${en.showcaseTitle}</h2>
            <p data-showcase-description>${en.showcaseDescription}</p>
            <p data-showcase-support>${en.showcaseSupport}</p>
            <span class="demo-tag">${en.showcaseDemoLabel}</span>
            <a class="button button-red" href="#contact">Get Protected <span aria-hidden="true">↗</span></a>
          </div>
          ${cctvConsoleMarkup}
        </div>
      </section>
      <section class="benefits section-pad"><div class="section-wrap benefits-layout"><div class="section-heading reveal"><span class="eyebrow red">WHY VRK</span><h2>Security that fits the real world.</h2><p>Thoughtful monitoring complements the people, procedures, and systems already in place.</p></div><div class="benefit-list"><article><b>01</b><div><h3>Around-the-clock options</h3><p>Select monitoring coverage that aligns with your operating needs.</p></div></article><article><b>02</b><div><h3>People and technology</h3><p>A professional monitoring approach supported by connected systems.</p></div></article><article><b>03</b><div><h3>Timely communication</h3><p>Notifications follow the contacts and procedures agreed with you.</p></div></article><article><b>04</b><div><h3>Flexible planning</h3><p>Discuss a service scope that reflects your site and requirements.</p></div></article></div></div></section>
      <section class="plans section-pad" id="plans">
        <div class="section-wrap">
          <div class="section-heading reveal"><span class="eyebrow red">SECURITY PLANS</span><h2 data-plans-heading>Choose the Security Plan that fits your needs</h2><p data-plans-description>Choose a plan duration and submit your security requirements to our team.</p></div>
          <div class="plan-grid">
            ${Object.entries(securityPlans)
              .map(
                ([id, plan]) => `
              <article class="security-plan-card" data-plan-id="${id}" lang="en">
                <b data-plan-duration>${plan.duration}</b>
                <h3>${plan.name}</h3>
                <div class="plan-price"><strong data-plan-price>${formatRupees(plan.price)}</strong><span data-plan-monthly>₹3,000/month</span></div>
                <button type="button" class="plan-select-button" aria-haspopup="dialog" data-select-plan="${id}">Select Plan <span aria-hidden="true">→</span></button>
              </article>`,
              )
              .join("")}
          </div>
          <aside class="plan-installation-note" aria-labelledby="plan-installation-title">
            ${artworkFigure("installation")}
            <div class="plan-installation-copy artwork-copy">
              <h3 id="plan-installation-title">${en.installationChargeTitle}</h3>
              <p data-installation-notice>${en.installationChargeNotice}</p>
              <p data-installation-estimate>${en.installationChargeEstimate}</p>
            </div>
          </aside>
        </div>
      </section>
      <section class="careers section-pad" id="careers"><div class="section-wrap careers-inner"><div><span class="eyebrow red">CAREERS AT VRK</span><h2>Help make security more thoughtful.</h2><p>Interested in monitoring and security operations? Contact our team to ask about current opportunities. We only share confirmed openings directly.</p></div><a class="button button-dark" href="mailto:virtualrakshakavach@gmail.com?subject=Careers%20enquiry">Ask about careers <span>↗</span></a></div></section>
      <section class="faq section-pad" id="faq"><div class="section-wrap faq-layout"><div class="section-heading"><span class="eyebrow red">GOOD TO KNOW</span><h2>Questions, answered.</h2><p>Still have a question? Our team is happy to talk through your requirements.</p></div><div class="faq-list">${faqItems}</div></div></section>
      <div data-enquiry-slot></div>
    </main>
    <footer class="site-footer"><div class="footer-grid"><div class="footer-about"><a class="brand" href="#home"><img src="/virtuallogo-intro.png" width="575" height="758" loading="lazy" alt="" /><span><b>VIRTUAL RAKSHA KAVACH</b><small>SECURITY · WITH PURPOSE</small></span></a><p>Technology-enabled virtual security and remote surveillance, shaped around your requirements.</p></div><div><b>EXPLORE</b><a href="#about">About us</a><a href="#services">Security services</a><a href="#process">How it works</a><a href="#plans">Plans</a></div>    <div><b>CONTACT</b><a href="tel:+917014438908">+91 7014438908</a><a href="mailto:virtualrakshakavach@gmail.com">virtualrakshakavach@gmail.com</a><a href="https://www.instagram.com/rakshakavach_?jplx=azR2ZXZhM2NhaXVu" target="_blank" rel="noopener noreferrer">Instagram · @rakshakavach_</a><a href="#contact">Office details</a></div><div id="portal-login"><b>PORTAL</b><a class="footer-portal-login" href="https://portal.virtualrakshakavach.in/"><svg aria-hidden="true" viewBox="0 0 24 24" focusable="false"><rect x="4.5" y="10" width="15" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 1 1 8 0v3"></path><circle cx="12" cy="15.5" r="1"></circle></svg><span>${ENGLISH_UI.navigation.portal}</span></a><a href="privacy-policy.html">Privacy information</a><a href="terms-and-conditions.html">Website terms</a></div></div><div class="footer-bottom"><span>© <span id="year"></span> Virtual Raksha Kavach</span>
        <p class="footer-developer-credit" lang="en">
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" focusable="false"><path d="m6 6-4 4 4 4m8-8 4 4-4 4m-2.5-9-3 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>
          <span>Designed &amp; Developed by <strong>Rohit <span>Chawla</span></strong></span>
        </p>
        <a href="#home">Back to top ↑</a>
      </div>
    </footer>
    <div class="plan-modal" id="plan-modal" role="dialog" aria-modal="true" aria-labelledby="plan-modal-title" hidden>
      <div class="plan-modal-backdrop" data-close-plan-modal></div>
      <div class="plan-modal-panel" role="document">
        <button type="button" class="plan-modal-close" data-close-plan-modal aria-label="Close plan enquiry">×</button>
        <div class="plan-modal-heading"><span class="eyebrow red">SECURITY PLAN ENQUIRY</span><h2 id="plan-modal-title">Get Started</h2></div>
        <form id="plan-enquiry-form" novalidate>
          <div class="plan-selection-summary"><label for="plan-choice">Selected Plan<select lang="en" id="plan-choice" name="planId" required>${Object.entries(
            securityPlans,
          )
            .map(
              ([id, plan]) =>
                `<option value="${id}">${plan.name} — ${plan.duration} — ${formatRupees(plan.price)}</option>`,
            )
            .join(
              "",
            )}</select></label><div><span data-modal-duration lang="en">1 Month</span><strong data-modal-price>₹3,000</strong></div></div>
          <div class="plan-modal-fields"><label>Full name<input name="name" autocomplete="name" maxlength="100" required /></label><label>Mobile number<input name="phone" type="tel" autocomplete="tel" maxlength="20" required /></label><label>Email address <small>(optional)</small><input name="email" type="email" autocomplete="email" maxlength="254" /></label><label>Property address<input name="address" autocomplete="street-address" maxlength="250" required /></label><label>Number of cameras<input name="cameras" type="number" min="1" max="10000" /></label><label class="plan-requirements">Additional requirements<textarea name="requirements" rows="3" maxlength="1500"></textarea></label></div>
          <label data-plan-property>Property type<select name="property" required><option value="" disabled selected>Select property</option><option value="Home" data-hi="घर">Home</option><option value="Shop" data-hi="दुकान">Shop</option><option value="Office" data-hi="दफ़्तर">Office</option><option value="Warehouse" data-hi="गोदाम">Warehouse</option><option value="Other" data-hi="अन्य">Other</option></select></label>
          <label class="vrk-consent"><input name="consent" type="checkbox" required /><span><span data-plan-consent>I agree that VRK may contact me about this enquiry.</span> <a class="plan-privacy-link" href="/privacy-policy.html">Privacy information</a>.</span></label>
          <p class="plan-modal-status" id="plan-modal-status" aria-live="polite"></p>
          <div class="plan-modal-actions"><button type="submit" class="plan-modal-submit">Submit Enquiry</button><a class="plan-whatsapp-button" id="plan-whatsapp" href="https://wa.me/917014438908" target="_blank" rel="noopener noreferrer">WhatsApp Enquiry</a></div>
        </form>
      </div>
    </div>
    <a class="whatsapp" href="https://wa.me/917014438908?text=Hello%2C%20I%20would%20like%20to%20enquire%20about%20VRK%20security%20services." target="_blank" rel="noopener noreferrer" aria-label="Contact VRK on WhatsApp">${whatsappIcon}</a>
    `;
