import { createElement } from 'react';

export function DocPreview({ html, height }: { html: string; height: number }) {
  return createElement('iframe', {
    srcDoc: html,
    sandbox: '',
    title: 'Preview',
    style: { width: '100%', height, border: 0, background: 'transparent' },
  });
}
