import { createElement } from 'react';

// The page is always 612 points wide, so scale it to fit like the phone preview does.
export function DocPreview({ html, height }: { html: string; height: number }) {
  return createElement('iframe', {
    srcDoc: html,
    sandbox: '',
    title: 'Preview',
    scrolling: 'no',
    style: { width: 612, height: 792, flexShrink: 0, border: 0, background: 'transparent', transform: `scale(${height / 792})`, transformOrigin: '0 0' },
  });
}
