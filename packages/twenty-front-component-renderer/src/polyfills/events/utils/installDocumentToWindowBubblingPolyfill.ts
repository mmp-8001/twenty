import { isAncestorOrSelfOfNode } from '@/polyfills/dom/utils/isAncestorOrSelfOfNode';

// remote-dom stops bubbling at the document; libraries such as base-ui release presses from a
// window pointerup listener. Capture-phase window listeners still do not run.
export const installDocumentToWindowBubblingPolyfill = ({
  nodePrototype,
  documentTarget,
  windowTarget,
}: {
  nodePrototype: object;
  documentTarget: object;
  windowTarget: object;
}): void => {
  const dispatchEventWithinDocument = (nodePrototype as EventTarget)
    .dispatchEvent;

  Object.defineProperty(nodePrototype, 'dispatchEvent', {
    value: function (this: EventTarget, event: Event): boolean {
      const result = dispatchEventWithinDocument.call(this, event);

      if (
        !event.bubbles ||
        event.cancelBubble ||
        !isAncestorOrSelfOfNode(documentTarget, this)
      ) {
        return result;
      }

      const { target, srcElement } = event;

      (windowTarget as EventTarget).dispatchEvent(event);
      Object.assign(event, { target, srcElement });

      return !event.defaultPrevented;
    },
    configurable: true,
    writable: true,
  });
};
