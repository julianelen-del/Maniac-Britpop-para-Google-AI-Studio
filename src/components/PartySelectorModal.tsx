import React, { useState } from 'react';
import { CHARACTER_CREATIVE_PROFILES } from '../core/creative/britpopCatalog';
import { CHARACTER_META, CharacterId } from '../core/greybox/greyboxLogic';
import { PROTAGONIST_BIOS_EN, UI_COPY, tBi } from '../core/i18n/britpopLocale';
import {
  PROTAGONIST_ROSTER,
  REQUIRED_PARTY_SIZE,
  validatePartySelection,
} from '../core/party/partyManager';
import { SupportedLocale } from '../core/persistence/settingsManager';

interface PartySelectorModalProps {
  locale: SupportedLocale;
  initialSelected: CharacterId[];
  onConfirmParty: (selectedIds: CharacterId[]) => void;
  onStartMvpTwoMode: () => void;
  onCancel: () => void;
}

export const PartySelectorModal: React.FC<PartySelectorModalProps> = ({
  locale,
  initialSelected,
  onConfirmParty,
  onStartMvpTwoMode,
  onCancel,
}) => {
  const [selected, setSelected] = useState<CharacterId[]>(() =>
    initialSelected.slice(0, REQUIRED_PARTY_SIZE),
  );

  const toggleCharacter = (id: CharacterId) => {
    setSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= REQUIRED_PARTY_SIZE) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const validation = validatePartySelection(selected);

  return (
    <section
      className="recovery-scene"
      style={{ borderColor: '#308ce0', background: 'rgba(18, 23, 34, 0.96)' }}
      aria-label={tBi(UI_COPY.party_title, locale)}
    >
      <div className="recovery-header">
        <div>
          <h2 style={{ color: '#b0d4ff' }}>{tBi(UI_COPY.party_title, locale)}</h2>
          <p className="meta-line">{tBi(UI_COPY.party_subtitle, locale)}</p>
        </div>
        <button type="button" className="btn" onClick={onCancel}>
          {tBi(UI_COPY.party_back, locale)}
        </button>
      </div>

      <div className="party-grid">
        {PROTAGONIST_ROSTER.map((profile) => {
          const isPicked = selected.includes(profile.id);
          const meta = CHARACTER_META[profile.id];
          const creative = CHARACTER_CREATIVE_PROFILES[profile.id];
          const enBio = PROTAGONIST_BIOS_EN[profile.id];
          const origin = locale === 'en' ? enBio.origin : creative.origin;
          const role = locale === 'en' ? enBio.role : creative.role1995;
          const bio = locale === 'en' ? enBio.bio : creative.bio;
          const musicTaste = locale === 'en' ? enBio.musicTaste : creative.musicTaste;
          const disabled = !isPicked && selected.length >= REQUIRED_PARTY_SIZE;
          return (
            <button
              key={profile.id}
              type="button"
              disabled={disabled}
              className={`party-card ${isPicked ? 'party-card-selected' : ''}`}
              onClick={() => toggleCharacter(profile.id)}
            >
              <div className="party-card-top">
                <span
                  className="party-swatch"
                  style={{ backgroundColor: meta.color, borderColor: meta.stroke }}
                />
                <strong>{creative.name}</strong>
                <span className="meta-line">{profile.slotCode}</span>
              </div>
              <div className="meta-line">
                <strong>{origin}</strong> · {role}
              </div>
              <div className="meta-line">{bio}</div>
              <div className="meta-line">
                {tBi(UI_COPY.party_listening, locale)} <strong>{musicTaste}</strong>
              </div>
            </button>
          );
        })}
      </div>

      <div className="control-strip">
        <span className="meta-line">
          {tBi(UI_COPY.party_chosen, locale)}{' '}
          <strong>
            {selected.length}/{REQUIRED_PARTY_SIZE}
          </strong>{' '}
          {!validation.valid
            ? `(${tBi(UI_COPY.party_need_three, locale)})`
            : `— ${tBi(UI_COPY.party_ready, locale)}`}
        </span>
        <div className="control-group">
          <button type="button" className="btn" onClick={onStartMvpTwoMode}>
            {tBi(UI_COPY.party_default_btn, locale)}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            disabled={!validation.valid}
            onClick={() => onConfirmParty(selected)}
          >
            {tBi(UI_COPY.party_start_btn, locale)}
          </button>
        </div>
      </div>
    </section>
  );
};
