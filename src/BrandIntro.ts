class BrandIntro {
  private overlay: HTMLElement | null;
  private skipButton: HTMLButtonElement | null;
  private timers: number[] = [];
  private previousOverflow = '';
  private previousScrollBehavior = '';
  private previousFocus: Element | null = null;
  private finished = false;

  constructor() {
    this.overlay = document.getElementById('brand-intro');
    this.skipButton = document.getElementById('intro-skip') as HTMLButtonElement | null;
  }

  start = (): (() => void) => {
    if (!this.overlay || !document.documentElement.classList.contains('vrk-intro-pending')) {
      this.hide();
      return () => undefined;
    }

    try {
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
      this.skipButton?.addEventListener('click', this.finish);
      document.addEventListener('keydown', this.onKeyDown);
      this.skipButton?.focus({ preventScroll: true });
      this.timers.push(window.setTimeout(this.beginExit, 2500));
      this.timers.push(window.setTimeout(() => this.finish(), 3000));
      this.timers.push(window.setTimeout(() => this.finish(), 3350));
    } catch {
      this.finish();
    }
    return () => this.finish();
  };

  private buildStaggeredName(name: string) {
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

  private beginExit = () => {
    if (this.finished || !this.overlay) return;
    document.documentElement.classList.add('vrk-intro-home-enter');
    this.overlay.classList.add('is-exiting');
  };

  private onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.finish();
    } else if (event.key === 'Tab' && this.overlay?.contains(document.activeElement)) {
      event.preventDefault();
      this.skipButton?.focus({ preventScroll: true });
    }
  };

  private finish = () => {
    if (this.finished) return;
    this.finished = true;
    try { sessionStorage.setItem('vrk-brand-intro-seen', '1'); } catch { /* Continue without storage. */ }
    this.timers.forEach(window.clearTimeout);
    this.timers = [];
    this.skipButton?.removeEventListener('click', this.finish);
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
  };

  private hide() {
    if (this.overlay) {
      this.overlay.setAttribute('aria-hidden', 'true');
      this.overlay.hidden = true;
    }
    document.documentElement.classList.add('vrk-intro-home-enter');
  }
}

export function startBrandIntro(): () => void {
  try {
    return new BrandIntro().start();
  } catch {
    const overlay = document.getElementById('brand-intro');
    overlay?.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.hidden = true;
    document.documentElement.classList.remove('vrk-intro-pending', 'vrk-intro-active');
    document.documentElement.classList.add('vrk-intro-home-enter');
    document.body.style.overflow = '';
    return () => undefined;
  }
}
