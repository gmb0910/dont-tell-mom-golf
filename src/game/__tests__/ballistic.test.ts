import { describe, expect, it } from 'vitest';
import {
  computeShotVelocity,
  predictHighValueImpact,
  samplePreviewTrajectory,
} from '../ballistic';
import { CLUBS, computeRank, getGolfScoreTerm, HOLES } from '../constants';
import { HighValueTarget } from '../types';

describe('Hold-and-Snap Ballistics & Predictive Kill-Cam', () => {
  it('distinguishes Chunk, Sweet Spot (smooth 20%-100%), and 140% Red Skull Zone shots cleanly', () => {
    const chunk = computeShotVelocity('iron', 0.10, 0, true);
    const softSweet = computeShotVelocity('iron', 0.20, 0, true);
    const fullSweet = computeShotVelocity('iron', 0.80, 0, true);
    const skull = computeShotVelocity('iron', 0.92, 0, true);

    expect(chunk.quality).toBe('chunk');
    expect(softSweet.quality).toBe('sweet');
    expect(fullSweet.quality).toBe('sweet');
    expect(skull.quality).toBe('skull');

    expect(chunk.speed).toBeLessThan(fullSweet.speed * 0.25);
    expect(softSweet.speed).toBeGreaterThan(fullSweet.speed * 0.20);
    expect(softSweet.speed).toBeLessThan(fullSweet.speed * 0.35);
    expect(fullSweet.speed).toBeCloseTo(CLUBS.iron.maxSpeed, 2);
    expect(skull.speed).toBeCloseTo(CLUBS.iron.maxSpeed * 1.4, 2);
    expect(skull.loftDeg).toBeLessThan(fullSweet.loftDeg);
  });

  it('previews strictly the first 20% of flight', () => {
    const start: [number, number, number] = [0, 0.14, 4.7];
    const pts = samplePreviewTrajectory(start, 'wedge', 0, 0.7, 10);
    expect(pts).toHaveLength(10);
    // Ballistic range of a 47 deg lob wedge at ~10 m/s is ~10m, so 20% preview stays under ~2.5m
    const last = pts[pts.length - 1];
    const horizDist = Math.hypot(last[0] - start[0], last[2] - start[2]);
    expect(horizDist).toBeGreaterThan(0.5);
    expect(horizDist).toBeLessThan(2.6);
  });

  it('locks Predictive Kill-Cam onto Hole 1 65" OLED TV on a 7-Iron Skull Rocket from the tee', () => {
    const hole1 = HOLES[0];
    const tvTarget: HighValueTarget = {
      id: 'h1-oled-tv',
      name: '65" OLED TV',
      cost: 1400,
      center: [0.45, 1.06, -5.08],
      halfExtents: [1.22, 0.68, 0.14],
      isHighValue: true,
      broken: false,
    };

    // Aim straight from tee (0.15, 0.14, 3.45) toward TV (0.45, 1.06, -5.08)
    const yawToTv = Math.atan2(-(tvTarget.center[0] - hole1.teePosition[0]), -(tvTarget.center[2] - hole1.teePosition[2]));
    const shot = computeShotVelocity('iron', 0.9, yawToTv, true);
    const pred = predictHighValueImpact(hole1.teePosition, shot.velocity, [tvTarget], hole1.ceilingHeight);

    expect(pred).not.toBeNull();
    expect(pred?.target.id).toBe('h1-oled-tv');
    // Verify it hits right inside the TV vertical screen height (0.38..1.74m)
    expect(pred!.impactPoint[1]).toBeGreaterThan(0.5);
    expect(pred!.impactPoint[1]).toBeLessThan(1.65);
  });

  it('stops the camera prediction at an intact stack in front of the window', () => {
    const obstacle: HighValueTarget = {
      id:'stack', name:'Piggy bank', cost:35, center:[0,.6,-1.2],
      halfExtents:[.22,.24,.22], isHighValue:false, broken:false,
    };
    const window: HighValueTarget = {
      ...obstacle, id:'window', name:'Window', center:[0,1,-4],
      halfExtents:[.7,.8,.15], isHighValue:true,
    };
    const predict = () => predictHighValueImpact([0,.065,0],[0,4,-11],[window,obstacle],3);
    expect(predict()).toBeNull();
    obstacle.broken=true;
    expect(predict()?.target.id).toBe('window');
  });

  it('does not trigger Kill-Cam on broken targets or slow putts', () => {
    const tvTarget: HighValueTarget = {
      id: 'h1-oled-tv',
      name: '65" OLED TV',
      cost: 1400,
      center: [0.35, 1.06, -6.28],
      halfExtents: [1.22, 0.68, 0.14],
      isHighValue: true,
      broken: true,
    };
    const shot = computeShotVelocity('iron', 0.9, 0, true);
    expect(predictHighValueImpact([0.2, 0.14, 4.7], shot.velocity, [tvTarget], 2.6)).toBeNull();
  });

  it('computes S, A, B, and F Mom Invoice ranks accurately', () => {
    expect(computeRank(11, 12, 0).grade).toBe('S');
    expect(computeRank(12, 12, 0).grade).toBe('S');
    expect(computeRank(12, 12, 120).grade).toBe('A');
    expect(computeRank(15, 12, 350).grade).toBe('B');
    expect(computeRank(10, 12, 1500).grade).toBe('F');
  });

  it('returns accurate golf score terminology for all hole results', () => {
    expect(getGolfScoreTerm(1, 3).label).toBe('HOLE-IN-ONE!');
    expect(getGolfScoreTerm(2, 5).label).toBe('ALBATROSS!');
    expect(getGolfScoreTerm(2, 4).label).toBe('EAGLE!');
    expect(getGolfScoreTerm(2, 3).label).toBe('BIRDIE!');
    expect(getGolfScoreTerm(3, 3).label).toBe('PAR');
    expect(getGolfScoreTerm(4, 3).label).toBe('BOGEY (+1)');
    expect(getGolfScoreTerm(5, 3).label).toBe('DOUBLE BOGEY (+2)');
    expect(getGolfScoreTerm(6, 3).label).toBe('+3 OVER PAR');
  });
});
