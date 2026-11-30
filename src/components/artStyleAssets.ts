import cartoonInkImg from '../assets/images/living_1995_cartoon_ink_1795839590004.jpg';
import paintedComicImg from '../assets/images/living_1995_painted_comic_1795839590516.jpg';
import pixelSvgaImg from '../assets/images/living_1995_pixel_svga_1795839590005.jpg';
import porchCartoonInkImg from '../assets/images/scene_porch_1995_ink_1795843530947.jpg';
import kitchenCartoonInkImg from '../assets/images/scene_kitchen_1995_ink_1795843530087.jpg';
import empty2024CartoonInkImg from '../assets/images/scene_empty_2024_ink_1796006213497.jpg';
import studioCartoonInkImg from '../assets/images/scene_studio_1995_ink_1796006213601.jpg';
import pubCartoonInkImg from '../assets/images/scene_pub_1995_ink_1796006215794.jpg';
import recordsCartoonInkImg from '../assets/images/scene_records_1995_ink_1796006216136.jpg';
import atticCartoonInkImg from '../assets/images/scene_attic_1995_ink_1796010634533.jpg';
import tubeCartoonInkImg from '../assets/images/scene_tube_1995_ink_1796010635143.jpg';
import clubCartoonInkImg from '../assets/images/scene_club_1995_ink_1796010637650.jpg';
import phoneboxCartoonInkImg from '../assets/images/scene_phonebox_1995_ink_1796010637883.jpg';
import pressCartoonInkImg from '../assets/images/scene_press_1995_ink_1796010638475.jpg';
import labelCartoonInkImg from '../assets/images/scene_label_1995_ink_1796010639746.jpg';
import npcsCamdenWarmSheet from '../assets/images/npcs_warm_sitcom_camden_1796006209605.jpg';
import npcsSohoWarmSheet from '../assets/images/npcs_warm_sitcom_soho_1796006210458.jpg';
import charJudeImg from '../assets/images/jude_caricature_walk_strip_1795840846981.jpg';
import charPippaImg from '../assets/images/pippa_caricature_walk_strip_1795840847794.jpg';
import charDeclanImg from '../assets/images/declan_caricature_walk_strip_1795840849578.jpg';
import trioHewlettImg from '../assets/images/trio_alt_hewlett_britpop_1795842228538.jpg';
import trioEuropeanImg from '../assets/images/trio_alt_european_comic_1795842229332.jpg';
import trioDottImg from '../assets/images/trio_alt_dott_cartoon_1795842229322.jpg';
import trioBritRomcomImg from '../assets/images/trio_alt_brit_romcom_1795842827702.jpg';
import trioWarmSitcomImg from '../assets/images/trio_alt_warm_indie_sitcom_1795842828314.jpg';
import judeSitcomWalkSheet from '../assets/images/jude_sitcom_walk_sheet_1795843524142.jpg';
import pippaSitcomWalkSheet from '../assets/images/pippa_sitcom_walk_sheet_1795843525795.jpg';
import declanSitcomWalkSheet from '../assets/images/declan_sitcom_walk_sheet_1795843526514.jpg';
import judeWalk6fSheet from '../assets/images/jude_walk_6f_sitcom_1795899822083.jpg';
import pippaWalk6fSheet from '../assets/images/pippa_walk_6f_sitcom_1795899823726.jpg';
import declanWalk6fSheet from '../assets/images/declan_walk_6f_sitcom_1795899823780.jpg';
import judeIdleFidgetSheet from '../assets/images/jude_idle_fidget_sitcom_1795899824960.jpg';
import pippaIdleFidgetSheet from '../assets/images/pippa_idle_fidget_sitcom_1795899826983.jpg';
import declanIdleFidgetSheet from '../assets/images/declan_idle_fidget_sitcom_1795899827261.jpg';
import secondTrioSitcomSheet from '../assets/images/second_trio_warm_sitcom_1795843529762.jpg';
import { CampaignNpcId } from '../core/campaign/fullMovieCampaign';
import { MovieRoomId } from '../core/creative/movieScriptBlueprint';
import { CharacterId } from '../core/greybox/greyboxLogic';
import { PctPoint } from './SitcomRigConfig';

export type LivingArtStyleId = 'greybox' | 'cartoon_ink' | 'painted_comic' | 'pixel_svga';

export type CharacterArtStyleId =
  | 'warm_indie_sitcom'
  | 'brit_romcom'
  | 'deponia_strip'
  | 'hewlett_britpop'
  | 'european_comic'
  | 'dott_retro';

export interface ArtStyleOption {
  id: Exclude<LivingArtStyleId, 'greybox'>;
  imageUrl: string;
  titleEs: string;
  titleEn: string;
  refEs: string;
  refEn: string;
  descEs: string;
  descEn: string;
}

export interface CharacterStyleOption {
  id: CharacterArtStyleId;
  previewImageUrl: string;
  isTrioSheet: boolean;
  titleEs: string;
  titleEn: string;
  refEs: string;
  refEn: string;
  descEs: string;
  descEn: string;
}

export interface CharacterArtShowcaseItem {
  charId: CharacterId;
  name: string;
  imageUrl: string;
  roleEs: string;
  roleEn: string;
  noteEs: string;
  noteEn: string;
}

export const LIVING_ART_STYLE_OPTIONS: ArtStyleOption[] = [
  {
    id: 'cartoon_ink',
    imageUrl: cartoonInkImg,
    titleEs: 'Oficial · Tinta Expresiva / Gouache Cálido',
    titleEn: 'Official · Expressive Ink / Warm Gouache',
    refEs: 'Estilo Day of the Tentacle / comedia londinense 1995',
    refEn: 'Day of the Tentacle / 1995 London ensemble style',
    descEs:
      'Perspectiva orgánica, contornos negros expresivos y gouache ámbar para los 15 escenarios completos de Camden, Soho, tejados y Primrose Hill.',
    descEn:
      'Organic angled perspective, bold black ink and warm amber gouache across all 15 Camden, Soho, rooftop and Primrose Hill scenes.',
  },
  {
    id: 'painted_comic',
    imageUrl: paintedComicImg,
    titleEs: '2. Cómic Europeo / Acuarela Pintada',
    titleEn: '2. European Comic / Hand-Painted Watercolour',
    refEs: 'Estilo Broken Sword / Runaway',
    refEn: 'Broken Sword / Runaway style',
    descEs:
      'Tinta fina con aguadas atmosféricas y luz de tarde londinense entrando por la ventana georgiana. Tono más cinematográfico y romántico.',
    descEn:
      'Fine ink linework with atmospheric watercolour washes and warm London late-afternoon light. More romantic and cinematic.',
  },
  {
    id: 'pixel_svga',
    imageUrl: pixelSvgaImg,
    titleEs: '3. Pixel Art SVGA Clásico (Años 90)',
    titleEn: '3. Classic 90s SVGA Pixel Art',
    refEs: 'Estilo Monkey Island 2 / Thimbleweed Park',
    refEn: 'Monkey Island 2 / Thimbleweed Park style',
    descEs:
      'Dithering artesanal, paleta nocturna azul pizarra con lámpara ámbar y nostalgia pura de aventura gráfica de 1995.',
    descEn:
      'Crisp hand-pixeled dithering, slate-blue and warm amber lamplight, pure 1995 point-and-click nostalgia.',
  },
];

export const CHARACTER_STYLE_OPTIONS: CharacterStyleOption[] = [
  {
    id: 'warm_indie_sitcom',
    previewImageUrl: trioWarmSitcomImg,
    isTrioSheet: true,
    titleEs: 'Oficial · Sitcom Indie Cálida (Cine 90s)',
    titleEn: 'Official · Heartfelt 90s Indie Sitcom',
    refEs: 'Espíritu Before Sunrise / Cuatro Bodas · caminata y gestos reales',
    refEn: 'Before Sunrise / Four Weddings warmth · animated walk & gestures',
    descEs:
      'Línea orgánica cálida integrada con la tinta de los escenarios, ciclo de caminata cuadro a cuadro, gestos de diálogo y cobertura completa para los 6 protagonistas.',
    descEn:
      'Warm organic brush ink matched to room backgrounds, frame-by-frame walk cycles, expressive interaction gestures and all 6 protagonists.',
  },
  {
    id: 'brit_romcom',
    previewImageUrl: trioBritRomcomImg,
    isTrioSheet: true,
    titleEs: 'Alternativa · Comedia Romántica Británica (Cálida)',
    titleEn: 'Alt · Warm British Rom-Com Ensemble',
    refEs: 'Espíritu Notting Hill / Spaced · tinta amable y gouache cálido',
    refEn: 'Notting Hill / Spaced spirit · warm ink & matte gouache',
    descEs:
      'Proporciones naturales sin caricatura, miradas expresivas y cercanía humana entre lo desalineado y lo elegante.',
    descEn:
      'Natural approachable proportions without caricature, expressive warm eyes and sitcom charm balancing scruffy and poised styles.',
  },
  {
    id: 'hewlett_britpop',
    previewImageUrl: trioHewlettImg,
    isTrioSheet: true,
    titleEs: 'Opción A · Cómic Underground Britpop 90s',
    titleEn: 'Option A · 90s Britpop Underground Comic',
    refEs: 'Estilo Jamie Hewlett (Gorillaz / Tank Girl · Reino Unido 1995)',
    refEn: 'Jamie Hewlett style (Gorillaz / Tank Girl · UK 1995)',
    descEs:
      'Tinta seca angular, color plano mate sin brillos plásticos y actitud indie cínica de Camden Town.',
    descEn:
      'Angular dry-brush ink, matte flat cel colour without plastic sheen, pure 1995 Camden indie attitude.',
  },
  {
    id: 'european_comic',
    previewImageUrl: trioEuropeanImg,
    isTrioSheet: true,
    titleEs: 'Opción B · Cómic Europeo / Ligne Claire',
    titleEn: 'Option B · European Graphic Novel / Ligne Claire',
    refEs: 'Estilo Broken Sword / Blacksad',
    refEn: 'Broken Sword / Blacksad style',
    descEs:
      'Trazo fino elegante, acuarela cálida naturalista y proporciones más maduras y cinematográficas.',
    descEn:
      'Refined ink linework, warm naturalistic watercolour washes and grounded cinematic proportions.',
  },
  {
    id: 'dott_retro',
    previewImageUrl: trioDottImg,
    isTrioSheet: true,
    titleEs: 'Opción C · Cartoon Retro LucasArts 93',
    titleEn: 'Option C · 1993 LucasArts Retro Cartoon',
    refEs: 'Estilo Day of the Tentacle / Sam & Max',
    refEn: 'Day of the Tentacle / Sam & Max cel art',
    descEs:
      'Pincel negro grueso, manos y calzado caricaturescos que dialogan con las puertas torcidas del fondo.',
    descEn:
      'Bold black brush ink, chunky expressive hands and shoes matching the skewed room ink art.',
  },
  {
    id: 'deponia_strip',
    previewImageUrl: charJudeImg,
    isTrioSheet: false,
    titleEs: 'Clásica · Caricatura Ilustrada (tira anterior)',
    titleEn: 'Legacy · Illustrated Caricature (previous strip)',
    refEs: 'Estilo Deponia / cómic moderno',
    refEn: 'Deponia / modern comic style',
    descEs:
      'Diseño caricaturesco previo conservado para comparar frente al elenco oficial Sitcom Indie Cálida.',
    descEn:
      'Earlier caricature design kept for direct comparison against the official Warm Indie Sitcom cast.',
  },
];

export const CHARACTER_ART_SHOWCASE: CharacterArtShowcaseItem[] = [
  {
    charId: 'character_test_a',
    name: 'Jude Mercer',
    imageUrl: charJudeImg,
    roleEs: 'Glasgow · Redactor Melody Maker',
    roleEn: 'Glasgow · Melody Maker Writer',
    noteEs: 'Irónico, obsesivo con las reseñas y el primero en detectar cuándo algo suena falso.',
    noteEn: 'Wry, obsessed with reviews and first to notice when something rings false.',
  },
  {
    charId: 'character_test_b',
    name: 'Pippa Thorne',
    imageUrl: charPippaImg,
    roleEs: 'Brighton · Prensa Indie y Fotógrafa 35mm',
    roleEn: 'Brighton · Indie Press & 35mm Photographer',
    noteEs: 'Mirada documental, réflex siempre lista y la que guarda la memoria real del grupo.',
    noteEn: 'Sharp documentary eye, 35mm SLR always ready, keeper of the band’s visual memory.',
  },
  {
    charId: 'character_test_c',
    name: 'Declan Doyle',
    imageUrl: charDeclanImg,
    roleEs: 'Dublín · Mensajero en Bicicleta',
    roleEn: 'Dublin · Soho Bicycle Courier',
    noteEs: 'Conoce cada atajo de Camden a Soho y mantiene unido al grupo cuando todo se complica.',
    noteEn: 'Knows every shortcut from Camden to Soho and keeps everyone together under pressure.',
  },
];

export function getLivingArtImageUrl(styleId: LivingArtStyleId): string | null {
  const found = LIVING_ART_STYLE_OPTIONS.find((opt) => opt.id === styleId);
  return found ? found.imageUrl : null;
}

export function getRoomArtImageUrl(
  roomId: MovieRoomId,
  styleId: LivingArtStyleId,
): string | null {
  if (styleId === 'greybox') return null;
  if (roomId === 'scene_house_living') {
    return getLivingArtImageUrl(styleId);
  }
  if (styleId === 'cartoon_ink') {
    if (roomId === 'scene_house_empty_2024') return empty2024CartoonInkImg;
    if (roomId === 'scene_house_porch') return porchCartoonInkImg;
    if (roomId === 'scene_house_kitchen') return kitchenCartoonInkImg;
    if (roomId === 'scene_house_studio') return studioCartoonInkImg;
    if (roomId === 'scene_house_attic') return atticCartoonInkImg;
    if (roomId === 'scene_camden_pub') return pubCartoonInkImg;
    if (roomId === 'scene_camden_records') return recordsCartoonInkImg;
    if (roomId === 'scene_camden_tube') return tubeCartoonInkImg;
    if (roomId === 'scene_camden_club') return clubCartoonInkImg;
    if (roomId === 'scene_soho_phonebox') return phoneboxCartoonInkImg;
    if (roomId === 'scene_soho_press') return pressCartoonInkImg;
    if (roomId === 'scene_soho_label') return labelCartoonInkImg;
  }
  return null;
}

export interface IllustratedNpcSpriteSpec {
  sourceUrl: string;
  slotIndex: number;
  rigHeight: number;
  facing: 'left' | 'right';
  headPivot: PctPoint;
  headClip: PctPoint[];
}

const DEFAULT_NPC_HEAD_CLIP: PctPoint[] = [
  [18, 0],
  [82, 0],
  [82, 20.5],
  [50, 22.5],
  [18, 20.5],
];

export const NPC_SPRITE_SPECS: Record<CampaignNpcId, IllustratedNpcSpriteSpec> = {
  npc_patel: {
    sourceUrl: npcsCamdenWarmSheet,
    slotIndex: 0,
    rigHeight: 248,
    facing: 'right',
    headPivot: [50, 19.5],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_barney: {
    sourceUrl: npcsCamdenWarmSheet,
    slotIndex: 1,
    rigHeight: 274,
    facing: 'left',
    headPivot: [50, 19.0],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_nidge: {
    sourceUrl: npcsCamdenWarmSheet,
    slotIndex: 2,
    rigHeight: 266,
    facing: 'left',
    headPivot: [50, 19.5],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_tracey: {
    sourceUrl: npcsCamdenWarmSheet,
    slotIndex: 3,
    rigHeight: 256,
    facing: 'left',
    headPivot: [50, 19.0],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_mick: {
    sourceUrl: npcsSohoWarmSheet,
    slotIndex: 0,
    rigHeight: 272,
    facing: 'left',
    headPivot: [50, 19.5],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_gid: {
    sourceUrl: npcsSohoWarmSheet,
    slotIndex: 1,
    rigHeight: 266,
    facing: 'right',
    headPivot: [50, 19.0],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_tamsin: {
    sourceUrl: npcsSohoWarmSheet,
    slotIndex: 2,
    rigHeight: 256,
    facing: 'left',
    headPivot: [50, 19.0],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
  npc_damian: {
    sourceUrl: npcsSohoWarmSheet,
    slotIndex: 3,
    rigHeight: 268,
    facing: 'left',
    headPivot: [50, 19.0],
    headClip: DEFAULT_NPC_HEAD_CLIP,
  },
};

export interface CharacterSpriteSource {
  mode: 'sitcom_anim' | 'walk_strip' | 'trio_slot';
  rawUrl: string | null;
  slotIndex: number;
  actionSheetUrl?: string | null;
  walk6SheetUrl?: string | null;
  idleFidgetSheetUrl?: string | null;
}

export function getCharacterSpriteSource(
  charId: CharacterId,
  styleId: CharacterArtStyleId = 'warm_indie_sitcom',
): CharacterSpriteSource {
  const slotMap: Partial<Record<CharacterId, number>> = {
    character_test_a: 0,
    character_test_b: 1,
    character_test_c: 2,
  };

  if (styleId === 'warm_indie_sitcom') {
    if (charId === 'character_test_a') {
      return {
        mode: 'sitcom_anim',
        rawUrl: trioWarmSitcomImg,
        slotIndex: 0,
        actionSheetUrl: judeSitcomWalkSheet,
        walk6SheetUrl: judeWalk6fSheet,
        idleFidgetSheetUrl: judeIdleFidgetSheet,
      };
    }
    if (charId === 'character_test_b') {
      return {
        mode: 'sitcom_anim',
        rawUrl: trioWarmSitcomImg,
        slotIndex: 1,
        actionSheetUrl: pippaSitcomWalkSheet,
        walk6SheetUrl: pippaWalk6fSheet,
        idleFidgetSheetUrl: pippaIdleFidgetSheet,
      };
    }
    if (charId === 'character_test_c') {
      return {
        mode: 'sitcom_anim',
        rawUrl: trioWarmSitcomImg,
        slotIndex: 2,
        actionSheetUrl: declanSitcomWalkSheet,
        walk6SheetUrl: declanWalk6fSheet,
        idleFidgetSheetUrl: declanIdleFidgetSheet,
      };
    }
    // Gaz Whitaker (left slot 0), Harriet Finch (center slot 1), Cleo Vance (right slot 2)
    const secondSlotMap: Partial<Record<CharacterId, number>> = {
      character_test_e: 0,
      character_test_d: 1,
      character_test_f: 2,
    };
    return {
      mode: 'trio_slot',
      rawUrl: secondTrioSitcomSheet,
      slotIndex: secondSlotMap[charId] ?? 0,
    };
  }

  const slotIndex = slotMap[charId];

  if (styleId !== 'deponia_strip') {
    const opt = CHARACTER_STYLE_OPTIONS.find((o) => o.id === styleId);
    if (opt && opt.isTrioSheet) {
      if (slotIndex !== undefined) {
        return { rawUrl: opt.previewImageUrl, mode: 'trio_slot', slotIndex };
      }
      // Fallback to second Sitcom trio for characters D/E/F so all 6 remain consistent
      const secondSlotMap: Partial<Record<CharacterId, number>> = {
        character_test_e: 0,
        character_test_d: 1,
        character_test_f: 2,
      };
      return {
        mode: 'trio_slot',
        rawUrl: secondTrioSitcomSheet,
        slotIndex: secondSlotMap[charId] ?? 0,
      };
    }
  }

  const found = CHARACTER_ART_SHOWCASE.find((item) => item.charId === charId);
  if (found) {
    return { rawUrl: found.imageUrl, mode: 'walk_strip', slotIndex: 0 };
  }
  const secondSlotMap: Partial<Record<CharacterId, number>> = {
    character_test_e: 0,
    character_test_d: 1,
    character_test_f: 2,
  };
  return {
    mode: 'trio_slot',
    rawUrl: secondTrioSitcomSheet,
    slotIndex: secondSlotMap[charId] ?? 0,
  };
}
