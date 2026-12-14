export function WorkspaceGlobalStyles() {
  return (
    <style jsx global>{`
      .ws-card {
        transition: border-color 200ms ease, box-shadow 200ms ease, transform 200ms ease;
      }
      .ws-card:hover {
        border-color: var(--mantine-color-default-border);
      }
      .ws-card--clickable:hover {
        border-color: var(--mantine-color-blue-4);
      }
      @media (prefers-reduced-motion: no-preference) {
        .ws-card--clickable:hover {
          box-shadow: var(--shadow-sm);
          transform: translateY(-2px);
        }
      }
      .ws-card--disabled {
        opacity: 0.6;
        pointer-events: none;
      }
      .ws-card-link {
        display: block;
        text-decoration: none;
        color: inherit;
      }
      .ws-card-actions {
        opacity: 0.45;
        transform: translateY(2px);
        transition: opacity 200ms ease, transform 200ms ease;
        border-top: 1px solid var(--border-default);
        padding-top: 10px;
        margin-top: auto;
      }
      .ws-card:hover .ws-card-actions,
      .ws-card:focus-within .ws-card-actions {
        opacity: 1;
        transform: translateY(0);
      }
      .ws-action-icon {
        transition: opacity 180ms ease, background-color 180ms ease, color 180ms ease;
        opacity: 0.7;
      }
      .ws-action-icon:hover {
        opacity: 1;
      }
      [data-mantine-color-scheme="dark"] .ws-card-actions {
        border-top-color: var(--border-default);
      }

      .sso-toggle-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 10px 12px;
        border-radius: 8px;
        background: var(--bg-surface);
        border: 1px solid var(--border-default);
        cursor: pointer;
        margin-bottom: 8px;
        appearance: none;
        font-family: inherit;
        font-size: inherit;
        outline: none;
        width: 100%;
        text-align: left;
        transition: background 420ms cubic-bezier(0.22, 1, 0.36, 1) 40ms,
                    border-color 420ms cubic-bezier(0.22, 1, 0.36, 1) 40ms,
                    opacity 200ms ease;
      }
      .sso-toggle-row--on {
        background: var(--color-brand-50);
        border-color: var(--color-brand-200);
      }
      .sso-toggle-row:focus-visible {
        outline: 2px solid var(--border-focus);
        outline-offset: 1px;
      }
      @media (prefers-reduced-motion: no-preference) {
        .sso-toggle-row:not([style*="pointer-events: none"]):active {
          transform: scale(0.988);
        }
      }

      .sso-status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
        background: var(--border-strong);
        box-shadow: none;
        transition: background 320ms cubic-bezier(0.22, 1, 0.36, 1) 60ms,
                    box-shadow 320ms cubic-bezier(0.22, 1, 0.36, 1) 60ms;
      }
      .sso-status-dot--on {
        background: var(--color-status-success);
        box-shadow: 0 0 0 2.5px var(--color-status-success-bg);
      }

      .sso-toggle-label {
        color: var(--text-muted);
        transition: color 360ms cubic-bezier(0.22, 1, 0.36, 1) 30ms;
      }
      .sso-toggle-row--on .sso-toggle-label {
        color: var(--color-brand-600);
      }

      .sso-track {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        width: 40px;
        height: 22px;
        border-radius: 11px;
        background: var(--border-strong);
        transition: background 320ms cubic-bezier(0.22, 1, 0.36, 1) 25ms;
        position: relative;
      }
      .sso-track--on {
        background: var(--color-brand-500);
      }

      .sso-thumb {
        position: absolute;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background: var(--bg-surface);
        left: 3px;
        transform: translateX(0px);
        transition: transform 380ms cubic-bezier(0.34, 1.18, 0.64, 1);
        box-shadow: 0 1px 4px rgb(var(--color-black-rgb) / 0.22);
        will-change: transform;
      }
      .sso-thumb--on {
        transform: translateX(18px);
      }
    `}</style>
  );
}
