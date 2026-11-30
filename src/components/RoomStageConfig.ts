import { MOVIE_ITEMS, MovieRoomId } from '../core/creative/movieScriptBlueprint';
import { CharacterId, DoorDefinition, Vec2, WalkBounds } from '../core/greybox/greyboxLogic';
import { LivingArtStyleId } from './artStyleAssets';

export interface NarrativePropDef {
  id: string;
  rect: { x: number; y: number; width: number; height: number };
  walkTo: Vec2;
  labelEs: string;
  labelEn: string;
  commentsEs: Partial<Record<CharacterId, string>> & { default: string };
  commentsEn: Partial<Record<CharacterId, string>> & { default: string };
}

export interface RoomOcclusionSpec {
  clipId: string;
  clipPath: string;
  isBehind: (pos: Vec2) => boolean;
}

export interface RoomStageLayout {
  walkBounds: WalkBounds;
  obstacles: WalkBounds[];
  obstacleLabels?: Array<{ es: string; en: string }>;
  depthScale: { minScale: number; maxScale: number };
  defaultSpawn?: Vec2;
  spawnOverrides?: Record<string, Vec2>;
  doorOverrides?: Record<
    string,
    { rect: DoorDefinition['rect']; approachPoint: Vec2 }
  >;
  hotspotOverrides?: Record<string, Vec2>;
  pickupOverrides?: Record<string, Vec2>;
  npcOverrides?: Record<string, Vec2>;
  occlusion?: RoomOcclusionSpec;
  narrativeProps: NarrativePropDef[];
}

const LIVING_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 130, y: 402, width: 1030, height: 184 },
  obstacles: [
    { x: 105, y: 380, width: 171, height: 132 }, // Left wall wainscoting & side table (>=20px overshoot)
    { x: 270, y: 380, width: 210, height: 118 }, // Floral sofa
    { x: 480, y: 380, width: 135, height: 76 }, // Sofa corner / banister foot
    { x: 760, y: 380, width: 100, height: 56 }, // CRT TV stand
    { x: 848, y: 380, width: 334, height: 132 }, // Right vinyl stacks & cupboard
    { x: 536, y: 444, width: 262, height: 62 }, // Central coffee table
  ],
  obstacleLabels: [
    { es: 'PARED IZQ.', en: 'LEFT WALL' },
    { es: 'SOFÁ', en: 'SOFA' },
    { es: 'SOFÁ', en: 'SOFA' },
    { es: 'TV', en: 'TV STAND' },
    { es: 'VINILOS / PARED', en: 'VINYLS / WALL' },
    { es: 'MESA RATONA', en: 'COFFEE TABLE' },
  ],
  depthScale: { minScale: 0.88, maxScale: 1.34 },
  defaultSpawn: { x: 420, y: 540 },
  spawnOverrides: {
    m_door_porch_to_living: { x: 232, y: 538 },
    m_door_attic_to_living: { x: 682, y: 424 },
    m_door_kitchen_to_living: { x: 1048, y: 538 },
  },
  doorOverrides: {
    m_door_living_to_porch: {
      rect: { x: 35, y: 82, width: 165, height: 425 },
      approachPoint: { x: 205, y: 534 },
    },
    m_door_living_to_attic: {
      rect: { x: 472, y: 112, width: 205, height: 272 },
      approachPoint: { x: 682, y: 420 },
    },
    m_door_living_to_kitchen: {
      rect: { x: 1086, y: 74, width: 156, height: 460 },
      approachPoint: { x: 1096, y: 534 },
    },
  },
  hotspotOverrides: {
    hotspot_panasonic_1995: { x: 985, y: 270 },
    hotspot_peel_deck_1994: { x: 268, y: 275 },
    hotspot_simon_top5_1994: { x: 822, y: 295 },
  },
  pickupOverrides: {
    [MOVIE_ITEMS.masterTapeTdk]: { x: 702, y: 444 },
  },
  occlusion: {
    clipId: 'living-95-coffee-table-clip',
    clipPath:
      'M 540,412 L 568,396 L 572,383 L 602,383 L 606,396 L 628,376 L 672,366 L 676,350 L 724,350 L 726,368 L 730,355 L 770,355 L 774,372 L 794,375 L 794,388 L 785,394 L 786,446 L 776,446 L 774,412 L 656,464 L 652,504 L 638,504 L 634,462 L 558,434 L 554,488 L 544,488 L 548,430 L 540,424 Z',
    isBehind: (pos) => pos.y < (pos.x < 700 ? 492 : 450),
  },
  narrativeProps: [
    {
      id: 'living_prop_posters',
      rect: { x: 224, y: 112, width: 170, height: 158 },
      walkTo: { x: 315, y: 516 },
      labelEs: 'Pósters Astoria 95 (Blur & Pulp)',
      labelEn: 'Astoria 95 Posters (Blur & Pulp)',
      commentsEs: {
        character_test_a:
          'Jude ajusta el cuello de la campera: "Todo Londres habla de \'Country House\' contra \'Roll With It\'. En Melody Maker nos exigen elegir bando antes del lunes."',
        character_test_b:
          'Pippa toca el cartel de Pulp: "La noche del Astoria colé mi Pentax en el foso. Jarvis parecía el único diciendo la verdad."',
        character_test_c:
          'Declan sonríe: "El de Blur lo robamos bajo la lluvia después del concierto. Valió cada corrida por Charing Cross."',
        character_test_d:
          'Harriet niega con la cabeza: "Tanto circo de prensa por las listas mientras el casero nos reclama tres meses de alquiler."',
        character_test_e:
          'Gaz mira el cartel de Suede al lado: "Los arreglos de guitarra de aquel concierto me enseñaron a usar el eco de cinta en el sótano."',
        character_test_f:
          'Cleo examina la serigrafía: "Tipografía amarilla chillona y papel barato de imprenta: parece un panfleto político disfrazado de gira pop."',
        default: 'Carteles pegados con cinta de conciertos del Astoria en el verano británico de 1995.',
      },
      commentsEn: {
        character_test_a:
          'Jude pops his collar: "Half of London’s obsessed with Country House vs. Roll With It. Melody Maker wants us to pick a side by Monday."',
        character_test_b:
          'Pippa eyes the Pulp poster: "Snuck my Pentax into the Astoria pit that night. Jarvis sounded like the only honest voice left."',
        character_test_c:
          'Declan grins: "Nicked that Blur poster in the pouring rain after the gig. Worth every sprint down Charing Cross."',
        character_test_d:
          'Harriet scoffs: "Press circus over the charts while our landlord chases three months of arrears."',
        character_test_e:
          'Gaz glances at the Suede flyer nearby: "Seeing those guitar voicings live taught me half our cellar tape-echo tricks."',
        character_test_f:
          'Cleo inspects the screenprint: "Loud yellow block type on cheap newsprint—reads like an election flyer in pop clothing."',
        default: 'Tape-hung London gig flyers capturing the 1995 Britpop summer in Camden.',
      },
    },
    {
      id: 'living_prop_sofa',
      rect: { x: 260, y: 282, width: 325, height: 150 },
      walkTo: { x: 425, y: 516 },
      labelEs: 'Sofá floral vencido',
      labelEn: 'Sagging Floral Sofa',
      commentsEs: {
        character_test_a:
          'Jude palpa los resortes: "Simon dormía aquí cuando vendía sus maquetas falsas. Todavía quedan migas de 1994."',
        character_test_b:
          'Pippa ordena la manta: "En este sofá escribimos la mitad de las letras y peleamos la otra mitad. Nadie quiere mudarse primero."',
        character_test_c:
          'Declan se ríe: "Comodísimo después de pedalear diez horas por Soho, aunque te deja una marca de resorte en la espalda."',
        character_test_d:
          'Harriet levanta un almohadón: "Busqué monedas entre estas costuras más veces que en mi propia cartera."',
        character_test_e:
          'Gaz acaricia el apoyabrazos gastado: "Acá sacamos los acordes acústicos del tema nuevo cuando se cortó la luz."',
        character_test_f:
          'Cleo observa las flores descoloridas: "Terciopelo años setenta teñido de té derramado y humo de tabaco de liar. Patrimonio de Camden."',
        default: 'El viejo sofá floreado donde los seis pasaron madrugadas enteras entre ensayos y facturas.',
      },
      commentsEn: {
        character_test_a:
          'Jude prods the springs: "Simon used to crash here between dodgy demo pitches. Still has crumbs from spring ’94."',
        character_test_b:
          'Pippa folds the throw: "Half our best lyrics happened on this sofa, along with half our worst rows. Nobody wants to leave it behind."',
        character_test_c:
          'Declan laughs: "Feels like a throne after ten hours cycling Soho—if you dodge the middle spring."',
        character_test_d:
          'Harriet lifts a cushion: "Fished more emergency bus fare out of these seams than from my own purse."',
        character_test_e:
          'Gaz pats the worn armrest: "Wrote the acoustic bridge right here during the winter power cut."',
        character_test_f:
          'Cleo studies the faded floral weave: "Seventies velour steeped in spilled tea and roll-ups—proper Chalcot Road heritage."',
        default: 'The sagging floral sofa where the six flatmates wrote demos and dodged utility bills.',
      },
    },
    {
      id: 'living_prop_table',
      rect: { x: 542, y: 368, width: 128, height: 82 },
      walkTo: { x: 604, y: 522 },
      labelEs: 'Taza de té, cenicero y apuntes',
      labelEn: 'Cold Tea, Ashtray & Notes',
      commentsEs: {
        character_test_a:
          'Jude huele la taza: "PG Tips frío de ayer a la madrugada. Se nota que discutieron la mezcla hasta el amanecer."',
        character_test_b:
          'Pippa observa el cenicero: "Noche larga de edición. Al menos no volcaron ceniza sobre mis negativos."',
        character_test_c:
          'Declan señala los papeles: "Boletas de alquiler vencidas y letras tachadas. Si vendemos la demo a Rainy Day, zafamos un mes más."',
        character_test_d:
          'Harriet junta las hojas sueltas: "Tres borradores de estribillo y un ultimátum del banco debajo de la misma taza."',
        character_test_e:
          'Gaz revisa las tablaturas: "Mi letra garabateada al margen pidiendo bajar un tono el puente para no forzar la voz de Harry."',
        character_test_f:
          'Cleo sonríe ante el desorden: "Naturaleza muerta británica: porcelana saltada, colillas y tinta de birome corrida."',
        default: 'Té frío, colillas y notas garabateadas de una madrugada de ensayo en Chalcot Road.',
      },
      commentsEn: {
        character_test_a:
          'Jude sniffs the mug: "Cold PG Tips from four a.m. Looks like they argued over the mix till sunrise."',
        character_test_b:
          'Pippa glances at the ashtray: "Long night in here. At least nobody tipped ash near my negatives."',
        character_test_c:
          'Declan points at the scribbles: "Overdue gas demand and crossed-out choruses. If Rainy Day buys this demo, we survive another month."',
        character_test_d:
          'Harriet squares the loose pages: "Three chorus rewrites pinned under one mug on top of a final bank demand."',
        character_test_e:
          'Gaz checks the chord chart: "My scribble in the margin asking to drop the bridge a whole step for Harry’s vocal."',
        character_test_f:
          'Cleo smiles at the clutter: "British still life: chipped mug, stubbed roll-ups and smudged biro notes."',
        default: 'Cold builder’s tea, stale smoke and scrawled lyric sheets from last night.',
      },
    },
    {
      id: 'living_prop_window',
      rect: { x: 742, y: 86, width: 66, height: 124 },
      walkTo: { x: 718, y: 422 },
      labelEs: 'Ventana lluviosa · Chalcot Road',
      labelEn: 'Rainy Sash Window · Chalcot Rd',
      commentsEs: {
        character_test_a:
          'Jude mira la llovizna: "Agosto en Londres y parece noviembre. Si el verano del 95 termina hoy, que sea con un buen artículo."',
        character_test_b:
          'Pippa mira los tejados grises: "Con esta luz plomiza Camden parece salido de una portada de Smiths. Lástima la humedad en el cuarto oscuro."',
        character_test_c:
          'Declan suspira viendo caer el agua: "Otro chaparrón sobre Chalk Farm. Menos mal que traje el impermeable naranja."',
        character_test_d:
          'Harriet revisa la madera hinchada: "La ventana no cierra del todo desde el invierno; entra todo el rumor de la calle."',
        character_test_e:
          'Gaz apoya la frente cerca del vidrio: "Con este tamborileo de lluvia en la chapa nadie necesita metrónomo."',
        character_test_f:
          'Cleo observa las gotas en el cristal: "Londres entero se vuelve gris azulado detrás de un vidrio empañado. Igual extraño la niebla de Bristol."',
        default: 'Lluvia persistente cayendo sobre los tejados victorianos de Camden Town en agosto de 1995.',
      },
      commentsEn: {
        character_test_a:
          'Jude watches the drizzle: "August in London and it feels like November. If summer ’95 ends tonight, at least let me file a decent piece."',
        character_test_b:
          'Pippa gazes at the slate roofs: "Camden looks straight off a Smiths sleeve in this grey light—shame it dampens the attic darkroom."',
        character_test_c:
          'Declan grimaces at the downpour: "Another squall over Chalk Farm. Good thing I wore the bright orange mac."',
        character_test_d:
          'Harriet tests the swollen sash frame: "Hasn’t shut flush since January; lets half the street noise straight in."',
        character_test_e:
          'Gaz leans near the glass: "Steady drizzle drumming on the sill—better pocket than most drum machines."',
        character_test_f:
          'Cleo watches droplets race down the pane: "All of London turns slate blue through steamed glass. Almost makes me miss Bristol mist."',
        default: 'Steady London drizzle drifting past the Victorian sash window onto Chalcot Road.',
      },
    },
    {
      id: 'living_prop_vinyls',
      rect: { x: 864, y: 368, width: 196, height: 126 },
      walkTo: { x: 826, y: 520 },
      labelEs: 'Pilas de vinilos y tocadiscos',
      labelEn: 'Vinyl Stacks & Turntable',
      commentsEs: {
        character_test_a:
          'Jude hojea los lomos: "Suede, My Bloody Valentine y singles de 7 pulgadas sin funda. Nidge jura que acá está la Biblia del indie."',
        character_test_b:
          'Pippa sonríe al ver una portada: "Hice la foto de prueba para ese 12 pulgadas de Camden... nunca me pagaron los derechos, solo dos cervezas."',
        character_test_c:
          'Declan levanta una funda amarilla: "Si ordenamos esto alguna vez, encontramos el estudio secreto antes que el dueño."',
        character_test_d:
          'Harriet endereza una pila tambaleante: "Si alguien raya el prensado de prueba de Creation, lo descuentamos de la caja común."',
        character_test_e:
          'Gaz saca un disco por el borde: "Loveless y Dummy juntos en la misma caja... ahí está todo lo que intentamos mezclar en el sótano."',
        character_test_f:
          'Cleo acaricia una funda de Bristol: "Ese 12 pulgadas de Massive Attack vino conmigo en el tren cuando dejé Clifton."',
        default: 'Vinilos indie de los 90 apilados junto al viejo tocadiscos del living.',
      },
      commentsEn: {
        character_test_a:
          'Jude flips through the spines: "Suede, My Bloody Valentine and sleeveless 7-inch singles. Nidge treats this corner like holy scripture."',
        character_test_b:
          'Pippa grins at a faded sleeve: "Shot the test roll for that Camden 12-inch... got paid two pints instead of royalties."',
        character_test_c:
          'Declan taps a yellow crate: "Tidy these sleeves properly and we might uncover another secret door."',
        character_test_d:
          'Harriet steadies a leaning stack: "Whoever scuffs that Creation test pressing pays out of the rent tin."',
        character_test_e:
          'Gaz eases out a 12-inch by the rim: "Loveless and Dummy side by side—our entire cellar blueprint in one crate."',
        character_test_f:
          'Cleo touches a Bristol sleeve: "That Massive Attack 12-inch rode up from Temple Meads in my rucksack."',
        default: 'Crates of treasured 90s indie vinyl piled beside the floor-level turntable.',
      },
    },
  ],
};

const PORCH_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 75, y: 394, width: 1125, height: 210 },
  obstacles: [
    { x: 45, y: 370, width: 325, height: 180 }, // Patel shopfront & Melody Maker stand (>=20px overshoot)
    { x: 370, y: 370, width: 120, height: 176 }, // Royal Mail pillar box
    { x: 490, y: 370, width: 272, height: 160 }, // 42 Chalcot Road stone steps
    { x: 762, y: 370, width: 118, height: 120 }, // Wrought-iron railings (near)
    { x: 880, y: 370, width: 145, height: 66 }, // Terrace railings (far)
    { x: 1146, y: 456, width: 84, height: 50 }, // Victorian streetlamp & wet road curb (overshoots right)
  ],
  obstacleLabels: [
    { es: 'KIOSCO PATEL', en: 'PATEL NEWSAGENTS' },
    { es: 'BUZÓN REAL', en: 'POSTBOX' },
    { es: 'ESCALONES Nº 42', en: 'NO. 42 STEPS' },
    { es: 'REJAS', en: 'RAILINGS' },
    { es: 'VEREDA ALTA', en: 'TERRACE' },
    { es: 'FAROL', en: 'LAMP POST' },
  ],
  depthScale: { minScale: 0.5, maxScale: 1.06 },
  defaultSpawn: { x: 600, y: 552 },
  spawnOverrides: {
    m_door_2024_to_porch: { x: 132, y: 568 },
    m_door_living_to_porch: { x: 600, y: 552 },
    m_door_pub_to_porch: { x: 1038, y: 444 },
    m_door_records_to_porch: { x: 1090, y: 426 },
    m_door_tube_to_porch: { x: 1128, y: 536 },
  },
  doorOverrides: {
    m_door_porch_to_2024: {
      rect: { x: 2, y: 120, width: 48, height: 390 },
      approachPoint: { x: 102, y: 568 },
    },
    m_door_porch_to_living: {
      rect: { x: 528, y: 122, width: 128, height: 315 },
      approachPoint: { x: 600, y: 548 },
    },
    m_door_porch_to_pub: {
      rect: { x: 966, y: 152, width: 88, height: 238 },
      approachPoint: { x: 1038, y: 436 },
    },
    m_door_porch_to_records: {
      rect: { x: 1054, y: 204, width: 70, height: 186 },
      approachPoint: { x: 1090, y: 416 },
    },
    m_door_porch_to_tube: {
      rect: { x: 1196, y: 184, width: 80, height: 222 },
      approachPoint: { x: 1138, y: 526 },
    },
  },
  hotspotOverrides: {
    hotspot_mailbox_1994: { x: 428, y: 468 },
  },
  pickupOverrides: {
    [MOVIE_ITEMS.depositEnvelope]: { x: 535, y: 520 },
  },
  npcOverrides: {
    npc_patel: { x: 298, y: 566 },
  },
  narrativeProps: [
    {
      id: 'porch_prop_newsstand',
      rect: { x: 92, y: 344, width: 154, height: 196 },
      walkTo: { x: 236, y: 568 },
      labelEs: 'Revistero de Mrs. Patel (Melody Maker & NME)',
      labelEn: 'Patel Newsstand (Melody Maker & NME)',
      commentsEs: {
        character_test_a:
          'Jude recorre las portadas: "Esta semana salimos en recuadro chico; la que viene espero que no sea por los 500 vinilos de Damian."',
        character_test_b:
          'Pippa saca la Polaroid mental: "Mrs. Patel nos fió carretes todo el invierno del 94 cuando nadie vendía un demo."',
        character_test_c:
          'Declan señala el NME: "Cada mañana me llevo un ejemplar en la mochila antes de cruzar hacia Soho."',
        character_test_d:
          'Harriet hojea la sección de giras: "Cinco libras la entrada en Camden y la prensa sigue llamando promesa a grupos con dos discos."',
        character_test_e:
          'Gaz busca la página de clasificados: "Al fondo del NME conseguimos el amplificador usado cuando Simon empeñó el primero."',
        character_test_f:
          'Cleo toca los lomos húmedos: "La tinta del tabloide se corre con la lluvia inglesa igual que los carteles pegados con engrudo."',
        default: 'Exhibidor metálico con ejemplares húmedos de Melody Maker, NME y prensa local de Camden.',
      },
      commentsEn: {
        character_test_a:
          'Jude scans the covers: "Tucked into a tiny sidebar this week; next Tuesday better not be about Damian’s 500 mispressed singles."',
        character_test_b:
          'Pippa smiles warmly: "Mrs. Patel gave us film rolls on tick all through winter ’94 when nobody bought our demo."',
        character_test_c:
          'Declan taps the NME rack: "Grab a fresh issue for the satchel every morning before pedalling down to Soho."',
        character_test_d:
          'Harriet scans the gig listings: "Five quid on the door in Camden while the weeklies still call two-album bands ‘newcomers’."',
        character_test_e:
          'Gaz flips toward the small ads: "Found our replacement combo amp in the back pages of Melody Maker after Simon’s stunt."',
        character_test_f:
          'Cleo brushes the damp newsprint: "Tabloid ink bleeds in English drizzle just like flyposters down Stokes Croft."',
        default: 'Wire pavement rack packed with damp issues of Melody Maker and NME.',
      },
    },
    {
      id: 'porch_prop_pillarbox',
      rect: { x: 374, y: 274, width: 108, height: 262 },
      walkTo: { x: 430, y: 564 },
      labelEs: 'Buzón Rojo Royal Mail (E II R)',
      labelEn: 'Red Royal Mail Pillar Box',
      commentsEs: {
        character_test_a:
          'Jude golpea el hierro frío: "Por aquí pasaron cartas de rechazo de tres sellos... y dos postales que Pippa nunca llegó a mandar."',
        character_test_b:
          'Pippa pasa la mano por la corona E II R: "La boca tiene pintura descascarada de 1982. Todo Camden parece esperar carta acá."',
        character_test_c:
          'Declan bromea: "Más rápido que este buzón soy yo con la bici bajo la tormenta."',
        character_test_d:
          'Harriet mira la chapa horaria: "Última recolección a las cinco y media. Igual que los cierres editoriales, nunca espera a nadie."',
        character_test_e:
          'Gaz golpea suavemente la ranura: "De acá mandamos las primeras maquetas en sobre acolchado con estampilla de más."',
        character_test_f:
          'Cleo observa el rojo escarlata bajo la lluvia: "Ese hierro barnizado brilla contra la piedra gris como si fuera el único foco encendido del barrio."',
        default: 'Clásico buzón cilíndrico rojo de Royal Mail apostado junto al portal del número 42.',
      },
      commentsEn: {
        character_test_a:
          'Jude taps the cast iron: "Three label rejection letters went through that slot... plus two postcards Pippa never posted."',
        character_test_b:
          'Pippa traces the weathered crown: "Peeling red paint since ’82. Half of Camden stands here waiting for good news."',
        character_test_c:
          'Declan grins: "Even in a gale, my Raleigh courier bike beats Royal Mail’s second-class post."',
        character_test_d:
          'Harriet checks the collection plate: "Last post five-thirty sharp. Like Tuesday print deadlines, it waits for nobody."',
        character_test_e:
          'Gaz taps the cast-iron lip: "Sent our earliest padded cassette demos out of this very box."',
        character_test_f:
          'Cleo admires the scarlet lacquer against damp stone: "Only saturated bit of colour on the entire terrace tonight."',
        default: 'Classic red Royal Mail pillar box guarding the pavement beside No. 42.',
      },
    },
    {
      id: 'porch_prop_streetlamp',
      rect: { x: 1122, y: 24, width: 96, height: 482 },
      walkTo: { x: 1116, y: 528 },
      labelEs: 'Farol Victoriano y Niebla de Camden',
      labelEn: 'Victorian Streetlamp & Camden Mist',
      commentsEs: {
        character_test_a:
          'Jude mira hacia Chalk Farm: "Con esta niebla amarilla sobre los adoquines, hasta un desalojo inminente parece escena de cine."',
        character_test_b:
          'Pippa encuadra el reflejo en el charco: "Luz de sodio sobre piedra mojada: película 800 ASA y cero flash."',
        character_test_c:
          'Declan se sube el cierre del impermeable: "Al fondo están The Stag, Vinyl Exchange y el Metro. Todo el barrio en tres cuadras."',
        character_test_d:
          'Harriet frunce los hombros ante la llovizna: "Un taxi negro tras otro por Chalcot Road y ninguno frena para alguien sin paraguas."',
        character_test_e:
          'Gaz escucha el bullicio distante: "Entre los charcos llega el eco de una prueba de sonido bajando hacia Camden High Street."',
        character_test_f:
          'Cleo respira el aire húmedo: "Halo ámbar cortando la bruma azul; parece una postal nocturna impresa a mano."',
        default: 'El farol de hierro ilumina los charcos de Chalcot Road en dirección al corazón de Camden Town.',
      },
      commentsEn: {
        character_test_a:
          'Jude gazes down Chalk Farm: "In amber mist like this, even an overdue rent bill feels like a romantic film still."',
        character_test_b:
          'Pippa frames the puddle reflection: "Sodium streetlamps on wet flagstones—800 ASA film, no flash required."',
        character_test_c:
          'Declan zips up his mac: "The Stag, Vinyl Exchange and Camden Tube all down the road. Our whole world in three blocks."',
        character_test_d:
          'Harriet tucks her chin against the drizzle: "Black cabs gliding past all evening and none slowing down for a soaked flatmate."',
        character_test_e:
          'Gaz listens past the traffic: "You can almost catch bass rumble drifting up from Camden High Street."',
        character_test_f:
          'Cleo watches mist halo the glass: "Warm sodium amber bleeding into indigo fog—like a hand-tinted postcard."',
        default: 'A Victorian streetlamp shimmering in Chalcot Road puddles towards Camden Town.',
      },
    },
  ],
};

const KITCHEN_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 155, y: 454, width: 970, height: 146 },
  obstacles: [
    { x: 335, y: 432, width: 125, height: 46 }, // Cereal & tea boxes left of fridge (>=20px top overshoot)
    { x: 460, y: 432, width: 212, height: 28 }, // Retro cream fridge base (continuous seam)
    { x: 672, y: 432, width: 258, height: 28 }, // Back sink counter base
    { x: 465, y: 494, width: 445, height: 126 }, // Central wooden kitchen table & chair legs (bottom overshoot)
    { x: 1110, y: 505, width: 150, height: 115 }, // Right foreground oven & counter (right/bottom overshoot)
  ],
  obstacleLabels: [
    { es: 'CAJAS CEREAL', en: 'CEREAL BOXES' },
    { es: 'HELADERA', en: 'FRIDGE' },
    { es: 'MESADA', en: 'SINK COUNTER' },
    { es: 'MESA COCINA', en: 'KITCHEN TABLE' },
    { es: 'HORNO', en: 'STOVE' },
  ],
  depthScale: { minScale: 1.14, maxScale: 1.38 },
  defaultSpawn: { x: 380, y: 530 },
  spawnOverrides: {
    m_door_living_to_kitchen: { x: 236, y: 522 },
    m_door_studio_to_kitchen: { x: 992, y: 512 },
  },
  doorOverrides: {
    m_door_kitchen_to_living: {
      rect: { x: 52, y: 48, width: 228, height: 482 },
      approachPoint: { x: 228, y: 520 },
    },
    m_door_kitchen_to_studio: {
      rect: { x: 974, y: 82, width: 218, height: 412 },
      approachPoint: { x: 995, y: 508 },
    },
  },
  hotspotOverrides: {
    hotspot_simon_lockbox_1994: { x: 390, y: 472 },
  },
  pickupOverrides: {
    [MOVIE_ITEMS.simonStudioKey]: { x: 418, y: 466 },
  },
  occlusion: {
    clipId: 'kitchen-95-table-clip',
    clipPath:
      'M 452,494 L 518,408 L 574,408 L 574,378 L 616,378 L 616,406 L 672,405 L 676,346 L 728,334 L 762,342 L 755,368 L 772,348 L 814,348 L 826,376 L 822,403 L 864,402 L 918,496 L 916,528 L 898,528 L 898,620 L 870,620 L 870,528 L 856,528 L 852,568 L 834,568 L 832,528 L 784,528 L 778,592 L 758,592 L 760,528 L 700,528 L 696,598 L 676,598 L 680,528 L 542,528 L 540,564 L 520,564 L 520,528 L 502,528 L 500,620 L 470,620 L 470,528 L 452,528 Z',
    isBehind: (pos) => pos.y < 530,
  },
  narrativeProps: [
    {
      id: 'kitchen_prop_chores',
      rect: { x: 336, y: 126, width: 108, height: 168 },
      walkTo: { x: 386, y: 506 },
      labelEs: 'Pizarrón de Tareas y Factura de Gas Vencida',
      labelEn: 'Chore Rota & Overdue Gas Bill',
      commentsEs: {
        character_test_a:
          'Jude lee la factura roja: "British Gas amenaza con cortar el martes. Alguien borró todos los nombres del turno de platos menos el de nadie."',
        character_test_b:
          'Pippa suspira: "La tiza dice \'Nombre: basura / Nombre: platos\'. En esta casa la democracia dura lo que tarda en hervir la pava."',
        character_test_c:
          'Declan se ríe: "Yo saqué la basura el jueves pasado... bueno, el antepasado. ¡Pero dejé té nuevo!"',
        character_test_d:
          'Harriet apunta con el dedo el sello rojo: "Si cortan el gas el martes, que Simon pague la reconexión de su bolsillo."',
        character_test_e:
          'Gaz lee el turno borrado: "No me acuerdo si me tocaba barrer el martes o cambiarle las cuerdas a la acústica."',
        character_test_f:
          'Cleo mira la mancha de humedad detrás: "El moho del empapelado ya forma mejor abstracción que mi último fanzine."',
        default: 'Pizarrón colgado entre humedad descascarada y una intimación de corte de gas.',
      },
      commentsEn: {
        character_test_a:
          'Jude eyes the red gas bill: "British Gas threatens cut-off Tuesday. Somebody wiped every name off the washing-up rota too."',
        character_test_b:
          'Pippa sighs: "‘Name: Bins, Name: Dishes.’ Flatmate democracy lasts roughly as long as one kettle boil."',
        character_test_c:
          'Declan grins: "I took the bins out last Thursday... well, the Thursday before. Brought fresh teabags though!"',
        character_test_d:
          'Harriet taps the red demand notice: "If they cut the gas on Tuesday, Simon can pay reconnection himself."',
        character_test_e:
          'Gaz squints at the smudged chalk: "Can’t tell if Tuesday says ‘sweep floor’ or ‘restring acoustic’."',
        character_test_f:
          'Cleo studies the peeling wallpaper behind it: "That damp patch beats my last zine cover for texture."',
        default: 'Chalkboard chore rota pinned above a final-notice gas bill.',
      },
    },
    {
      id: 'kitchen_prop_fridge',
      rect: { x: 472, y: 142, width: 174, height: 256 },
      walkTo: { x: 525, y: 476 },
      labelEs: 'Heladera con Fixture del Arsenal y Suede en Astoria',
      labelEn: 'Fridge (Arsenal Fixtures & Suede Astoria)',
      commentsEs: {
        character_test_a:
          'Jude abre apenas la puerta: "Media leche dudosa, un rollo fotográfico de Pippa enfriándose y la entrada vieja de Suede."',
        character_test_b:
          'Pippa señala la parte superior: "Guardo los rollos Ilford en el estante de la manteca para que no pierdan contraste."',
        character_test_c:
          'Declan toca el calendario rojo: "Arsenal contra Everton, Highbury a las tres. ¡Highbury nunca decepciona tanto como nuestras finanzas!"',
        character_test_d:
          'Harriet cierra la puerta de golpe: "Si alguien vuelve a dejar un pote abierto, lo pongo en la almohada del culpable."',
        character_test_e:
          'Gaz señala la entrada imantada: "Suede en el Astoria... salimos sordos pero convencidos de armar el sótano."',
        character_test_f:
          'Cleo toca el imán oxidado: "Entre tickets de supermercado y fotos de prueba hay más historia nuestra acá que en ningún artículo."',
        default: 'Heladera retro amarillenta tapizada de imanes, listas de compras y entradas viejas.',
      },
      commentsEn: {
        character_test_a:
          'Jude peeks inside: "Half a questionable pint of milk, Pippa’s spare film canisters and an old Suede Astoria stub."',
        character_test_b:
          'Pippa taps the butter shelf: "I chill spare Ilford rolls in there to keep the silver halides crisp."',
        character_test_c:
          'Declan beams at the red chart: "Arsenal fixtures taped up front and centre—much steadier than our rent ledger!"',
        character_test_d:
          'Harriet shuts the door crisply: "One more unlabelled jar in there and it goes on somebody’s pillow."',
        character_test_e:
          'Gaz taps the magnet-pinned gig stub: "Suede at the Astoria—walked out half deaf and dead set on building the cellar rig."',
        character_test_f:
          'Cleo brushes a rusty magnet: "Between Tesco receipts and contact strips, our real archive lives right on this door."',
        default: 'Ageing cream fridge plastered with gig stubs, magnets and football fixtures.',
      },
    },
    {
      id: 'kitchen_prop_sink_window',
      rect: { x: 716, y: 82, width: 194, height: 274 },
      walkTo: { x: 830, y: 476 },
      labelEs: 'Ventana al Patio Trasero y Pileta',
      labelEn: 'Back-Garden Sash Window & Sink',
      commentsEs: {
        character_test_a:
          'Jude mira el patio húmedo: "Valla inclinada, pasto alto y llovizna constante. El paisaje oficial de nuestro segundo invierno en Camden."',
        character_test_b:
          'Pippa mira los azulejos: "La luz gris que entra por acá es increíble para retratos improvisados junto a la tetera."',
        character_test_c:
          'Declan señala el repasador: "El paño de la Union Jack lo dejó Simon antes de desaparecer en el 94."',
        character_test_d:
          'Harriet mira la pila de tazas: "Ocho tazas sucias para seis personas... la aritmética de Chalcot Road."',
        character_test_e:
          'Gaz golpea el borde del fregadero: "De noche se oye el zumbido del tubo del sótano subiendo por la cañería."',
        character_test_f:
          'Cleo mira el jardín salvaje: "Me gusta ese rincón verde descuidado afuera; nadie tuvo tiempo de podarlo entre tanto ensayo."',
        default: 'Ventana de guillotina sobre la pileta llena de tazas con vistas al jardín trasero bajo la lluvia.',
      },
      commentsEn: {
        character_test_a:
          'Jude looks onto the wet garden: "Wonky fence, overgrown weeds, steady drizzle—the official crest of Chalcot Road."',
        character_test_b:
          'Pippa studies the soft window light: "Northern rainlight over the sink makes brilliant accidental portraits."',
        character_test_c:
          'Declan nudges the tea towel: "Simon left that Union Jack towel behind when he vanished in ’94."',
        character_test_d:
          'Harriet glares at the crockery mountain: "Eight stained mugs for six flatmates—pure Chalcot Road maths."',
        character_test_e:
          'Gaz taps the porcelain rim: "Late at night you can hear cellar bass travelling right up the copper pipes."',
        character_test_f:
          'Cleo gazes at the overgrown yard: "Kind of love the untamed weeds out back—none of us ever stayed home long enough to mow."',
        default: 'Sash window overlooking the rainy Camden garden above a stack of stained mugs.',
      },
    },
    {
      id: 'kitchen_prop_table',
      rect: { x: 472, y: 368, width: 416, height: 140 },
      walkTo: { x: 432, y: 545 },
      labelEs: 'Mesa Pintarrajeada, Pava y Partituras',
      labelEn: 'Paint-Stained Table, Kettle & Chords',
      commentsEs: {
        character_test_a:
          'Jude revisa las grillas de acordes: "Mi letra mezclada con manchas de acuarela de Cleo. Acá nació el estribillo de la Cara B."',
        character_test_b:
          'Pippa mueve una taza: "Nadie sabe qué es pintura acrílica y qué es mermelada sobre esta madera."',
        character_test_c:
          'Declan agarra media tostada fría: "Pava siempre tibia, tostada de emergencia y acordes en servilletas. Hogar dulce hogar."',
        character_test_d:
          'Harriet endereza una silla: "Si hay reunión seria en esta casa, siempre termina alrededor de esta pava."',
        character_test_e:
          'Gaz tararea mirando la hoja: "Estos tres acordes menores suenan tristes hasta tocados con la guitarra desenchufada."',
        character_test_f:
          'Cleo señala las manchas azules: "Esa es mi tinta china de la portada del fanzine nº 3; prometo no volver a pintar sobre los platos."',
        default: 'Mesa de cocina marcada por pintura de fanzines, tazas de té y hojas de acordes.',
      },
      commentsEn: {
        character_test_a:
          'Jude traces the chord grids: "My handwriting tangled with Cleo’s paint splatters. Half the Side-B chorus happened right here."',
        character_test_b:
          'Pippa shifts a mug: "Nobody can tell acrylic paint from marmalade on this tabletop any more."',
        character_test_c:
          'Declan eyes the toast plate: "Kettle still warm, spare toast and scrawled chords. Heart of the house."',
        character_test_d:
          'Harriet pulls a chair straight: "Whenever this house faces an actual crisis, it gets thrashed out around this kettle."',
        character_test_e:
          'Gaz hums at the scribbled sheet: "Those three minor chords ache even unplugged."',
        character_test_f:
          'Cleo points at a cobalt stain: "My Indian ink from Zine Issue 3—did swear I’d lay newspaper down next time."',
        default: 'Paint-splattered timber table strewn with chord sheets, mugs and cold toast.',
      },
    },
  ],
};

// Proportional, obstacle-aware architectural configs for all remaining rooms
const ARCHITECTURAL_ROOM_LAYOUTS: Partial<Record<MovieRoomId, RoomStageLayout>> = {
  scene_house_empty_2024: {
    walkBounds: { x: 90, y: 444, width: 1100, height: 146 },
    obstacles: [
      { x: 255, y: 422, width: 175, height: 60 },
      { x: 760, y: 422, width: 185, height: 60 },
    ],
    obstacleLabels: [
      { es: 'RADIO Y CAJAS', en: 'RADIO & CRATES' },
      { es: 'CAJAS 1997', en: "'97 CRATES" },
    ],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 520, y: 528 },
    narrativeProps: [
      {
        id: 'empty_prop_oasis_radio',
        rect: { x: 230, y: 135, width: 230, height: 170 },
        walkTo: { x: 350, y: 506 },
        labelEs: 'Ventana 2024 y Radio BBC',
        labelEn: '2024 Window & BBC Radio',
        commentsEs: {
          character_test_a:
            'Jude contiene el aliento: "Veintisiete años después, la radio vuelve a decir Wembley \'25 como si el tiempo hubiera doblado la esquina."',
          character_test_b:
            'Pippa apoya la cámara apagada: "El polvo flota igual que en 1995, solo cambió el eco de las habitaciones vacías."',
          character_test_c:
            'Declan sonríe con nostalgia: "Pensar que acá no cabía ni la bici de tanto ampli y vinilo."',
          character_test_d:
            'Harriet cruza los brazos: "La prensa vuelve a vender el verano del 95 en cuotas... y aun así nos tiembla el pulso."',
          character_test_e:
            'Gaz gira el dial de la BBC: "Ese timbre de transistor todavía suena igual que cuando esperábamos que nos pasaran de madrugada."',
          character_test_f:
            'Cleo mira las sombras en el suelo: "Paredes desnudas, cajas precintadas y una canción que nunca terminamos de soltar."',
          default:
            'Agosto de 2024: veintisiete años después de cerrar la casa, la radio anuncia el regreso de Oasis y todo vuelve de golpe.',
        },
        commentsEn: {
          character_test_a:
            'Jude catches his breath: "Twenty-seven years on, the wireless says Wembley ’25 and the calendar snaps right back."',
          character_test_b:
            'Pippa rests her hand on her lens: "Dust dances in the exact same rainlight—only the echo changed."',
          character_test_c:
            'Declan smiles wistfully: "Hard to believe six of us barely squeezed past our vinyl stacks in here."',
          character_test_d:
            'Harriet folds her arms: "Selling 1995 nostalgia back to us in instalments—and yet my pulse still jumps."',
          character_test_e:
            'Gaz nudges the BBC dial: "Same warm transistor crackle from when we stayed up hoping Steve Lamacq would spin us."',
          character_test_f:
            'Cleo traces the empty floorboards: "Stripped wallpaper, taped boxes, and one song none of us ever quite put down."',
          default:
            'August 2024: twenty-seven years after locking up Chalcot Road, BBC Radio breaks the reunion news and memory rushes back.',
        },
      },
    ],
  },
  scene_house_studio: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 430, y: 422, width: 410, height: 62 }],
    obstacleLabels: [{ es: 'CONSOLA TASCAM 4P', en: 'TASCAM 4-TRACK DESK' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 300, y: 520 },
    narrativeProps: [
      {
        id: 'studio_prop_eggboxes',
        rect: { x: 280, y: 145, width: 720, height: 165 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Paneles de Hueveras y Amplis del Sótano',
        labelEn: 'Egg-Box Baffling & Cellar Amps',
        commentsEs: {
          character_test_a:
            'Jude sonríe ante el ladrillo forrado: "Cajas de huevos contra la humedad de Camden; acústica cero, convicción total."',
          character_test_b:
            'Pippa ajusta el fotómetro mental: "Una sola bombilla colgando sobre cartón gris: la mejor luz del mundo para nuestras maquetas."',
          character_test_c:
            'Declan golpea la pared hueca: "Tuve que recorrer tres mercados de Kentish Town en bici para conseguir todas estas hueveras."',
          character_test_d:
            'Harriet señala el cableado: "Con lo que gastamos en cinta aisladora podríamos haber pagado la calefacción."',
          character_test_e:
            'Gaz pasa la mano por los paneles: "Secaban el brillo metálico de los platillos justo lo suficiente para grabar en cuatro pistas."',
          character_test_f:
            'Cleo mira la geometría repetida: "Parece una instalación brutalista hecha con sobras de desayuno."',
          default:
            'Cajas de huevos pegadas con cola vinílica para que Mrs. Patel no escuchara los acoples a las tres de la mañana.',
        },
        commentsEn: {
          character_test_a:
            'Jude grins at the brickwork: "Egg cartons stapled over Camden damp—zero acoustic science, total belief."',
          character_test_b:
            'Pippa eyes the lone hanging bulb: "One bare bulb over grey cardboard: still the truest portrait light we ever had."',
          character_test_c:
            'Declan pats a carton: "Cycled across three Kentish Town markets hauling stacks of these on my handlebars."',
          character_test_d:
            'Harriet eyes the gaffer tape: "Half the electricity bill went on copper wire and fuses down here."',
          character_test_e:
            'Gaz touches the dimpled foam: "Tamed the cymbal splash just enough to keep the four-track needles out of the red."',
          character_test_f:
            'Cleo admires the grid: "Looks like brutalist sculpture built entirely out of Sunday fry-up cartons."',
          default:
            'Egg cartons glued to cellar brickwork so Mrs. Patel wouldn’t report three-a.m. feedback down Chalcot Road.',
        },
      },
    ],
  },
  scene_house_attic: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 320, y: 422, width: 250, height: 60 }],
    obstacleLabels: [{ es: 'MESADA DE REVELADO', en: 'DARKROOM BENCH' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 760, y: 525 },
    spawnOverrides: {
      m_door_living_to_attic: { x: 740, y: 525 },
      m_door_roof_to_attic: { x: 860, y: 515 },
    },
    narrativeProps: [
      {
        id: 'attic_prop_safelight',
        rect: { x: 320, y: 145, width: 640, height: 155 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Lámpara Roja de Seguridad y Tiras Colgadas',
        labelEn: 'Red Safelight & Hanging Negatives',
        commentsEs: {
          character_test_a:
            'Jude entrecierra los ojos bajo el foco rojo: "El reino privado de Pippa; acá sus fotos dicen todo lo que nadie se anima a hablar."',
          character_test_b:
            'Pippa revisa las pinzas de madera: "Revelador fresco, fijador justo y la verdad apareciendo despacio sobre el papel Ilford."',
          character_test_c:
            'Declan contiene el aliento por los químicos: "Olor fuerte arriba y gloria al bajar con las copias secas."',
          character_test_d:
            'Harriet lee la hoja de contactos: "Con esas tomas de Glastonbury podríamos desmentir toda la columna cínica de Soho."',
          character_test_e:
            'Gaz observa las siluetas colgadas: "Parecemos una banda de verdad en blanco y negro, sin ni un rasguño en el sonido."',
          character_test_f:
            'Cleo suspira a gusto en la penumbra roja: "Cuarto oscuro bajo tejas de pizarra; el único lugar del mundo donde nadie grita."',
          default:
            'Pinzas de madera sosteniendo contactos en blanco y negro de Camden y Bristol bajo el zumbido rojo del cuarto oscuro.',
        },
        commentsEn: {
          character_test_a:
            'Jude squints under the crimson bulb: "Pippa’s sanctum—where the contact sheets say everything we duck downstairs."',
          character_test_b:
            'Pippa checks a wooden peg: "Fresh developer, steady stop-bath, and the real story rising slow on Ilford fibre paper."',
          character_test_c:
            'Declan sniffs the fixer tray: "Stings the nose up here, beats any album sleeve once the prints dry."',
          character_test_d:
            'Harriet studies the proof sheet: "One print from that Glastonbury roll blows Tamsin’s cynical column clean out of the water."',
          character_test_e:
            'Gaz peers at the monochrome frames: "In black and white we almost look like a band with its act together."',
          character_test_f:
            'Cleo exhales softly in the red glow: "Darkroom beneath slate rafters—the one quiet room in all Camden."',
          default:
            'Wooden clothes pegs holding monochrome Camden and Bristol contact strips under the red darkroom glow.',
        },
      },
    ],
  },
  scene_house_roof: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 830, y: 422, width: 210, height: 58 }],
    obstacleLabels: [{ es: 'CHIMENEA Y ANTENA', en: 'CHIMNEY & AERIAL' }],
    depthScale: { minScale: 0.74, maxScale: 0.96 },
    defaultSpawn: { x: 420, y: 525 },
    narrativeProps: [
      {
        id: 'roof_prop_skyline',
        rect: { x: 160, y: 135, width: 960, height: 190 },
        walkTo: { x: 560, y: 508 },
        labelEs: 'Chimeneas de Chalk Farm y Silueta del Norte de Londres',
        labelEn: 'Chalk Farm Chimneys & North London Skyline',
        commentsEs: {
          character_test_a:
            'Jude respira hondo sobre la pizarra húmeda: "Desde acá arriba Camden parece prometernos todo todavía."',
          character_test_b:
            'Pippa mira hacia Primrose Hill: "Abril del 94 con una sola Polaroid... pensábamos que el pacto nos iba a durar diez años."',
          character_test_c:
            'Declan señala hacia la vía: "El expreso de Euston pitando en la niebla; conozco cada puente entre acá y el centro."',
          character_test_d:
            'Harriet se sujeta el cuello de la chaqueta: "Frío de altura, pero al menos acá arriba nadie nos cobra alquiler por minuto."',
          character_test_e:
            'Gaz mira las antenas inclinadas: "Qué locura haber subido hasta aquí con la acústica solo para sacar una foto del pacto."',
          character_test_f:
            'Cleo observa las chimeneas de ladrillo: "Humo gris contra cielo plomo: Londres entero parece dibujado a carbonilla."',
          default:
            'Desde las pizarras del tejado se distingue la cúpula de Primrose Hill y el murmullo de los trenes de Euston.',
        },
        commentsEn: {
          character_test_a:
            'Jude takes a deep breath on the wet slates: "Up here, Camden still looks like a promise waiting to keep."',
          character_test_b:
            'Pippa looks towards Primrose Hill: "April ’94 with one Polaroid—we honestly thought our rooftop pact was ironclad."',
          character_test_c:
            'Declan points towards the cutting: "Euston express whistling through the fog; know every back alley from here to Soho."',
          character_test_d:
            'Harriet turns up her collar: "Freezing wind, though nobody’s knocking on the roof slate for gas arrears."',
          character_test_e:
            'Gaz eyes the crooked TV aerials: "Mad that we climbed up here with an acoustic just for a pact photo."',
          character_test_f:
            'Cleo traces the chimney pots: "Charcoal smoke on pewter sky—North London looks hand-sketched in soft pencil."',
          default:
            'From the wet slate tiles you can spot Primrose Hill’s ridge and distant trains rumbling out of Euston.',
        },
      },
    ],
  },
  scene_camden_pub: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 250, y: 422, width: 320, height: 64 }],
    obstacleLabels: [{ es: 'MESA DE POOL', en: 'POOL TABLE' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 680, y: 530 },
    narrativeProps: [
      {
        id: 'pub_prop_jukebox',
        rect: { x: 670, y: 140, width: 310, height: 160 },
        walkTo: { x: 760, y: 506 },
        labelEs: 'Rockola de The Stag (20p por tema)',
        labelEn: 'The Stag Jukebox (20p a Play)',
        commentsEs: {
          character_test_a:
            'Jude revisa la grilla iluminada: "Entre Blur y Oasis, Barney siempre esconde un sencillo viejo de los Pogues."',
          character_test_b:
            'Pippa mira los botones gastados: "El brillo ámbar de esta rockola tiñe cada foto de viernes por la noche."',
          character_test_c:
            'Declan busca veinte peniques: "Dos créditos para \'Dirty Old Town\' antes de volver bajo el aguacero."',
          character_test_d:
            'Harriet sonríe apenas: "El único jukebox de Camden donde todavía podés escuchar la conversación."',
          character_test_e:
            'Gaz lee las tarjetas mecanografiadas: "Prensados de 7 pulgadas que ya no conseguís ni rebuscando en Soho."',
          character_test_f:
            'Cleo admira los tubos de neón curvo: "Luz tibia de vidrio pintado contra roble viejo."',
          default:
            'Entre "Common People" y "Supersonic", Barney Moss siempre dejaba una moneda reservada para una vieja balada de Pogues.',
        },
        commentsEn: {
          character_test_a:
            'Jude scans the sunlit strips: "Tucked between Blur and Oasis, Barney always hides an old Pogues 7-inch."',
          character_test_b:
            'Pippa watches the warm tubes: "That amber jukebox glow tints every Friday pint shot we ever took."',
          character_test_c:
            'Declan pats his pocket for a 20p: "Always worth queuing Dirty Old Town before heading back into the rain."',
          character_test_d:
            'Harriet almost smiles: "Only pub in Camden where the jukebox still leaves room to talk."',
          character_test_e:
            'Gaz inspects the typed title strips: "Original 7-inch B-sides you won’t spot on Soho shelves any more."',
          character_test_f:
            'Cleo traces the neon arch: "Stained-glass warmth cutting through dark oak—pure refuge."',
          default:
            'Between Common People and Supersonic, Barney Moss always kept a 20p coin tucked for an old Pogues ballad.',
        },
      },
    ],
  },
  scene_camden_records: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 230, y: 422, width: 350, height: 62 }],
    obstacleLabels: [{ es: 'BATEAS DE VINILOS', en: 'VINYL RACKS' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 640, y: 530 },
    narrativeProps: [
      {
        id: 'records_prop_chart',
        rect: { x: 210, y: 140, width: 860, height: 170 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Pizarra Blur vs. Oasis (Agosto 1995)',
        labelEn: 'Blur vs. Oasis Chart Board (Aug 95)',
        commentsEs: {
          character_test_a:
            'Jude bufa con media sonrisa: "Nidge convirtió la guerra del pop en marcador de quiniela sobre pizarra."',
          character_test_b:
            'Pippa saca mentalmente la foto del mostrador: "Todo Camden opinando frente a la tiza mientras nadie mira los sellos chicos."',
          character_test_c:
            'Declan levanta dos dedos: "Aposto dos pintas en The Stag a que igual termina ganando el ruido de siempre."',
          character_test_d:
            'Harriet señala el recuadro inferior: "Con tal de que no nos cobren recargo por vender nuestra propia cinta, que anoten lo que quieran."',
          character_test_e:
            'Gaz busca detrás de las columnas: "Lo bueno de Nidge es que debajo del marcador siempre esconde joyitas de 7 pulgadas."',
          character_test_f:
            'Cleo mira la caligrafía blanca: "El mundo dividido en dos bandas blancas de Londres mientras Bristol sigue haciendo ruido aparte."',
          default:
            'Nidge anota con tiza la carrera por el número 1 entre "Country House" y "Roll With It" mientras cuida las cintas máster bajo llave.',
        },
        commentsEn: {
          character_test_a:
            'Jude smirks faintly: "Nidge turned the Britpop chart battle into a chalkboard betting slip."',
          character_test_b:
            'Pippa frames the shopfront in her mind: "Everyone arguing over chalk columns while real indie bands scrape by."',
          character_test_c:
            'Declan raises two fingers: "Two pints at The Stag says the press wins bigger than either band."',
          character_test_d:
            'Harriet taps the chalk tally: "Long as Nidge hands back our padlock key without charging commission."',
          character_test_e:
            'Gaz peers below the board: "Best thing about Nidge is the rare 7-inches tucked beneath the counter hype."',
          character_test_f:
            'Cleo eyes the chalk script: "London squeezing a whole summer into two singles while Bristol quietly rewrites the rules."',
          default:
            'Nidge chalks up the chart race between Country House and Roll With It while guarding master tapes behind the counter.',
        },
      },
    ],
  },
  scene_camden_tube: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 525, y: 422, width: 220, height: 60 }],
    obstacleLabels: [{ es: 'MOLINETES NORTHERN LINE', en: 'TICKET BARRIERS' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 350, y: 525 },
    spawnOverrides: {
      m_door_porch_to_tube: { x: 260, y: 525 },
      m_door_records_to_tube: { x: 400, y: 530 },
      m_door_phone_to_tube: { x: 920, y: 525 },
      m_door_primrose_to_tube: { x: 1040, y: 525 },
    },
    narrativeProps: [
      {
        id: 'tube_prop_roundel',
        rect: { x: 540, y: 142, width: 200, height: 155 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Escarapela de Camden Town · Northern Line',
        labelEn: 'Camden Town Roundel · Northern Line',
        commentsEs: {
          character_test_a:
            'Jude mira la escarapela roja y azul: "Trenes de medianoche hacia Soho llenos de periodistas y maquetas en el bolsillo."',
          character_test_b:
            'Pippa ajusta la correa de su cámara: "En estos andenes amarillentos sacás las mejores caras cansadas de todo Londres."',
          character_test_c:
            'Declan apoya el pie junto al molinete: "Diez minutos hasta Tottenham Court Road si no se traba la rama de Charing Cross."',
          character_test_d:
            'Harriet revisa su bono Travelcard: "Dos zonas vencidas ayer... recemos por no encontrar inspector en Soho."',
          character_test_e:
            'Gaz tararea sobre el viento cálido del túnel: "Esa corriente que sube por la escalera suena igual a un acorde suspendido."',
          character_test_f:
            'Cleo mira los azulejos crema: "Círculo rojo, barra azul y olor a frenos calientes. Pulso eléctrico de la ciudad."',
          default:
            'Azulejos crema gastados y el viento caliente de los túneles de Northern Line subiendo hacia Camden High Street.',
        },
        commentsEn: {
          character_test_a:
            'Jude eyes the red-and-blue roundel: "Midnight trains down to Soho—pockets crammed with cassettes and ink-stained proofs."',
          character_test_b:
            'Pippa steadies her camera strap: "Underground tile glare gives you London’s truest tired faces."',
          character_test_c:
            'Declan taps the barrier: "Ten minutes straight to Tottenham Court Road—assuming Charing Cross branch isn’t snarled."',
          character_test_d:
            'Harriet checks her Travelcard: "Expired yesterday. Let’s hope Soho’s barrier inspector took an early break."',
          character_test_e:
            'Gaz listens to the tunnel draught: "That Northern Line rail hum sits right in D-minor."',
          character_test_f:
            'Cleo traces the cream tilework: "Red ring, blue bar, warm brake dust—the subterranean pulse of Camden."',
          default:
            'Scuffed cream tiling and warm draughts rising from the Northern Line platforms towards Camden High Street.',
        },
      },
    ],
  },
  scene_camden_club: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 350, y: 422, width: 280, height: 60 }],
    obstacleLabels: [{ es: 'BAÚLES DE EQUIPO', en: 'FLIGHT CASES' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 240, y: 525 },
    spawnOverrides: {
      m_door_pub_to_club: { x: 215, y: 525 },
      m_door_label_to_club: { x: 1040, y: 525 },
    },
    narrativeProps: [
      {
        id: 'club_prop_rig',
        rect: { x: 220, y: 135, width: 840, height: 175 },
        walkTo: { x: 660, y: 515 },
        labelEs: 'Pared de Calcomanías y Consola de Mick',
        labelEn: "Stickered Backstage Wall & Mick's Rig",
        commentsEs: {
          character_test_a:
            'Jude lee los carteles pegoteados: "Teloneros de bandas que ya firmaron con multinacionales, pegados sobre ladrillo húmedo."',
          character_test_b:
            'Pippa sonríe en la oscuridad del sótano: "Acá no sirve el flash; hay que abrir diafragma y capturar el sudor de la tarima."',
          character_test_c:
            'Declan saluda hacia la cabina: "Tracey manda en la puerta y Mick en cada voltio de este sótano."',
          character_test_d:
            'Harriet huele el aire cargado de cerveza y humo: "Prueba de sonido a las siete, puertas a las ocho, cero margen para errores."',
          character_test_e:
            'Gaz mira los flight cases abollados: "Cada golpe de estos baúles vale más que mil reseñas de suplemento dominical."',
          character_test_f:
            'Cleo pasa el dedo por capas de carteles: "Capas geológicas de conciertos; podés leer cinco años de música rascando la pared."',
          default:
            'Cientos de afiches húmedos del Underworld tapan el ladrillo negro del sótano donde tocó media escena indie de los noventa.',
        },
        commentsEn: {
          character_test_a:
            'Jude scans the layered posters: "Support slots for bands already signed to majors, pasted three inches thick on cellar brick."',
          character_test_b:
            'Pippa grins in the dim backstage glow: "No flash allowed down here—wide-open shutter and pure stage sweat."',
          character_test_c:
            'Declan nods towards the desk: "Tracey rules the door and Mick guards every amp and breaker in the cellar."',
          character_test_d:
            'Harriet breathes the stale-ale air: "Soundcheck seven, doors eight, zero room for missed cues."',
          character_test_e:
            'Gaz taps the dented flight cases: "Every scuff on these road cases outweighs a hundred glossy press quotes."',
          character_test_f:
            'Cleo peels back a damp corner: "Archaeology in wheatpaste—five years of underground gigs layered one sheet over the next."',
          default:
            'Layers of damp Underworld gig bills coat the brick cellar where half the ’90s indie scene cut their teeth.',
        },
      },
    ],
  },
  scene_soho_phonebox: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 465, y: 422, width: 140, height: 60 }],
    obstacleLabels: [{ es: 'CABINA BT ROJA', en: 'RED K6 PHONEBOX' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 310, y: 525 },
    spawnOverrides: {
      m_door_tube_to_soho: { x: 260, y: 525 },
      m_door_press_to_phone: { x: 1020, y: 525 },
    },
    narrativeProps: [
      {
        id: 'phonebox_prop_berwick',
        rect: { x: 470, y: 120, width: 420, height: 240 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Cabina K6 y Vidrieras de Berwick Street',
        labelEn: 'K6 Phonebox & Berwick Street',
        commentsEs: {
          character_test_a:
            'Jude mira los discos en las vidrieras de enfrente: "De estas disquerías salió la mitad de la colección de Nidge."',
          character_test_b:
            'Pippa sonríe viendo los carteles de Father Ted y Before Sunrise: "Verano de 1995 en una sola esquina de Soho."',
          character_test_c:
            'Declan toca el vidrio rojo: "Conozco cada adoquín de Berwick Street de repartir sobres urgente para redacciones."',
          character_test_d:
            'Harriet marca el paso sobre la acera: "Si llegamos diez minutos tarde a la imprenta de Soho, Tamsin no levanta el teléfono."',
          character_test_e:
            'Gaz observa las portadas detrás del cristal: "En Berwick Street siempre encontrás el prensado importado que nadie más trajo."',
          character_test_f:
            'Cleo contempla la cabina roja bajo la lluvia: "Vidrio dividido en cuadrícula perfecta brillando sobre asfalto negro."',
          default:
            'El Soho nocturno huele a café recién molido, lluvia sobre asfalto y tarjetas telefónicas BT olvidadas sobre la repisa.',
        },
        commentsEn: {
          character_test_a:
            'Jude looks across at the shop windows: "Half of Nidge’s prize vinyl crates started life down Berwick Street."',
          character_test_b:
            'Pippa smiles at the Father Ted and Before Sunrise bills: "August 1995 pinned onto one rainy Soho corner."',
          character_test_c:
            'Declan pats the red doorframe: "Know every cobble on Berwick Street from rushing press galleys across Soho."',
          character_test_d:
            'Harriet checks the pavement: "Ten minutes late to the Soho press desk and Tamsin won’t pick up."',
          character_test_e:
            'Gaz eyes the record-sleeve rows across the street: "Only mile in London where rare US pressings sit beside bootleg tapes."',
          character_test_f:
            'Cleo admires the K6 gridwork: "Scarlet iron grid glowing against slick black tarmac."',
          default:
            'Soho at dusk smells of espresso, wet tarmac and spent BT phonecards stacked by the receiver.',
        },
      },
    ],
  },
  scene_soho_press: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 370, y: 422, width: 220, height: 60 }],
    obstacleLabels: [{ es: 'MESA DE EDICIÓN', en: 'LAYOUT DESK' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 250, y: 525 },
    spawnOverrides: {
      m_door_phone_to_press: { x: 240, y: 525 },
      m_door_label_to_press: { x: 1030, y: 525 },
    },
    narrativeProps: [
      {
        id: 'press_prop_galley_board',
        rect: { x: 240, y: 140, width: 800, height: 170 },
        walkTo: { x: 640, y: 506 },
        labelEs: 'Mural de Portadas y Teletipo de Cierre',
        labelEn: 'Cover Proofs Board & Deadline Wire',
        commentsEs: {
          character_test_a:
            'Jude traga saliva mirando los titulares en rojo: "Una sola línea ácida de Tamsin acá y la banda queda ridiculizada en todo el país."',
          character_test_b:
            'Pippa examina las ampliaciones: "Me robó el encuadre sin acreditar la firma del pie de foto, clásico de cierre de martes."',
          character_test_c:
            'Declan escucha el fax escupir hojas: "La máquina hace más ruido que el subte de Northern Line."',
          character_test_d:
            'Harriet aprieta los labios frente al mural: "Si quiere una nota con veneno, va a tener que mirarnos a la cara primero."',
          character_test_e:
            'Gaz lee las columnas sobre discos nuevos: "Párrafos enteros de chismes y dos líneas sobre cómo suena la guitarra."',
          character_test_f:
            'Cleo inspecciona las marcas de corte: "Tipografía apretada, cuchilla de maquetación y titulares hechos para vender miedo."',
          default:
            'Tamsin clava pruebas de color frescas con chinches antes del cierre de los martes mientras el fax escupe gacetillas de Camden.',
        },
        commentsEn: {
          character_test_a:
            'Jude swallows hard at the red markup: "One glib paragraph from Tamsin and we’re a national punchline by Wednesday."',
          character_test_b:
            'Pippa scrutinises the blow-ups: "Cropped tight and zero photographer credit—classic Tuesday deadline ambush."',
          character_test_c:
            'Declan grins beside the fax tray: "That machine chatters louder than the Camden Town escalator."',
          character_test_d:
            'Harriet squares up to the proof wall: "If she wants to print gossip, she can defend it to our faces."',
          character_test_e:
            'Gaz skims the reviews board: "Five hundred words on haircuts and two lines on guitar tone."',
          character_test_f:
            'Cleo eyes the crop marks: "Squeezed headlines, scalpel-trimmed columns and gossip dressed up as critique."',
          default:
            'Tamsin pins fresh Tuesday cover proofs beside a chattering fax spitting out Camden press releases.',
        },
      },
    ],
  },
  scene_soho_label: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 280, y: 422, width: 175, height: 60 }],
    obstacleLabels: [{ es: 'PALET DE VINILOS', en: 'VINYL PALLET' }],
    depthScale: { minScale: 0.76, maxScale: 0.98 },
    defaultSpawn: { x: 230, y: 525 },
    spawnOverrides: {
      m_door_press_to_label: { x: 220, y: 525 },
      m_door_club_to_label: { x: 1030, y: 525 },
    },
    narrativeProps: [
      {
        id: 'label_prop_sleeve_wall',
        rect: { x: 220, y: 140, width: 840, height: 170 },
        walkTo: { x: 590, y: 506 },
        labelEs: 'Estantería de Cajas #004 (Rainy Day Records)',
        labelEn: 'Crate Rack #004 (Rainy Day Records)',
        commentsEs: {
          character_test_a:
            'Jude palidece ante las cajas selladas: "Quinientas copias listas para disquerías... con mi confesión de madrugada prensada en la Cara B."',
          character_test_b:
            'Pippa acaricia el cartón corrugado: "Lo más honesto que grabamos este año está atrapado en el lado equivocado de estas quinientas fundas."',
          character_test_c:
            'Declan ya levanta una caja: "Si hace falta, salgo hoy mismo en bici a recoger cada copia antes de que abran las tiendas."',
          character_test_d:
            'Harriet revisa el número de catálogo: "Rainy Day #004. O paramos el reparto hoy o convertimos el error en leyenda."',
          character_test_e:
            'Gaz sopesa un single en la palma: "Buen gramaje de vinilo, aunque la etiqueta blanca parece escrita a las corridas."',
          character_test_f:
            'Cleo lee el lomo numerado: "Un sello minúsculo en Soho a punto de mandar por correo un secreto entero."',
          default:
            'Quinientos singles de 7 pulgadas listos para repartir en disquerías... con la confesión nocturna de Jude prensada en la Cara B.',
        },
        commentsEn: {
          character_test_a:
            'Jude pales at the sealed cartons: "Five hundred copies bound for London shops... with my 3 a.m. confession pressed on Side B."',
          character_test_b:
            'Pippa touches the corrugated edge: "The truest thing we tracked all year, trapped inside five hundred mispressed sleeves."',
          character_test_c:
            'Declan already has a box under one arm: "Give the word and I’ll bike across town pulling every copy off the racks."',
          character_test_d:
            'Harriet checks the catalogue stamp: "Rainy Day #004. Either we halt dispatch now or own the scandal."',
          character_test_e:
            'Gaz weighs a 7-inch in his palm: "Decent vinyl weight, even if the white label was scribbled in a panic."',
          character_test_f:
            'Cleo reads the crate stencil: "Tiny Soho label one courier trip away from mailing a private heartbreak citywide."',
          default:
            'Five hundred 7-inch singles boxed for London shops... carrying Jude’s 3 a.m. confession pressed onto Side B.',
        },
      },
    ],
  },
  scene_primrose_hill: {
    walkBounds: { x: 95, y: 444, width: 1090, height: 146 },
    obstacles: [{ x: 540, y: 422, width: 200, height: 60 }],
    obstacleLabels: [{ es: 'BANCO DE MADERA', en: 'PARK BENCH' }],
    depthScale: { minScale: 0.74, maxScale: 0.96 },
    defaultSpawn: { x: 350, y: 525 },
    spawnOverrides: {
      m_door_tube_to_primrose: { x: 260, y: 525 },
    },
    narrativeProps: [
      {
        id: 'primrose_prop_london_dawn',
        rect: { x: 160, y: 130, width: 960, height: 195 },
        walkTo: { x: 480, y: 515 },
        labelEs: 'Amanecer sobre Londres · Septiembre de 1997',
        labelEn: 'Dawn over London · September 1997',
        commentsEs: {
          character_test_a:
            'Jude mira hacia Chalcot Road abajo en la bruma: "El verano del 95 nos pareció eterno hasta este amanecer."',
          character_test_b:
            'Pippa alza la Pentax por última vez: "Ni falta hace el rollo nuevo: la ciudad entera queda grabada en luz dorada."',
          character_test_c:
            'Declan apoya una mano en el banco: "Por Barney, por las noches en The Stag y por las llaves del nº 42."',
          character_test_d:
            'Harriet suelta una respiración larga: "Terminamos el contrato enteros y sin deberle excusas a nadie."',
          character_test_e:
            'Gaz sonríe mirando las torres lejanas: "Cambiamos de barrio, pero ese acorde final sigue sonando limpio."',
          character_test_f:
            'Cleo contempla el sol pálido sobre el Támesis: "Londres entero se vuelve acuarela tibia antes de arrancar otra etapa."',
          default:
            'Desde lo alto de la colina la ciudad entera brilla en oro pálido mientras el contrato de Chalcot Road llega a su último día.',
        },
        commentsEn: {
          character_test_a:
            'Jude looks down towards Chalcot Road in the mist: "Summer ’95 felt endless right up until this sunrise."',
          character_test_b:
            'Pippa raises her Pentax one last time: "Don’t even need a fresh roll—London’s etched clear in morning gold."',
          character_test_c:
            'Declan rests his hand on the bench: "To Barney, to Friday nights at The Stag, and to No. 42."',
          character_test_d:
            'Harriet lets out a long breath: "Lease wraps up clean, and we don’t owe anybody an apology."',
          character_test_e:
            'Gaz smiles across the rooftops: "Moving out doesn’t silence that last chord ringing out down below."',
          character_test_f:
            'Cleo watches pale gold wash over the Thames: "The whole city turns to warm watercolour before the next chapter starts."',
          default:
            'From the hilltop ridge all of London glows pale gold as the Chalcot Road lease reaches its final morning.',
        },
      },
    ],
  },
};

const EMPTY_2024_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 85, y: 454, width: 1110, height: 148 },
  obstacles: [
    { x: 620, y: 432, width: 178, height: 52 }, // Small table holding BBC radio (>=20px top overshoot)
    { x: 920, y: 432, width: 325, height: 190 }, // Stacked '97 removal crates (overshoots top, right & bottom)
  ],
  obstacleLabels: [
    { es: 'MESITA RADIO', en: 'RADIO TABLE' },
    { es: 'CAJAS 1997', en: "'97 CRATES" },
  ],
  depthScale: { minScale: 0.84, maxScale: 1.24 },
  defaultSpawn: { x: 460, y: 538 },
  spawnOverrides: {
    m_door_porch_to_2024: { x: 840, y: 540 },
    m_door_primrose_to_2024: { x: 460, y: 538 },
  },
  doorOverrides: {
    m_door_2024_to_porch: {
      rect: { x: 1172, y: 112, width: 96, height: 245 },
      approachPoint: { x: 882, y: 536 },
    },
  },
  hotspotOverrides: {
    hotspot_radio_2024: { x: 705, y: 472 },
    hotspot_sealed_box_2024: { x: 892, y: 498 },
    hotspot_epilogue_turntable_2024: { x: 892, y: 498 },
  },
  pickupOverrides: {
    [MOVIE_ITEMS.sealedBoxTicket]: { x: 850, y: 490 },
  },
  narrativeProps: [
    {
      id: 'empty_art_window',
      rect: { x: 266, y: 62, width: 245, height: 315 },
      walkTo: { x: 385, y: 510 },
      labelEs: 'Ventanal de Camden · Lluvia de 2024',
      labelEn: 'Camden Sash Window · 2024 Rain',
      commentsEs: {
        character_test_a:
          'Jude contempla los tejados de siempre: "Veintisiete años después, el barrio cambió de dueños pero la lluvia de Camden suena idéntica."',
        character_test_b:
          'Pippa pasa la yema por el alféizar: "La misma luz plomiza con la que revelábamos carretes en el 95."',
        character_test_c:
          'Declan asiente sonriendo: "De afuera todo parece igual; acá adentro ya no quedan ni los carteles pegados."',
        character_test_d:
          'Harriet observa los marcos despintados: "El casero prometió restaurar la madera en 1996... cumplió con su puntualidad habitual."',
        character_test_e:
          'Gaz mira caer el agua: "En la memoria el piso parecía más grande; hoy caben dos acordes y un eco."',
        character_test_f:
          'Cleo contempla la cuadrícula gris: "Vidrio húmedo, cielo bajo y las marcas exactas donde colgamos nuestras fotos."',
        default:
          'Agosto de 2024: veintisiete años después de cerrar la casa, los mismos tejados de pizarra siguen brillando bajo la lluvia.',
      },
      commentsEn: {
        character_test_a:
          'Jude gazes over the rooftops: "Twenty-seven years on, Camden switched landlords but the drizzle keeps exact time."',
        character_test_b:
          'Pippa brushes the sill: "Exact same pewter daylight we shot our ’95 contact sheets by."',
        character_test_c:
          'Declan nods warmly: "Outside looks untouched; indoors even the blue-tack shadows look older."',
        character_test_d:
          'Harriet eyes the peeling sash: "Landlord promised fresh gloss paint back in ’96—true to his word as ever."',
        character_test_e:
          'Gaz watches the rain: "Room felt cavernous back then; now it holds two echoes and a handful of chords."',
        character_test_f:
          'Cleo studies the wet panes: "Steamed glass, low sky and faint rectangles where our gig flyers hung."',
        default:
          'August 2024: twenty-seven years after handing back the keys, the exact same Camden slate roofs glisten in the rain.',
      },
    },
    {
      id: 'empty_art_frames',
      rect: { x: 572, y: 120, width: 225, height: 170 },
      walkTo: { x: 560, y: 515 },
      labelEs: 'Huellas de Pósters en el Empapelado',
      labelEn: 'Faded Poster Ghosts on Wallpaper',
      commentsEs: {
        character_test_a:
          'Jude señala los rectángulos más oscuros: "Acá colgaba Blur en el Astoria y más allá el cartel de Pulp."',
        character_test_b:
          'Pippa sonríe triste: "Las sombras de papel pintado marcan cada gira que ya no figura en ningún archivo."',
        character_test_c:
          'Declan toca la pared: "Quedó hasta un trozo de cinta marrón del invierno del 95."',
        character_test_d:
          'Harriet cruza los brazos: "Veintisiete años de silencio y el empapelado todavía recuerda dónde estuvo la música."',
        character_test_e:
          'Gaz inclina la cabeza: "En ese hueco colgaba la correa vieja de la guitarra antes de bajarla al sótano."',
        character_test_f:
          'Cleo sigue los bordes descoloridos: "Negativos de papel dejados por el sol de treinta veranos."',
        default:
          'Rectángulos oscuros sobre el empapelado desprendido marcan dónde colgaban los carteles de 1995.',
      },
      commentsEn: {
        character_test_a:
          'Jude points at the dark squares: "Blur at the Astoria hung right there, Pulp just to the left."',
        character_test_b:
          'Pippa smiles softly: "Wallpaper ghosts mapping every gig poster nobody bothered archiving."',
        character_test_c:
          'Declan picks at a corner: "Still a sliver of parcel tape holding fast from winter ’95."',
        character_test_d:
          'Harriet folds her arms: "Twenty-seven quiet years and the plaster still remembers where the posters lived."',
        character_test_e:
          'Gaz tilts his head: "Used to hang my spare guitar strap off the picture hook right there."',
        character_test_f:
          'Cleo traces the pale outlines: "Sun-bleached negatives left behind by thirty summers."',
        default:
          'Faded rectangles across peeling wallpaper show where the 1995 gig posters hung.',
      },
    },
    {
      id: 'empty_art_boxes',
      rect: { x: 1020, y: 240, width: 225, height: 330 },
      walkTo: { x: 878, y: 536 },
      labelEs: 'Cajas BOOKS / MISC / VINYL 97',
      labelEn: 'BOOKS / MISC / VINYL 97 Crates',
      commentsEs: {
        character_test_a:
          'Jude lee su propia letra en marcador: "\'VINYL 97\'. Guardamos lo esencial y dejamos el resto cerrado con cinta."',
        character_test_b:
          'Pippa mira la caja de misceláneos: "Ahí deben seguir mis negativos de repuesto envueltos en papel manteca."',
        character_test_c:
          'Declan apoya la mano sobre la pila: "Tres cajas aguantando veintisiete años de mudanza suspendida."',
        character_test_d:
          'Harriet revisa el precinto: "Cinta de embalar amarilla todavía firme desde septiembre del 97."',
        character_test_e:
          'Gaz suspira ilusionado: "Si abrimos la de vinilos, fijo que aparece el prensado de prueba de Rainy Day."',
        character_test_f:
          'Cleo acaricia los lomos de cartón: "Toda una casa condensada en tres cubos de papel marrón."',
        default:
          'Cajas selladas desde septiembre de 1997: vinilos de 7 pulgadas, libros subrayados y restos de la mejor noche del grupo.',
      },
      commentsEn: {
        character_test_a:
          'Jude reads his own marker scrawl: "‘VINYL 97’. Boxed the essentials and taped the rest shut."',
        character_test_b:
          'Pippa eyes the MISC carton: "Spare negative sleeves wrapped in greaseproof paper should still sit inside."',
        character_test_c:
          'Declan rests his palm on the stack: "Three cartons outlasting twenty-seven years of stalled removals."',
        character_test_d:
          'Harriet tests the tape seam: "Brown parcel tape still holding since September ’97."',
        character_test_e:
          'Gaz brightens: "Crack open VINYL 97 and I bet our Rainy Day test pressing sits right on top."',
        character_test_f:
          'Cleo traces the stencilled black letters: "An entire household folded into three brown cardboard cubes."',
        default:
          'Boxes sealed since September 1997: 7-inch singles, dog-eared paperbacks and keepsakes from the band’s last night.',
      },
    },
  ],
};

const STUDIO_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 110, y: 434, width: 1060, height: 164 },
  obstacles: [
    { x: 470, y: 414, width: 410, height: 36 }, // Marshall amp stack & cellar drums (>=20px top overshoot)
    { x: 520, y: 492, width: 670, height: 128 }, // Foreground Tascam 4-track console desk (right & bottom overshoot)
  ],
  obstacleLabels: [
    { es: 'AMPLI Y BATERÍA', en: 'MARSHALL & DRUMS' },
    { es: 'CONSOLA TASCAM 4P', en: 'TASCAM 4-TRACK DESK' },
  ],
  depthScale: { minScale: 0.86, maxScale: 1.3 },
  defaultSpawn: { x: 292, y: 520 },
  spawnOverrides: {
    m_door_kitchen_to_studio: { x: 292, y: 520 },
  },
  doorOverrides: {
    m_door_studio_to_kitchen: {
      rect: { x: 22, y: 38, width: 215, height: 462 },
      approachPoint: { x: 258, y: 514 },
    },
  },
  hotspotOverrides: {
    hotspot_tascam_1997: { x: 912, y: 448 },
  },
  occlusion: {
    clipId: 'studio-95-tascam-desk-clip',
    clipPath: 'M 516,472 L 634,372 L 778,358 L 1036,386 L 1134,448 L 1134,620 L 516,620 Z',
    isBehind: (pos) => pos.y < 512,
  },
  narrativeProps: [
    {
      id: 'studio_art_marshall',
      rect: { x: 525, y: 165, width: 195, height: 190 },
      walkTo: { x: 505, y: 472 },
      labelEs: 'Torre Marshall & Batería de Ensayo',
      labelEn: 'Marshall Stack & Rehearsal Kit',
      commentsEs: {
        character_test_a:
          'Jude golpea con suavidad la rejilla: "Rescatado de la casa de empeños justo a tiempo; medio barrio supo cuando volvió a rugir."',
        character_test_b:
          'Pippa mira la bombilla sobre el cabezal: "Luz ámbar reflejada en el logo blanco de Marshall: puro 1995 en sótano húmedo."',
        character_test_c:
          'Declan señala los parches: "Trapos y cinta gaffer en los platillos para que Mrs. Patel no llame al municipio."',
        character_test_d:
          'Harriet revisa las zapatillas eléctricas en el suelo: "Milagro que no saltara el disyuntor de Chalcot Road en cada acorde."',
        character_test_e:
          'Gaz acaricia el cabezal con devoción: "Válvulas calientes y ganancia al siete; el único mueble de esta casa que nunca nos falló."',
        character_test_f:
          'Cleo sonríe ante las cajas de huevos en el ladrillo: "Acústica artesanal pegada con cola blanca alrededor de un monstruo de válvulas."',
        default:
          'El cabezal Marshall rescatado del empeño y los platillos con cinta de gaffer para no despertar a Mrs. Patel.',
      },
      commentsEn: {
        character_test_a:
          'Jude taps the speaker cloth: "Bailed out of the pawn shop just in time; half of Camden knew the second it roared back on."',
        character_test_b:
          'Pippa eyes the bulb glow across the logo: "Warm tungsten glinting off that white Marshall script—cellar ’95 in one frame."',
        character_test_c:
          'Declan points at the cymbals: "Tea towels and gaffer tape on the bronze so Mrs. Patel wouldn’t dial the noise patrol."',
        character_test_d:
          'Harriet eyes the daisy-chained sockets on the boards: "Miracle these floorboards never blew the house fuse."',
        character_test_e:
          'Gaz rests his hand on the head unit lovingly: "Warm valves and gain at seven—only piece of kit here that never let us down."',
        character_test_f:
          'Cleo grins at the egg cartons beside it: "Breakfast-box baffling wrapped around fifty watts of cellar thunder."',
        default:
          'The pawn-shop rescued Marshall head and gaffer-taped cymbals rigged so Mrs. Patel wouldn’t ring Camden Council.',
      },
    },
    {
      id: 'studio_art_posters',
      rect: { x: 255, y: 128, width: 175, height: 155 },
      walkTo: { x: 345, y: 470 },
      labelEs: 'Pósters Pulp, Blur & Hueveras Acústicas',
      labelEn: 'Pulp & Blur Cellar Flyers & Baffling',
      commentsEs: {
        character_test_a:
          'Jude señala las hojas pegadas: "Conciertos de referencia mirando desde el ladrillo cada vez que grabamos una toma."',
        character_test_b:
          'Pippa sonríe: "La mitad de esos carteles tiene manchas de humedad del sótano, y aun así parecen museo."',
        character_test_c:
          'Declan bromea: "Si se despegan otro milímetro, ya cubren menos que nuestras disculpas al casero."',
        character_test_d:
          'Harriet apunta al póster de Camden al fondo: "Cuando tocamos esa noche abajo en High Street no dormimos en dos días."',
        character_test_e:
          'Gaz señala el micrófono junto al taburete: "Pones la voz mirando al ladrillo y la habitación entera te da reverb natural."',
        character_test_f:
          'Cleo observa las guitarras apoyadas contra el radiador: "Ojo con el calor de ese radiador viejo, que tuerce los mástiles."',
        default:
          'Carteles húmedos de Pulp, Blur, Oasis y fechas locales pegados entre paneles de cartón en el sótano.',
      },
      commentsEn: {
        character_test_a:
          'Jude nods at the brick flyers: "Every gig we measured ourselves against, watching over every vocal take."',
        character_test_b:
          'Pippa grins: "Cellar damp curled every corner and they still look better than an exhibition."',
        character_test_c:
          'Declan laughs: "One more winter damp spell and they’ll peel faster than our rent promises."',
        character_test_d:
          'Harriet taps the Camden flyer across the room: "Didn’t sleep for forty-eight hours after that High Street showcase."',
        character_test_e:
          'Gaz glances towards the vocal mic: "Point the cardioid towards the brickwork and you get free slapback echo."',
        character_test_f:
          'Cleo eyes the gigbags leaning beside the radiator: "Mind that cast-iron heat—it warps guitar necks faster than rain."',
        default:
          'Damp flyers of Pulp, Blur, Oasis and Camden nights tacked between cellar egg cartons.',
      },
    },
    {
      id: 'studio_art_tascam',
      rect: { x: 660, y: 365, width: 390, height: 185 },
      walkTo: { x: 492, y: 522 },
      labelEs: 'Portastudio Tascam 424 y Cintas Demo',
      labelEn: 'Tascam 424 Portastudio & Demo Tapes',
      commentsEs: {
        character_test_a:
          'Jude baja la vista a los vúmetros: "Cuatro pistas en cromo y una confesión grabada a las tres de la madrugada que nunca debió salir de este cuarto."',
        character_test_b:
          'Pippa observa las agujas bailando: "Esos dos vúmetros naranjas son el corazón latiendo de toda la casa."',
        character_test_c:
          'Declan revisa los casetes sueltos sobre la mesa: "Ojo con mezclar las TDK buenas con las maquetas viejas de ensayo."',
        character_test_d:
          'Harriet prueba los faders deslizantes: "Pista 1 guitarra, pista 2 bajo, pista 3 voz... y pista 4 reservada para problemas."',
        character_test_e:
          'Gaz ajusta el potenciómetro con cuidado: "Saturar apenas la entrada de la Tascam le da más calor que cualquier estudio caro de Soho."',
        character_test_f:
          'Cleo lee las notas manuscritas junto al deck: "Cintas de cromo, púas tiradas y ruido de cinta. El verdadero máster de nuestra historia."',
        default:
          'Cuatro pistas analógicas latiendo en el sótano húmedo: aquí se grabó la Cara B sin que nadie supiera quién escuchaba.',
      },
      commentsEn: {
        character_test_a:
          'Jude lowers his eyes to the VU meters: "Four chrome tracks and a 3 a.m. confession that was never meant to leave this basement."',
        character_test_b:
          'Pippa watches the amber needles dance: "Those twin backlit meters are the heartbeat of the whole flat."',
        character_test_c:
          'Declan checks the loose cassettes on the table: "Careful not to muddle our blank TDKs with rough rehearsal dubs."',
        character_test_d:
          'Harriet tests a fader track: "Track one guitar, two bass, three vocal... track four always ends up holding trouble."',
        character_test_e:
          'Gaz nudges the trim knob gently: "Pushing the Tascam preamps just past zero sounds warmer than any big Soho desk."',
        character_test_f:
          'Cleo reads the scrawled tracklist beside the deck: "Chrome bias, stray plectrums and sweet tape hiss—the real diary of us."',
        default:
          'Four analogue tracks humming in the damp cellar—where the Side-B confession went straight to cassette.',
      },
    },
  ],
};

const PUB_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 100, y: 472, width: 1070, height: 132 },
  obstacles: [
    { x: 0, y: 448, width: 376, height: 174 }, // Green-baize pool table & cues (overshoots top, left, bottom)
    { x: 185, y: 448, width: 625, height: 56 }, // Mahogany bar counter & stools (overshoots top)
    { x: 878, y: 448, width: 196, height: 62 }, // Glowing jukebox (overshoots top)
    { x: 1030, y: 528, width: 250, height: 94 }, // Foreground-right drinks table & stool (overshoots right & bottom)
  ],
  obstacleLabels: [
    { es: 'MESA DE POOL', en: 'POOL TABLE' },
    { es: 'BARRA THE STAG', en: 'THE STAG BAR' },
    { es: 'ROCKOLA', en: 'JUKEBOX' },
    { es: 'MESA BAR', en: 'BAR TABLE' },
  ],
  depthScale: { minScale: 0.78, maxScale: 1.08 },
  defaultSpawn: { x: 445, y: 548 },
  spawnOverrides: {
    m_door_porch_to_pub: { x: 445, y: 548 },
    m_door_club_to_pub: { x: 1035, y: 518 },
  },
  doorOverrides: {
    m_door_pub_to_porch: {
      rect: { x: 4, y: 140, width: 78, height: 300 },
      approachPoint: { x: 398, y: 530 },
    },
    m_door_pub_to_club: {
      rect: { x: 1138, y: 162, width: 128, height: 320 },
      approachPoint: { x: 1122, y: 514 },
    },
  },
  hotspotOverrides: {
    hotspot_barney_wake_1997: { x: 582, y: 500 },
  },
  pickupOverrides: {
    [MOVIE_ITEMS.glastoFilmRoll]: { x: 422, y: 506 },
    [MOVIE_ITEMS.barneyPick]: { x: 648, y: 494 },
  },
  npcOverrides: {
    npc_barney: { x: 582, y: 536 },
  },
  narrativeProps: [
    {
      id: 'pub_art_jukebox',
      rect: { x: 892, y: 274, width: 175, height: 222 },
      walkTo: { x: 856, y: 524 },
      labelEs: 'Rockola Luminosa de The Stag',
      labelEn: 'The Stag Neon Jukebox',
      commentsEs: {
        character_test_a:
          'Jude recorre los rótulos mecanografiados: "Entre Blur y Oasis, Barney siempre esconde un single de Pogues pagado de antemano."',
        character_test_b:
          'Pippa mira los arcos de vidrio coloreado: "Esta luz de vitral sobre la alfombra saca colores increíbles en película rápida."',
        character_test_c:
          'Declan saca veinte peniques del bolsillo: "Siempre pongo \'Fairytale\' o \'Dirty Old Town\' antes de salir a la lluvia."',
        character_test_d:
          'Harriet se apoya junto al selector: "Al menos esta rockola no sube el volumen por encima de la barra cuando hay partido."',
        character_test_e:
          'Gaz mira el brazo interno detrás del cristal: "Me encanta escuchar el clic mecánico cuando agarra un 7 pulgadas original."',
        character_test_f:
          'Cleo sonríe ante el brillo ámbar y carmesí: "Vitral art déco sobre linóleo gastado; el único altar cálido de Camden."',
        default:
          '20 peniques por tema: entre "Common People" y "Supersonic", Barney siempre dejaba una balada guardada.',
      },
      commentsEn: {
        character_test_a:
          'Jude checks the typed strips: "Tucked between Blur and Oasis, Barney always kept a Pogues 7-inch pre-queued."',
        character_test_b:
          'Pippa admires the stained-glass glow: "Those warm coloured arches spill magic across the pub rug on fast film."',
        character_test_c:
          'Declan pulls a 20p piece from his pocket: "Never leave The Stag without spinning Dirty Old Town first."',
        character_test_d:
          'Harriet leans beside the selector: "Only jukebox in Camden that doesn’t drown out an actual bar argument."',
        character_test_e:
          'Gaz peers at the carousel mechanism: "Still love that mechanical clunk as the arm drops onto real 45 RPM vinyl."',
        character_test_f:
          'Cleo warms her hands near the amber tubes: "Stained-glass light over threadbare carpet—Camden’s finest sanctuary."',
        default:
          '20p a spin: tucked between Common People and Supersonic, Barney always queued an old Pogues ballad.',
      },
    },
    {
      id: 'pub_art_pool',
      rect: { x: 12, y: 405, width: 326, height: 185 },
      walkTo: { x: 394, y: 544 },
      labelEs: 'Mesa de Pool y Tacos Gastados',
      labelEn: 'Green-Baize Pool Table',
      commentsEs: {
        character_test_a:
          'Jude alinea la bola negra de ojo: "Acá Declan y yo perdimos el último billete de veinte antes de Glastonbury."',
        character_test_b:
          'Pippa observa la lámpara verde colgante: "La sombra recortada sobre el paño es literalmente la portada de nuestro próximo sencillo."',
        character_test_c:
          'Declan levanta un taco torcido: "La punta está gastada a la izquierda, ¡por eso se me fue la blanca la semana pasada!"',
        character_test_d:
          'Harriet apoya un codo en el canto de madera: "Dos pintas de apuesta máxima, que mañana tocamos temprano."',
        character_test_e:
          'Gaz prueba el peso de una bola amarilla: "Manchas de Guinness del 89 en este paño verde; pura historia del barrio."',
        character_test_f:
          'Cleo sonríe ante el contraste de color: "Verde billar bajo pantalla de chapa esmaltada; composición geométrica perfecta."',
        default:
          'Paño verde manchado de Guinness de los viernes: acá Jude y Declan perdieron la apuesta de Glastonbury.',
      },
      commentsEn: {
        character_test_a:
          'Jude lines up an imaginary eight-ball shot: "Declan and I blew our last twenty quid here right before Glastonbury."',
        character_test_b:
          'Pippa studies the low green lampshade: "That hard pool-light pool over worn baize begs for black-and-white contrast."',
        character_test_c:
          'Declan picks up a warped cue: "The tip’s shaved crooked—that’s why the cue ball hopped off last Friday!"',
        character_test_d:
          'Harriet rests against the mahogany cushion: "Two-pint wager limit tonight—we’ve an early call tomorrow."',
        character_test_e:
          'Gaz rolls a yellow ball across the felt: "Guinness rings dating back to ’89 stitched into this green cloth."',
        character_test_f:
          'Cleo admires the colour block: "Emerald baize under an enamel shade—sharpest composition on Chalcot Road."',
        default:
          'Friday Guinness stains on worn green baize—where Jude and Declan lost their Glastonbury pool bet.',
      },
    },
    {
      id: 'pub_art_wall_posters',
      rect: { x: 856, y: 66, width: 288, height: 196 },
      walkTo: { x: 840, y: 520 },
      labelEs: 'Carteles Blur, Oasis \'94 & Supergrass',
      labelEn: "Blur, Oasis '94 & Supergrass Wall",
      commentsEs: {
        character_test_a:
          'Jude lee las fechas enmarcardas: "Astoria, Oasis del 94 y Supergrass cuando todavía entraban todos en una furgoneta."',
        character_test_b:
          'Pippa señala el cartel de Oasis \'94: "Esa noche el foso era puro sudor y lente empañada; volví a casa con tres tomas salvables."',
        character_test_c:
          'Declan señala el de Supergrass: "¡\'Alright\' sonaba en cada radio de reparto por todo Soho!"',
        character_test_d:
          'Harriet apunta a la esquina derecha: "Un par de meses más y ponemos nuestro propio cartel enmarcado entre esos dos."',
        character_test_e:
          'Gaz mira las tipografías de gira: "Todos esos conciertos pasaron a diez cuadras de nuestra sala de ensayo."',
        character_test_f:
          'Cleo observa la pared de madera barnizada: "Marcos baratos protegiendo tinta de cartel callejero como si fueran óleos."',
        default:
          'Carteles enmarcados de Blur en el Astoria, Oasis \'94 y Supergrass tapizan la pared de roble de The Stag.',
      },
      commentsEn: {
        character_test_a:
          'Jude reads the framed bills: "Astoria dates, Oasis ’94 and Supergrass when all of them still squeezed into one transit van."',
        character_test_b:
          'Pippa taps the Oasis ’94 frame: "Steam fogged my 50mm lens dead solid that night—rescued three frames on the whole roll."',
        character_test_c:
          'Declan grins at Supergrass: "Couldn’t cycle half a block down Soho without hearing Alright blasting from a shop door!"',
        character_test_d:
          'Harriet points at a blank gap on the oak panelling: "Give us three months and we hang our own bill right between them."',
        character_test_e:
          'Gaz traces the tour dates: "Every single one of those gigs kicked off within ten minutes’ walk of our cellar."',
        character_test_f:
          'Cleo admires the varnished wood wall: "Cheap frames preserving street wheatpaste as if it were fine art."',
        default:
          "Framed gig bills for Blur @ Astoria, Oasis '94 and Supergrass lining The Stag’s timber wall.",
      },
    },
    {
      id: 'pub_art_bar_taps',
      rect: { x: 228, y: 120, width: 530, height: 270 },
      walkTo: { x: 486, y: 522 },
      labelEs: 'Tiradores de Cerveza y Vitral THE STAG',
      labelEn: 'THE STAG Ale Pumps & Stained Glass',
      commentsEs: {
        character_test_a:
          'Jude apoya la mano en la caoba: "Cuatro tiradores de ale tibia y el espejo dorado donde nos vimos crecer desde 1993."',
        character_test_b:
          'Pippa mira los vitrales detrás de la barra: "Ese vidrio rojo y ámbar calienta todo el fondo cuando llueve afuera."',
        character_test_c:
          'Declan mira las pintas servidas: "Una pinta honesta sin música atronadora; por eso Barney jamás cambia este mostrador."',
        character_test_d:
          'Harriet lee el pizarrón del menú a la izquierda: "Precios honestos de barrio antes de que conviertan Camden en postal turística."',
        character_test_e:
          'Gaz observa las botellas al fondo: "Cuando tocábamos mal en el sótano, Barney nos esperaba acá con dos pintas y silencio comprensivo."',
        character_test_f:
          'Cleo disfruta el reflejo cálido en el vidrio grabado: "Oro viejo sobre roble lustrado; nadie en Londres ilumina un pub mejor."',
        default:
          'La barra de caoba de The Stag con sus tiradores tradicionales y las botellas brillando frente al letrero dorado.',
      },
      commentsEn: {
        character_test_a:
          'Jude rests his palm on the mahogany: "Four hand-pulled ale pumps and the gilt mirror that watched us grow up since ’93."',
        character_test_b:
          'Pippa gazes at the stained glass behind the bar: "Amber and ruby leadlight makes the whole back wall glow when rain hits the street."',
        character_test_c:
          'Declan eyes the settled pints: "Proper pint, proper wood, zero nonsense—Barney never chased trends."',
        character_test_d:
          'Harriet checks the chalk menu board: "Real neighbourhood prices before half of Camden turned into tourist tat."',
        character_test_e:
          'Gaz watches the amber bottles: "Whenever a cellar take fell flat, Barney waited right here with two quiet pints."',
        character_test_f:
          'Cleo admires the gilt THE STAG lettering: "Burnished gold leaf over oak—nobody lights a local quite like this."',
        default:
          'The Stag’s mahogany bar with hand-pulled real ale pumps gleaming before gilded timber shelving.',
      },
    },
  ],
};

const RECORDS_ART_LAYOUT: RoomStageLayout = {
  walkBounds: { x: 120, y: 470, width: 1020, height: 132 },
  obstacles: [
    { x: 0, y: 448, width: 356, height: 174 }, // Left 7-inch vinyl browser bins (>=20px top/left/bottom overshoot)
    { x: 340, y: 448, width: 274, height: 48 }, // Back-center new-release racks (top overshoot & joined to left bins)
    { x: 742, y: 448, width: 538, height: 174 }, // Impenetrable right sales counter, Aiwa & Technics (top, right & bottom overshoot)
  ],
  obstacleLabels: [
    { es: 'BATEAS 7"', en: '7" BROWSER BINS' },
    { es: 'NOVEDADES', en: 'NEW RELEASES' },
    { es: 'MOSTRADOR', en: 'SHOP COUNTER' },
  ],
  depthScale: { minScale: 0.8, maxScale: 1.12 },
  defaultSpawn: { x: 480, y: 548 },
  spawnOverrides: {
    m_door_porch_to_records: { x: 465, y: 548 },
    m_door_tube_to_records: { x: 580, y: 572 },
  },
  doorOverrides: {
    m_door_records_to_porch: {
      rect: { x: 4, y: 140, width: 74, height: 310 },
      approachPoint: { x: 396, y: 545 },
    },
    m_door_records_to_tube: {
      rect: { x: 1185, y: 140, width: 88, height: 300 },
      approachPoint: { x: 716, y: 578 },
    },
  },
  hotspotOverrides: {
    hotspot_nidge_counter: { x: 642, y: 528 },
  },
  npcOverrides: {
    npc_nidge: { x: 676, y: 530 },
  },
  narrativeProps: [
    {
      id: 'records_art_board',
      rect: { x: 700, y: 62, width: 342, height: 152 },
      walkTo: { x: 590, y: 526 },
      labelEs: 'Pizarra "BLUR vs OASIS" · Vinyl Exchange',
      labelEn: '"BLUR vs OASIS" Chalkboard · Vinyl Exchange',
      commentsEs: {
        character_test_a:
          'Jude bufa con ironía: "Hasta Nidge se subió al circo semanal en pizarra, pero abajo del mostrador sigue vendiendo lo que vale."',
        character_test_b:
          'Pippa mira la tiza blanca: "Establecida en 1993 y ya parece trinchera musical de Camden High Street."',
        character_test_c:
          'Declan se ríe: "Mientras no pongan impuesto por escuchar dos temas gratis en auriculares, todo bien."',
        character_test_d:
          'Harriet apunta a la fecha: "Agosto del 95: todo Londres discute dos sencillos y nosotros peleamos un candado."',
        character_test_e:
          'Gaz mira las cajas de casetes bajo el pizarrón: "La verdadera acción está en esa pila de demos y maquetas detrás de Nidge."',
        character_test_f:
          'Cleo sonríe ante las notas pegadas con corcho: "Cartelera de corcho y tiza: el boletín oficial del barrio."',
        default:
          'Agosto del 95 en Camden High Street: todo el mundo discute singles en la pizarra mientras Nidge protege el máster.',
      },
      commentsEn: {
        character_test_a:
          'Jude smirks dryly: "Even Nidge joined the chalkboard circus—though he still hides the real gems behind the till."',
        character_test_b:
          'Pippa traces the chalk script: "Est. 1993 and already reads like a Camden High Street battle dispatch."',
        character_test_c:
          'Declan chuckles: "Long as he doesn’t start charging rent for headphone previews, I’m loyal."',
        character_test_d:
          'Harriet points at the heading: "August ’95: whole city fighting over two singles while we bargain for a padlock key."',
        character_test_e:
          'Gaz peers at the cassette shelf underneath: "Real treasure’s sitting on that tape ledge right behind Nidge."',
        character_test_f:
          'Cleo eyes the corkboard pinned beside it: "Chalk dust and thumbtacks—Camden’s actual front page."',
        default:
          'August ’95 on Camden High Street: punters argue Blur vs. Oasis at the board while Nidge guards the cellar tape.',
      },
    },
    {
      id: 'records_art_posters',
      rect: { x: 304, y: 138, width: 394, height: 208 },
      walkTo: { x: 472, y: 530 },
      labelEs: 'Mural Pulp, Oasis, Blur & Suede',
      labelEn: 'Pulp, Oasis, Blur & Suede Poster Wall',
      commentsEs: {
        character_test_a:
          'Jude contempla los cuatro lomos: "\'Common People\', \'What\'s the Story\', \'The Great Escape\' y Suede... todo el verano del 95 clavado en ladrillo."',
        character_test_b:
          'Pippa se detiene frente al de Pulp: "La paleta azul celeste del cartel de Common People queda increíble bajo estas lámparas."',
        character_test_c:
          'Declan señala el de Oasis: "Berwick Street en la tapa; pedaleo por esa misma cuadra cuatro veces al día."',
        character_test_d:
          'Harriet apunta a Elastica abajo: "Por fin bandas lideradas por mujeres rompiendo las listas sin pedir permiso."',
        character_test_e:
          'Gaz mira las fundas nuevas en las bateas abajo: "Primeros prensados de \'New Releases\'; me llevaría media estantería a crédito."',
        character_test_f:
          'Cleo sonríe ante el póster azul de Blur: "Gaviotas y mar gráfico: diseño británico puro antes de que todo sea digital."',
        default:
          'Afiches de Pulp, Oasis, Blur, Suede y Elastica sobre el ladrillo pintado detrás de las bateas de novedades.',
      },
      commentsEn: {
        character_test_a:
          'Jude eyes the four sleeves: "Common People, What’s the Story, The Great Escape and Suede—all of ’95 pinned onto painted brick."',
        character_test_b:
          'Pippa pauses by the Pulp bill: "That pale sky blue under warm pendant bulbs makes the whole wall hum."',
        character_test_c:
          'Declan points at the Oasis sleeve: "Berwick Street right on the cover—I pedal past that spot four times a shift."',
        character_test_d:
          'Harriet nods at the Suede / Elastica poster below: "Women tearing through the charts without asking anybody’s leave."',
        character_test_e:
          'Gaz eyes the new-release bins beneath: "Fresh UK pressings—dangerous place to walk in with twenty quid."',
        character_test_f:
          'Cleo admires Blur’s teal seascape poster: "Bold seaside graphics before every sleeve collapsed into computer gloss."',
        default:
          'Pulp, Oasis, Blur, Suede and Elastica posters lining the brick above Vinyl Exchange’s new-release racks.',
      },
    },
    {
      id: 'records_art_fanzines',
      rect: { x: 8, y: 45, width: 286, height: 425 },
      walkTo: { x: 378, y: 545 },
      labelEs: 'Bateas de Singles 7" y Fanzines',
      labelEn: '7-Inch Singles Bins & Fanzine Wall',
      commentsEs: {
        character_test_a:
          'Jude revisa los fanzines engrapados: "Fotocopias a dos peniques en Soho; acá escriben la verdad que los semanarios censuran."',
        character_test_b:
          'Pippa pasa los divisores de madera: "Encontré un fanzine con mis fotos pirateadas el mes pasado... al menos respetaron el contraste."',
        character_test_c:
          'Declan hojea la batea de \'7-INCH INDIE\': "Acá adentro cabe una fiesta entera por tres libras."',
        character_test_d:
          'Harriet lee el aviso de precio: "Singles baratos y fanzines locales: el último circuito que todavía paga al contado."',
        character_test_e:
          'Gaz busca por orden alfabético: "Cajas de \'INDIE\' llenas de caras B que jamás salieron en CD."',
        character_test_f:
          'Cleo sonríe tocando los folletos en la pared turquesa: "¡Acá sigue el número que imprimimos en Bristol con esténcil!"',
        default:
          'Estanterías de madera llenas de singles de 7 pulgadas y fanzines fotocopiados junto al muro turquesa.',
      },
      commentsEn: {
        character_test_a:
          'Jude flips through stapled zines: "Twopence photocopies from Soho bedsits telling truths the weeklies bottle out of."',
        character_test_b:
          'Pippa thumbs the wooden dividers: "Found my own pirated gig shots in one of these last month—at least they kept the contrast crisp."',
        character_test_c:
          'Declan browses the 7-inch singles crate: "Whole Saturday house party tucked in here for three quid."',
        character_test_d:
          'Harriet checks the hand-inked pricing tags: "Cheap 45s and DIY zines—the last corner of music that still pays cash."',
        character_test_e:
          'Gaz flips through the indie dividers: "Full of jagged B-sides that never made it onto glossy CDs."',
        character_test_f:
          'Cleo beams at the turquoise wall flyers: "Wait—our Bristol stencil zine is still pinned up there!"',
        default:
          'Timber crates packed with 7-inch indie singles beside stapled fanzines and gig flyers.',
      },
    },
    {
      id: 'records_art_turntable',
      rect: { x: 880, y: 340, width: 280, height: 122 },
      walkTo: { x: 696, y: 566 },
      labelEs: 'Bandeja Technics SL-1200 y Deck Aiwa AD-F810',
      labelEn: 'Technics SL-1200 & Aiwa AD-F810 Deck',
      commentsEs: {
        character_test_a:
          'Jude observa girar el plato directo: "Acá probamos el primer corte de prueba antes de descubrir la confusión de la Cara B."',
        character_test_b:
          'Pippa mira los vúmetros verdes del Aiwa: "Aguja impecable, estroboscopio naranja titilando y maquetas húmedas pasando todo el día."',
        character_test_c:
          'Declan lee el folleto del frente del mostrador: "Technics SL-1200 y Aiwa AD-F810: equipo serio para gente seria."',
        character_test_d:
          'Harriet se acerca al deck de casete: "Si el máster suena limpio en este Aiwa, no hay excusa técnica que valga."',
        character_test_e:
          'Gaz admira el brazo en S de la Technics: "Torque directo sin vibración; ojalá nuestro sótano tuviera un plato así."',
        character_test_f:
          'Cleo escucha el zumbido sutil de la púa: "Ese brillo girando en círculo hipnotiza a cualquiera apenas entra del aguacero."',
        default:
          'El plato Technics SL-1200 y el deck Aiwa AD-F810 giran sin descanso probando prensados blancos y maquetas TDK.',
      },
      commentsEn: {
        character_test_a:
          'Jude watches the direct-drive platter spin: "Dropped our test cut right here before realising what got pressed on Side B."',
        character_test_b:
          'Pippa watches the Aiwa level glow: "Crisp stylus, warm orange strobe and rain-dampened demo cassettes spinning all day."',
        character_test_c:
          'Declan reads the taped spec flyers under the counter: "Technics SL-1200 and Aiwa AD-F810—proper workhorse kit."',
        character_test_d:
          'Harriet eyes the cassette transport: "If the master tape holds up on this Aiwa deck, nobody can fault our mix."',
        character_test_e:
          'Gaz admires the S-shaped tonearm: "Rock-solid quartz lock—wish our cellar deck held pitch half as true."',
        character_test_f:
          'Cleo watches the vinyl shimmer slowly round: "That spinning black groove steadies your breath the moment you step out of the rain."',
        default:
          'The Technics SL-1200 platter and Aiwa AD-F810 deck spin nonstop testing white-label 7-inches and TDK demos.',
      },
    },
  ],
};

export function getRoomStageLayout(
  roomId: MovieRoomId,
  artStyle: LivingArtStyleId,
  hasRoomArtImage: boolean,
): RoomStageLayout | null {
  if (artStyle === 'greybox') {
    return null;
  }
  if (hasRoomArtImage) {
    if (roomId === 'scene_house_empty_2024') return EMPTY_2024_ART_LAYOUT;
    if (roomId === 'scene_house_porch') return PORCH_ART_LAYOUT;
    if (roomId === 'scene_house_living') return LIVING_ART_LAYOUT;
    if (roomId === 'scene_house_kitchen') return KITCHEN_ART_LAYOUT;
    if (roomId === 'scene_house_studio') return STUDIO_ART_LAYOUT;
    if (roomId === 'scene_camden_pub') return PUB_ART_LAYOUT;
    if (roomId === 'scene_camden_records') return RECORDS_ART_LAYOUT;
  }
  return ARCHITECTURAL_ROOM_LAYOUTS[roomId] ?? null;
}

export function buildArchitecturalDoors(doors: DoorDefinition<MovieRoomId>[]): DoorDefinition<MovieRoomId>[] {
  return doors.map((door) => {
    const isLeftEdge = door.rect.x < 100;
    const isRightEdge = door.rect.x > 1100;
    const width = Math.max(door.rect.width, 92);
    const x = isLeftEdge
      ? 24
      : isRightEdge
        ? 1164
        : Math.min(Math.max(door.rect.x - 6, 120), 1040);

    return {
      ...door,
      rect: {
        x,
        y: 192,
        width,
        height: 252, // Human-scaled doorway matching 185-240px Sitcom sprites
      },
      approachPoint: {
        x: Math.min(Math.max(door.approachPoint.x, 120), 1160),
        y: Math.min(Math.max(door.approachPoint.y, 466), 550),
      },
    };
  });
}
