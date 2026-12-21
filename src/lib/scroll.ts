// Scroll an element into view below the page's sticky bars (header plus the
// search/chip rows). A plain scrollIntoView parks the element at viewport
// top, hidden behind them; measuring the visible sticky stack keeps the
// target head — and its timeline dot — in view.
export function scrollToTarget(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  let stickyBottom = 0;
  for (const s of document.querySelectorAll<HTMLElement>('.top, .sticky')) {
    const r = s.getBoundingClientRect();
    if (r.height > 0 && r.bottom > stickyBottom) stickyBottom = r.bottom;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - stickyBottom - 10;
  window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
}