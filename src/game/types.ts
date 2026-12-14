export type ClubId = 'putter' | 'wedge' | 'iron' | 'driver';

export interface ClubConfig {
  id: ClubId;
  key: '1' | '2' | '3' | '4';
  name: string;
  shortName: string;
  tagline: string;
  loftDeg: number;
  maxSpeed: number;
  swingNoise: number;
  color: string;
  isForbidden?: boolean;
}

export type GamePhase =
  | 'title'
  | 'playing'
  | 'hole_complete'
  | 'smash_complete'
  | 'round_complete';

export type ShotQuality = 'chunk' | 'sweet' | 'skull';

export type SurfaceType =
  | 'carpet'
  | 'hardwood'
  | 'tile'
  | 'bed'
  | 'couch'
  | 'trampoline'
  | 'frying_pan'
  | 'drywall'
  | 'wood'
  | 'water';

export interface DamageEntry {
  id: string;
  holeIndex: number;
  itemName: string;
  cost: number;
  timestamp: number;
}

export interface FloatingPopup {
  id: string;
  text: string;
  subtext?: string;
  color: 'red' | 'amber' | 'green' | 'blue';
  xPercent: number;
  yPercent: number;
}

export interface ScuffMark {
  id: string;
  position: [number, number, number];
  normal?: [number, number, number];
  kind: 'scuff' | 'dent';
}

export interface HighValueTarget {
  id: string;
  name: string;
  cost: number;
  center: [number, number, number];
  halfExtents: [number, number, number];
  isHighValue: boolean;
  broken: boolean;
}

export interface KillCamState {
  active: boolean;
  targetId: string | null;
  targetName: string | null;
  impactedAt: number | null; // performance.now() when target actually broke
  startedAt: number;
  cameraSide: 1 | -1;
}

export interface HoleMeta {
  index: number;
  number: number;
  name: string;
  subtitle: string;
  par: number;
  defaultSurface: SurfaceType;
  teePosition: [number, number, number];
  defaultAimYaw: number;
  cupPosition: [number, number, number];
  cupName: string;
  ceilingHeight: number;
  bounds: {
    minX: number;
    maxX: number;
    minZ: number;
    maxZ: number;
    minY: number;
  };
}

export interface HoleScoreRecord {
  holeNumber: number;
  holeName: string;
  par: number;
  strokes: number;
  damagesCost: number;
  heroPlay: boolean;
}

export interface RankResult {
  grade: 'S' | 'A' | 'B' | 'F';
  title: string;
  subtitle: string;
  badgeColor: string;
}
