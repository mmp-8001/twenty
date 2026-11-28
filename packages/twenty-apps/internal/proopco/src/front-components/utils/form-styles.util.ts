import { type CSSProperties } from 'react';

export const formStyles: Record<string, CSSProperties> = {
  container: {
    fontFamily: 'var(--t-font-family)',
    fontSize: 'var(--t-font-size-sm)',
    color: 'var(--t-font-color-primary)',
    background: 'var(--t-background-primary)',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    boxSizing: 'border-box',
  },
  body: { flex: 1, padding: 'var(--t-spacing-4)', display: 'flex', flexDirection: 'column', gap: 'var(--t-spacing-3)' },
  title: { margin: 0, fontSize: 'var(--t-font-size-md)', fontWeight: 'var(--t-font-weight-semi-bold)' },
  hint: { color: 'var(--t-font-color-tertiary)', fontSize: 'var(--t-font-size-xs)' },
  footer: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 'var(--t-spacing-2)',
    padding: 'var(--t-spacing-3)',
    borderTop: '1px solid var(--t-border-color-light)',
  },
};
