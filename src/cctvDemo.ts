import type { Language } from './i18n';

const directory = '/videos/cctv-demo';
const recordingVersion = '20261216-clear';
const cameras = [
  { id: '01', name: 'Shop Interior', file: 'CAM-01-Shop-Interior' },
  { id: '02', name: 'Shop Exterior', file: 'CAM-02-Shop-Exterior' },
  { id: '03', name: 'Entrance', file: 'CAM-03-Entrance' },
  { id: '04', name: 'Corridor', file: 'CAM-04-Corridor' },
];

const copy = {
  en: { loadError: 'Some recordings couldn’t load.', blocked: 'Select Play recordings to start.' },
  hi: { loadError: 'कुछ रिकॉर्डिंग खुल नहीं पाईं।', blocked: 'रिकॉर्डिंग चलाने के लिए Play recordings दबाएँ।' },
};

export const cctvConsoleMarkup = `
  <div class="console cctv-demo reveal" aria-label="Recorded CCTV showcase">
    <div class="cctv-console-heading" lang="en">
      <span class="cctv-console-brand">VRK / CCTV Showcase</span>
      <button type="button" data-cctv-toggle>Pause recordings</button>
    </div>
    <div class="cctv-feeds">
      ${cameras.map(({ id, name, file }) => {
        const title = `CAM ${id} · ${name}`;
        return `
          <div class="cctv-camera">
              <button class="cctv-camera-trigger" type="button" data-cctv-open aria-label="View ${title}" aria-haspopup="dialog" lang="en">
                <span class="cctv-camera-screen">
                  <video muted loop playsinline preload="none" disablepictureinpicture aria-hidden="true"
                    data-src="${directory}/${file}.mp4?v=${recordingVersion}" data-poster="${directory}/${file}.jpg?v=${recordingVersion}"></video>
                </span>
                <span class="cctv-camera-caption">${title}</span>
                <span class="cctv-camera-badge">RECORDED CCTV</span>
              </button>
          </div>`;
      }).join('')}
    </div>
    <p class="cctv-feedback" data-cctv-feedback role="status" hidden></p>
    <dialog class="cctv-preview" aria-labelledby="cctv-preview-title" lang="en">
      <div class="cctv-preview-content">
        <div class="cctv-preview-toolbar">
          <div><h3 id="cctv-preview-title"></h3><span class="cctv-camera-badge">RECORDED CCTV</span></div>
          <div class="cctv-preview-actions">
            <button type="button" data-cctv-toggle>Pause recordings</button>
            <button type="button" data-cctv-fullscreen>Fullscreen</button>
            <button type="button" data-cctv-close autofocus>Close preview</button>
          </div>
        </div>
        <div class="cctv-preview-media"></div>
      </div>
    </dialog>
  </div>`;

export function setupCctvDemo(root: ParentNode, initialLanguage: Language) {
  const panel = root.querySelector<HTMLElement>('.cctv-demo');
  const section = panel?.closest('.showcase');
  const feedback = panel?.querySelector<HTMLElement>('[data-cctv-feedback]');
  const preview = panel?.querySelector<HTMLDialogElement>('.cctv-preview');
  const previewContent = preview?.querySelector<HTMLElement>('.cctv-preview-content');
  const previewMedia = preview?.querySelector<HTMLElement>('.cctv-preview-media');
  const previewTitle = preview?.querySelector<HTMLElement>('h3');
  const fullscreen = preview?.querySelector<HTMLButtonElement>('[data-cctv-fullscreen]');
  if (!panel || !section || !feedback || !preview || !previewContent || !previewMedia || !previewTitle || !fullscreen) return;

  const videos = Array.from(panel.querySelectorAll('video'));
  const toggles = panel.querySelectorAll<HTMLButtonElement>('[data-cctv-toggle]');
  const events = new AbortController();
  const listener = { signal: events.signal };
  let language = initialLanguage;
  let visible = false;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let blocked = false;
  let selection: { trigger: HTMLButtonElement; video: HTMLVideoElement; screen: HTMLElement } | undefined;

  const shouldPlay = () => (visible || preview.open) && !document.hidden && !paused && !blocked;
  const updateFeedback = () => {
    const message = blocked ? copy[language].blocked : videos.some(video => video.error) ? copy[language].loadError : '';
    feedback.hidden = !message;
    feedback.textContent = message;
    toggles.forEach(toggle => { toggle.textContent = paused || blocked ? 'Play recordings' : 'Pause recordings'; });
  };
  const syncPlayback = () => {
    for (const video of videos) {
      if (visible || preview.open) {
        if (!video.hasAttribute('poster')) video.poster = video.dataset.poster!;
      }
      if (!shouldPlay()) {
        video.pause();
        continue;
      }
      if (!video.hasAttribute('src')) video.src = video.dataset.src!;
      video.playbackRate = 1;
      video.muted = true;
      void video.play().catch((error: unknown) => {
        if (shouldPlay() && error instanceof DOMException && error.name === 'NotAllowedError') {
          blocked = true;
          syncPlayback();
        }
      });
    }
    updateFeedback();
  };

  for (const video of videos) {
    video.addEventListener('playing', () => { if (!shouldPlay()) video.pause(); }, listener);
    video.addEventListener('error', updateFeedback, listener);
  }
  const togglePlayback = () => {
    paused = !(paused || blocked);
    blocked = false;
    syncPlayback();
  };
  toggles.forEach(toggle => toggle.addEventListener('click', togglePlayback, listener));
  document.addEventListener('visibilitychange', syncPlayback, listener);

  panel.querySelectorAll<HTMLButtonElement>('[data-cctv-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const screen = trigger.querySelector<HTMLElement>('.cctv-camera-screen');
      const video = screen?.querySelector('video');
      if (!screen || !video || preview.open) return;
      panel.querySelector('.is-selected')?.classList.remove('is-selected');
      trigger.closest('.cctv-camera')?.classList.add('is-selected');
      selection = { trigger, video, screen };
      previewTitle.textContent = trigger.querySelector('.cctv-camera-caption')?.textContent ?? '';
      preview.showModal();
      previewMedia.append(video);
      if (blocked) blocked = false;
      syncPlayback();
    }, listener);
  });
  const restoreVideo = () => {
    if (!selection) return;
    if (document.fullscreenElement === previewContent) void document.exitFullscreen().catch(() => {});
    preview.classList.remove('is-expanded');
    fullscreen.textContent = 'Fullscreen';
    selection.screen.append(selection.video);
    selection.trigger.focus({ preventScroll: true });
    selection = undefined;
    syncPlayback();
  };
  preview.querySelector('[data-cctv-close]')?.addEventListener('click', () => preview.close(), listener);
  preview.addEventListener('close', restoreVideo, listener);

  fullscreen.addEventListener('click', () => {
    if (preview.classList.contains('is-expanded')) {
      preview.classList.remove('is-expanded');
      fullscreen.textContent = 'Fullscreen';
      if (document.fullscreenElement === previewContent) void document.exitFullscreen().catch(() => {});
      return;
    }
    preview.classList.add('is-expanded');
    fullscreen.textContent = 'Exit fullscreen';
    if (document.fullscreenEnabled && previewContent.requestFullscreen) {
      void previewContent.requestFullscreen().catch(() => {});
    }
  }, listener);

  const observer = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    syncPlayback();
  });
  observer.observe(section);

  const setLanguage = (next: Language) => {
    language = next;
    updateFeedback();
  };
  setLanguage(initialLanguage);

  return {
    setLanguage,
    dispose() {
      observer.disconnect();
      events.abort();
      if (preview.open) preview.close();
      videos.forEach(video => video.pause());
    },
  };
}
