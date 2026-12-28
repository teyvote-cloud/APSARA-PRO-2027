import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  STORY3D_AIRCRAFT_IDS,
  STORY3D_CAR_IDS,
  STORY3D_MILITARY_IDS,
  STORY3D_RIDE_IDS,
  STORY3D_VEHICLE_CATALOG,
  STORY3D_VEHICLE_IDS,
  computeVehiclePoseAtTime,
  getVehicleCategory,
  isAircraftVehicleId,
  isMilitaryVehicleId,
  isOpenAirRideVehicle,
  isStory3DVehicleCharacterId,
} from "./story3dVehicles.ts";

function assertFinitePose(pose: ReturnType<typeof computeVehiclePoseAtTime>): void {
  for (const [key, val] of Object.entries(pose)) {
    assert.ok(Number.isFinite(val), `Expected finite value for ${key}, got ${val}`);
  }
}

describe("story3dVehicles", () => {
  it("defines 32 distinct stylized 3D vehicles (10 cars + 5 moto/bike/boat + 9 aircraft + 8 military) with unique Khmer names", () => {
    assert.equal(STORY3D_CAR_IDS.length, 10);
    assert.equal(STORY3D_RIDE_IDS.length, 5);
    assert.equal(STORY3D_AIRCRAFT_IDS.length, 9);
    assert.equal(STORY3D_MILITARY_IDS.length, 8);
    assert.equal(STORY3D_VEHICLE_IDS.length, 32);
    const names = new Set(STORY3D_VEHICLE_IDS.map((id) => STORY3D_VEHICLE_CATALOG[id].nameKm));
    assert.equal(names.size, 32);

    for (const id of STORY3D_VEHICLE_IDS) {
      assert.equal(isStory3DVehicleCharacterId(id), true);
      const meta = STORY3D_VEHICLE_CATALOG[id];
      assert.equal(meta.group, "vehicle");
      assert.ok(meta.descKm.length > 0);
      assert.ok(meta.promptSubjectEn.length > 20);
      assert.ok(meta.promptActionEn.length > 10);
    }
    for (const id of STORY3D_AIRCRAFT_IDS) {
      assert.equal(isAircraftVehicleId(id), true);
      assert.equal(getVehicleCategory(id), "aircraft");
    }
    for (const id of STORY3D_MILITARY_IDS) {
      assert.equal(isMilitaryVehicleId(id), true);
      assert.equal(getVehicleCategory(id), "military");
    }
    assert.equal(isMilitaryVehicleId("car_sports_red"), false);
    assert.equal(isAircraftVehicleId("car_sports_red"), false);
    assert.equal(getVehicleCategory("moto_scooter_mint"), "moto");
    assert.equal(getVehicleCategory("bike_city_amber"), "bike");
    assert.equal(getVehicleCategory("boat_khmer_wooden"), "boat");
    assert.equal(getVehicleCategory("car_sports_red"), "car");
    assert.equal(isOpenAirRideVehicle("moto_scooter_mint"), true);
    assert.equal(isOpenAirRideVehicle("bike_city_amber"), true);
    assert.equal(isOpenAirRideVehicle("boat_khmer_wooden"), true);
    assert.equal(isOpenAirRideVehicle("balloon_hot_air"), true);
    assert.equal(isOpenAirRideVehicle("jeep_military_4x4"), true);
    assert.equal(isOpenAirRideVehicle("patrol_gunboat_navy"), true);
    assert.equal(isOpenAirRideVehicle("plane_passenger_white"), false);
    assert.equal(isOpenAirRideVehicle("tank_battle_green"), false);
    assert.equal(isOpenAirRideVehicle("car_sports_red"), false);
    assert.equal(isStory3DVehicleCharacterId("wildlife_deer"), false);
    assert.equal(isStory3DVehicleCharacterId("khmer_man"), false);
  });

  it("produces lively distinct finite poses across all actions and vehicles", () => {
    const actions = ["idle", "wave", "walk", "talk", "dance", "bow", "cheer_hop"] as const;
    for (const id of STORY3D_VEHICLE_IDS) {
      for (const action of actions) {
        const pose = computeVehiclePoseAtTime(id, action, "joy_happy", action === "talk", 1.35, 6, 0.25);
        assertFinitePose(pose);
      }
    }

    const idlePose = computeVehiclePoseAtTime("car_sports_red", "idle", "joy_happy", false, 0.5, 6, 0);
    const dancePose = computeVehiclePoseAtTime("car_sports_red", "dance", "joy_happy", false, 0.3, 6, 0);
    const hopPose = computeVehiclePoseAtTime("car_sports_red", "cheer_hop", "joy_happy", false, 0.21, 6, 0);
    const walkPose = computeVehiclePoseAtTime("car_police", "walk", "joy_happy", false, 1.4, 6, 0);
    const talkPose = computeVehiclePoseAtTime("car_taxi_yellow", "talk", "joy_happy", true, 0.12, 6, 0);
    const boatRowA = computeVehiclePoseAtTime("boat_khmer_wooden", "walk", "joy_happy", false, 0.4, 6, 0);
    const boatRowB = computeVehiclePoseAtTime("boat_khmer_wooden", "walk", "joy_happy", false, 1.2, 6, 0);
    const bikePedal = computeVehiclePoseAtTime("bike_city_amber", "walk", "joy_happy", false, 1.1, 6, 0.18);
    const motoLean = computeVehiclePoseAtTime("moto_sport_red", "walk", "joy_happy", false, 1.0, 6, 0.35);

    const jetParked = computeVehiclePoseAtTime("plane_jet_fighter", "idle", "joy_happy", false, 1.0, 6, 0);
    const jetFlying = computeVehiclePoseAtTime("plane_jet_fighter", "walk", "joy_happy", false, 1.0, 6, 0);
    const heliFlying = computeVehiclePoseAtTime("heli_rescue_red", "walk", "joy_happy", false, 1.2, 6, 0);
    const balloonFloat = computeVehiclePoseAtTime("balloon_hot_air", "walk", "calm_peaceful", false, 0.8, 6, 0);

    assert.ok(walkPose.wheelSpinX > idlePose.wheelSpinX);
    assert.ok(hopPose.bodyYOffset > 0.1);
    assert.ok(Math.abs(dancePose.bodyRollZ) > 0.02);
    assert.ok(talkPose.mouthOpen > 0.15);
    assert.notEqual(boatRowA.accessorySway, boatRowB.accessorySway);
    assert.ok(bikePedal.wheelSpinX > 0);
    assert.ok(Math.abs(motoLean.bodyRollZ) > 0);
    assert.ok(jetFlying.bodyYOffset > jetParked.bodyYOffset + 0.8, "fighter jet should climb aloft during flight");
    assert.ok(jetFlying.wheelSpinX > jetParked.wheelSpinX, "jet turbine should spin faster in flight");
    assert.ok(heliFlying.bodyYOffset > 0.8 && heliFlying.wheelSpinX > 10, "helicopter should lift off with fast rotors");
    assert.ok(balloonFloat.bodyYOffset > 1.0, "hot-air balloon should float high");

    const tankDrive = computeVehiclePoseAtTime("tank_battle_green", "walk", "determined", false, 1.2, 6, 0);
    const radarA = computeVehiclePoseAtTime("radar_defense_truck", "idle", "curious", false, 0.4, 6, 0);
    const radarB = computeVehiclePoseAtTime("radar_defense_truck", "idle", "curious", false, 1.6, 6, 0);
    const mechWalk = computeVehiclePoseAtTime("mech_walker_armor", "walk", "joy_happy", false, 0.8, 6, 0);
    assert.ok(tankDrive.wheelSpinX > 0, "tank road wheels should spin when driving");
    assert.notEqual(radarA.stopArmYawY, radarB.stopArmYawY, "radar dish should rotate continuously");
    assert.ok(Math.abs(mechWalk.accessorySway) > 0.05, "mech walker legs should swing while walking");
  });
});
