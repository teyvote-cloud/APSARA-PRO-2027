import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { STORY3D_VEHICLE_IDS } from "./story3dVehicles.ts";
import { STORY3D_WILDLIFE_IDS } from "./story3dWildlife.ts";
import {
  CAR_CABIN_DIMENSIONS,
  computeSeatedDollGesturePose,
  computeSeatedWildlifeMotion,
  createCarBoardingRuntime,
  describeSeatAssignmentPromptEn,
  getSeatedWildlifeFit,
  getVehicleActionVerbKm,
  getVehicleOccupants,
  getVehicleSeatLocalSpec,
  isSeatOccupied,
  normalizeSeatAssignment,
  pickFirstAvailableSeat,
  resolveCarBoardingDoorOpen,
  stepCarBoardingRuntime,
  triggerBoardingExit,
} from "./story3dCarBoarding.ts";

describe("story3dCarBoarding", () => {
  it("provides valid seat specs and dimensions for all 32 vehicles", () => {
    assert.equal(STORY3D_VEHICLE_IDS.length, 32);
    for (const id of STORY3D_VEHICLE_IDS) {
      const dim = CAR_CABIN_DIMENSIONS[id];
      assert.ok(dim, `missing dimensions for ${id}`);
      assert.ok(dim.doorLen > 0.3 && dim.seatedScale > 0.35 && dim.seatedScale < 0.75);

      const driver = getVehicleSeatLocalSpec(id, "driver");
      const passenger = getVehicleSeatLocalSpec(id, "passenger");
      assert.equal(driver.doorSide, "left");
      assert.equal(passenger.doorSide, "right");
      assert.ok(driver.outsideDoorX < 0, `${id} driver outside door should be on -X`);
      assert.ok(passenger.outsideDoorX > 0, `${id} passenger outside door should be on +X`);
      assert.ok(Number.isFinite(driver.seatY) && Number.isFinite(passenger.seatY));
    }
  });

  it("tracks occupancy, picks available seat, and returns occupants", () => {
    const actors = [
      { id: "car1", characterId: "car_sports_red" },
      {
        id: "doll1",
        characterId: "apsara",
        seatAssignment: { vehicleActorId: "car1", seatRole: "driver" as const },
      },
    ];
    assert.equal(isSeatOccupied(actors, "car1", "driver"), true);
    assert.equal(isSeatOccupied(actors, "car1", "passenger"), false);
    assert.equal(isSeatOccupied(actors, "car1", "driver", "doll1"), false);
    assert.equal(pickFirstAvailableSeat(actors, "car1"), "passenger");

    const both = [
      ...actors,
      {
        id: "doll2",
        characterId: "chibi_boy",
        seatAssignment: { vehicleActorId: "car1", seatRole: "passenger" as const },
      },
    ];
    assert.equal(pickFirstAvailableSeat(both, "car1"), null);
    const occ = getVehicleOccupants(both, "car1");
    assert.equal(occ.driver?.id, "doll1");
    assert.equal(occ.passenger?.id, "doll2");
  });

  it("steps through full boarding and exiting phase transitions with door sync", () => {
    const rt = createCarBoardingRuntime("d1", "car1", "driver", false);
    assert.equal(rt.phase, "walking_to_door");

    let maxDoorLeft = 0;
    const phasesSeen = new Set<string>([rt.phase]);
    for (let i = 0; i < 40; i += 1) {
      const res = stepCarBoardingRuntime(rt, 0.08, "left");
      phasesSeen.add(res.phase);
      maxDoorLeft = Math.max(maxDoorLeft, res.doorLeft);
      assert.equal(res.doorRight, 0);
    }

    assert.equal(rt.phase, "seated");
    assert.equal(rt.seatBlend, 1);
    assert.ok(maxDoorLeft > 0.9, "door should open during boarding");
    assert.ok(phasesSeen.has("opening_door"));
    assert.ok(phasesSeen.has("entering"));
    assert.ok(phasesSeen.has("closing_door"));

    triggerBoardingExit(rt);
    let finishedExit = false;
    for (let i = 0; i < 30; i += 1) {
      const res = stepCarBoardingRuntime(rt, 0.08, "left");
      if (res.finishedExit) {
        finishedExit = true;
        break;
      }
    }
    assert.equal(finishedExit, true);
    assert.equal(rt.phase, "standing");
    assert.equal(rt.seatBlend, 0);
  });

  it("respects auto, open, and closed door modes with manual override", () => {
    const autoClosed = resolveCarBoardingDoorOpen({
      manualLeftOpen: false,
      manualRightOpen: false,
      occupantLeftDoorMode: "auto",
      occupantRightDoorMode: "auto",
      runtimeDoorLeft: 0.4,
      runtimeDoorRight: 0,
    });
    assert.equal(autoClosed.leftTarget, 0.4);
    assert.equal(autoClosed.rightTarget, 0);

    const openForced = resolveCarBoardingDoorOpen({
      manualLeftOpen: false,
      manualRightOpen: false,
      occupantLeftDoorMode: "open",
      occupantRightDoorMode: "closed",
      runtimeDoorLeft: 0,
      runtimeDoorRight: 0.8,
    });
    assert.equal(openForced.leftTarget, 1);
    assert.equal(openForced.rightTarget, 0);

    const manualWins = resolveCarBoardingDoorOpen({
      manualLeftOpen: false,
      manualRightOpen: true,
      occupantLeftDoorMode: "closed",
      occupantRightDoorMode: "closed",
      runtimeDoorLeft: 0.9,
      runtimeDoorRight: 0,
    });
    assert.equal(manualWins.leftTarget, 0);
    assert.equal(manualWins.rightTarget, 1);
  });

  it("solves lively seated gestures responding to steering and window waving", () => {
    const steerLeft = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "drive_steer",
      vehicleAction: "idle",
      vehicleSteerY: -0.35,
      vehicleBodyYOffset: 0.02,
      vehicleBodyRollZ: 0.05,
      isSpeaking: false,
      timeSec: 1.2,
    });
    const steerRight = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "drive_steer",
      vehicleAction: "idle",
      vehicleSteerY: 0.35,
      vehicleBodyYOffset: 0.02,
      vehicleBodyRollZ: -0.05,
      isSpeaking: false,
      timeSec: 1.2,
    });
    assert.notEqual(steerLeft.leftArmX, steerRight.leftArmX);
    assert.notEqual(steerLeft.headYawY, steerRight.headYawY);
    assert.ok(steerLeft.leftLegX < -1.1, "legs should be bent inside seat");

    const wavePassenger = computeSeatedDollGesturePose({
      seatRole: "passenger",
      ridingGesture: "wave_window",
      vehicleAction: "idle",
      vehicleSteerY: 0,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0,
      isSpeaking: true,
      timeSec: 0.5,
    });
    assert.ok(wavePassenger.rightArmX < -1.5, "passenger right arm should raise to wave");
    assert.ok(wavePassenger.mouthOpenBoost > 0.15);
  });

  it("normalizes seat assignments and produces prompt text", () => {
    assert.equal(normalizeSeatAssignment(undefined), undefined);
    const norm = normalizeSeatAssignment({
      vehicleActorId: "  car_1 ",
      seatRole: "passenger",
      doorMode: "open",
      ridingGesture: "wave_window",
    });
    assert.deepEqual(norm, {
      vehicleActorId: "car_1",
      seatRole: "passenger",
      doorMode: "open",
      ridingGesture: "wave_window",
    });
    const desc = describeSeatAssignmentPromptEn(norm);
    assert.ok(desc.includes("passenger") && desc.includes("waving"));
    assert.ok(
      describeSeatAssignmentPromptEn({ vehicleActorId: "b1", seatRole: "driver", ridingGesture: "pedal_cruise" }).includes("pedaling")
    );
    assert.ok(
      describeSeatAssignmentPromptEn({ vehicleActorId: "w1", seatRole: "driver", ridingGesture: "row_boat" }).includes("rowing")
    );
  });

  it("solves lively moto leaning, bike pedaling, and boat rowing gestures", () => {
    const bikeA = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "pedal_cruise",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0,
      isSpeaking: false,
      timeSec: 0.4,
      vehicleId: "bike_city_amber",
      wheelSpinX: 0.5,
    });
    const bikeB = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "pedal_cruise",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0,
      isSpeaking: false,
      timeSec: 0.4,
      vehicleId: "bike_city_amber",
      wheelSpinX: 3.6,
    });
    assert.notEqual(bikeA.leftLegX, bikeB.leftLegX);
    assert.notEqual(bikeA.rightLegX, bikeB.rightLegX);
    assert.ok(Math.abs(bikeA.leftLegZ) > 0.05 && Math.abs(bikeA.rightLegZ) > 0.05);

    const rowA = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "row_boat",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0,
      isSpeaking: false,
      timeSec: 0.5,
      vehicleId: "boat_khmer_wooden",
      oarSway: -0.6,
    });
    const rowB = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "row_boat",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0,
      isSpeaking: false,
      timeSec: 0.5,
      vehicleId: "boat_khmer_wooden",
      oarSway: 0.6,
    });
    assert.notEqual(rowA.leftArmX, rowB.leftArmX);
    assert.notEqual(rowA.bodyPitchX, rowB.bodyPitchX);

    const motoLeft = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "drive_steer",
      vehicleAction: "walk",
      vehicleSteerY: -0.35,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: -0.1,
      isSpeaking: false,
      timeSec: 0.5,
      vehicleId: "moto_scooter_mint",
    });
    const motoRight = computeSeatedDollGesturePose({
      seatRole: "driver",
      ridingGesture: "drive_steer",
      vehicleAction: "walk",
      vehicleSteerY: 0.35,
      vehicleBodyYOffset: 0,
      vehicleBodyRollZ: 0.1,
      isSpeaking: false,
      timeSec: 0.5,
      vehicleId: "moto_scooter_mint",
    });
    assert.notEqual(motoLeft.bodyRollZ, motoRight.bodyRollZ);
  });

  it("supports every wildlife and Khmer story character riding cars, motorcycles, bicycles, and boats", () => {
    assert.equal(getVehicleActionVerbKm("car_sports_red").enterKm, "ចូលឡាន");
    assert.equal(getVehicleActionVerbKm("moto_scooter_mint").enterKm, "ជិះម៉ូតូ");
    assert.equal(getVehicleActionVerbKm("bike_city_amber").enterKm, "ជិះកង់");
    assert.equal(getVehicleActionVerbKm("boat_khmer_wooden").enterKm, "ជិះទូក");
    assert.equal(getVehicleActionVerbKm("plane_passenger_white").enterKm, "ជិះយន្តហោះ");
    assert.equal(getVehicleActionVerbKm("heli_rescue_red").enterKm, "ជិះឧទ្ធម្ភាគចក្រ");
    assert.equal(getVehicleActionVerbKm("balloon_hot_air").enterKm, "ឡើងប៉េងប៉ោង");
    assert.ok(
      describeSeatAssignmentPromptEn({ vehicleActorId: "p1", seatRole: "driver", ridingGesture: "fly_pilot" }).includes("piloting")
    );

    for (const wId of STORY3D_WILDLIFE_IDS) {
      for (const vId of STORY3D_VEHICLE_IDS) {
        const fit = getSeatedWildlifeFit(wId, vId);
        assert.ok(Number.isFinite(fit.scaleMult) && fit.scaleMult > 0.2 && fit.scaleMult < 0.9);
        assert.ok(Number.isFinite(fit.seatYOffset));
      }
      const carFit = getSeatedWildlifeFit(wId, "car_sports_red");
      const bikeFit = getSeatedWildlifeFit(wId, "bike_city_amber");
      const boatFit = getSeatedWildlifeFit(wId, "boat_khmer_wooden");
      assert.ok(bikeFit.scaleMult > carFit.scaleMult, `${wId} should be slightly larger on open bike`);
      assert.ok(boatFit.scaleMult > bikeFit.scaleMult, `${wId} should be proud and visible on boat`);
    }

    const bikeMotionA = computeSeatedWildlifeMotion({
      seatRole: "driver",
      ridingGesture: "pedal_cruise",
      vehicleId: "bike_city_amber",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyRollZ: 0,
      wheelSpinX: 0.4,
      timeSec: 0.5,
    });
    const bikeMotionB = computeSeatedWildlifeMotion({
      seatRole: "driver",
      ridingGesture: "pedal_cruise",
      vehicleId: "bike_city_amber",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyRollZ: 0,
      wheelSpinX: 2.8,
      timeSec: 0.5,
    });
    assert.notEqual(bikeMotionA.rollZ, bikeMotionB.rollZ);

    const rowA = computeSeatedWildlifeMotion({
      seatRole: "driver",
      ridingGesture: "row_boat",
      vehicleId: "boat_khmer_wooden",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyRollZ: 0,
      oarSway: -0.7,
      timeSec: 0.5,
    });
    const rowB = computeSeatedWildlifeMotion({
      seatRole: "driver",
      ridingGesture: "row_boat",
      vehicleId: "boat_khmer_wooden",
      vehicleAction: "walk",
      vehicleSteerY: 0,
      vehicleBodyRollZ: 0,
      oarSway: 0.7,
      timeSec: 0.5,
    });
    assert.notEqual(rowA.pitchX, rowB.pitchX);
  });
});
