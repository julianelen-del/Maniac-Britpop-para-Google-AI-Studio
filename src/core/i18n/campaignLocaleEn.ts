import { CHARACTER_CREATIVE_PROFILES } from '../creative/britpopCatalog';
import { MOVIE_ITEMS, MovieRoomId } from '../creative/movieScriptBlueprint';
import { CutsceneDefinition } from '../engine/cutsceneRunner';
import { CHARACTER_A_ID, CHARACTER_B_ID, CharacterId } from '../greybox/greyboxLogic';
import { SupportedLocale } from '../persistence/settingsManager';
import { CUTSCENES_EN } from './britpopLocale';

export function getCampaignActBadgeEn(act: 0 | 1 | 2 | 3 | 4): string {
  switch (act) {
    case 0:
      return "Prologue · Tue 27 Aug 2024 (Oasis Live '25 Announcement)";
    case 1:
      return 'Act I · April 1994 (Chalcot Road, Camden)';
    case 2:
      return 'Act II · 11–14 Aug 1995 (Blur vs Oasis & 500 Vinyls)';
    case 3:
      return 'Act III · September 1997 (The Wake & Primrose Hill)';
    case 4:
      return 'Epilogue · Tue 27 Aug 2024 (Last Move in Camden)';
  }
}

export const ROOM_VISUALS_EN: Record<
  MovieRoomId,
  { title: string; subtitle: string }
> = {
  scene_house_empty_2024: {
    title: 'EMPTY CAMDEN FLAT · TUESDAY 27 AUGUST 2024',
    subtitle:
      "Radio announces Oasis Live '25 while a sealed 1997 removal box sits by the bare floorboards.",
  },
  scene_house_porch: {
    title: "VICTORIAN PORCH & MRS PATEL'S NEWSAGENT'S · CHALCOT ROAD",
    subtitle: 'Stuck brass letterbox, recorded mail next door and the street out into Camden.',
  },
  scene_house_living: {
    title: 'THE CHAOTIC LIVING ROOM · BRITPOP MANSION',
    subtitle:
      'Sagging sofa, Panasonic answerphone, Blur posters and the shared flat memory.',
  },
  scene_house_kitchen: {
    title: 'KITCHEN & ROTA BOARD',
    subtitle: "Fridge with old gig stubs, Simon's kitbag and the cellar stairs down to the studio.",
  },
  scene_house_studio: {
    title: 'CELLAR STUDIO (TASCAM 4-TRACK)',
    subtitle: 'Where the August 1995 demo was cut and the envelope for Pippa once sat.',
  },
  scene_house_attic: {
    title: "CLEO'S ATTIC & DARKROOM",
    subtitle: 'Red safelight, Ilford trays and the skylight ladder out to the slate roof.',
  },
  scene_house_roof: {
    title: 'CAMDEN ROOFTOP ABOVE CHALK FARM',
    subtitle: 'Wonky TV aerial and wet slates where the April 1994 pact was made.',
  },
  scene_camden_pub: {
    title: 'THE STAG PUB · CAMDEN',
    subtitle: "Pool table and jukebox in '94/'95; Barney Moss's farewell wake in September 1997.",
  },
  scene_camden_records: {
    title: 'VINYL EXCHANGE RECORD SHOP',
    subtitle: '7-inch crates, pencil price tags and Nidge Henderson behind the counter.',
  },
  scene_camden_tube: {
    title: 'CAMDEN TOWN TUBE STATION · NORTHERN LINE',
    subtitle: 'Ticket barriers, BT coinbox and platforms southbound for Soho or up to Primrose Hill.',
  },
  scene_camden_club: {
    title: 'THE UNDERWORLD CLUB · BACKSTAGE',
    subtitle: "Tracey O'Connor's guestlist, Mick Hargreaves's rig and an August '95 Friday night.",
  },
  scene_soho_phonebox: {
    title: 'BERWICK STREET ALLEY · SOHO',
    subtitle: 'Red telephone box and the trade entrance to the weekly music press.',
  },
  scene_soho_press: {
    title: 'SOHO MUSIC PRESS OFFICE',
    subtitle: "Tamsin Bellamy's desk, fax hum and Tuesday-deadline galley proofs.",
  },
  scene_soho_label: {
    title: 'RAINY DAY RECORDS (INDEPENDENT LABEL)',
    subtitle: "Boxes of 500 mispressed 7-inch singles and Damian Rook's Tony Wilson-grade chaos.",
  },
  scene_primrose_hill: {
    title: 'DAWN ON PRIMROSE HILL · SEPTEMBER 1997',
    subtitle: 'Wooden bench above London where everything unsaid gets spoken before returning the keys.',
  },
};

export function getRoomDynamicVisualsEn(
  roomId: MovieRoomId,
  act: 0 | 1 | 2 | 3 | 4,
): { title: string; subtitle: string } {
  if (roomId === 'scene_house_empty_2024' && act === 4) {
    return {
      title: 'EPILOGUE · EMPTY CAMDEN FLAT (27 AUGUST 2024)',
      subtitle:
        'Everything is boxed up once more. Drop the Rainy Day Records 7-inch onto the portable turntable.',
    };
  }
  if (roomId === 'scene_camden_pub' && act === 3) {
    return {
      title: "THE STAG PUB · BARNEY MOSS'S WAKE (SEPTEMBER 1997)",
      subtitle:
        'Untouched pint on the baize, Never Mind the Buzzcocks muted and an Auden verse at the bar.',
    };
  }
  if (roomId === 'scene_house_living' && act === 1) {
    return {
      title: 'THE CHAOTIC LIVING ROOM · APRIL 1994 (PRE-PARKLIFE)',
      subtitle:
        'Mattresses on the lino, a dead boiler straight out of Withnail & I and John Peel on Radio 1.',
    };
  }
  if (roomId === 'scene_house_attic' && act === 2) {
    return {
      title: "CLEO'S DARKROOM · AUGUST 1995",
      subtitle:
        'Red safelight and Ilford developer trays. Unlatch the rooftop skylight first to clear the fumes.',
    };
  }
  return ROOM_VISUALS_EN[roomId];
}

export const HOTSPOTS_EN: Record<
  string,
  { label: string; lookText: string; useText: string }
> = {
  hotspot_radio_2024: {
    label: "BBC RADIO (OASIS LIVE '25)",
    lookText:
      'Tuesday 27 August 2024: Liam and Noel have just announced reunion stadium dates after fifteen years.',
    useText:
      'You turn up the radio among the stacked tea-chests: ninety-something Camden floods straight back into the room.',
  },
  hotspot_sealed_box_2024: {
    label: 'SEALED 1997 BOX',
    lookText:
      'Cardboard box bound in yellowed 1997 parcel tape with a small brass padlock. Something rattles softly inside.',
    useText: 'You inspect the brass padlock on the sealed box.',
  },
  hotspot_mailbox_1994: {
    label: 'JAMMED CHALCOT RD LETTERBOX',
    lookText:
      "The brass flap is rusted shut: a red rent notice and Simon's pawnshop docket are wedged right inside.",
    useText: 'You work out how to rescue the wedged envelope without smashing the glass.',
  },
  hotspot_peel_deck_1994: {
    label: 'JOHN PEEL TAPE & TRAINSPOTTING (1993)',
    lookText:
      'Resting on the dead radiator ("We\'ve gone on holiday by mistake") sit the 1993 Trainspotting novel and a Radio 1 TDK.',
    useText:
      'You rewind the Peel Session: a brand-new Manchester single called "Supersonic" kicks in above Jude’s scribbled note.',
  },
  hotspot_simon_top5_1994: {
    label: "SIMON'S 'TOP 5' LIST",
    lookText:
      'Crumpled biro note taped to the telly: "Top 5 tapes that ruined my youth." Four faded lock digits on the back.',
    useText:
      "You jot down Simon's combo hint: Spike Island year (1990) paired with the Fever Pitch Wembley date.",
  },
  hotspot_simon_lockbox_1994: {
    label: "SIMON'S CASE & FEVER PITCH",
    lookText:
      'Beside a dog-eared copy of Fever Pitch (1992) sits a four-digit steel rehearsal flight-case.',
    useText: "You try opening Simon Sterling's flight-case.",
  },
  hotspot_attic_fanzines_1994: {
    label: 'BRISTOL ZINE WORKBENCH',
    lookText:
      'Clippings from Select, scissors, Pritt Stick and Massive Attack / PJ Harvey cassettes to balance the Britpop din.',
    useText: 'Between Cleo’s layouts sits a 5 AM minicab receipt to Victoria Station.',
  },
  hotspot_panasonic_1995: {
    label: 'PANASONIC ANSWERPHONE (0 MSGS)',
    lookText:
      'The red LED blinks "00". Its mains lead runs right past where Gid plugged in his practice amp.',
    useText:
      'You hit rewind: only a flat dial tone remains where Friday’s message got wiped by mistake.',
  },
  hotspot_skylight_vent: {
    label: 'ROOFTOP SKYLIGHT & EXTRACTOR',
    lookText:
      'Painted shut since last winter; without prising it open, Ilford fumes turn the attic noxious.',
    useText: 'You try unlatching the skylight to ventilate the darkroom.',
  },
  hotspot_darkroom_trays: {
    label: 'ILFORD HP5 TRAYS (GLASTONBURY)',
    lookText:
      'Developer and fixer baths under the red safelight. Sharp chemical tang if the skylight stays shut.',
    useText: "You step up to develop the Glastonbury '95 contact sheet.",
  },
  hotspot_nidge_counter: {
    label: "COUNTER & CELLAR KEY (NIDGE)",
    lookText:
      'Chalkboard behind the til: "COUNTRY HOUSE vs ROLL WITH IT — NO STUDIO KEY WITHOUT VERIFIED TDK MASTER."',
    useText: 'You negotiate with Nidge to trade the TDK Master for the cellar studio key.',
  },
  hotspot_club_breaker: {
    label: 'BACKSTAGE DOOR & 3-PHASE BREAKER',
    lookText:
      'Mains junction box beside the stage door. Mick Hargreaves goes spare if anyone touches live phase.',
    useText: 'You sort the breaker safety and guestlist with Tracey and Mick.',
  },
  hotspot_berwick_contact_note: {
    label: 'BT PHONEBOX & BERWICK ST NOTE',
    lookText:
      'Red kiosk plastered in Father Ted Series 1 and Before Sunrise flyers, plus a print-room hotline.',
    useText:
      "You confirm Melody Maker's print deadline: Tamsin sends the column to press in ten minutes.",
  },
  hotspot_tamsin_galley_desk: {
    label: 'GALLEY PROOF (PRESS DEADLINE)',
    lookText:
      "Tamsin's biting gossip column on the Camden flat and the 500 mispressed 7-inches sits ready to sign off.",
    useText: 'You try pulling and softening the galley proof before it hits the presses.',
  },
  hotspot_pressing_crates: {
    label: 'CRATES OF 500 MISPRESSED 7" SINGLES',
    lookText:
      'Ten sealed boxes marked "Rainy Day Records #004": Side B actually holds Jude’s 3 AM confession.',
    useText: 'You help Damian sort the pressing boxes and retrieve the Side B tape.',
  },
  hotspot_barney_wake_1997: {
    label: "BARNEY MOSS'S WAKE TABLE",
    lookText:
      'An untouched pint on a Stag beer mat next to his faded denim jacket and a pocket W. H. Auden collection.',
    useText: 'You raise a glass for Barney Moss and unlock the late route towards Primrose Hill.',
  },
  hotspot_tascam_1997: {
    label: 'PACKED-UP TASCAM 4-TRACK',
    lookText:
      'Amidst removal boxes and copies of OK Computer and The Beach (1996), the portastudio is still wired in.',
    useText: 'You play the Side B tape together—no irony, no wiped answerphones.',
  },
  hotspot_tube_shutter_1997: {
    label: 'NORTHERN LINE NIGHT SHUTTER',
    lookText:
      'Metal lattice shutter leading toward Chalk Farm and Primrose Hill after the last September train.',
    useText: 'You check how to clear the night gate toward Primrose Hill.',
  },
  hotspot_primrose_bench_1997: {
    label: 'PRIMROSE HILL BENCH AT DAWN',
    lookText:
      'North London wakes beneath grey-gold light with the Chalcot Road tenancy termination in your pocket.',
    useText: 'You leave the flat keys behind and watch dawn break over Camden.',
  },
  hotspot_epilogue_turntable_2024: {
    label: 'PORTABLE TURNTABLE & 7" PRESSING',
    lookText:
      'Resting on the last open box sits a portable record deck. Only the surviving 1995 7-inch needs lowering onto the spindle.',
    useText: 'You drop the needle on Side B of Rainy Day Records #004 in August 2024.',
  },
};

export const PICKUPS_EN: Record<
  string,
  { label: string; shortDesc: string; inspectText: string }
> = {
  [MOVIE_ITEMS.sealedBoxTicket]: {
    label: "Mrs Patel's Receipt (1994)",
    shortDesc: 'Yellowed docket taped beneath a crate of LPs',
    inspectText:
      'Ticket #0494 from "Patel Newsagents & Photo, Chalcot Road". Pencilled on the back: "Keep until they return."',
  },
  [MOVIE_ITEMS.depositEnvelope]: {
    label: 'Rent Envelope & Pawn Docket',
    shortDesc: "Landlord's red envelope clipped to a pawnshop slip",
    inspectText:
      'Simon hocked the shared amp for £180 on Camden High St and left this docket to stave off Friday eviction.',
  },
  [MOVIE_ITEMS.simonStudioKey]: {
    label: 'Blank Sony Tape & Cellar Key',
    shortDesc: 'Sony UX-S cassette tied to the 1994 cellar key',
    inspectText:
      'The original basement studio key—before Nidge swapped the padlock in 1995.',
  },
  [MOVIE_ITEMS.polaroid1994]: {
    label: 'Rooftop Pact Polaroid (Apr 1994)',
    shortDesc: 'Instant snap taken in the drizzle above Chalk Farm',
    inspectText:
      'All six squeezed beside the chimney stack on moving-in weekend. Pippa smiles sideways at Jude beneath the brolly.',
  },
  [MOVIE_ITEMS.masterTapeTdk]: {
    label: 'TDK Master Tape ("DEMO 95 / SIDE B")',
    shortDesc: 'Master cassette Nidge demands before handing over the cellar key',
    inspectText:
      'TDK SA-90 from August 1995. Damian sent its twin to the pressing plant by sheer muddle.',
  },
  [MOVIE_ITEMS.glastoFilmRoll]: {
    label: '35mm Film Roll ("Glastonbury 95")',
    shortDesc: 'Undeveloped Ilford HP5 roll from Pulp’s headline set',
    inspectText:
      'Shot in June 1995 when Pulp stood in for The Stone Roses. Holds the negative that clears up the whole row.',
  },
  [MOVIE_ITEMS.galleyProofSoho]: {
    label: 'Galley Proof (Melody Maker)',
    shortDesc: "Tamsin Bellamy's wet proof dropped beside the phonebox",
    inspectText:
      'Draft headline: "500 Broken Hearts at 45 RPM: Inside Camden’s Shambolic Flat."',
  },
  [MOVIE_ITEMS.rainyDaySevenInch]: {
    label: 'Rainy Day 7" Single (#001/500)',
    shortDesc: 'Mispressed vinyl carrying Jude’s accidental Side B',
    inspectText:
      'Test pressing of Rainy Day Records (August 1995). Someone biroed out the B-side title on the white label.',
  },
  [MOVIE_ITEMS.sideBConfession]: {
    label: 'Side B Tape (3 AM Confession)',
    shortDesc: "Master reel pulled from Damian Rook's pressing crates",
    inspectText:
      'The late-night recording Jude meant only for Pippa—accidentally cut onto 500 B-sides.',
  },
  [MOVIE_ITEMS.barneyPick]: {
    label: "Barney Moss's Silver Plectrum",
    shortDesc: 'Keepsake left on The Stag bar in September 1997',
    inspectText:
      'Worn silver pick engraved "THE STAG 79-97". Barney always said great bands are measured by how they mind their mates.',
  },
};

export const NPCS_INSPECT_EN: Record<string, string> = {
  npc_patel:
    "Mrs Patel arranges Wednesday's Melody Maker, Select and recorded deliveries with surgical precision.",
  npc_barney:
    'Barney has worn the same denim jacket since 1979 and listens patiently to every Chalcot Road drama.',
  npc_nidge:
    'Nidge guards the cellar key like a man who lost an entire master reel to damp in April 1994.',
  npc_tracey:
    'Tracey holds the backstage clipboard with cast-iron calm in the face of chancers and music hacks.',
  npc_mick:
    'Mick knows every 240V junction in Camden and loathes anyone poking his breaker box unasked.',
  npc_gid:
    'Gid is genuinely likeable, keeps drumsticks in his coat pocket and completely misses the subtext between Jude and Pippa.',
  npc_tamsin:
    'Tamsin runs on double espressos and Tuesday press nights; she believes one killer quote is worth any bruised friendship.',
  npc_damian:
    'Damian talks at Tony Wilson speed and has just clocked he sent the wrong cassette to the vinyl factory.',
};

export function getNpcDialogueEn(
  npcId: string,
  flags: Record<string, boolean>,
  actorId: CharacterId,
  act: 0 | 1 | 2 | 3 | 4,
): { speakerLabel: string; text: string; options: Array<{ id: string; label: string; action: any }> } {
  const actorName = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? 'mates';

  switch (npcId) {
    case 'npc_patel': {
      if (act >= 2) {
        return {
          speakerLabel: "Mrs Patel · Chalcot Road Newsagent's (1995)",
          text: `Mrs Patel: "What a weekend you lot are having, ${actorName}. Half the street is buying Country House and Roll With It like it's Wembley Cup Final. There's a recorded letter for Pippa here if you're bound for Soho."`,
          options: [{ id: 'patel_close_95', label: 'Cheers, Mrs Patel', action: 'close' }],
        };
      }
      const solvedMailbox = flags.m_act1_mailbox_solved === true;
      const gotDuplicate = flags.a1_patel_duplicate_got === true;
      return {
        speakerLabel: "Mrs Patel · Chalcot Road Newsagent's",
        text: solvedMailbox
          ? `Mrs Patel: "Well sorted, ${actorName}. I've already told the landlord Monday's rent will clear."`
          : gotDuplicate
            ? `Mrs Patel: "That Simon chap bolted at quarter to six lugging a heavy amp. He shoved that pawn docket half-way into the rusted letterbox."`
            : `Mrs Patel: "Morning, ${actorName}. I'm holding recorded post and docket #0494 for your house. Without ID or a civil word, nothing leaves this counter."`,
        options: [
          ...(!gotDuplicate
            ? [
                {
                  id: 'opt_patel_help',
                  label: "Ask about Simon's flit and the jammed post",
                  action: 'patel_help',
                },
              ]
            : []),
          { id: 'opt_patel_close', label: 'Thanks, Mrs Patel', action: 'close' },
        ],
      };
    }

    case 'npc_barney': {
      if (act >= 2) {
        return {
          speakerLabel: 'Barnaby "Barney" Moss · The Stag (August 1995)',
          text: `Barney Moss: "Down at Glastonbury in June I watched Pulp step in for Stone Roses, ${actorName}, and saw Jude standing two hours in the rain holding that film roll left on the table. Look after each other before this year runs out."`,
          options: [{ id: 'barney_close_95', label: 'Raise a glass with Barney', action: 'close' }],
        };
      }
      const gotTip = flags.a1_barney_tip_heard === true;
      return {
        speakerLabel: 'Barnaby "Barney" Moss · The Stag Pub (April 1994)',
        text: gotTip
          ? `Barney Moss: "Simon pawned the amp down High Street shouting something about catching a train to Bristol. Check the kitchen and the notes stuck by the telly."`
          : `Barney Moss: "Pull up a stool, ${actorName}. Jukebox just stuck Supersonic on. Looking for the lad who scarpered at dawn?"`,
        options: [
          ...(!gotTip
            ? [
                {
                  id: 'opt_barney_tip',
                  label: 'Buy him a half-pint and ask what Simon said',
                  action: 'barney_tip',
                },
              ]
            : []),
          { id: 'opt_barney_close', label: 'Cheers and carry on', action: 'close' },
        ],
      };
    }

    case 'npc_nidge': {
      const unlocked = flags.m_act2_studio_unlocked === true;
      return {
        speakerLabel: 'Nigel "Nidge" Henderson · Vinyl Exchange',
        text: unlocked
          ? `Nidge: "TDK master checked and logged, ${actorName}. The cellar studio key is yours again."`
          : `Nidge: "No verified TDK Master in my hand, no cellar key, ${actorName}. I still haven't forgiven the damp disaster of April '94. Bring the tape or talk turkey at the counter."`,
        options: [
          ...(!unlocked
            ? [
                {
                  id: 'opt_nidge_deliver',
                  label: 'Hand over the TDK Master Tape to unlock the cellar',
                  action: 'nidge_deliver_master',
                },
              ]
            : []),
          { id: 'opt_nidge_close', label: 'Close', action: 'close' },
        ],
      };
    }

    case 'npc_tamsin': {
      const stopped = flags.m_act2_galley_stopped === true;
      const published = flags.m_act2_galley_published === true;
      return {
        speakerLabel: 'Tamsin Bellamy · Melody Maker / Select Desk',
        text: stopped
          ? `Tamsin: "Fine, ${actorName}, we've pulled the names off the stone. Shame—I just binned Tuesday's sharpest gossip."`
          : published
            ? `Tamsin: "Gone to rotary press, ${actorName}. Tomorrow morning all of Soho will be laughing over 500 unrequited 7-inches. Brutal, yes, but it shifts copies."`
            : `Tamsin: "Got twelve column inches open for the snide piece on Rainy Day's 500 mispressed singles. Are you charming me into pulling the galley, or letting it print teeth and all?"`,
        options: [
          ...(!stopped && !published
            ? [
                {
                  id: 'opt_tamsin_stop',
                  label: 'Kill and soften the column with Tamsin (requires galley proof)',
                  action: 'tamsin_stop_galley',
                },
                {
                  id: 'opt_tamsin_publish',
                  label: 'Let the cynical feature run as written (shapes your ending)',
                  action: 'tamsin_publish_cynical',
                },
              ]
            : []),
          { id: 'opt_tamsin_close', label: 'Leave the office', action: 'close' },
        ],
      };
    }

    case 'npc_tracey': {
      const deal = flags.c_tracey_guestlist_deal_1995 === true;
      return {
        speakerLabel: "Tracey O'Connor · Door at The Underworld",
        text: deal
          ? `Tracey: "You're on the list, ${actorName}. Once Mick stops grumbling over that three-phase box, go find Damian."`
          : `Tracey: "Madness tonight, ${actorName}: half the Blur and Oasis press corps are blagging the door. Help me square the backstage pass and you're straight through."`,
        options: [
          ...(!deal
            ? [
                {
                  id: 'opt_tracey_deal',
                  label: 'Vouch for the flat and sort the VIP list',
                  action: 'tracey_guestlist',
                },
              ]
            : []),
          { id: 'opt_tracey_close', label: 'Cheers, Tracey', action: 'close' },
        ],
      };
    }

    case 'npc_mick': {
      const tip = flags.c_mick_breaker_tips_1995 === true;
      return {
        speakerLabel: 'Mick Hargreaves · Stage Rig at The Underworld',
        text: tip
          ? `Mick: "Isolate the right-hand breaker phase and use proper tech or nimble hands, ${actorName}. Never poke live voltage blind."`
          : `Mick: "Twenty years minding PA rigs in Camden, ${actorName}. Touch that three-phase panel without checking first and you'll go up like a cheap fuse."`,
        options: [
          ...(!tip
            ? [
                {
                  id: 'opt_mick_tip',
                  label: 'Ask for the breaker safety layout',
                  action: 'mick_breaker_tip',
                },
              ]
            : []),
          { id: 'opt_mick_close', label: 'Got it, Mick', action: 'close' },
        ],
      };
    }

    case 'npc_gid': {
      return {
        speakerLabel: 'Gideon "Gid" Shaw · Camden Backstage',
        text: `Gid: "Alright, ${actorName}! Mental weekend, isn't it? Was hauling my practice amp through your living room yesterday and reckon I tripped on a lead. Anyway, Pippa's shots looked brilliant."`,
        options: [
          {
            id: 'opt_gid_talk',
            label: 'Ask about the answerphone and tonight’s gig',
            action: 'gid_talk',
          },
          { id: 'opt_gid_close', label: 'Carry on', action: 'close' },
        ],
      };
    }

    default: {
      const recovered = flags.m_act2_side_b_recovered === true;
      return {
        speakerLabel: 'Damian Rook · Rainy Day Records (Soho)',
        text: recovered
          ? `Damian: "Breathe out, ${actorName}. All 500 vinyls stay sealed right here and nobody gets hurt… apart from my quarterly cashflow."`
          : `Damian: "${actorName}, monumental triumph meets biblical disaster! I rushed 500 seven-inches straight to press in pure euphoria—only to realise Side B is Jude's 3 AM love confession for Pippa!"`,
        options: [
          ...(!recovered
            ? [
                {
                  id: 'opt_damian_recover',
                  label: 'Sort the pressing crates and recover Side B',
                  action: 'damian_recover_sideb',
                },
              ]
            : []),
          { id: 'opt_damian_close', label: 'Close', action: 'close' },
        ],
      };
    }
  }
}

export const PUZZLE_MESSAGES_EN: Record<
  string,
  { alreadyDone: string; missingItem?: string; missingTrait: string; success: string }
> = {
  puzle_pr_01_abrir_caja_2024: {
    alreadyDone: 'The 1997 removal box is already open.',
    missingItem: "Pick up Mrs Patel's Receipt (1994) lying beside the crates first.",
    missingTrait: '{actor} needs tech, lockpicking, research or charm to crack the brass padlock.',
    success: '{actor} opens the Sealed 1997 Box. April 1994 comes flooding back.',
  },
  puzle_a1_buzon_fianza: {
    alreadyDone: 'The rent deposit envelope is already safe.',
    missingItem: 'Grab the Rent Envelope & Pawn Docket from the porch floor first.',
    missingTrait: '{actor} cannot unjam the letterbox alone—switch to another flatmate.',
    success: '{actor} rescues the rent deposit and stops Friday’s eviction.',
  },
  puzle_a1_descifrar_simon: {
    alreadyDone: "You've already solved Simon Sterling's midnight flit.",
    missingItem: 'Pick up the Blank Sony Tape & Cellar Key beside the kitchen table first.',
    missingTrait: '{actor} needs research, stealth, charm or lockpicking for Simon’s flight-case.',
    success: '{actor} cracks Simon’s case and secures the original cellar key.',
  },
  puzle_a2_ventilar_revelado: {
    alreadyDone: 'The rooftop skylight is already venting the darkroom.',
    missingTrait: '{actor} cannot reach or unlatch the extractor—try another trio member.',
    success: '{actor} swings open the rooftop skylight: the darkroom air is safe now.',
  },
  puzle_a2_revelar_glastonbury: {
    alreadyDone: 'The Glastonbury contact sheet is already developed.',
    missingItem: 'Fetch the 35mm Film Roll ("Glastonbury 95") from The Stag pub first.',
    missingTrait: 'Toxic developer fumes! {actor} passes out from leaving the skylight shut.',
    success: '{actor} develops the contact sheet: Jude genuinely waited for Pippa in the Glastonbury rain.',
  },
  puzle_a2_rescate_master_nidge: {
    alreadyDone: 'Nidge has already handed back the cellar studio key.',
    missingItem: 'Fetch the TDK Master Tape from the Chalcot Road living room first.',
    missingTrait: '{actor} cannot talk Nidge round—send someone with charm, tech, lockpicking or stamina.',
    success: '{actor} delivers the TDK Master to Nidge. Cellar studio unlocked!',
  },
  puzle_a2_pase_underworld_y_damian: {
    alreadyDone: 'Backstage access and Damian’s deal are already sorted.',
    missingTrait: 'Three-phase shock! {actor} touched a live fuse without isolating with Mick.',
    success: '{actor} clears The Underworld stage door with Tracey and squares Damian’s fair deal.',
  },
  puzle_a2_frenar_galera_soho: {
    alreadyDone: 'The galley proof was already pulled in time.',
    missingItem: 'Pick up the Galley Proof lying beside the Berwick Street phonebox first.',
    missingTrait: '{actor} needs charm, stealth, research or nerve to stop Tamsin’s rotary press.',
    success: '{actor} intercepts the proof: the snide gossip column won’t humiliate the house in print.',
  },
  puzle_a2_recuperar_cara_b: {
    alreadyDone: 'You already salvaged the Side B master from the 500 singles.',
    missingItem: 'Pick up the Side B Tape (3 AM Confession) tucked among Rainy Day’s boxes.',
    missingTrait: 'Damian asks you to sort The Underworld pass first before opening his pressing crates.',
    success: '{actor} sorts the 500 mispressed singles and rescues the Side B master. Act II complete!',
  },
  puzle_a3_velorio_barney_pub: {
    alreadyDone: 'Barney’s farewell toast at The Stag is already spoken.',
    missingItem: "Pick up Barney Moss's Silver Plectrum from The Stag bar first.",
    missingTrait: 'Northern Line shutter jammed! {actor} got trapped by rushing the gate alone.',
    success: '{actor} delivers Barney’s toast at The Stag. Path to Primrose Hill unlocked.',
  },
  puzle_a3_reproducir_cara_b_estudio: {
    alreadyDone: 'Side B has already played in the cellar studio.',
    missingItem: 'Bring the Side B Tape (3 AM Confession) down to the cellar Tascam.',
    missingTrait: '',
    success: 'August 1995 plays through the packed-up cellar at last. Gid leaves his pick and bows out with grace.',
  },
  puzle_a3_amanecer_primrose_hill: {
    alreadyDone: 'You already watched September 1997 dawn from Primrose Hill.',
    missingTrait: "Honour Barney Moss's wake at The Stag before climbing Primrose Hill.",
    success: '{actor} hands over the Chalcot Road keys watching London wake in 1997. On to Epilogue 2024.',
  },
  puzle_ep_regreso_2024: {
    alreadyDone: 'The needle is already spinning your closing track.',
    missingItem: 'Drop the Rainy Day 7" Single (#001/500) onto the portable turntable.',
    missingTrait: '',
    success: 'The stylus settles onto the yellowed 1995 7-inch. Past and 2024 finally answer each other.',
  },
};

export const ENDING_CARDS_EN: Record<
  string,
  { title: string; songMotif: string; tone: string; epilogueText: string }
> = {
  ending_there_is_a_light: {
    title: 'There Is a Light That Never Goes Out',
    songMotif: 'Full Romantic Finale · Four Weddings & High Fidelity',
    tone: 'Warm, human and reconciled',
    epilogueText:
      "Inside the empty flat of August 2024, that yellowed 7-inch spins without crossed wires or bitter headlines. The Glastonbury contact sheet proved Jude never stood Pippa up; Side B played in full down in the cellar; and twenty-nine years later, Oasis Live '25 tickets find the two of them still trading the same private jokes.",
  },
  ending_common_people: {
    title: 'Common People',
    songMotif: 'Ensemble Comedy & Indie Label · 24 Hour Party People',
    tone: 'Chaotic, witty and big-hearted',
    epilogueText:
      'Rainy Day Records stayed afloat, Barney got his proper send-off at The Stag and those 500 mispressed 7-inches became Camden Lock cult gold. Nobody ever developed the Glastonbury roll in time, yet the whole flat kept its humour intact all the way to 2024.',
  },
  ending_end_of_a_century: {
    title: 'End of a Century',
    songMotif: 'Bittersweet Finale · Late Reunion in 2024',
    tone: 'Honest, bruised and moving',
    epilogueText:
      'The snide Soho column left real scars in September 1997 and the silence stretched far too long, yet Barney’s wake at The Stag never let the thread snap completely. Today, with reunion news on the wireless and the 7-inch turning, at least both finally hear what lived on Side B.',
  },
  ending_for_tomorrow: {
    title: 'For Tomorrow',
    songMotif: 'Period Music-Press Chronicle',
    tone: 'Clear-eyed and wistful',
    epilogueText:
      'You killed the cynical Soho column and proved the Glastonbury alibi, though nobody quite dared play the Side B tape together in that stripped cellar of 1997. Come 2024, what survives is an unvarnished chronicle of an unrepeatable London era.',
  },
  ending_stay_young: {
    title: 'Stay Young',
    songMotif: 'Open Nostalgia on Chalcot Road',
    tone: 'Open-ended and evocative',
    epilogueText:
      'Loose ends lingered among unlabelled TDKs and removal boxes, yet the moment that 1995 test pressing crackles under August 2024 sunshine, Chalcot Road rings out once more just like the spring of 1994.',
  },
};

export function getCompanionBanterEn(actorId: CharacterId, targetId: CharacterId): string {
  const pair = new Set([actorId, targetId]);
  if (pair.has(CHARACTER_A_ID) && pair.has(CHARACTER_B_ID)) {
    return 'Jude and Pippa trade sideways glances: "Before we re-litigate your Top 5 excuses, let’s sort this mess without wrecking the weekend."';
  }
  const actor = CHARACTER_CREATIVE_PROFILES[actorId]?.shortName ?? actorId;
  const target = CHARACTER_CREATIVE_PROFILES[targetId]?.shortName ?? targetId;
  return `${actor} and ${target} swap theories among Melody Maker clippings, old gig stubs and TDK cassettes.`;
}

export function localizeCutscene(
  cutscene: CutsceneDefinition,
  locale: SupportedLocale,
): CutsceneDefinition {
  if (locale !== 'en') return cutscene;
  const copy = CUTSCENES_EN[cutscene.id];
  if (!copy) return cutscene;

  let lineCursor = 0;
  return {
    ...cutscene,
    steps: cutscene.steps.map((step) => {
      if (step.type !== 'dialogue_line') return step;
      const localized = copy.steps[lineCursor++];
      if (!localized) return step;
      return {
        ...step,
        speakerLabel: localized.speakerLabel,
        text: localized.text,
      };
    }),
  };
}
