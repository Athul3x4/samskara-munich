// Footer — verbatim port of the legacy <footer> block (index.html line 588)
// with the render() bindings for the about/contact/impressum links and credit.

import { useApp } from '../state/app';

export function Footer() {
  const { t, view } = useApp();
  // The directory credit belongs to the Guide and Directory content only.
  const showCredit = view === 'guide' || view === 'directory';
  return (
    <footer>
      <div className="wrap">
        <p className="flinks">
          <a id="fAbout" href="#about">{t ? t.pages.about[0] : ''}</a>
          <a id="fContact" href="#contact">{t ? t.contact.title : ''}</a>
          <a id="fImp" href="https://samskara-germany.de/impressum/" target="_blank" rel="noopener">
            {t ? t.contact.impressum : ''}
          </a>
        </p>
        {showCredit && <p id="credit">{t ? t.credit : ''}</p>}
        <p className="copy">© Samskara Germany e.V.</p>
      </div>
    </footer>
  );
}