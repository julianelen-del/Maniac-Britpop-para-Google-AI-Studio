import { CharacterId, CHARACTER_A_ID, CHARACTER_B_ID, ROOM_A_ID, ROOM_B_ID, ROOM_C_ID, RoomId } from '../greybox/greyboxLogic';

export interface CharacterCreativeProfile {
  id: CharacterId;
  name: string;
  shortName: string;
  origin: string;
  role1995: string;
  musicTaste: string;
  culturalCompass: string;
  humanFlaw: string;
  bio: string;
  romanticPair?: 'lead_he' | 'lead_she';
}

export const CREATIVE_TIMELINE = {
  presentDate: '27 de agosto de 2024',
  presentTrigger:
    'Anuncio oficial del regreso de Oasis ("Oasis Live \'25"): aparece la caja sellada de la mudanza final con un prensado de prueba de 7" y un casete TDK.',
  flashbackDate: 'Sábado 12 de agosto de 1995',
  flashbackContext:
    'Londres (Camden / Soho), fin de semana del duelo Blur ("Country House") vs. Oasis ("Roll With It") — antes de que se prensen 500 vinilos con la Cara B equivocada.',
} as const;

export const CHARACTER_CREATIVE_PROFILES: Record<CharacterId, CharacterCreativeProfile> = {
  [CHARACTER_A_ID]: {
    id: CHARACTER_A_ID,
    name: 'Jude Mercer',
    shortName: 'Jude',
    origin: 'Glasgow / vive en Camden',
    role1995: 'Redactor freelance (Melody Maker) y ex-guitarrista',
    musicTaste: 'The Smiths, Teenage Fanclub, Suede, Oasis (Supersonic / Definitely Maybe)',
    culturalCompass: 'Alta Fidelidad (novela de 1995), Local Hero, Trainspotting (novela 1993) y John Peel Sessions',
    humanFlaw: 'Se esconde detrás de listas Top 5 e ironía de crítico musical para no admitir que grabó una declaración en la Cara B.',
    bio: 'Mitad masculina del enredo. Repara grabadoras Tascam con un clip, pero cuando el orgullo le pesa escribe columnas ácidas que después se arrepiente de enviar.',
    romanticPair: 'lead_he',
  },
  [CHARACTER_B_ID]: {
    id: CHARACTER_B_ID,
    name: 'Pippa Thorne',
    shortName: 'Pippa',
    origin: 'Brighton / vive en Kentish Town',
    role1995: 'Prensa junior de sello indie y fotógrafa 35mm',
    musicTaste: 'Pulp (Common People), Elastica, Blur (Parklife), Blondie',
    culturalCompass: 'Cuatro Bodas y un Funeral, Jill Furmanovsky, Blow-Up y hojas de contactos Ilford HP5',
    humanFlaw: 'Pragmática hacia afuera, insegura sobre su propio ojo artístico; sale con Gid convencida de que Jude la evitó adrede en Glastonbury.',
    bio: 'Mitad femenina del enredo. Consigue pases de backstage donde nadie entra, pero no vio que un cable pisado borró el mensaje que explicaba todo.',
    romanticPair: 'lead_she',
  },
  character_test_c: {
    id: 'character_test_c',
    name: 'Declan Doyle',
    shortName: 'Declan',
    origin: 'Dublín',
    role1995: 'Mensajero en bicicleta por Soho y fanático del Arsenal',
    musicTaste: 'Pearl Jam, Soundgarden, Blur, Thin Lizzy',
    culturalCompass: 'Fever Pitch (Nick Hornby, 1992), Father Ted (T1, abril 1995) y las calles de Berwick Street',
    humanFlaw: 'Mide su vida en temporadas del Arsenal y teme tanto que el grupo se disperse que a veces empuja encuentros torpes.',
    bio: 'Reparte sobres de imprenta a pedal por todo Londres, conoce a cada portero de Soho y jura haber visto quién dejó la caja equivocada en Rainy Day Records.',
  },
  character_test_d: {
    id: 'character_test_d',
    name: 'Harriet "Harry" Finch',
    shortName: 'Harry',
    origin: 'Leeds',
    role1995: 'Cronista pop freelance para Select y The Face',
    musicTaste: 'The Cure, New Order, Jarvis Cocker, Echobelly',
    culturalCompass: 'Crónica pop británica (Select / The Face), The Buddha of Suburbia y el vértigo de Cool Britannia',
    humanFlaw: 'La ambición de firmar el gran retrato generacional la tienta a convertir intimidades de la casa en titulares brillantes pero crueles.',
    bio: 'Tiene la lengua más rápida de la calle Parkway y detectó antes que nadie que los 500 vinilos mal prensados y el orgullo de Jude y Pippa son la misma historia.',
  },
  character_test_e: {
    id: 'character_test_e',
    name: 'Gareth "Gaz" Whitaker',
    shortName: 'Gaz',
    origin: 'Mánchester',
    role1995: 'Técnico de sonido post-Madchester',
    musicTaste: 'The Stone Roses (Spike Island 90), Happy Mondays, Inspiral Carpets',
    culturalCompass: '24 Hour Party People, mística de The Haçienda (1990) y cintas DAT de consola',
    humanFlaw: 'Le cuesta soltar 1990 y teme volverse el veterano nostálgico mientras la escena cambia bajo sus pies.',
    bio: 'Abre cerraduras con una púa de bajo, salva consolas quemadas antes del bis y conecta la euforia caótica de Mánchester con el desastre de Camden.',
  },
  character_test_f: {
    id: 'character_test_f',
    name: 'Cleo Vance',
    shortName: 'Cleo',
    origin: 'Bristol',
    role1995: 'Ilustradora de fanzines en la buhardilla y cuarto oscuro',
    musicTaste: 'Massive Attack, PJ Harvey, Portishead (Dummy), Joy Division',
    culturalCompass: 'Escena trip-hop de Bristol, fanzines fotocopiados a las 3 AM y Withnail & I cuando falla la estufa',
    humanFlaw: 'Observa todo detrás de las puertas para no involucrarse y duda en mostrar el negativo que desmonta la pelea de los demás.',
    bio: 'El cable a tierra nocturno frente a los egos del Britpop. Sus tiras de contactos guardan las coartadas que nadie se sentó a mirar.',
  },
};

export const ITEM_CREATIVE_META: Record<
  string,
  { label: string; shortDesc: string; inspectText: string }
> = {
  item_test_1: {
    label: 'Casete Máster TDK ("DEMO 95 / CARA B")',
    shortDesc: 'Cinta TDK SA-90 que Damian confundió para el prensado de 7"',
    inspectText:
      'Casete TDK SA-90 con letra prolija: "DEMO CAMDEN - AGO 95". Nidge Henderson lo exige para abrir el sótano y su Cara B guarda la canción que Jude nunca le mostró a Pippa.',
  },
  item_test_2: {
    label: 'Carrete 35mm ("Glastonbury 95")',
    shortDesc: 'Rollo Ilford HP5 de junio de 1995',
    inspectText:
      'Rollo de fotos de aquel fin de semana de junio cuando Pulp reemplazó a The Stone Roses en Glastonbury. En el borde del negativo aparece la prueba de que Jude sí fue a esperar a Pippa.',
  },
};

export const ROOM_HOTSPOT_LABELS: Record<RoomId, string> = {
  [ROOM_A_ID]: 'El Living Caótico (Camden)',
  [ROOM_B_ID]: 'Cocina y Salida al Pub',
  [ROOM_C_ID]: 'Estudio Cerrado (Cuarto de 4 Pistas)',
};

export function getCompanionBanter(actorId: CharacterId, targetId: CharacterId): string {
  const pair = new Set([actorId, targetId]);
  if (pair.has(CHARACTER_A_ID) && pair.has(CHARACTER_B_ID)) {
    return 'Jude y Pippa cruzan miradas incómodas junto al radiador: "Antes de discutir tu Top 5 de excusas, encontremos ese máster antes de que Damian lo prense en vinilo."';
  }
  const actor = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? actorId;
  const target = CHARACTER_CREATIVE_PROFILES[targetId]?.shortName ?? targetId;
  return `${actor} y ${target} intercambian teorías entre recortes de Melody Maker y tazas frías de té sobre el fin de semana Blur vs. Oasis.`;
}
