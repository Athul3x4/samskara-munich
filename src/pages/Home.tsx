// Home page — verbatim port of the legacy <section id="home"> block
// (index.html lines 456-507) with every render() text binding, the rotating
// photo gallery (renderHomeGal), and the notification enable/test buttons
// (legacy lines 1050-1061, including the exact bilingual status strings).

import { useState } from 'react';
import { useApp } from '../state/app';
import { Gallery } from '../components/Gallery';
import { Icon } from '../components/Icon';
import { LOAD_ERROR_MESSAGE } from '../lib/constants';
import { swReady } from '../lib/sw';

export function Home({ hidden }: { hidden?: boolean }) {
  const { t, status, clubMedia, events, L } = useApp();
  const [notifyStatus, setNotifyStatus] = useState('');

  // renderHomeGal(): every club and event photo, de-duplicated, random start.
  const pics: string[] = [];
  Object.values(clubMedia).forEach((m) => (m.images || []).forEach((u) => pics.push(u)));
  events.forEach((e) => e.img && pics.push(e.img));
  const homePics = [...new Set(pics)];

  const onNotify = async () => {
    if (!('Notification' in window)) {
      setNotifyStatus(L('Notifications are not supported on this browser.', 'ഈ ബ്രൗസറിൽ അറിയിപ്പുകൾ ലഭ്യമല്ല.'));
      return;
    }
    try {
      const r = await Notification.requestPermission();
      setNotifyStatus(
        r === 'granted'
          ? L('Alerts are on.', 'അറിയിപ്പുകൾ ഓണാണ്.')
          : r === 'denied'
            ? L(
                'Alerts are blocked. Allow notifications for this site in your browser settings.',
                'അറിയിപ്പുകൾ തടഞ്ഞിരിക്കുന്നു. ബ്രൗസർ ക്രമീകരണങ്ങളിൽ അനുവദിക്കുക.',
              )
            : L('Alerts were not enabled.', 'അറിയിപ്പുകൾ ഓണാക്കിയില്ല.'),
      );
    } catch {
      setNotifyStatus(L('Permission request failed.', 'അനുമതി അഭ്യർത്ഥന പരാജയപ്പെട്ടു.'));
    }
  };

  const onTest = async () => {
    try {
      const reg = await swReady;
      if (!reg || Notification.permission !== 'granted') throw new Error('not ready');
      await reg.showNotification('Samskara Germany e.V.', {
        body: t ? t.homeTitle : '',
        icon: 'icon-192.png',
      });
      setNotifyStatus(L('Test notification sent.', 'പരീക്ഷണ അറിയിപ്പ് അയച്ചു.'));
    } catch {
      setNotifyStatus(L('Enable notifications first.', 'ആദ്യം അനുമതി നൽകുക.'));
    }
  };

  return (
    <section className="page" id="home" hidden={hidden}>
      <Gallery id="homeGal" list={homePics} random className="homegal" />
      <div className="wrap">
        <div className="hero">
          <div id="heroBg" className="hero-bg" aria-hidden="true">
            <img src="logo-mark.svg" alt="" />
          </div>
          <div className="accent"></div>
          <h1 id="homeTitle">{t ? t.homeTitle : ''}</h1>
          <p id="tagline" className="tagline">{t ? t.tagline : ''}</p>
          <p id="homeIntro" className="lead">{status === 'error' ? LOAD_ERROR_MESSAGE : t ? t.homeIntro : ''}</p>
          <div className="heroact">
            <a id="joinHero" className="btn primary" href="#join">
              <Icon name="join" />
              <span>{t ? t.join.heroCta : ''}</span>
            </a>
          </div>
          <a id="visit" className="visit" href="https://samskara-germany.de/" target="_blank" rel="noopener">
            <span>{t ? t.visit : ''}</span>
            <svg className="i" style={{ width: 16, height: 16 }}>
              <use href="#i-ext" />
            </svg>
          </a>
        </div>

        <div className="tiles">
          <a className="card tile" href="#guide">
            <span className="badge-ico t-green">
              <Icon name="book" />
            </span>
            <span>
              <h2 id="guideTileTitle">{t ? t.tabs[1] : ''}</h2>
              <p id="guideTileText">{t ? t.guideTileText : ''}</p>
            </span>
            <svg className="i arrow">
              <use href="#i-arrow" />
            </svg>
          </a>
          <a className="card tile" href="#directory">
            <span className="badge-ico t-gold">
              <Icon name="list" />
            </span>
            <span>
              <h2 id="dirTileTitle">{t ? t.tabsShort[2] : ''}</h2>
              <p id="dirTileText">{t ? t.dirTileText : ''}</p>
            </span>
            <svg className="i arrow">
              <use href="#i-arrow" />
            </svg>
          </a>
        </div>

        <p id="emergency" className="label">{t ? t.emergency : ''}</p>
        <div className="sos">
          <a className="card" href="tel:112">
            <span className="num">112</span>
            <span id="e112">{t ? t.emergency112 : ''}</span>
          </a>
          <a className="card" href="tel:116117">
            <span className="num">116117</span>
            <span id="e116">{t ? t.emergency116 : ''}</span>
          </a>
        </div>

        <p id="alertsLabel" className="label">{t ? t.alertsTitle : ''}</p>
        <div className="card alerts">
          <div className="head">
            <span className="badge-ico t-gold">
              <Icon name="bell" />
            </span>
            <div>
              <strong id="alertsTitle">{t ? t.alertsTitle : ''}</strong>
              <p id="alertsText">{t ? t.alertsText : ''}</p>
            </div>
          </div>
          <div className="btns">
            <button type="button" id="notify" className="btn primary" onClick={onNotify}>
              {t ? t.alert : ''}
            </button>
            <button type="button" id="test" className="btn ghost" onClick={onTest}>
              {t ? t.test : ''}
            </button>
          </div>
          <p id="status" className="status" role="status" aria-live="polite">
            {notifyStatus}
          </p>
        </div>

        <p id="soonLabel" className="label">{t ? t.soonTitle : ''}</p>
        <div className="card soon">
          <span className="badge-ico t-green">
            <Icon name="spark" />
          </span>
          <div>
            <strong id="soonTitle">{t ? t.soonTitle : ''}</strong>
            <p id="soonText">{t ? t.soonText : ''}</p>
          </div>
        </div>
      </div>
    </section>
  );
}