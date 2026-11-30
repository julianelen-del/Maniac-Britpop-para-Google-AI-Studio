import React from 'react';
import { SupportedLocale } from '../core/persistence/settingsManager';
import {
  CHARACTER_ART_SHOWCASE,
  CHARACTER_STYLE_OPTIONS,
  CharacterArtStyleId,
  LIVING_ART_STYLE_OPTIONS,
  LivingArtStyleId,
} from './artStyleAssets';
import { useSpriteAnimationFrames } from './characterSpriteProcessor';

interface ArtStylePreviewModalProps {
  locale: SupportedLocale;
  selectedStyle: LivingArtStyleId;
  selectedCharacterStyle: CharacterArtStyleId;
  onSelectAndPlayStyle: (styleId: LivingArtStyleId) => void;
  onSelectCharacterStyle: (charStyleId: CharacterArtStyleId) => void;
  onClose: () => void;
}

const CharacterPreviewCard: React.FC<{
  item: (typeof CHARACTER_ART_SHOWCASE)[number];
  locale: SupportedLocale;
  charStyle: CharacterArtStyleId;
}> = ({ item, locale, charStyle }) => {
  const opt = CHARACTER_STYLE_OPTIONS.find((o) => o.id === charStyle);
  const isTrio = Boolean(opt?.isTrioSheet);
  const sourceUrl = isTrio && opt ? opt.previewImageUrl : item.imageUrl;
  const frames = useSpriteAnimationFrames(sourceUrl);
  const slotMap: Record<string, number> = {
    character_test_a: 0,
    character_test_b: 1,
    character_test_c: 2,
  };
  const idx = isTrio ? (slotMap[item.charId] ?? 0) : 0;
  const idleUrl = frames[idx] ?? frames[0] ?? sourceUrl;

  return (
    <article className="art-style-card">
      <div className="char-preview-wrap">
        <img
          src={idleUrl}
          alt={item.name}
          className="char-preview-img"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="art-style-body">
        <strong>{item.name}</strong>
        <div className="meta-line" style={{ color: '#ffd98a' }}>
          {locale === 'en' ? item.roleEn : item.roleEs}
        </div>
        <p className="meta-line" style={{ margin: 0, lineHeight: 1.45 }}>
          {locale === 'en' ? item.noteEn : item.noteEs}
        </p>
      </div>
    </article>
  );
};

export const ArtStylePreviewModal: React.FC<ArtStylePreviewModalProps> = ({
  locale,
  selectedStyle,
  selectedCharacterStyle,
  onSelectAndPlayStyle,
  onSelectCharacterStyle,
  onClose,
}) => {
  return (
    <section
      className="recovery-scene"
      style={{ borderColor: '#d9a441', background: 'rgba(16, 19, 28, 0.97)' }}
      aria-label={
        locale === 'en'
          ? 'Art & Character Alternatives: Chaotic Living Room 1995'
          : 'Alternativas de Arte y Personajes: Living Caótico 1995'
      }
    >
      <div className="recovery-header">
        <div>
          <h2 style={{ color: '#ffe099' }}>
            {locale === 'en'
              ? 'ART DIRECTION GALLERY · SITCOM INDIE & EXPRESSIVE INK'
              : 'GALERÍA DE ARTE · SITCOM INDIE CÁLIDA Y TINTA EXPRESIVA'}
          </h2>
          <p className="meta-line">
            {locale === 'en'
              ? 'Official Warm Indie Sitcom character direction is active across the 6 protagonists, alongside illustrated Porch, Living Room, and Kitchen scenes.'
              : 'La estética oficial Sitcom Indie Cálida ya está activa con sus animaciones de caminata y gesto junto al Porche, el Living y la Cocina ilustrados.'}
          </p>
        </div>
        <div className="control-group">
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSelectAndPlayStyle('cartoon_ink')}
          >
            {locale === 'en' ? 'Back to Live Living Room →' : 'Volver al Living 1995 →'}
          </button>
          {selectedStyle !== 'greybox' && (
            <button
              type="button"
              className="btn"
              onClick={() => onSelectAndPlayStyle('greybox')}
            >
              {locale === 'en' ? 'Greybox View' : 'Ver Maqueta'}
            </button>
          )}
          <button type="button" className="btn" onClick={onClose}>
            {locale === 'en' ? 'Close' : 'Cerrar'}
          </button>
        </div>
      </div>

      <div className="meta-line" style={{ fontWeight: 700, color: '#dfe8fa' }}>
        {locale === 'en'
          ? '1. CHOOSE CHARACTER AESTHETIC (NEW ALTERNATIVES + LIVE STAGE TEST)'
          : '1. ELEGÍ ESTÉTICA DE PERSONAJES (3 NUEVAS ALTERNATIVAS PARA PROBAR EN VIVO)'}
      </div>
      <div className="art-style-grid">
        {CHARACTER_STYLE_OPTIONS.map((opt) => {
          const isSelected = selectedCharacterStyle === opt.id;
          return (
            <article
              key={opt.id}
              className={`art-style-card ${isSelected ? 'art-style-card-selected' : ''}`}
            >
              <div className="char-style-thumb-wrap">
                <img
                  src={opt.previewImageUrl}
                  alt={locale === 'en' ? opt.titleEn : opt.titleEs}
                  className="char-style-thumb"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="art-style-body">
                <strong>{locale === 'en' ? opt.titleEn : opt.titleEs}</strong>
                <div className="meta-line" style={{ color: '#ffd98a' }}>
                  {locale === 'en' ? opt.refEn : opt.refEs}
                </div>
                <p className="meta-line" style={{ margin: 0, lineHeight: 1.45 }}>
                  {locale === 'en' ? opt.descEn : opt.descEs}
                </p>
                <div className="dialogue-options" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    type="button"
                    className={`btn ${isSelected ? 'btn-primary' : ''}`}
                    onClick={() => onSelectCharacterStyle(opt.id)}
                  >
                    {locale === 'en'
                      ? isSelected
                        ? 'Active · See Live in Living Room →'
                        : 'Test Live in Living Room →'
                      : isSelected
                        ? 'Activo · Ver en el Living 95 →'
                        : 'Probar en vivo en el Living 95 →'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="meta-line" style={{ fontWeight: 700, color: '#dfe8fa', marginTop: 6 }}>
        {locale === 'en'
          ? 'ACTIVE TRIO CUTOUT PREVIEW (JUDE · PIPPA · DECLAN)'
          : 'RECORTES DEL TRÍO EN EL ESTILO ACTIVO (JUDE · PIPPA · DECLAN)'}
      </div>
      <div className="char-preview-grid">
        {CHARACTER_ART_SHOWCASE.map((item) => (
          <CharacterPreviewCard
            key={item.charId}
            item={item}
            locale={locale}
            charStyle={selectedCharacterStyle}
          />
        ))}
      </div>

      <div className="meta-line" style={{ fontWeight: 700, color: '#dfe8fa', marginTop: 6 }}>
        {locale === 'en'
          ? '2. ROOM BACKGROUND ART COMPARISON · LIVING ROOM 1995'
          : '2. ESTILOS DE ESCENARIO · LIVING CAÓTICO 1995'}
      </div>
      <div className="art-style-grid">
        {LIVING_ART_STYLE_OPTIONS.map((option) => {
          const isSelected = selectedStyle === option.id;
          return (
            <article
              key={option.id}
              className={`art-style-card ${isSelected ? 'art-style-card-selected' : ''}`}
            >
              <div className="art-style-thumb-wrap">
                <img
                  src={option.imageUrl}
                  alt={locale === 'en' ? option.titleEn : option.titleEs}
                  className="art-style-thumb"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="art-style-body">
                <strong>{locale === 'en' ? option.titleEn : option.titleEs}</strong>
                <div className="meta-line" style={{ color: '#ffd98a' }}>
                  {locale === 'en' ? option.refEn : option.refEs}
                </div>
                <p className="meta-line" style={{ margin: 0, lineHeight: 1.45 }}>
                  {locale === 'en' ? option.descEn : option.descEs}
                </p>
                <div className="dialogue-options" style={{ marginTop: 'auto', paddingTop: 6 }}>
                  <button
                    type="button"
                    className={`btn ${isSelected ? 'btn-primary' : ''}`}
                    onClick={() => onSelectAndPlayStyle(option.id)}
                  >
                    {locale === 'en'
                      ? isSelected
                        ? 'Active · Jump into Living Room'
                        : 'Test live in Living Room →'
                      : isSelected
                        ? 'Activo · Ver en el Living 95'
                        : 'Probar en vivo en el Living 95 →'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
