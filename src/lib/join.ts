// The legacy mailto fallback for the join form (index.html lines 1021-1027),
// ported verbatim. The English bundle is always used for the email body,
// exactly like the original openJoinEmail().

import type { JoinData, Ui } from '../types';

export function joinEmailHref(d: JoinData, ui: { en: Ui }): string {
  const en = ui.en.join;
  const lines = [
    en.first + ': ' + d.firstName,
    en.last + ': ' + d.lastName,
    en.email + ': ' + d.email,
    en.wa + ': ' + d.whatsapp,
    en.interests +
      ': ' +
      d.interests
        .map((k) =>
          k.startsWith('club-')
            ? ui.en.pages[k][0]
            : ui.en.join.areas[k].replace(/^\S+\s/, ''),
        )
        .join(', '),
    d.message ? en.msg + ': ' + d.message : '',
    '',
    'Consent to be contacted about membership: yes',
    'Sent from the Samskara app (' + d.language + ')',
  ];
  return (
    'mailto:samskara.germany@gmail.com?subject=' +
    encodeURIComponent('Join Samskara: ' + d.firstName + ' ' + d.lastName) +
    '&body=' +
    encodeURIComponent(lines.filter((l, i) => l || i > 5).join('\n'))
  );
}