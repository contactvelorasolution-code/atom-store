// Apply the saved appearance before rendering; contains no application data.
(() => {
  let saved;
  try { saved = localStorage.getItem('atom-appearance'); } catch {}
  const theme = ['light','dark'].includes(saved) ? saved : (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#121813' : '#172019');
})();
