import { CharacterId } from '../core/greybox/greyboxLogic';
import trioWarmSitcomImg from '../assets/images/trio_alt_warm_indie_sitcom_1795842828314.jpg';
import secondTrioSitcomSheet from '../assets/images/second_trio_warm_sitcom_1795843529762.jpg';
import judeWalk6fSheet from '../assets/images/jude_walk_6f_sitcom_1795899822083.jpg';
import pippaWalk6fSheet from '../assets/images/pippa_walk_6f_sitcom_1795899823726.jpg';
import declanWalk6fSheet from '../assets/images/declan_walk_6f_sitcom_1795899823780.jpg';

import trioWalkBack1Img from '../assets/images/trio1_back_warm_sitcom_1796007711369.jpg';
import trioWalkBack2Img from '../assets/images/trio2_back_warm_sitcom_1796007711310.jpg';

export type PctPoint = [number, number];

export interface EyeSpec {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface PortraitLegSplitSpec {
  hipY: number;
  waistCutY: number;
  splitX: number;
  leftHipX: number;
  rightHipX: number;
  leftLegClip: PctPoint[];
  rightLegClip: PctPoint[];
}

export interface IdleRigSpec {
  sourceUrl: string;
  slotIndex: number;
  rigHeight: number;
  naturalFacing: 'left' | 'right';
  eyes: [EyeSpec, EyeSpec];
  skinColor: string;
  lashColor: string;
  headPivot: PctPoint;
  headClip: PctPoint[];
  legSplit?: PortraitLegSplitSpec;
}

export interface BackPoseSpec {
  sourceUrl: string;
  slotIndex: number;
  rigHeight: number;
  headPivot: PctPoint;
  headClip: PctPoint[];
  legSplit?: PortraitLegSplitSpec;
}

export interface FootDonorSpec {
  sourceUrl?: string;
  slotIndex?: number;
  anklePivot: PctPoint;
  ankleRadiusPctW?: number;
  soleY: number;
  footClip: PctPoint[];
  flipHorizontal?: boolean;
}

export interface StraightLegSourceSpec {
  sourceUrl?: string;
  slotIndex?: number;
  hipPivot: PctPoint;
  kneePivot: PctPoint;
  kneeRadiusPctW?: number;
  anklePivot: PctPoint;
  ankleRadiusPctW?: number;
  soleY: number;
  thighClip: PctPoint[];
  shinClip: PctPoint[];
  footClip: PctPoint[];
  flipHorizontal?: boolean;
  footOverride?: FootDonorSpec;
}

export interface WalkRigSpec {
  sourceUrl: string;
  slotIndex: number;
  rigHeight: number;
  naturalFacing: 'left' | 'right';
  armsAttached?: boolean;
  hasSkirt?: boolean;
  headPivot: PctPoint;
  headClip: PctPoint[];
  torsoPivot: PctPoint;
  torsoClip: PctPoint[];
  frontArmPivot: PctPoint;
  frontElbowPivot: PctPoint;
  frontWristPivot: PctPoint;
  frontUpperArmClip: PctPoint[];
  frontForearmClip: PctPoint[];
  backArmPivot: PctPoint;
  backElbowPivot: PctPoint;
  backWristPivot: PctPoint;
  backUpperArmClip: PctPoint[];
  backForearmClip: PctPoint[];
  frontHipTarget: PctPoint;
  backHipTarget: PctPoint;
  legSource: StraightLegSourceSpec;
}

export interface CharacterArtRigSpec {
  idle: IdleRigSpec;
  back: BackPoseSpec;
  walk: WalkRigSpec;
}

export const SITCOM_RIG_SPECS: Record<CharacterId, CharacterArtRigSpec> = {
  // 1. Jude Mercer
  character_test_a: {
    idle: {
      sourceUrl: trioWarmSitcomImg,
      slotIndex: 0,
      rigHeight: 280,
      naturalFacing: 'right',
      eyes: [
        { cx: 55.2, cy: 10.0, rx: 2.8, ry: 1.4 },
        { cx: 67.2, cy: 10.0, rx: 2.4, ry: 1.4 },
      ],
      skinColor: '#e9bda4',
      lashColor: '#241a18',
      headPivot: [50, 18.5],
      headClip: [
        [24, 0],
        [82, 0],
        [82, 19.5],
        [52, 21.5],
        [28, 19.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 50,
        leftHipX: 39,
        rightHipX: 61,
        leftLegClip: [[14, 52.5], [50, 52.5], [50, 100], [14, 100]],
        rightLegClip: [[50, 52.5], [86, 52.5], [86, 100], [50, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack1Img,
      slotIndex: 0,
      rigHeight: 280,
      headPivot: [50, 18.5],
      headClip: [
        [22, 0],
        [78, 0],
        [78, 19.5],
        [50, 21.5],
        [22, 19.5],
      ],
      legSplit: {
        hipY: 50,
        waistCutY: 52.5,
        splitX: 49,
        leftHipX: 36,
        rightHipX: 62,
        leftLegClip: [[12, 49.5], [49, 49.5], [49, 100], [12, 100]],
        rightLegClip: [[49, 49.5], [88, 49.5], [88, 100], [49, 100]],
      },
    },
    walk: {
      sourceUrl: judeWalk6fSheet,
      slotIndex: 3,
      rigHeight: 280,
      naturalFacing: 'right',
      headPivot: [48, 18.5],
      headClip: [
        [24, 0],
        [78, 0],
        [78, 19.5],
        [50, 21.5],
        [28, 19.0],
      ],
      torsoPivot: [47, 51],
      // Includes full shoulder overlap + continuous corduroy hip/pelvis bridge so torso and legs fuse cleanly
      torsoClip: [
        [24, 19],
        [63, 19],
        [66, 34],
        [69, 48],
        [65, 57],
        [55, 58.5],
        [43, 58.5],
        [30, 57],
        [27, 51],
        [26, 35],
      ],
      frontArmPivot: [25, 25],
      frontElbowPivot: [16, 41],
      frontWristPivot: [9, 55],
      frontUpperArmClip: [
        [3, 23],
        [21, 19],
        [30, 22],
        [28, 36],
        [23, 43],
        [3, 43],
      ],
      frontForearmClip: [
        [2, 40],
        [22, 40],
        [19, 64],
        [2, 64],
      ],
      backArmPivot: [67, 25],
      backElbowPivot: [78, 41],
      backWristPivot: [89, 53],
      backUpperArmClip: [
        [62, 20],
        [78, 22],
        [93, 38],
        [95, 43],
        [66, 43],
        [64, 34],
      ],
      backForearmClip: [
        [69, 40],
        [99, 40],
        [99, 62],
        [78, 62],
      ],
      // True 3/4 hip separation matching Jude's jacket width (near hip at 40%, far hip at 52%)
      frontHipTarget: [40, 53],
      backHipTarget: [52, 53],
      legSource: {
        // Full-width corduroy leg from Jude slot 3 (both ink edges intact, zero finger overlap)
        sourceUrl: judeWalk6fSheet,
        slotIndex: 3,
        hipPivot: [41, 53],
        kneePivot: [55.2, 72],
        kneeRadiusPctW: 7.7,
        anklePivot: [64, 87.5],
        ankleRadiusPctW: 6.2,
        soleY: 98.5,
        thighClip: [
          [29, 53],
          [54, 53],
          [63.5, 72.0],
          [47.0, 72.0],
        ],
        shinClip: [
          [47.5, 71.5],
          [63.5, 71.5],
          [74, 86.2],
          [54, 90.2],
        ],
        footClip: [
          [50, 88],
          [99, 88],
          [99, 100],
          [50, 100],
        ],
        // Use level 0° flat boot from slot 4 centered on the actual boot shaft [70.5, 89.8]
        footOverride: {
          sourceUrl: judeWalk6fSheet,
          slotIndex: 4,
          anklePivot: [70.5, 89.8],
          ankleRadiusPctW: 5.8,
          soleY: 98.5,
          footClip: [
            [61, 88.2],
            [99, 88.2],
            [99, 100],
            [61, 100],
          ],
        },
      },
    },
  },

  // 2. Pippa Thorne
  character_test_b: {
    idle: {
      sourceUrl: trioWarmSitcomImg,
      slotIndex: 1,
      rigHeight: 261,
      naturalFacing: 'right',
      eyes: [
        { cx: 44.2, cy: 9.6, rx: 2.7, ry: 1.4 },
        { cx: 57.6, cy: 9.6, rx: 2.5, ry: 1.4 },
      ],
      skinColor: '#efc5ad',
      lashColor: '#241717',
      headPivot: [46, 18.5],
      headClip: [
        [16, 0],
        [78, 0],
        [78, 20.0],
        [48, 21.5],
        [20, 19.0],
      ],
      legSplit: {
        hipY: 69.5,
        waistCutY: 71.5,
        splitX: 51,
        leftHipX: 40,
        rightHipX: 62,
        leftLegClip: [[16, 69], [51, 69], [51, 100], [16, 100]],
        rightLegClip: [[51, 69], [86, 69], [86, 100], [51, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack1Img,
      slotIndex: 1,
      rigHeight: 261,
      headPivot: [50, 18.5],
      headClip: [
        [18, 0],
        [80, 0],
        [80, 20.5],
        [50, 22.0],
        [18, 20.5],
      ],
      legSplit: {
        hipY: 69.5,
        waistCutY: 71.5,
        splitX: 50,
        leftHipX: 39,
        rightHipX: 61,
        leftLegClip: [[18, 69], [50, 69], [50, 100], [18, 100]],
        rightLegClip: [[50, 69], [82, 69], [82, 100], [50, 100]],
      },
    },
    walk: {
      sourceUrl: pippaWalk6fSheet,
      slotIndex: 3,
      rigHeight: 261,
      naturalFacing: 'right',
      hasSkirt: true,
      headPivot: [47, 18.5],
      headClip: [
        [20, 0],
        [76, 0],
        [76, 20],
        [48, 21.5],
        [24, 18.5],
      ],
      torsoPivot: [46, 56],
      torsoClip: [
        [24, 19],
        [63, 19],
        [65, 34],
        [62, 44],
        [71, 53],
        [78, 71.5],
        [14, 71.5],
        [22, 56],
        [26, 42],
        [27, 34],
      ],
      frontArmPivot: [25, 25],
      frontElbowPivot: [15, 41],
      frontWristPivot: [8, 54],
      frontUpperArmClip: [
        [2, 22],
        [22, 19],
        [30, 22],
        [27, 43],
        [2, 43],
      ],
      frontForearmClip: [
        [2, 40],
        [24, 40],
        [20, 62],
        [2, 62],
      ],
      backArmPivot: [64, 25],
      backElbowPivot: [76, 41],
      backWristPivot: [91, 53],
      backUpperArmClip: [
        [60, 20],
        [76, 21],
        [92, 38],
        [95, 44],
        [63, 44],
      ],
      backForearmClip: [
        [68, 40],
        [99, 40],
        [99, 64],
        [76, 64],
      ],
      frontHipTarget: [49, 63],
      backHipTarget: [39, 63],
      legSource: {
        sourceUrl: pippaWalk6fSheet,
        slotIndex: 2,
        hipPivot: [64, 65],
        kneePivot: [65.5, 78],
        kneeRadiusPctW: 5.0,
        anklePivot: [66, 86.5],
        ankleRadiusPctW: 4.5,
        soleY: 98.5,
        thighClip: [
          [54, 69.5],
          [75, 69.5],
          [74, 78.5],
          [55, 78.5],
        ],
        shinClip: [
          [55, 77.5],
          [74, 77.5],
          [73, 86.2],
          [57, 86.2],
        ],
        footClip: [
          [57, 84.5],
          [99, 84.5],
          [99, 100],
          [57, 100],
        ],
      },
    },
  },

  // 3. Declan Doyle
  character_test_c: {
    idle: {
      sourceUrl: trioWarmSitcomImg,
      slotIndex: 2,
      rigHeight: 270,
      naturalFacing: 'left',
      eyes: [
        { cx: 36.2, cy: 9.6, rx: 2.5, ry: 1.4 },
        { cx: 49.0, cy: 9.6, rx: 2.7, ry: 1.4 },
      ],
      skinColor: '#efc2a3',
      lashColor: '#2a1b16',
      headPivot: [46, 18.5],
      headClip: [
        [24, 0],
        [70, 0],
        [70, 19.5],
        [46, 21.0],
        [24, 19.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 53,
        leftHipX: 39,
        rightHipX: 66,
        leftLegClip: [[16, 52.5], [53, 52.5], [53, 100], [16, 100]],
        rightLegClip: [[53, 52.5], [68, 52.5], [70, 61.5], [88, 63], [88, 100], [53, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack1Img,
      slotIndex: 2,
      rigHeight: 270,
      headPivot: [50, 18.5],
      headClip: [
        [22, 0],
        [78, 0],
        [78, 20.0],
        [50, 21.5],
        [22, 20.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 53,
        leftHipX: 42,
        rightHipX: 66,
        leftLegClip: [[35, 52.5], [53, 52.5], [53, 100], [18, 100], [18, 61], [34, 60]],
        rightLegClip: [[53, 52.5], [86, 52.5], [86, 100], [53, 100]],
      },
    },
    walk: {
      sourceUrl: declanWalk6fSheet,
      slotIndex: 0,
      rigHeight: 270,
      naturalFacing: 'right',
      headPivot: [50, 18.5],
      headClip: [
        [28, 0],
        [74, 0],
        [74, 19.5],
        [50, 21.5],
        [28, 19.0],
      ],
      torsoPivot: [47, 52],
      // Keeps messenger bag + cargo hip/pelvis bridge while excluding sleeves
      torsoClip: [
        [25, 19],
        [66, 19],
        [69, 34],
        [70, 55.5],
        [60, 59],
        [42, 59],
        [30, 57],
        [18, 59],
        [16, 47],
        [23, 40],
        [26, 34],
      ],
      frontArmPivot: [26, 25],
      frontElbowPivot: [14, 42],
      frontWristPivot: [8, 56],
      frontUpperArmClip: [
        [2, 22],
        [22, 19],
        [31, 22],
        [26, 44],
        [2, 44],
      ],
      frontForearmClip: [
        [2, 41],
        [21, 41],
        [19, 65],
        [2, 65],
      ],
      backArmPivot: [68, 25],
      backElbowPivot: [79, 41],
      backWristPivot: [91, 53],
      backUpperArmClip: [
        [64, 20],
        [80, 21],
        [95, 38],
        [97, 43],
        [69, 43],
      ],
      backForearmClip: [
        [72, 40],
        [99, 40],
        [99, 63],
        [80, 63],
      ],
      // True 3/4 hip alignment matching Declan's jacket & pelvis
      frontHipTarget: [40, 53],
      backHipTarget: [52, 53],
      legSource: {
        sourceUrl: declanWalk6fSheet,
        slotIndex: 1,
        hipPivot: [60, 54],
        kneePivot: [64.2, 73],
        kneeRadiusPctW: 9.2,
        anklePivot: [66.5, 88.8],
        ankleRadiusPctW: 6.4,
        soleY: 98.0,
        thighClip: [
          [46, 53],
          [74, 53],
          [74, 73.0],
          [52, 72.5],
        ],
        shinClip: [
          [51, 72.0],
          [76, 72.0],
          [77, 89.0],
          [55, 89.0],
        ],
        footClip: [
          [55, 88.3],
          [99, 88.3],
          [99, 100],
          [55, 100],
        ],
      },
    },
  },

  // 4. Harriet Finch
  character_test_d: {
    idle: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 1,
      rigHeight: 262,
      naturalFacing: 'right',
      eyes: [
        { cx: 42.6, cy: 9.5, rx: 2.5, ry: 1.4 },
        { cx: 56.6, cy: 9.5, rx: 2.5, ry: 1.4 },
      ],
      skinColor: '#efd0bb',
      lashColor: '#20181d',
      headPivot: [44, 18.5],
      headClip: [
        [16, 0],
        [74, 0],
        [74, 19.5],
        [44, 21.0],
        [20, 19.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 50,
        leftHipX: 39,
        rightHipX: 62,
        leftLegClip: [[16, 52.5], [50, 52.5], [50, 100], [16, 100]],
        rightLegClip: [[50, 52.5], [86, 52.5], [86, 100], [50, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack2Img,
      slotIndex: 1,
      rigHeight: 262,
      headPivot: [50, 18.5],
      headClip: [
        [18, 0],
        [80, 0],
        [80, 20.5],
        [50, 22.0],
        [18, 20.5],
      ],
      legSplit: {
        hipY: 54.5,
        waistCutY: 57,
        splitX: 52,
        leftHipX: 39,
        rightHipX: 64,
        leftLegClip: [[16, 54], [52, 54], [52, 100], [16, 100]],
        rightLegClip: [[52, 54], [86, 54], [86, 100], [52, 100]],
      },
    },
    walk: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 1,
      rigHeight: 262,
      naturalFacing: 'right',
      headPivot: [44, 18.5],
      headClip: [
        [16, 0],
        [74, 0],
        [74, 19.5],
        [44, 21],
        [20, 19],
      ],
      torsoPivot: [48, 49],
      // Strictly inside blazer seams, with black trouser pelvis bridge down to y=56%
      torsoClip: [
        [21, 19],
        [72, 19],
        [74, 37],
        [77, 49],
        [73, 56],
        [52, 56],
        [30, 56],
        [21, 49],
        [23, 38],
      ],
      frontArmPivot: [19, 25],
      frontElbowPivot: [13, 41],
      frontWristPivot: [7, 56],
      frontUpperArmClip: [
        [2, 22],
        [19, 19],
        [25, 22],
        [23, 43],
        [2, 43],
      ],
      frontForearmClip: [
        [2, 40],
        [19, 40],
        [17, 62],
        [2, 62],
      ],
      backArmPivot: [75, 25],
      backElbowPivot: [81, 41],
      backWristPivot: [84, 56],
      backUpperArmClip: [
        [70, 20],
        [84, 22],
        [94, 43],
        [72, 43],
      ],
      backForearmClip: [
        [72, 40],
        [99, 40],
        [99, 62],
        [75, 62],
      ],
      frontHipTarget: [41, 52],
      backHipTarget: [58, 52],
      legSource: {
        hipPivot: [65, 51],
        kneePivot: [68.5, 73],
        kneeRadiusPctW: 7.9,
        anklePivot: [71.5, 89.5],
        ankleRadiusPctW: 5.2,
        soleY: 97.5,
        thighClip: [
          [52, 51],
          [82, 51],
          [82, 73.0],
          [57, 72.5],
        ],
        shinClip: [
          [55, 72.0],
          [83, 72.0],
          [81, 88.5],
          [61, 88.5],
        ],
        footClip: [
          [61, 87.8],
          [98, 87.8],
          [98, 100],
          [61, 100],
        ],
      },
    },
  },

  // 5. Gaz Whitaker
  character_test_e: {
    idle: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 0,
      rigHeight: 280,
      naturalFacing: 'right',
      eyes: [
        { cx: 55.4, cy: 10.6, rx: 2.6, ry: 1.4 },
        { cx: 67.4, cy: 10.6, rx: 2.4, ry: 1.4 },
      ],
      skinColor: '#e7bba0',
      lashColor: '#261b18',
      headPivot: [50, 18.5],
      headClip: [
        [24, 0],
        [80, 0],
        [80, 20.0],
        [50, 21.5],
        [26, 19.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 52,
        leftHipX: 38,
        rightHipX: 65,
        leftLegClip: [[14, 52.5], [52, 52.5], [52, 100], [14, 100]],
        rightLegClip: [[52, 52.5], [86, 52.5], [86, 100], [52, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack2Img,
      slotIndex: 0,
      rigHeight: 280,
      headPivot: [50, 18.5],
      headClip: [
        [20, 0],
        [80, 0],
        [80, 19.5],
        [50, 21.5],
        [20, 19.5],
      ],
      legSplit: {
        hipY: 50,
        waistCutY: 52.5,
        splitX: 50,
        leftHipX: 37,
        rightHipX: 64,
        leftLegClip: [[14, 49.5], [50, 49.5], [50, 100], [14, 100]],
        rightLegClip: [[50, 49.5], [86, 49.5], [86, 100], [50, 100]],
      },
    },
    walk: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 0,
      rigHeight: 280,
      naturalFacing: 'right',
      armsAttached: true,
      headPivot: [50, 18.5],
      headClip: [
        [24, 0],
        [80, 0],
        [80, 20],
        [50, 21.5],
        [26, 19],
      ],
      torsoPivot: [49, 50],
      // Includes denim pelvis bridge below jacket hem so jeans legs connect solidly
      torsoClip: [
        [0, 18],
        [100, 18],
        [100, 48],
        [82, 52],
        [77, 57],
        [52, 57],
        [27, 57],
        [22, 51],
        [0, 50],
      ],
      frontArmPivot: [20, 25],
      frontElbowPivot: [15, 41],
      frontWristPivot: [15, 55],
      frontUpperArmClip: [],
      frontForearmClip: [],
      backArmPivot: [80, 25],
      backElbowPivot: [85, 41],
      backWristPivot: [85, 55],
      backUpperArmClip: [],
      backForearmClip: [],
      frontHipTarget: [38, 54],
      backHipTarget: [61, 54],
      legSource: {
        hipPivot: [67, 53],
        kneePivot: [67.5, 74],
        kneeRadiusPctW: 9.8,
        anklePivot: [68.5, 89.2],
        ankleRadiusPctW: 6.4,
        soleY: 98.0,
        thighClip: [
          [50, 53.5],
          [83, 53.5],
          [82, 74.0],
          [55, 73.5],
        ],
        shinClip: [
          [53, 73.0],
          [84, 73.0],
          [81, 89.4],
          [57, 89.4],
        ],
        footClip: [
          [56, 88.5],
          [100, 88.5],
          [100, 100],
          [56, 100],
        ],
      },
    },
  },

  // 6. Cleo Vance
  character_test_f: {
    idle: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 2,
      rigHeight: 271,
      naturalFacing: 'left',
      eyes: [
        { cx: 32.0, cy: 9.8, rx: 2.5, ry: 1.4 },
        { cx: 45.0, cy: 9.8, rx: 2.7, ry: 1.4 },
      ],
      skinColor: '#b77550',
      lashColor: '#1e1412',
      headPivot: [46, 18.5],
      headClip: [
        [20, 0],
        [68, 0],
        [68, 19.5],
        [46, 21.0],
        [22, 19.0],
      ],
      legSplit: {
        hipY: 53,
        waistCutY: 55.5,
        splitX: 50,
        leftHipX: 38,
        rightHipX: 62,
        leftLegClip: [[16, 52.5], [50, 52.5], [50, 100], [16, 100]],
        rightLegClip: [[50, 52.5], [63, 52.5], [66, 62], [86, 62.5], [86, 100], [50, 100]],
      },
    },
    back: {
      sourceUrl: trioWalkBack2Img,
      slotIndex: 2,
      rigHeight: 271,
      headPivot: [50, 18.5],
      headClip: [
        [20, 0],
        [78, 0],
        [78, 20.0],
        [50, 21.5],
        [20, 20.0],
      ],
      legSplit: {
        hipY: 54,
        waistCutY: 56.5,
        splitX: 51,
        leftHipX: 39,
        rightHipX: 64,
        leftLegClip: [[16, 53.5], [51, 53.5], [51, 100], [16, 100]],
        rightLegClip: [[51, 53.5], [67, 53.5], [69, 63], [86, 63.5], [86, 100], [51, 100]],
      },
    },
    walk: {
      sourceUrl: secondTrioSitcomSheet,
      slotIndex: 2,
      rigHeight: 271,
      naturalFacing: 'left',
      armsAttached: true,
      headPivot: [46, 18.5],
      headClip: [
        [20, 0],
        [68, 0],
        [68, 19.5],
        [46, 21],
        [22, 19],
      ],
      torsoPivot: [49, 52],
      // Keeps messenger bag on right plus continuous corduroy hip/pelvis bridge
      torsoClip: [
        [0, 18],
        [100, 18],
        [100, 60],
        [57, 60],
        [54, 57],
        [36, 57],
        [18, 57],
        [15, 52],
        [0, 52],
      ],
      frontArmPivot: [20, 25],
      frontElbowPivot: [15, 41],
      frontWristPivot: [15, 55],
      frontUpperArmClip: [],
      frontForearmClip: [],
      backArmPivot: [75, 25],
      backElbowPivot: [80, 41],
      backWristPivot: [80, 55],
      backUpperArmClip: [],
      backForearmClip: [],
      frontHipTarget: [52, 54],
      backHipTarget: [32, 54],
      legSource: {
        hipPivot: [31, 53],
        kneePivot: [31.2, 74],
        kneeRadiusPctW: 9.2,
        anklePivot: [31.5, 89.2],
        ankleRadiusPctW: 6.2,
        soleY: 97.5,
        thighClip: [
          [13, 53],
          [46, 53],
          [42, 73.5],
          [15, 74.0],
        ],
        shinClip: [
          [14, 73.0],
          [46, 73.0],
          [43, 89.3],
          [19, 89.3],
        ],
        footClip: [
          [0, 88.5],
          [44, 88.5],
          [44, 100],
          [0, 100],
        ],
      },
    },
  },
};
