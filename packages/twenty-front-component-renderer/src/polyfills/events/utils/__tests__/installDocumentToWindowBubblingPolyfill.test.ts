import { Window } from '@remote-dom/polyfill';

import { installDocumentToWindowBubblingPolyfill } from '../installDocumentToWindowBubblingPolyfill';

const createPolyfillDocument = () => {
  const polyfillWindow = new Window();

  installDocumentToWindowBubblingPolyfill({
    nodePrototype: polyfillWindow.Node.prototype,
    documentTarget: polyfillWindow.document,
    windowTarget: polyfillWindow,
  });

  const button = polyfillWindow.document.createElement('button');

  polyfillWindow.document.body.append(button);

  return { polyfillWindow, button };
};

describe('installDocumentToWindowBubblingPolyfill', () => {
  it('delivers a bubbling event to window listeners after the document, keeping its target', () => {
    const { polyfillWindow, button } = createPolyfillDocument();
    const order: string[] = [];
    let windowTarget: unknown;

    polyfillWindow.document.addEventListener('pointerup', () =>
      order.push('document'),
    );
    polyfillWindow.addEventListener('pointerup', (event) => {
      order.push('window');
      windowTarget = event.target;
    });

    const event = new polyfillWindow.Event('pointerup', { bubbles: true });

    button.dispatchEvent(event);

    expect(order).toEqual(['document', 'window']);
    expect(windowTarget).toBe(polyfillWindow);
    expect(event.target).toBe(button);
  });

  it('returns false only when a window listener cancels the event', () => {
    const { polyfillWindow, button } = createPolyfillDocument();

    polyfillWindow.addEventListener('keydown', (event) =>
      event.preventDefault(),
    );

    expect(
      button.dispatchEvent(
        new polyfillWindow.Event('keydown', {
          bubbles: true,
          cancelable: true,
        }),
      ),
    ).toBe(false);
    expect(
      button.dispatchEvent(
        new polyfillWindow.Event('pointerup', { bubbles: true }),
      ),
    ).toBe(true);
  });

  it('skips window for non-bubbling, stopped, or detached events', () => {
    const { polyfillWindow, button } = createPolyfillDocument();
    const windowListener = jest.fn();
    const detached = polyfillWindow.document.createElement('div');

    polyfillWindow.addEventListener('pointerup', windowListener);
    button.addEventListener('click', (event) => event.stopPropagation());
    polyfillWindow.addEventListener('click', windowListener);

    button.dispatchEvent(new polyfillWindow.Event('pointerup'));
    button.dispatchEvent(new polyfillWindow.Event('click', { bubbles: true }));
    detached.dispatchEvent(
      new polyfillWindow.Event('pointerup', { bubbles: true }),
    );

    expect(windowListener).not.toHaveBeenCalled();
  });
});
