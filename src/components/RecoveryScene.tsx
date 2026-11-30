import React, { useRef } from 'react';
import { UI_COPY, tBi } from '../core/i18n/britpopLocale';
import { SupportedLocale } from '../core/persistence/settingsManager';
import { SaveCode, TransactionalSaveManager } from '../core/persistence/transactionalSaveManager';

interface RecoverySceneProps {
  locale: SupportedLocale;
  saveManager: TransactionalSaveManager;
  slotKey: string;
  lastErrorCode: SaveCode | null;
  diagnosticMessage: string;
  onRetryLoad: () => void;
  onImportFile: (file: File) => void;
  onResetCleanState: () => void;
  onExitRecovery: () => void;
}

export const RecoveryScene: React.FC<RecoverySceneProps> = ({
  locale,
  saveManager,
  slotKey,
  lastErrorCode,
  diagnosticMessage,
  onRetryLoad,
  onImportFile,
  onResetCleanState,
  onExitRecovery,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const hasPrimary = saveManager.hasSlot(slotKey);
  const hasBackup = saveManager.hasSlot(`${slotKey}.bak`);
  const hasTemp = saveManager.hasSlot(`${slotKey}.tmp`);

  return (
    <section className="recovery-scene" aria-label={tBi(UI_COPY.recovery_title, locale)}>
      <div className="recovery-header">
        <div>
          <h2>{tBi(UI_COPY.recovery_title, locale)}</h2>
          <p className="meta-line">{tBi(UI_COPY.recovery_desc, locale)}</p>
        </div>
        <button type="button" className="btn" onClick={onExitRecovery}>
          {tBi(UI_COPY.recovery_exit, locale)}
        </button>
      </div>

      <div className="recovery-grid">
        <div className="panel">
          <div className="panel-header">
            <h2>{tBi(UI_COPY.recovery_diag_title, locale)}</h2>
            <span className="suite-fail">
              {lastErrorCode
                ? `${tBi(UI_COPY.recovery_mode_status, locale)} ${lastErrorCode}`
                : tBi(UI_COPY.recovery_mode_inspect, locale)}
            </span>
          </div>
          <div className="suite-list">
            <div className="suite-item">
              <span>
                {tBi(UI_COPY.recovery_primary, locale)} ({slotKey})
              </span>
              <strong>
                {hasPrimary
                  ? tBi(UI_COPY.recovery_present, locale)
                  : tBi(UI_COPY.recovery_absent, locale)}
              </strong>
            </div>
            <div className="suite-item">
              <span>{tBi(UI_COPY.recovery_backup, locale)}</span>
              <strong>
                {hasBackup
                  ? tBi(UI_COPY.recovery_present, locale)
                  : tBi(UI_COPY.recovery_absent, locale)}
              </strong>
            </div>
            <div className="suite-item">
              <span>{tBi(UI_COPY.recovery_temp, locale)}</span>
              <strong>
                {hasTemp
                  ? tBi(UI_COPY.recovery_temp_dirty, locale)
                  : tBi(UI_COPY.recovery_temp_clean, locale)}
              </strong>
            </div>
          </div>
          <pre className="mono-box">{diagnosticMessage}</pre>
        </div>

        <div className="panel">
          <div className="panel-header">
            <h2>{tBi(UI_COPY.recovery_options_title, locale)}</h2>
          </div>
          <div className="recovery-actions">
            <button type="button" className="btn btn-primary" onClick={onRetryLoad}>
              {tBi(UI_COPY.recovery_opt_1, locale)}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => fileInputRef.current?.click()}
            >
              {tBi(UI_COPY.recovery_opt_2, locale)}
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) onImportFile(file);
              }}
            />
            <button type="button" className="btn btn-warn" onClick={onResetCleanState}>
              {tBi(UI_COPY.recovery_opt_3, locale)}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
