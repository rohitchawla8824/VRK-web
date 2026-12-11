import type { Language } from './i18n';

const demoDirectory = '/videos/cctv-demo';
const cameras = [
  { id: '01', name: 'Shop entrance', hi: 'दुकान का प्रवेश द्वार', file: 'shop-entry' },
  { id: '02', name: 'Property perimeter', hi: 'जगह के आसपास का क्षेत्र', file: 'property-perimeter' },
  { id: '03', name: 'Office lobby', hi: 'कार्यालय का स्वागत कक्ष', file: 'office-lobby' },
  { id: '04', name: 'Warehouse storage', hi: 'गोदाम में सामान रखने की जगह', file: 'warehouse-storage' },
];

const copy = {
  en: {
    label: 'Security operations demonstration',
    brand: 'VRK / Security Operations',
    recorded: 'Recorded demo',
    monitoring: 'Monitoring status',
    timeline: 'Activity timeline · simulated',
    configured: 'Sample channels configured',
    motionEvent: 'Motion simulation',
    motion: 'Simulated motion',
    noMotion: 'No simulated motion',
    blocked: 'Tap Play previews to start',
    paused: 'Preview paused',
    unavailable: 'Some previews unavailable',
    playing: 'Simulated monitoring',
    loading: 'Loading demo footage…',
  },
  hi: {
    label: 'सुरक्षा निगरानी का नमूना',
    brand: 'VRK / सुरक्षा निगरानी',
    recorded: 'रिकॉर्ड किया गया नमूना',
    monitoring: 'निगरानी की स्थिति',
    timeline: 'नमूने में हुई गतिविधियाँ',
    configured: 'नमूने के कैमरे तैयार हैं',
    motionEvent: 'गतिविधि का नमूना',
    motion: 'नमूने में गतिविधि दिखी',
    noMotion: 'नमूने में कोई गतिविधि नहीं',
    blocked: 'वीडियो चलाने के लिए Play previews दबाएँ',
    paused: 'नमूना रुका हुआ है',
    unavailable: 'कुछ वीडियो उपलब्ध नहीं हैं',
    playing: 'निगरानी का नमूना चल रहा है',
    loading: 'नमूने के वीडियो खुल रहे हैं…',
  },
};

export const cctvConsoleMarkup = `
  <div class="console cctv-demo reveal" aria-label="Security operations demonstration" lang="en">
    <div class="cctv-console-heading">
      <div><span class="cctv-console-brand">VRK / Security Operations</span><span class="cctv-console-mode">Recorded demo</span></div>
      <button type="button" data-cctv-toggle lang="en">Pause previews</button>
    </div>
    <div class="cctv-feeds">
      ${cameras.map(({ id, name, file }) => `
        <figure class="cctv-camera">
          <div class="cctv-camera-screen">
            <video autoplay muted loop playsinline preload="none" aria-hidden="true"
              data-src="${demoDirectory}/${file}.mp4" data-poster="${demoDirectory}/${file}.jpg"></video>
            <div class="cctv-camera-hud">
              <span><i aria-hidden="true"></i> CAM ${id}</span>
              <time data-cctv-clock>00:00:00</time>
            </div>
            <span class="cctv-camera-badge" lang="en">DEMO FOOTAGE</span>
          </div>
          <figcaption>${name}</figcaption>
        </figure>
      `).join('')}
    </div>
    <div class="cctv-console-data">
      <div>
        <span class="cctv-data-label">Monitoring status</span>
        <p data-cctv-status>Preview paused</p>
        <p class="cctv-notice" data-cctv-notification>No simulated motion</p>
      </div>
      <div>
        <span class="cctv-data-label">Activity timeline · simulated</span>
        <ul data-cctv-events>
          <li><time>00:00:00</time> <span data-cctv-event="">Sample channels configured</span></li>
        </ul>
      </div>
    </div>
  </div>`;

const formatClock = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, '0')).join(':');

export function setupCctvDemo(root: ParentNode, initialLanguage: Language) {
  const panel = root.querySelector<HTMLElement>('.cctv-demo');
  if (!panel) return;

  const videos = Array.from(panel.querySelectorAll('video'));
  const clocks = panel.querySelectorAll<HTMLTimeElement>('[data-cctv-clock]');
  const toggle = panel.querySelector<HTMLButtonElement>('[data-cctv-toggle]');
  const status = panel.querySelector<HTMLElement>('[data-cctv-status]');
  const notice = panel.querySelector<HTMLElement>('[data-cctv-notification]');
  const timeline = panel.querySelector<HTMLUListElement>('[data-cctv-events]');
  if (!videos.length || !toggle || !status || !notice || !timeline) return;
  const playing = new Set<HTMLVideoElement>();
  const events = new AbortController();
  const listenerOptions = { signal: events.signal };
  let visible = false;
  let manuallyPaused = false;
  let blocked = false;
  let elapsedMs = 0;
  let startedAt: number | null = null;
  let timer: number | undefined;
  let lastTime = '';
  let lastEvent = 0;
  let language = initialLanguage;

  const shouldPlay = () => visible && !document.hidden && !manuallyPaused && !blocked;
  const eventLabel = (camera: string) => camera ? `${copy[language].motionEvent} · CAM ${camera}` : copy[language].configured;
  const updateClock = (force = false) => {
    const seconds = Math.floor((elapsedMs + (startedAt === null ? 0 : performance.now() - startedAt)) / 1000);
    const time = formatClock(seconds);
    if (time === lastTime && !force) return;
    lastTime = time;
    clocks.forEach((clock) => { clock.textContent = time; });

    const eventNumber = Math.floor(seconds / 12);
    const camera = cameras[(eventNumber - 1) % cameras.length];
    if (camera && eventNumber > lastEvent) {
      lastEvent = eventNumber;
      const entry = document.createElement('li');
      const timestamp = document.createElement('time');
      timestamp.textContent = time;
      const label = document.createElement('span');
      label.dataset.cctvEvent = camera.id;
      label.textContent = eventLabel(camera.id);
      entry.append(timestamp, ' ', label);
      timeline.prepend(entry);
      if (timeline.children.length > 3) timeline.lastElementChild?.remove();
    }
    notice.textContent = camera && seconds % 12 < 4
      ? `${copy[language].motion} · CAM ${camera.id}`
      : copy[language].noMotion;
  };

  const updateStatus = () => {
    const requested = shouldPlay();
    const running = requested && playing.size === videos.length;
    panel.classList.toggle('is-playing', running);
    toggle.textContent = manuallyPaused || blocked ? 'Play previews' : 'Pause previews';
    const text = copy[language];
    status.textContent = blocked ? text.blocked
      : !requested ? text.paused
      : videos.some((video) => video.error) ? text.unavailable
      : running ? text.playing : text.loading;

    if (running && startedAt === null) {
      startedAt = performance.now();
      updateClock();
      timer = window.setInterval(updateClock, 1000);
    } else if (!running && startedAt !== null) {
      elapsedMs += performance.now() - startedAt;
      startedAt = null;
      window.clearInterval(timer);
    }
  };

  const syncPlayback = () => {
    const requested = shouldPlay();
    if (!requested) playing.clear();
    for (const video of videos) {
      if (!requested) {
        video.pause();
        continue;
      }

      if (!video.hasAttribute('src')) {
        video.poster = video.dataset.poster!;
        video.src = video.dataset.src!;
      }
      video.muted = true;
      void video.play().catch((error: unknown) => {
        if (shouldPlay() && error instanceof DOMException && error.name === 'NotAllowedError') {
          blocked = true;
          syncPlayback();
        }
      });
    }
    updateStatus();
  };

  for (const video of videos) {
    video.addEventListener('playing', () => {
      if (!shouldPlay()) {
        video.pause();
        return;
      }
      playing.add(video);
      updateStatus();
    }, listenerOptions);
    for (const type of ['pause', 'waiting', 'error']) {
      video.addEventListener(type, () => {
        playing.delete(video);
        updateStatus();
      }, listenerOptions);
    }
  }
  toggle.addEventListener('click', () => {
    manuallyPaused = !(manuallyPaused || blocked);
    blocked = false;
    syncPlayback();
  }, listenerOptions);
  document.addEventListener('visibilitychange', syncPlayback, listenerOptions);

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    syncPlayback();
  });
  observer.observe(panel);

  const setLanguage = (next: Language) => {
    language = next;
    const text = copy[language];
    panel.lang = next;
    panel.setAttribute('aria-label', text.label);
    const labels = [text.brand, text.recorded, text.monitoring, text.timeline];
    panel.querySelectorAll('.cctv-console-brand, .cctv-console-mode, .cctv-data-label').forEach((label, index) => {
      label.textContent = labels[index];
    });
    panel.querySelectorAll('figcaption').forEach((caption, index) => {
      caption.textContent = language === 'hi' ? cameras[index].hi : cameras[index].name;
    });
    timeline.querySelectorAll<HTMLElement>('[data-cctv-event]').forEach((label) => {
      label.textContent = eventLabel(label.dataset.cctvEvent ?? '');
    });
    updateStatus();
    updateClock(true);
  };
  setLanguage(initialLanguage);

  return {
    setLanguage,
    dispose() {
      observer.disconnect();
      events.abort();
      window.clearInterval(timer);
      videos.forEach((video) => video.pause());
    },
  };
}
