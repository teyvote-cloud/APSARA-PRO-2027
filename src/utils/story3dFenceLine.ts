import {
  worldToGridLocal,
  type Story3DGridSettings,
} from "./story3dGrid.ts";
import {
  PROP_SCALE_X_MAX,
  PROP_SCALE_X_MIN,
  STORY3D_SCENE_PROP_CATALOG,
  clampPropXZ,
  isAutoDoorPropType,
  normalizePropRotationDeg,
  type Story3DSceneProp,
} from "./story3dSceneProps.ts";

export const FENCE_LINE_PROP_TYPES = [
  "fence_khmer_wood",
  "fence_bamboo",
  "fence_brick_wall",
  "fence_modern_iron",
  "fence_hedge",
  "fence_white_picket",
] as const;

export type Story3DFenceLineType = (typeof FENCE_LINE_PROP_TYPES)[number];

export const GATE_LINE_PROP_TYPES = [
  "gate_khmer_arch",
  "gate_iron_pillar",
  "gate_bamboo",
  "gate_modern_slide",
  "gate_garden_arch",
  "gate_japanese_torii",
] as const;

export type Story3DGateLineType = (typeof GATE_LINE_PROP_TYPES)[number];

/** Exact post-to-post center span (in meters at scale 1.0) along local X for each fence mesh. */
export const FENCE_LINE_BASE_SPANS: Readonly<Record<Story3DFenceLineType, number>> = {
  fence_khmer_wood: 2.12,
  fence_bamboo: 2.12,
  fence_brick_wall: 2.24,
  fence_modern_iron: 2.24,
  fence_hedge: 2.22,
  fence_white_picket: 2.12,
};

/** Exact pillar-to-pillar span (in meters at scale 1.0) along local X for each gate mesh. */
export const GATE_LINE_BASE_SPANS: Readonly<Record<Story3DGateLineType, number>> = {
  gate_khmer_arch: 2.12,
  gate_iron_pillar: 2.08,
  gate_bamboo: 2.04,
  gate_modern_slide: 2.12,
  gate_garden_arch: 1.92,
  gate_japanese_torii: 2.08,
};

export interface FenceLinePoint {
  x: number;
  z: number;
}

export interface FenceLineOptions {
  fenceType: Story3DFenceLineType;
  gateType?: Story3DGateLineType | "none";
  closed?: boolean;
  scale?: number;
  lockBuiltProps?: boolean;
}

export interface FenceLineSegment {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  length: number;
  rotationDeg: number;
}

export interface FenceLinePlanResult {
  props: Story3DSceneProp[];
  segmentCount: number;
  fenceCount: number;
  gateCount: number;
  totalLengthM: number;
}

export interface FenceLineStats {
  pointCount: number;
  segmentCount: number;
  totalLengthM: number;
  isClosed: boolean;
  canBuild: boolean;
}

const MIN_SEGMENT_LEN_M = 0.35;

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function clampScale(raw?: number): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 1;
  return round2(Math.max(0.5, Math.min(2.0, raw)));
}

function clampScaleX(raw: number): number {
  if (!Number.isFinite(raw)) return 1;
  return round2(Math.max(PROP_SCALE_X_MIN, Math.min(PROP_SCALE_X_MAX, raw)));
}

function makeFenceUid(prefix: string, index: number): string {
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${Date.now().toString(36)}-${index}-${rand}`;
}

/**
 * Computes the Three.js Y-rotation angle in degrees so a prop's local +X axis aligns
 * exactly with the direction vector from (x1, z1) to (x2, z2).
 */
export function computeFenceSegmentRotationDeg(
  x1: number,
  z1: number,
  x2: number,
  z2: number
): number {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const deg = normalizePropRotationDeg((Math.atan2(-dz, dx) * 180) / Math.PI);
  return deg === 0 ? 0 : deg;
}

/**
 * Snaps a world ground click to the stage grid step (aligned with grid rotation)
 * and clamps to full scene prop limits so estate fences are never trapped inside
 * the smaller default actor drag box.
 */
export function snapFenceLinePoint(
  x: number,
  z: number,
  gridSettings: Story3DGridSettings,
  snapEnabled: boolean
): FenceLinePoint {
  if (snapEnabled) {
    const step = Math.max(0.05, gridSettings.minorStep || 0.25);
    const rotDeg = gridSettings.rotationDeg || 0;
    const local = worldToGridLocal(x, z, rotDeg);
    const slx = Math.round(local.x / step) * step;
    const slz = Math.round(local.z / step) * step;
    const rad = (rotDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    const wx = slx * cos + slz * sin;
    const wz = -slx * sin + slz * cos;
    const clamped = clampPropXZ(wx, wz);
    return {
      x: clamped.x === 0 ? 0 : clamped.x,
      z: clamped.z === 0 ? 0 : clamped.z,
    };
  }
  const clamped = clampPropXZ(x, z);
  return {
    x: clamped.x === 0 ? 0 : clamped.x,
    z: clamped.z === 0 ? 0 : clamped.z,
  };
}

/** Returns true when clicking close to the starting point while >= 3 vertices exist. */
export function isPointClosingLoop(
  points: readonly FenceLinePoint[],
  candidate: FenceLinePoint,
  thresholdM = 0.85
): boolean {
  if (points.length < 3) return false;
  const first = points[0];
  return Math.hypot(candidate.x - first.x, candidate.z - first.z) <= thresholdM;
}

/** Appends a new vertex only when it is meaningfully separated from the previous vertex. */
export function appendFenceLinePoint(
  points: readonly FenceLinePoint[],
  next: FenceLinePoint,
  minDistM = MIN_SEGMENT_LEN_M
): FenceLinePoint[] {
  const clean = clampPropXZ(next.x, next.z);
  if (points.length > 0) {
    const last = points[points.length - 1];
    if (Math.hypot(clean.x - last.x, clean.z - last.z) < minDistM) {
      return [...points];
    }
  }
  return [...points, clean];
}

/** Expands a polyline into directed segments (including the closing edge when closed). */
export function getFenceLineSegments(
  points: readonly FenceLinePoint[],
  closed = false
): FenceLineSegment[] {
  if (points.length < 2) return [];
  const segments: FenceLineSegment[] = [];
  const edgeCount = closed && points.length >= 3 ? points.length : points.length - 1;
  for (let i = 0; i < edgeCount; i += 1) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];
    const length = Math.hypot(p2.x - p1.x, p2.z - p1.z);
    if (length < MIN_SEGMENT_LEN_M) continue;
    segments.push({
      x1: p1.x,
      z1: p1.z,
      x2: p2.x,
      z2: p2.z,
      length,
      rotationDeg: computeFenceSegmentRotationDeg(p1.x, p1.z, p2.x, p2.z),
    });
  }
  return segments;
}

export function computeFenceLineStats(
  points: readonly FenceLinePoint[],
  closed = false
): FenceLineStats {
  const segments = getFenceLineSegments(points, closed);
  const totalLengthM = round2(segments.reduce((acc, s) => acc + s.length, 0));
  return {
    pointCount: points.length,
    segmentCount: segments.length,
    totalLengthM,
    isClosed: Boolean(closed && points.length >= 3),
    canBuild: segments.length > 0,
  };
}

/** Generates a clean 4-corner yard rectangle aligned with the given grid rotation. */
export function makeRectangleFencePoints(
  halfWidthX: number,
  halfDepthZ: number,
  rotationDeg = 0
): FenceLinePoint[] {
  const rad = (rotationDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const hw = Math.max(1.2, halfWidthX);
  const hd = Math.max(1.2, halfDepthZ);
  const corners: ReadonlyArray<[number, number]> = [
    [-hw, hd],
    [hw, hd],
    [hw, -hd],
    [-hw, -hd],
  ];
  return corners.map(([lx, lz]) =>
    clampPropXZ(lx * cos + lz * sin, -lx * sin + lz * cos)
  );
}

function appendFenceRunAlongSpan(params: {
  out: Story3DSceneProp[];
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  rotationDeg: number;
  fenceType: Story3DFenceLineType;
  baseSpan: number;
  scale: number;
  locked: boolean;
  startIndex: number;
}): number {
  const { out, x1, z1, x2, z2, rotationDeg, fenceType, baseSpan, scale, locked } = params;
  const spanLen = Math.hypot(x2 - x1, z2 - z1);
  if (spanLen < MIN_SEGMENT_LEN_M) return 0;

  const nominalLen = baseSpan * scale;
  const count = Math.max(1, Math.round(spanLen / nominalLen));
  const subLen = spanLen / count;
  const rawRatio = subLen / nominalLen;
  const scaleX = Math.abs(rawRatio - 1) <= 0.015 ? undefined : clampScaleX(rawRatio);

  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const pos = clampPropXZ(x1 + (x2 - x1) * t, z1 + (z2 - z1) * t);
    out.push({
      id: makeFenceUid("fence", params.startIndex + i),
      propType: fenceType,
      labelKm: STORY3D_SCENE_PROP_CATALOG[fenceType].nameKm,
      x: pos.x,
      z: pos.z,
      rotationDeg,
      scale,
      ...(scaleX !== undefined ? { scaleX } : {}),
      ...(locked ? { locked: true } : {}),
    });
  }
  return count;
}

/**
 * Automatically plans fence panels (and an optional centered entrance gate on the longest
 * edge) aligned flush end-to-end along every segment of the drawn polyline.
 */
export function buildFencePropsFromLine(
  points: readonly FenceLinePoint[],
  options: FenceLineOptions
): FenceLinePlanResult {
  const closed = Boolean(options.closed && points.length >= 3);
  const segments = getFenceLineSegments(points, closed);
  if (segments.length === 0) {
    return {
      props: [],
      segmentCount: 0,
      fenceCount: 0,
      gateCount: 0,
      totalLengthM: 0,
    };
  }

  const fenceType = options.fenceType;
  const gateType = options.gateType && options.gateType !== "none" ? options.gateType : null;
  const scale = clampScale(options.scale);
  const baseFenceSpan = FENCE_LINE_BASE_SPANS[fenceType] ?? 2.12;
  const locked = Boolean(options.lockBuiltProps);

  // Pick longest eligible segment for the optional entrance gate
  let gateSegIdx = -1;
  if (gateType) {
    const gateSpanScaled = (GATE_LINE_BASE_SPANS[gateType] ?? 2.08) * scale;
    let bestLen = -1;
    segments.forEach((seg, idx) => {
      if (seg.length >= gateSpanScaled + 0.1 && seg.length > bestLen) {
        bestLen = seg.length;
        gateSegIdx = idx;
      }
    });
  }

  const props: Story3DSceneProp[] = [];
  let fenceCount = 0;
  let gateCount = 0;
  let totalLengthM = 0;

  segments.forEach((seg, idx) => {
    totalLengthM += seg.length;
    if (gateType && idx === gateSegIdx) {
      const gateSpanScaled = (GATE_LINE_BASE_SPANS[gateType] ?? 2.08) * scale;
      const ux = (seg.x2 - seg.x1) / seg.length;
      const uz = (seg.z2 - seg.z1) / seg.length;
      const midX = (seg.x1 + seg.x2) * 0.5;
      const midZ = (seg.z1 + seg.z2) * 0.5;
      const halfGate = gateSpanScaled * 0.5;

      // Left fence span leading cleanly up to the gate pillar
      const leftEndX = midX - ux * halfGate;
      const leftEndZ = midZ - uz * halfGate;
      fenceCount += appendFenceRunAlongSpan({
        out: props,
        x1: seg.x1,
        z1: seg.z1,
        x2: leftEndX,
        z2: leftEndZ,
        rotationDeg: seg.rotationDeg,
        fenceType,
        baseSpan: baseFenceSpan,
        scale,
        locked,
        startIndex: props.length,
      });

      // Centered gate with doors ready to walk through
      const gatePos = clampPropXZ(midX, midZ);
      props.push({
        id: makeFenceUid("gate", props.length),
        propType: gateType,
        labelKm: STORY3D_SCENE_PROP_CATALOG[gateType].nameKm,
        x: gatePos.x,
        z: gatePos.z,
        rotationDeg: seg.rotationDeg,
        scale,
        ...(isAutoDoorPropType(gateType) ? { doorOpen: true } : {}),
        ...(locked ? { locked: true } : {}),
      });
      gateCount += 1;

      // Right fence span continuing cleanly from the gate pillar
      const rightStartX = midX + ux * halfGate;
      const rightStartZ = midZ + uz * halfGate;
      fenceCount += appendFenceRunAlongSpan({
        out: props,
        x1: rightStartX,
        z1: rightStartZ,
        x2: seg.x2,
        z2: seg.z2,
        rotationDeg: seg.rotationDeg,
        fenceType,
        baseSpan: baseFenceSpan,
        scale,
        locked,
        startIndex: props.length,
      });
    } else {
      fenceCount += appendFenceRunAlongSpan({
        out: props,
        x1: seg.x1,
        z1: seg.z1,
        x2: seg.x2,
        z2: seg.z2,
        rotationDeg: seg.rotationDeg,
        fenceType,
        baseSpan: baseFenceSpan,
        scale,
        locked,
        startIndex: props.length,
      });
    }
  });

  return {
    props,
    segmentCount: segments.length,
    fenceCount,
    gateCount,
    totalLengthM: round2(totalLengthM),
  };
}
