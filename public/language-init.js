(() => {
  let language = 'hi';
  try {
    language = localStorage.getItem('vrk-language') === 'en' ? 'en' : 'hi';
  } catch {
    // Hindi is the first-visit and storage-unavailable default.
  }
  document.documentElement.lang = language;
  document.documentElement.dataset.language = language;
})();
