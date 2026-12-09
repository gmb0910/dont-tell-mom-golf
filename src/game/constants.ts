import { ClubConfig, ClubId, HoleMeta, RankResult } from './types';

export const CLUBS: Record<ClubId, ClubConfig> = {
  putter: {
    id: 'putter',
    key: '1',
    name: 'Putter',
    shortName: 'PUTT',
    tagline: 'Zero loft · Whisper-quiet',
    loftDeg: 0,
    maxSpeed: 10.2,
    swingNoise: 1.5,
    color: '#38bdf8',
  },
  wedge: {
    id: 'wedge',
    key: '2',
    name: 'Lob Wedge',
    shortName: 'LOB',
    tagline: 'High arc · Watch the ceiling!',
    loftDeg: 47,
    maxSpeed: 11.4,
    swingNoise: 5,
    color: '#34d399',
  },
  iron: {
    id: 'iron',
    key: '3',
    name: '7-Iron',
    shortName: '7-IRON',
    tagline: 'Punchy bank-shot machine',
    loftDeg: 21,
    maxSpeed: 14.6,
    swingNoise: 7,
    color: '#fbbf24',
  },
  driver: {
    id: 'driver',
    key: '4',
    name: 'Driver',
    shortName: 'DRIVER',
    tagline: 'THE FORBIDDEN CLUB · Max Chaos',
    loftDeg: 13,
    maxSpeed: 20.5,
    swingNoise: 16,
    color: '#f43f5e',
    isForbidden: true,
  },
};

export const CLUB_ORDER: ClubId[] = ['putter', 'wedge', 'iron', 'driver'];

// Hold-and-Snap Swing Meter Zones (0 to 1)
export const SWING_ZONES = {
  chunkEnd: 0.16, // 0..0.16 -> Early accidental tap / Chunk
  sweetEnd: 0.80, // 0.16..0.80 -> Wide linear Green Sweet Spot (20%..100% power)
  // 0.80..1.0 -> Red Skull Zone (140% low-loft rocket)
};

export const NOISE_THRESHOLDS = {
  warn1: 35,
  warn2: 70,
  panic: 100,
};

export const NOISE_VALUES = {
  carpet: 2,
  hardwood: 4,
  tile: 6,
  bed: 2,
  couch: 2,
  drywall: 15,
  wood: 12,
  lampOrFrame: 30,
  glassOrTv: 65,
  chunkFloorSlam: 5,
  driverBackswing: 30,
};

export const HOLES: HoleMeta[] = [
  {
    index: 0,
    number: 1,
    name: 'The Bedroom',
    subtitle: '8ft Ceiling · Shag Carpet · Spinning Fan',
    par: 3,
    teePosition: [0.2, 0.14, 3.85],
    defaultAimYaw: 0.12, // slightly left toward hamper/trampoline lane, TV dead ahead
    cupPosition: [-1.8, 0.25, -4.5],
    cupName: 'Laundry Hamper',
    ceilingHeight: 2.6,
    bounds: { minX: -5.4, maxX: 5.4, minZ: -6.4, maxZ: 6.4, minY: -2 },
  },
  {
    index: 1,
    number: 2,
    name: 'The Living Room',
    subtitle: 'Fast Hardwood · Patrolling Roomba · Fish Tank',
    par: 4,
    teePosition: [-3.9, 0.14, 4.95],
    defaultAimYaw: -0.52, // angled across living room toward right-back armchair
    cupPosition: [4.35, 0.08, -5.4],
    cupName: 'Taped Solo Cup',
    ceilingHeight: 3.3,
    bounds: { minX: -6.4, maxX: 6.4, minZ: -7.4, maxZ: 7.4, minY: -2 },
  },
  {
    index: 2,
    number: 3,
    name: 'Hallway to Kitchen Island',
    subtitle: 'Staircase Drop · Dog Bowl Hazard · Frying Pan',
    par: 5,
    teePosition: [0.0, 3.14, 7.35],
    defaultAimYaw: 0.0, // straight down the upstairs hallway & staircase
    cupPosition: [2.0, 1.04, -7.1],
    cupName: 'Kitchen Stock Pot',
    ceilingHeight: 5.7,
    bounds: { minX: -6.5, maxX: 6.5, minZ: -10.5, maxZ: 9.8, minY: -2 },
  },
];

export function computeRank(totalStrokes: number, totalPar: number, totalDamages: number): RankResult {
  if (totalDamages >= 1500) {
    return {
      grade: 'F',
      title: 'F-RANK: DISOWNED',
      subtitle: 'Pack your golf bag. You live in the shed now.',
      badgeColor: '#dc2626',
    };
  }
  if (totalStrokes <= totalPar && totalDamages === 0) {
    return {
      grade: 'S',
      title: 'S-RANK: ANGEL',
      subtitle: 'Not a single scratch. Mom suspects nothing.',
      badgeColor: '#10b981',
    };
  }
  if (totalStrokes <= totalPar && totalDamages > 0) {
    return {
      grade: 'A',
      title: 'A-RANK: WORTH IT',
      subtitle: 'Legendary golf. Questionable life choices.',
      badgeColor: '#2563eb',
    };
  }
  return {
    grade: 'B',
    title: 'B-RANK: GROUNDED FOR A WEEK',
    subtitle: 'No Xbox, no clubs, extra chores.',
    badgeColor: '#d97706',
  };
}
