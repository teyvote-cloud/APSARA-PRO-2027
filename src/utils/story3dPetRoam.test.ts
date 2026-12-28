import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  PET_ROAM_SPECS,
  createPetRoamRuntime,
  isStationaryPetPropType,
  stepPetRoamRuntime,
  worldToPropLocalOffset,
} from "./story3dPetRoam";

const EXPECTED_PET_TYPES = [
  "pet_dog_golden",
  "pet_dog_puppy",
  "pet_cat_orange",
  "pet_cat_white_kitten",
  "pet_rabbit_floppy",
  "pet_chicken_rooster",
  "pet_hen_chicks",
  "pet_duck_family",
  "pet_pig_pink",
  "pet_cow_khmer",
  "pet_buffalo_water",
  "pet_goat_white",
  "pet_sheep_fluffy",
  "pet_horse_pony",
  "pet_parrot_macaw",
  "pet_goldfish_bowl",
] as const;

describe("story3dPetRoam", () => {
  it("defines roam specs for all 16 living pet types (14 yard walkers + 1 flying parrot + 1 bowl goldfish)", () => {
    for (const type of EXPECTED_PET_TYPES) {
      const spec = PET_ROAM_SPECS[type];
      assert.ok(spec, `missing roam spec for ${type}`);
      assert.ok(spec.greetLinesKm.length > 0, `${type} must have Khmer greeting lines`);
      assert.ok(spec.recognizeDist > 0, `${type} must recognize nearby humans/owners`);
      if (type === "pet_goldfish_bowl") {
        assert.equal(spec.roamRadius, 0, `${type} should stay inside its bowl`);
        assert.equal(isStationaryPetPropType(type), true);
      } else if (type === "pet_parrot_macaw") {
        assert.equal(spec.canFly, true, `${type} should fly freely across the yard`);
        assert.ok(spec.roamRadius >= 12.0);
        assert.equal(isStationaryPetPropType(type), false);
      } else {
        assert.ok(spec.roamRadius >= 12.0, `${type} should roam freely across the entire yard`);
        assert.ok(spec.walkSpeed > 0 && spec.followSpeed >= spec.walkSpeed);
        assert.equal(isStationaryPetPropType(type), false);
      }
    }
  });

  it("walks back and forth across the full yard while avoiding solid obstacles", () => {
    const rt = createPetRoamRuntime("p-dog-1", "pet_dog_golden", 0, 0, 0);
    const obstacle = { x: 2.0, z: 0, radius: 1.0 };
    let minX = rt.x;
    let maxX = rt.x;
    let t = 0;
    for (let i = 0; i < 240; i += 1) {
      t += 0.08;
      stepPetRoamRuntime(rt, {
        dt: 0.08,
        wallTimeSec: t,
        homeX: 0,
        homeZ: 0,
        autoActive: true,
        humans: [],
        obstacles: [obstacle],
        yardBounds: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 },
      });
      minX = Math.min(minX, rt.x);
      maxX = Math.max(maxX, rt.x);
      const distToObs = Math.hypot(rt.x - obstacle.x, rt.z - obstacle.z);
      assert.ok(distToObs >= obstacle.radius + 0.4, `pet clipped obstacle (dist=${distToObs})`);
    }
    assert.ok(maxX - minX > 4.0, `expected dog to roam widely back & forth across yard (span=${maxX - minX})`);
  });

  it("greets a standing human/owner, then resumes roaming across the yard instead of freezing forever", () => {
    const rt = createPetRoamRuntime("p-cat-1", "pet_cat_orange", 0, 0, 0);
    let wallT = 1.0;
    let greetedCount = 0;
    let lastLine: string | null = null;

    // Human stands 3.5m away -> cat recognizes owner and trots up to greet
    for (let i = 0; i < 45; i += 1) {
      wallT += 0.08;
      const res = stepPetRoamRuntime(rt, {
        dt: 0.08,
        wallTimeSec: wallT,
        homeX: 0,
        homeZ: 0,
        autoActive: true,
        humans: [{ id: "owner-1", x: 3.5, z: 0, radius: 0.45 }],
        yardBounds: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 },
      });
      if (res.justGreetedOwner) {
        greetedCount += 1;
        lastLine = res.greetLineKm;
      }
    }

    assert.equal(rt.ownerActorId, "owner-1");
    assert.equal(greetedCount >= 1, true);
    assert.ok(lastLine && lastLine.length > 0);
    assert.ok(Math.hypot(rt.x - 3.5, rt.z) < 2.1, `cat should walk up to greet owner (x=${rt.x}, z=${rt.z})`);

    // Continue with owner standing still -> after greeting briefly, cat resumes exploring elsewhere!
    for (let i = 0; i < 70; i += 1) {
      wallT += 0.08;
      stepPetRoamRuntime(rt, {
        dt: 0.08,
        wallTimeSec: wallT,
        homeX: 0,
        homeZ: 0,
        autoActive: true,
        humans: [{ id: "owner-1", x: 3.5, z: 0, radius: 0.45 }],
        yardBounds: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 },
      });
    }
    assert.equal(rt.mode, "wander", "expected pet to resume wandering after greeting a standing owner");
    assert.ok(rt.moveSpeed > 0, "expected pet to keep actively walking back & forth");
  });

  it("lets the macaw parrot fly around the yard while goldfish stay anchored in their glass bowl", () => {
    const parrot = createPetRoamRuntime("p-parrot-1", "pet_parrot_macaw", 0, 0, 0);
    let t = 0;
    for (let i = 0; i < 40; i += 1) {
      t += 0.08;
      stepPetRoamRuntime(parrot, {
        dt: 0.08,
        wallTimeSec: t,
        homeX: 0,
        homeZ: 0,
        autoActive: true,
        humans: [],
        yardBounds: { minX: -12, maxX: 12, minZ: -12, maxZ: 12 },
      });
    }
    assert.ok(parrot.flyY > 0.4, `expected parrot to take flight above perch (flyY=${parrot.flyY})`);
    assert.ok(Math.hypot(parrot.x, parrot.z) > 1.0, "expected parrot to fly across the yard");

    const fish = createPetRoamRuntime("p-fish-1", "pet_goldfish_bowl", 2, -1, 0);
    const res = stepPetRoamRuntime(fish, {
      dt: 0.08,
      wallTimeSec: 2.0,
      homeX: 2,
      homeZ: -1,
      autoActive: true,
      humans: [{ id: "owner-2", x: 5, z: -1, radius: 0.45 }],
    });
    assert.equal(fish.x, 2);
    assert.equal(fish.z, -1);
    assert.equal(fish.isGreeting, true);
    assert.equal(res.justGreetedOwner, true);
  });

  it("converts world roaming coordinates into exact root-local offset with rotation and scale", () => {
    const rot = Math.PI / 2;
    const scale = 2.0;
    const local = worldToPropLocalOffset(5, 3, Math.PI, 1, 3, rot, scale, 1);
    assert.ok(Math.abs(local.localX) < 1e-6, `expected localX=0, got ${local.localX}`);
    assert.ok(Math.abs(local.localZ - 2.0) < 1e-6, `expected localZ=2.0, got ${local.localZ}`);
    assert.ok(Math.abs(local.localYaw - Math.PI / 2) < 1e-6, `expected localYaw=PI/2, got ${local.localYaw}`);
  });
});
