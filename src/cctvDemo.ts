const demoDirectory = '/videos/cctv-demo';
const cameras = [
  { id: '01', name: 'Shop entrance', file: 'shop-entry' },
  { id: '02', name: 'Property perimeter', file: 'property-perimeter' },
  { id: '03', name: 'Office lobby', file: 'office-lobby' },
  { id: '04', name: 'Warehouse storage', file: 'warehouse-storage' },
];

export const cctvConsoleMarkup = `
  <div class="console cctv-demo reveal" aria-label="Security operations demonstration" lang="en">
    <div class="cctv-console-heading">
      <div><span class="cctv-console-brand">VRK / Security Operations</span><span class="cctv-console-mode">Recorded demo</span></div>
      <button type="button" data-cctv-toggle>Pause previews</button>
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
            <span class="cctv-camera-badge">DEMO FOOTAGE</span>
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
          <li><time>00:00:00</time> Sample channels configured</li>
        </ul>
      </div>
    </div>
  </div>`;

const formatClock = (seconds: number) =>
  [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((part) => String(part).padStart(2, '0')).join(':');

export function setupCctvDemo(root: ParentNode) {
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

  const shouldPlay = () => visible && !document.hidden && !manuallyPaused && !blocked;
  const updateClock = () => {
    const seconds = Math.floor((elapsedMs + (startedAt === null ? 0 : performance.now() - startedAt)) / 1000);
    const time = formatClock(seconds);
    if (time === lastTime) return;
    lastTime = time;
    clocks.forEach((clock) => { clock.textContent = time; });

    const eventNumber = Math.floor(seconds / 12);
    const camera = cameras[(eventNumber - 1) % cameras.length];
    if (camera && eventNumber > lastEvent) {
      lastEvent = eventNumber;
      const entry = document.createElement('li');
      const timestamp = document.createElement('time');
      timestamp.textContent = time;
      entry.append(timestamp, ` Motion simulation · CAM ${camera.id}`);
      timeline.prepend(entry);
      if (timeline.children.length > 3) timeline.lastElementChild?.remove();
    }
    notice.textContent = camera && seconds % 12 < 4
      ? `Simulated motion · CAM ${camera.id}`
      : 'No simulated motion';
  };

  const updateStatus = () => {
    const requested = shouldPlay();
    const running = requested && playing.size === videos.length;
    panel.classList.toggle('is-playing', running);
    toggle.textContent = manuallyPaused || blocked ? 'Play previews' : 'Pause previews';
    status.textContent = blocked ? 'Tap Play previews to start'
      : !requested ? 'Preview paused'
      : videos.some((video) => video.error) ? 'Some previews unavailable'
      : running ? 'Simulated monitoring' : 'Loading demo footage…';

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

  return () => {
    observer.disconnect();
    events.abort();
    window.clearInterval(timer);
    videos.forEach((video) => video.pause());
  };
}
