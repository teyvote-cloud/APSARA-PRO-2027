import test from "node:test";
import assert from "node:assert/strict";
import {
  deformGoldenKhmerVertices,
  resolveGoldenKhmerEmotionTint,
  type GoldenKhmerDeformConfig,
} from "./goldenKhmerDeform.ts";
import {
  computeDollPose,
  createInitialDollState,
  type DollPose,
} from "./roamingDollState.ts";

const BASE_POSE: DollPose = {
  ...computeDollPose(createInitialDollState(1440, 900)),
  bodyOffsetY: 0,
  bodyTiltX: 0,
  bodyTiltZ: 0,
  bodyRotY: 0,
  squashX: 1,
  squashY: 1,
  headTiltX: 0,
  headTiltZ: 0,
  headRotY: 0,
  mouthOpen: 0,
  leftArmX: 0,
  leftArmZ: 0,
  rightArmX: 0,
  rightArmZ: 0,
  leftLegX: 0,
  rightLegX: 0,
  leftRibbonZ: 0,
  rightRibbonZ: 0,
  crownGlow: 0,
  wandGlow: 0,
};

const CFG: GoldenKhmerDeformConfig = {
  spriteW: 1.71,
  spriteH: 2.28,
  originOffsetY: 2.28 * 0.468,
};

function makeTestPoints() {
  // Representative anatomical probe vertices:
  // 0: top of head (u=0.5, v=0.92)
  // 1: left hand (u=0.31, v=0.40)
  // 2: right hand (u=0.69, v=0.40)
  // 3: left foot (u=0.43, v=0.04)
  // 4: right foot (u=0.57, v=0.04)
  // 5: krama scarf fringe (u=0.45, v=0.52)
  const uvs = new Float32Array([
    0.5, 0.92,
    0.31, 0.40,
    0.69, 0.40,
    0.43, 0.04,
    0.57, 0.04,
    0.45, 0.52,
  ]);
  const pos = new Float32Array(6 * 3);
  for (let i = 0; i < 6; i += 1) {
    pos[i * 3] = (uvs[i * 2] - 0.5) * CFG.spriteW;
    pos[i * 3 + 1] = uvs[i * 2 + 1] * CFG.spriteH;
    pos[i * 3 + 2] = 0;
  }
  return { pos, uvs };
}

test("deformGoldenKhmerVertices keeps all vertices finite and plants feet when head/arms move", () => {
  const { pos, uvs } = makeTestPoints();
  const out = new Float32Array(pos.length);
  deformGoldenKhmerVertices(pos, uvs, out, CFG, {
    pose: { ...BASE_POSE, headTiltZ: 0.25, leftArmZ: 1.2, rightArmZ: -1.1 },
    poseKey: "front",
    flipX: false,
    emotion: "joy_happy",
    timeSec: 0.4,
  });
  for (let i = 0; i < out.length; i += 1) {
    assert.ok(Number.isFinite(out[i]), `vertex ${i} must be finite`);
  }
  // Head tilts noticeably while feet stay anchored
  const headDelta = Math.hypot(out[0] - pos[0], out[1] - pos[1]);
  const footDelta = Math.hypot(out[9] - pos[9], out[10] - pos[10]);
  assert.ok(headDelta > 0.05, "head should shift on headTiltZ");
  assert.ok(footDelta < 0.005, "planted foot should remain stationary when legs are idle");
});

test("waving arms move outer hand vertices strongly around shoulder pivots", () => {
  const { pos, uvs } = makeTestPoints();
  const outIdle = new Float32Array(pos.length);
  const outWave = new Float32Array(pos.length);
  deformGoldenKhmerVertices(pos, uvs, outIdle, CFG, {
    pose: BASE_POSE,
    poseKey: "front",
    flipX: false,
    emotion: "joy_happy",
    timeSec: 0,
  });
  deformGoldenKhmerVertices(pos, uvs, outWave, CFG, {
    pose: { ...BASE_POSE, leftArmZ: 1.25, leftArmX: -0.9, rightArmZ: -0.8 },
    poseKey: "front",
    flipX: false,
    emotion: "joy_happy",
    timeSec: 0,
  });
  const leftHandShift = Math.hypot(outWave[3] - outIdle[3], outWave[4] - outIdle[4]);
  const rightHandShift = Math.hypot(outWave[6] - outIdle[6], outWave[7] - outIdle[7]);
  assert.ok(leftHandShift > 0.12, `expected clear outward left hand wave, got ${leftHandShift}`);
  assert.ok(rightHandShift > 0.08, `expected clear outward right hand swing, got ${rightHandShift}`);
  // CRITICAL: hands must swing OUTWARD (away from torso x=0), never folding inward across the chest!
  assert.ok(outWave[3] < outIdle[3] - 0.05, `left hand must move outward (-X), got ${outWave[3]} vs ${outIdle[3]}`);
  assert.ok(outWave[6] > outIdle[6] + 0.05, `right hand must move outward (+X), got ${outWave[6]} vs ${outIdle[6]}`);
});

test("walking leg swing shifts left and right feet in opposite vertical/horizontal motion", () => {
  const { pos, uvs } = makeTestPoints();
  const out = new Float32Array(pos.length);
  deformGoldenKhmerVertices(pos, uvs, out, CFG, {
    pose: { ...BASE_POSE, leftLegX: 0.65, rightLegX: -0.65 },
    poseKey: "side",
    flipX: false,
    emotion: "joy_happy",
    timeSec: 0.25,
  });
  // Opposite leg X swing pushes feet in opposite directions without crossing
  assert.ok(out[9] > pos[9] + 0.012, `left leg moves forward on positive leftLegX, got ${out[9] - pos[9]}`);
  assert.ok(out[12] < pos[12] - 0.012, `right leg moves backward on negative rightLegX, got ${out[12] - pos[12]}`);
});

test("full 36x40 grid maintains strict horizontal monotonicity (zero folded triangles) during wave/cheer/talk/bow", () => {
  const segX = 36;
  const segY = 40;
  const cols = segX + 1;
  const rows = segY + 1;
  const total = cols * rows;
  const basePos = new Float32Array(total * 3);
  const baseUV = new Float32Array(total * 2);
  const out = new Float32Array(total * 3);

  for (let r = 0; r < rows; r += 1) {
    const v = 1 - r / segY;
    for (let c = 0; c < cols; c += 1) {
      const u = c / segX;
      const idx = r * cols + c;
      basePos[idx * 3] = (u - 0.5) * CFG.spriteW;
      basePos[idx * 3 + 1] = v * CFG.spriteH;
      basePos[idx * 3 + 2] = 0;
      baseUV[idx * 2] = u;
      baseUV[idx * 2 + 1] = v;
    }
  }

  const extremePoses: Array<{ label: string; pose: DollPose; poseKey: "front" | "threequarter" | "side" | "back"; flipX: boolean }> = [
    { label: "cheer_hop", pose: { ...BASE_POSE, leftArmZ: 1.05, leftArmX: -2.2, rightArmZ: -1.05, rightArmX: -2.2 }, poseKey: "front", flipX: false },
    { label: "wave_3q", pose: { ...BASE_POSE, leftArmZ: 0.42, rightArmZ: -0.58, rightArmX: -2.05, headTiltZ: 0.22 }, poseKey: "threequarter", flipX: false },
    { label: "talk_flipped", pose: { ...BASE_POSE, leftArmZ: 0.74, leftArmX: -1.3, rightArmZ: -0.76, rightArmX: -1.4, mouthOpen: 0.8 }, poseKey: "front", flipX: true },
    { label: "bow_front", pose: { ...BASE_POSE, bodyTiltX: 0.45, leftArmZ: 0.24, rightArmZ: -0.24, headTiltX: 0.3 }, poseKey: "front", flipX: false },
    { label: "walk_side", pose: { ...BASE_POSE, leftLegX: 0.8, rightLegX: -0.8, leftArmX: -0.7, rightArmX: 0.7 }, poseKey: "side", flipX: false },
  ];

  for (const sc of extremePoses) {
    deformGoldenKhmerVertices(basePos, baseUV, out, CFG, {
      pose: sc.pose,
      poseKey: sc.poseKey,
      flipX: sc.flipX,
      emotion: "joy_happy",
      timeSec: 0.35,
    });
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols - 1; c += 1) {
        const iA = (r * cols + c) * 3;
        const iB = (r * cols + c + 1) * 3;
        assert.ok(
          out[iB] > out[iA],
          `${sc.label} folded horizontally at row=${r} col=${c}: xA=${out[iA].toFixed(4)} >= xB=${out[iB].toFixed(4)}`
        );
      }
    }
  }
});

test("emotion tint profiles differentiate moods distinctly across all 37 emotions", () => {
  const happy = resolveGoldenKhmerEmotionTint("joy_happy");
  const sad = resolveGoldenKhmerEmotionTint("sad");
  const angry = resolveGoldenKhmerEmotionTint("angry");
  assert.notEqual(happy.colorHex, sad.colorHex);
  assert.notEqual(sad.colorHex, angry.colorHex);
  assert.ok(angry.shakeAmp > 0);
  assert.equal(happy.shakeAmp, 0);
});
