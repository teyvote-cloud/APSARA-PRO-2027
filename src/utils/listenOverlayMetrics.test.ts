import assert from "node:assert/strict";
import test from "node:test";
import {
  advanceSmoothListenPercent,
  computeFileListenProgressBounds,
  computeListenCircleGeometry,
  computeListenDisplayPercent,
} from "./listenOverlayMetrics.ts";

test("computeListenDisplayPercent computes accurate chunk percentage for file mode", () => {
  assert.equal(
    computeListenDisplayPercent({ mode: "file", completedChunks: 0, totalChunks: 5 }),
    0
  );
  assert.equal(
    computeListenDisplayPercent({ mode: "file", completedChunks: 2, totalChunks: 5 }),
    40
  );
  assert.equal(
    computeListenDisplayPercent({ mode: "file", completedChunks: 5, totalChunks: 5 }),
    100
  );
  assert.equal(
    computeListenDisplayPercent({ mode: "file", completedChunks: 9, totalChunks: 5 }),
    100
  );
  assert.equal(
    computeListenDisplayPercent({ mode: "file", completedChunks: -2, totalChunks: 5 }),
    0
  );
  assert.equal(
    computeListenDisplayPercent({
      mode: "file",
      completedChunks: 0,
      totalChunks: 4,
      progressPct: 37,
    }),
    37
  );
});

test("computeFileListenProgressBounds starts at 1%, trickles below 100%, and completes cleanly at 100%", () => {
  const analyzing = computeFileListenProgressBounds({ completedChunks: 0, totalChunks: 0 });
  assert.equal(analyzing.floorPct, 1);
  assert.ok(analyzing.ceilingPct > 1 && analyzing.ceilingPct < 100);
  assert.equal(analyzing.isComplete, false);

  const start = computeFileListenProgressBounds({ completedChunks: 0, totalChunks: 4 });
  assert.equal(start.floorPct, 1);
  assert.ok(start.ceilingPct >= 20 && start.ceilingPct < 100);
  assert.equal(start.isComplete, false);

  const mid = computeFileListenProgressBounds({ completedChunks: 2, totalChunks: 4 });
  assert.ok(mid.floorPct > start.floorPct);
  assert.ok(mid.ceilingPct >= mid.floorPct && mid.ceilingPct < 100);
  assert.equal(mid.isComplete, false);

  // Even when progressPct is passed (e.g. 5% at 0/4 chunks), ceiling MUST stay inside chunk 1's slice
  const earlyWithPct = computeFileListenProgressBounds({
    completedChunks: 0,
    totalChunks: 4,
    progressPct: 5,
    phrasesFound: 13,
  });
  assert.ok(earlyWithPct.ceilingPct <= 25, `early chunk ceiling leaked too high: ${earlyWithPct.ceilingPct}`);
  assert.equal(earlyWithPct.isComplete, false);

  // During post-chunk story alignment (all chunks done, progressPct: 93), ceiling may climb up to 99%
  const alignPhase = computeFileListenProgressBounds({
    completedChunks: 4,
    totalChunks: 4,
    progressPct: 93,
  });
  assert.equal(alignPhase.floorPct, 93);
  assert.equal(alignPhase.ceilingPct, 99);
  assert.equal(alignPhase.isComplete, false);

  const done = computeFileListenProgressBounds({ completedChunks: 4, totalChunks: 4 });
  assert.equal(done.floorPct, 100);
  assert.equal(done.ceilingPct, 100);
  assert.equal(done.isComplete, true);

  const explicitDone = computeFileListenProgressBounds({ progressPct: 100 });
  assert.equal(explicitDone.isComplete, true);
  assert.equal(explicitDone.floorPct, 100);
});

test("advanceSmoothListenPercent climbs monotonically from 1% to 100% without going backwards", () => {
  let pct = 1;
  const activeBounds = computeFileListenProgressBounds({ completedChunks: 0, totalChunks: 2 });
  for (let i = 0; i < 60; i++) {
    const next = advanceSmoothListenPercent(pct, activeBounds);
    assert.ok(next >= pct, `percent moved backward from ${pct} to ${next}`);
    assert.ok(next <= activeBounds.ceilingPct, `percent exceeded ceiling ${activeBounds.ceilingPct}`);
    assert.ok(next < 100, "must not hit 100% before completion");
    pct = next;
  }
  assert.equal(pct, activeBounds.ceilingPct);

  // When chunks complete, climbs smoothly to 100%
  const doneBounds = computeFileListenProgressBounds({ completedChunks: 2, totalChunks: 2 });
  for (let i = 0; i < 20 && pct < 100; i++) {
    const next = advanceSmoothListenPercent(pct, doneBounds);
    assert.ok(next > pct, "must keep advancing toward 100%");
    pct = next;
  }
  assert.equal(pct, 100);
});

test("computeListenDisplayPercent uses real-time mic level in live mode when no chunk total exists", () => {
  assert.equal(computeListenDisplayPercent({ mode: "live", liveLevel: 0 }), 0);
  assert.equal(computeListenDisplayPercent({ mode: "live", liveLevel: 0.47 }), 47);
  assert.equal(computeListenDisplayPercent({ mode: "live", liveLevel: 1.4 }), 100);
  assert.equal(computeListenDisplayPercent({ mode: "live", liveLevel: -0.2 }), 0);
  assert.equal(
    computeListenDisplayPercent({
      mode: "live",
      completedChunks: 3,
      totalChunks: 4,
      liveLevel: 0.1,
    }),
    75
  );
});

test("computeListenCircleGeometry fits doll mascot and large percentage inside the circle across viewports", () => {
  const viewports: Array<[number, number]> = [
    [320, 220],
    [390, 690],
    [720, 405],
    [960, 540],
    [1440, 810],
  ];

  for (const [w, h] of viewports) {
    const g = computeListenCircleGeometry(w, h);
    assert.ok(g.ringR >= 66 && g.ringR <= 156, `ringR out of bounds for ${w}x${h}: ${g.ringR}`);
    assert.ok(g.innerDiscR < g.ringR, `innerDiscR must be inside ringR for ${w}x${h}`);
    assert.ok(g.outerHaloR > g.ringR, `outerHaloR must wrap ringR for ${w}x${h}`);
    assert.equal(g.cx, w * 0.5);
    assert.ok(g.cy - g.ringR >= 44, `top of circle must clear top bar for ${w}x${h}`);
    const verticalStack = g.dollSizePx + g.pctFontPx;
    assert.ok(
      verticalStack < g.innerDiscR * 1.95,
      `doll (${g.dollSizePx}) + pct (${g.pctFontPx}) must fit inside inner disc diameter (${g.innerDiscR * 2}) for ${w}x${h}`
    );
  }
});
