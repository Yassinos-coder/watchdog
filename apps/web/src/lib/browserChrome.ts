/** Page-level behaviour that CSS cannot express on its own. */
export class BrowserChrome {
  static init(): void {
    BrowserChrome.trackInputModality();
    BrowserChrome.matchThemeColor();
  }

  /**
   * Marks keyboard use on <html> so popups open without animation: an action repeated from the keyboard
   * should feel immediate.
   */
  private static trackInputModality(): void {
    const root = document.documentElement;
    window.addEventListener('keydown', () => root.setAttribute('data-input', 'keyboard'), true);
    window.addEventListener('pointerdown', () => root.removeAttribute('data-input'), true);
  }

  /** The browser's own bars follow the chosen theme, not only the system one. */
  private static matchThemeColor(): void {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) return;
    const apply = (): void =>
      meta.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--background').trim());
    new MutationObserver(apply).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    apply();
  }
}
