/** Scoped styles for the settings section. Colors come from DSH theme tokens; QR colors are artwork. */
export const styles = String.raw`
.dsh-lan-section {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: 720px;
  min-width: 0;
  gap: 12px;
  color: var(--dsw-alias-label-primary);
  container-type: inline-size;
}
.dsh-lan-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  min-width: 0;
}
.dsh-lan-title {
  margin: 0;
  font-size: 16px;
  line-height: 24px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-badge {
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 18px;
  font-weight: 500;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 11%, transparent);
}
.dsh-lan-badge-error {
  color: var(--dsw-alias-state-error-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent);
}
.dsh-lan-intro {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-card {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  min-width: 0;
  gap: 16px;
  padding: 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-xl);
  background: var(--dsw-alias-settings-card-fill);
}
.dsh-lan-toggle-row {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  min-width: 0;
  gap: 12px;
}
.dsh-lan-toggle {
  display: inline-flex;
  align-items: flex-start;
  min-width: 0;
  gap: 12px;
  cursor: pointer;
}
.dsh-lan-checkbox {
  flex: none;
  inline-size: 18px;
  block-size: 18px;
  margin: 3px 0 0;
  accent-color: var(--dsw-alias-brand-primary);
  cursor: inherit;
}
.dsh-lan-checkbox:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-checkbox:disabled {
  cursor: not-allowed;
}
.dsh-lan-toggle-label {
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-toggle-hint {
  display: block;
  margin: 4px 0 0 30px;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-busy {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 6px;
  margin-inline-start: auto;
  font-size: 12px;
  line-height: 22px;
  color: var(--dsw-alias-label-secondary);
  white-space: nowrap;
}
.dsh-lan-body {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 14px;
}
.dsh-lan-muted {
  margin: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-loading {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 6px 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-spinner {
  flex: none;
  inline-size: 14px;
  block-size: 14px;
  box-sizing: border-box;
  border: 2px solid var(--dsw-alias-border-l2);
  border-top-color: var(--dsw-alias-brand-primary);
  border-radius: 50%;
  animation: dsh-lan-spin 0.9s linear infinite;
}
@keyframes dsh-lan-spin {
  to { transform: rotate(360deg); }
}
.dsh-lan-alert {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 45%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.dsh-lan-alert-title {
  color: var(--dsw-alias-state-error-primary);
  font-weight: 500;
}
.dsh-lan-details {
  margin-top: 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-lan-details > summary {
  cursor: pointer;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-details > summary:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-caution {
  margin: 0;
  padding: 10px 12px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
  border-radius: var(--dsw-radius-lg);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 8%, transparent);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  overflow-wrap: anywhere;
}
.dsh-lan-detail {
  display: block;
  margin-top: 2px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-lan-retry {
  align-self: flex-start;
  height: 28px;
  margin-top: 8px;
  padding: 0 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: 8px;
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
  line-height: 20px;
  cursor: pointer;
}
.dsh-lan-retry:hover {
  background: var(--dsw-alias-bg-layer-2);
}
.dsh-lan-retry:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-select {
  box-sizing: border-box;
  width: 100%;
  max-width: 280px;
  height: 32px;
  padding: 0 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-2);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 13px;
}
.dsh-lan-select:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 1px;
}
.dsh-lan-select:disabled {
  opacity: 0.6;
}
.dsh-lan-qr-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  box-sizing: border-box;
  min-width: 0;
  gap: 12px;
  padding: 20px 16px;
  border: 0.5px solid var(--dsw-alias-settings-card-stroke);
  border-radius: var(--dsw-radius-lg);
  background: var(--dsw-alias-bg-layer-2);
  text-align: center;
}
.dsh-lan-subtitle {
  margin: 0;
  font-size: 14px;
  line-height: 22px;
  font-weight: 500;
  color: var(--dsw-alias-label-primary);
}
.dsh-lan-qr-frame {
  box-sizing: border-box;
  width: min(248px, 100%);
  padding: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: #ffffff;
}
.dsh-lan-qr {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 1 / 1;
}
.dsh-lan-url {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  box-sizing: border-box;
  width: 100%;
  min-width: 0;
  gap: 4px;
  padding: 10px 12px;
  border: 1px solid var(--dsw-alias-border-l1);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-layer-1);
  text-align: left;
}
.dsh-lan-url-label {
  font-size: 12px;
  line-height: 18px;
  color: var(--dsw-alias-label-secondary);
}
.dsh-lan-url-code {
  display: block;
  width: 100%;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
  line-height: 20px;
  color: var(--dsw-alias-label-primary);
  overflow-wrap: anywhere;
}
.dsh-lan-open {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 28px;
  padding: 0 12px;
  box-sizing: border-box;
  border: 1px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-sm);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-brand-primary);
  font-size: 13px;
  line-height: 20px;
  text-decoration: none;
}
.dsh-lan-open:hover {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 8%, var(--dsw-alias-bg-layer-1));
}
.dsh-lan-open:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-lan-note {
  margin: 0;
  max-width: 54ch;
  font-size: 12.5px;
  line-height: 19px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
.dsh-lan-warning {
  margin: 0;
  max-width: 54ch;
  padding-top: 12px;
  border-top: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary) 45%, transparent);
  font-size: 12.5px;
  line-height: 19px;
  color: var(--dsw-alias-label-secondary);
  overflow-wrap: anywhere;
}
@container (max-width: 480px) {
  .dsh-lan-qr-card {
    padding: 16px 12px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-lan-spinner { animation: none; }
}
`
