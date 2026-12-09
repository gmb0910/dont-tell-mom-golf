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
    subtitle: '8ft Ceiling · Plush Carpet · RC Monster Truck · Spinning Fan',
    par: 3,
    defaultSurface: 'carpet',
    teePosition: [0.15, 0.14, 3.45],
    defaultAimYaw: 0.12,
    cupPosition: [-1.45, 0.25, -3.75],
    cupName: 'Laundry Hamper',
    ceilingHeight: 2.6,
    bounds: { minX: -4.3, maxX: 4.3, minZ: -5.3, maxZ: 5.3, minY: -2 },
  },
  {
    index: 1,
    number: 2,
    name: 'The Living Room',
    subtitle: 'Fast Oak Hardwood · Dual Roombas · Fish Tank · Chimney',
    par: 4,
    defaultSurface: 'hardwood',
    teePosition: [-3.15, 0.14, 4.15],
    defaultAimYaw: -0.52,
    cupPosition: [3.45, 0.08, -4.35],
    cupName: 'Taped Solo Cup',
    ceilingHeight: 3.2,
    bounds: { minX: -5.1, maxX: 5.1, minZ: -5.9, maxZ: 5.9, minY: -2 },
  },
  {
    index: 2,
    number: 3,
    name: 'Hallway to Kitchen Island',
    subtitle: 'Plinko Stairs · Dog Bowl · Kitchen Roomba · Frying Pan',
    par: 5,
    defaultSurface: 'hardwood',
    teePosition: [0.0, 3.14, 6.45],
    defaultAimYaw: 0.0,
    cupPosition: [1.65, 1.04, -6.1],
    cupName: 'Kitchen Stock Pot',
    ceilingHeight: 5.5,
    bounds: { minX: -5.0, maxX: 5.0, minZ: -9.2, maxZ: 8.2, minY: -2 },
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

export const SURFACE_META: Record<
  string,
  { label: string; speedHint: string; badgeClass: string }
> = {
  carpet: {
    label: 'Shag Carpet',
    speedHint: 'Slow Rough',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/35',
  },
  hardwood: {
    label: 'Oak Hardwood',
    speedHint: 'Fast Roll',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35',
  },
  tile: {
    label: 'Kitchen Tile',
    speedHint: 'Slick Fast',
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/35',
  },
  bed: {
    label: 'Soft Mattress',
    speedHint: 'Bunker',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  },
  couch: {
    label: 'Plush Cushion',
    speedHint: 'Bunker',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/35',
  },
  wood: {
    label: 'Wood Surface',
    speedHint: 'Firm Bounce',
    badgeClass: 'bg-orange-500/20 text-orange-200 border-orange-400/35',
  },
};

export function getGolfScoreTerm(strokes: number, par: number): {
  label: string;
  color: 'green' | 'amber' | 'red';
} {
  if (strokes <= 1) return { label: 'HOLE-IN-ONE!', color: 'green' };
  const diff = strokes - par;
  if (diff <= -3) return { label: 'ALBATROSS!', color: 'green' };
  if (diff === -2) return { label: 'EAGLE!', color: 'green' };
  if (diff === -1) return { label: 'BIRDIE!', color: 'green' };
  if (diff === 0) return { label: 'PAR', color: 'green' };
  if (diff === 1) return { label: 'BOGEY (+1)', color: 'amber' };
  if (diff === 2) return { label: 'DOUBLE BOGEY (+2)', color: 'amber' };
  return { label: `+${diff} OVER PAR`, color: 'red' };
}

