class BrandIntro {
  constructor({ duration = 3000, exitAt = 2500 } = {}) {
    this.overlay = document.getElementById('brand-intro');
    this.skipButton = document.getElementById('intro-skip');
    this.duration = duration;
    this.exitAt = exitAt;
    this.timers = [];
    this.finished = false;
    this.previousOverflow = '';
    this.previousScrollBehavior = '';
    this.previousFocus = null;
    this.onSkip = () => this.finish(true);
    this.onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.finish(true);
      } else if (event.key === 'Tab' && this.overlay?.contains(document.activeElement)) {
        event.preventDefault();
        this.skipButton?.focus({ preventScroll: true });
      }
    };

    if (!this.overlay || !document.documentElement.classList.contains('vrk-intro-pending')) {
      this.hide();
      return;
    }

    try {
      // Mark the tab immediately so a refresh during the animation will not replay it.
      sessionStorage.setItem('vrk-brand-intro-seen', '1');
      this.previousFocus = document.activeElement;
      this.previousOverflow = document.body.style.overflow;
      this.previousScrollBehavior = document.documentElement.style.scrollBehavior;
      document.body.style.overflow = 'hidden';
      document.documentElement.style.scrollBehavior = 'auto';
      this.overlay.setAttribute('aria-hidden', 'false');
      this.overlay.classList.add('is-running');
      document.documentElement.classList.remove('vrk-intro-pending');
      document.documentElement.classList.add('vrk-intro-active');
      this.buildStaggeredName('VIRTUAL RAKSHA KAVACH');
      this.skipButton?.addEventListener('click', this.onSkip, { once: true });
      document.addEventListener('keydown', this.onKeyDown);
      this.skipButton?.focus({ preventScroll: true });

      // The fallback is registered before other work so any later exception still unlocks the page.
      this.timers.push(window.setTimeout(() => this.finish(false), this.duration + 350));
      this.timers.push(window.setTimeout(() => this.beginExit(), this.exitAt));
      this.timers.push(window.setTimeout(() => this.finish(false), this.duration));
    } catch {
      this.finish(true);
    }
  }

  buildStaggeredName(name) {
    const target = this.overlay?.querySelector('.intro-brand-name');
    if (!target) return;
    target.replaceChildren();
    let index = 0;
    for (const [wordIndex, word] of name.split(' ').entries()) {
      if (wordIndex) target.append(document.createTextNode(' '));
      const wordElement = document.createElement('span');
      wordElement.className = 'intro-word';
      wordElement.setAttribute('aria-hidden', 'true');
      for (const character of word) {
        const letter = document.createElement('span');
        letter.className = 'intro-letter';
        letter.textContent = character;
        letter.style.setProperty('--letter-delay', `${1.95 + index * 0.008}s`);
        wordElement.append(letter);
        index += 1;
      }
      target.append(wordElement);
    }
    target.setAttribute('role', 'img');
    target.setAttribute('aria-label', name);
  }

  beginExit() {
    if (this.finished || !this.overlay) return;
    document.documentElement.classList.add('vrk-intro-home-enter');
    this.overlay.classList.add('is-exiting');
  }

  finish(skipped) {
    if (this.finished) return;
    this.finished = true;
    try { sessionStorage.setItem('vrk-brand-intro-seen', '1'); } catch {}
    for (const timer of this.timers) window.clearTimeout(timer);
    this.timers = [];
    this.skipButton?.removeEventListener('click', this.onSkip);
    document.removeEventListener('keydown', this.onKeyDown);
    document.body.style.overflow = this.previousOverflow;
    document.documentElement.style.scrollBehavior = this.previousScrollBehavior;
    document.documentElement.classList.remove('vrk-intro-pending', 'vrk-intro-active');
    document.documentElement.classList.add('vrk-intro-home-enter');
    if (this.overlay) {
      this.overlay.setAttribute('aria-hidden', 'true');
      this.overlay.classList.add('is-finished');
      this.overlay.hidden = true;
    }
    if (this.previousFocus instanceof HTMLElement && this.previousFocus.isConnected) {
      this.previousFocus.focus({ preventScroll: true });
    }
    void skipped;
  }

  hide() {
    if (this.overlay) {
      this.overlay.setAttribute('aria-hidden', 'true');
      this.overlay.hidden = true;
    }
    document.documentElement.classList.add('vrk-intro-home-enter');
  }
}

try {
  window.vrkBrandIntro = new BrandIntro();
} catch {
  const overlay = document.getElementById('brand-intro');
  overlay?.setAttribute('aria-hidden', 'true');
  if (overlay) overlay.hidden = true;
  document.documentElement.classList.remove('vrk-intro-pending', 'vrk-intro-active');
  document.documentElement.classList.add('vrk-intro-home-enter');
  document.body.style.overflow = '';
}
