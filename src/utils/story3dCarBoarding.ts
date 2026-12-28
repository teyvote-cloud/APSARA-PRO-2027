import {
  getVehicleCategory,
  isStory3DVehicleCharacterId,
  type Story3DVehicleCategory,
  type Story3DVehicleCharacterId,
} from "./story3dVehicles.ts";

export type Story3DCarSeatRole = "driver" | "passenger";
export type Story3DCarDoorMode = "auto" | "open" | "closed";
export type Story3DRidingGesture =
  | "auto"
  | "drive_steer"
  | "fly_pilot"
  | "pedal_cruise"
  | "row_boat"
  | "wave_window"
  | "bounce_dance"
  | "talk_smile";

export interface Story3DActorSeatAssignment {
  vehicleActorId: string;
  seatRole: Story3DCarSeatRole;
  doorMode?: Story3DCarDoorMode;
  ridingGesture?: Story3DRidingGesture;
}

export type CarBoardingPhase =
  | "standing"
  | "walking_to_door"
  | "opening_door"
  | "entering"
  | "closing_door"
  | "seated"
  | "exiting_open_door"
  | "exiting_step_out";

export interface CarSeatLocalSpec {
  vehicleId: Story3DVehicleCharacterId;
  seatRole: Story3DCarSeatRole;
  doorSide: "left" | "right";
  /** Local position inside vehicle bodyPivot (meters, car faces +Z) */
  seatX: number;
  seatY: number;
  seatZ: number;
  /** Outside staging point right beside the open door (inside car root XZ) */
  outsideDoorX: number;
  outsideDoorZ: number;
  /** Doll scale multiplier relative to vehicle bodyPivot */
  seatedScale: number;
  /** Local steering wheel position inside vehicle bodyPivot */
  steeringWheelX: number;
  steeringWheelY: number;
  steeringWheelZ: number;
}

export interface CarSeatDimensions {
  bodyW: number;
  bodyH: number;
  bodyL: number;
  cabinW: number;
  cabinH: number;
  cabinL: number;
  cabinZ: number;
  floorY: number;
  seatY: number;
  seatZ: number;
  seatOffsetX: number;
  doorLen: number;
  doorFrontZ: number;
  seatedScale: number;
  steeringY: number;
  steeringZ: number;
  openTop: boolean;
}

export const CAR_MAX_DOOR_OPEN_RAD = 1.18; // ~68 degrees outward

/**
 * Shared cabin geometry dimensions used by BOTH the Three.js rig builder
 * and the boarding/seating kinematics so seats, doors, and steering wheels always align.
 */
export const CAR_CABIN_DIMENSIONS: Record<Story3DVehicleCharacterId, CarSeatDimensions> = {
  car_sports_red: {
    bodyW: 1.18,
    bodyH: 0.36,
    bodyL: 2.04,
    cabinW: 0.96,
    cabinH: 0.48,
    cabinL: 1.0,
    cabinZ: -0.06,
    floorY: 0.07,
    seatY: 0.19,
    seatZ: -0.14,
    seatOffsetX: 0.22,
    doorLen: 0.66,
    doorFrontZ: 0.38,
    seatedScale: 0.46,
    steeringY: 0.41,
    steeringZ: 0.28,
    openTop: false,
  },
  car_suv_blue: {
    bodyW: 1.24,
    bodyH: 0.48,
    bodyL: 2.02,
    cabinW: 1.12,
    cabinH: 0.56,
    cabinL: 1.38,
    cabinZ: -0.16,
    floorY: 0.1,
    seatY: 0.28,
    seatZ: 0.06,
    seatOffsetX: 0.26,
    doorLen: 0.68,
    doorFrontZ: 0.46,
    seatedScale: 0.5,
    steeringY: 0.52,
    steeringZ: 0.42,
    openTop: false,
  },
  car_police: {
    bodyW: 1.18,
    bodyH: 0.4,
    bodyL: 2.04,
    cabinW: 1.02,
    cabinH: 0.52,
    cabinL: 1.1,
    cabinZ: -0.06,
    floorY: 0.08,
    seatY: 0.22,
    seatZ: -0.04,
    seatOffsetX: 0.24,
    doorLen: 0.66,
    doorFrontZ: 0.4,
    seatedScale: 0.48,
    steeringY: 0.46,
    steeringZ: 0.35,
    openTop: false,
  },
  car_firetruck: {
    bodyW: 1.28,
    bodyH: 0.64,
    bodyL: 2.38,
    cabinW: 1.18,
    cabinH: 0.58,
    cabinL: 0.94,
    cabinZ: 0.62,
    floorY: 0.18,
    seatY: 0.38,
    seatZ: 0.56,
    seatOffsetX: 0.28,
    doorLen: 0.64,
    doorFrontZ: 0.98,
    seatedScale: 0.52,
    steeringY: 0.62,
    steeringZ: 0.94,
    openTop: false,
  },
  car_ambulance: {
    bodyW: 1.26,
    bodyH: 0.52,
    bodyL: 2.26,
    cabinW: 1.18,
    cabinH: 0.64,
    cabinL: 1.66,
    cabinZ: -0.2,
    floorY: 0.12,
    seatY: 0.32,
    seatZ: 0.22,
    seatOffsetX: 0.27,
    doorLen: 0.66,
    doorFrontZ: 0.58,
    seatedScale: 0.52,
    steeringY: 0.56,
    steeringZ: 0.54,
    openTop: false,
  },
  car_taxi_yellow: {
    bodyW: 1.18,
    bodyH: 0.42,
    bodyL: 2.0,
    cabinW: 1.02,
    cabinH: 0.52,
    cabinL: 1.08,
    cabinZ: -0.06,
    floorY: 0.08,
    seatY: 0.23,
    seatZ: -0.05,
    seatOffsetX: 0.24,
    doorLen: 0.66,
    doorFrontZ: 0.4,
    seatedScale: 0.48,
    steeringY: 0.47,
    steeringZ: 0.34,
    openTop: false,
  },
  car_vintage_mint: {
    bodyW: 1.18,
    bodyH: 0.42,
    bodyL: 2.08,
    cabinW: 0.98,
    cabinH: 0.42,
    cabinL: 0.98,
    cabinZ: -0.1,
    floorY: 0.08,
    seatY: 0.22,
    seatZ: -0.18,
    seatOffsetX: 0.23,
    doorLen: 0.62,
    doorFrontZ: 0.28,
    seatedScale: 0.54,
    steeringY: 0.46,
    steeringZ: 0.24,
    openTop: true,
  },
  car_pickup_orange: {
    bodyW: 1.24,
    bodyH: 0.48,
    bodyL: 2.24,
    cabinW: 1.1,
    cabinH: 0.54,
    cabinL: 0.9,
    cabinZ: 0.26,
    floorY: 0.1,
    seatY: 0.28,
    seatZ: 0.18,
    seatOffsetX: 0.25,
    doorLen: 0.64,
    doorFrontZ: 0.62,
    seatedScale: 0.5,
    steeringY: 0.52,
    steeringZ: 0.58,
    openTop: false,
  },
  car_bus_school: {
    bodyW: 1.28,
    bodyH: 0.54,
    bodyL: 2.48,
    cabinW: 1.22,
    cabinH: 0.66,
    cabinL: 2.16,
    cabinZ: -0.06,
    floorY: 0.14,
    seatY: 0.33,
    seatZ: 0.42,
    seatOffsetX: 0.29,
    doorLen: 0.68,
    doorFrontZ: 0.88,
    seatedScale: 0.52,
    steeringY: 0.58,
    steeringZ: 0.86,
    openTop: false,
  },
  car_tuktuk_khmer: {
    bodyW: 1.0,
    bodyH: 0.44,
    bodyL: 1.56,
    cabinW: 0.96,
    cabinH: 0.78,
    cabinL: 1.32,
    cabinZ: -0.1,
    floorY: 0.14,
    seatY: 0.34,
    seatZ: 0.14,
    seatOffsetX: 0.0,
    doorLen: 0.56,
    doorFrontZ: 0.34,
    seatedScale: 0.56,
    steeringY: 0.6,
    steeringZ: 0.46,
    openTop: true,
  },
  moto_scooter_mint: {
    bodyW: 0.56,
    bodyH: 0.42,
    bodyL: 1.62,
    cabinW: 0.52,
    cabinH: 0.65,
    cabinL: 0.92,
    cabinZ: -0.14,
    floorY: 0.24,
    seatY: 0.58,
    seatZ: -0.06,
    seatOffsetX: 0.0,
    doorLen: 0.45,
    doorFrontZ: 0.28,
    seatedScale: 0.66,
    steeringY: 0.82,
    steeringZ: 0.42,
    openTop: true,
  },
  moto_sport_red: {
    bodyW: 0.52,
    bodyH: 0.44,
    bodyL: 1.72,
    cabinW: 0.48,
    cabinH: 0.65,
    cabinL: 0.94,
    cabinZ: -0.1,
    floorY: 0.26,
    seatY: 0.62,
    seatZ: -0.04,
    seatOffsetX: 0.0,
    doorLen: 0.45,
    doorFrontZ: 0.3,
    seatedScale: 0.66,
    steeringY: 0.79,
    steeringZ: 0.4,
    openTop: true,
  },
  bike_city_amber: {
    bodyW: 0.42,
    bodyH: 0.48,
    bodyL: 1.56,
    cabinW: 0.4,
    cabinH: 0.65,
    cabinL: 0.82,
    cabinZ: -0.12,
    floorY: 0.22,
    seatY: 0.64,
    seatZ: -0.14,
    seatOffsetX: 0.0,
    doorLen: 0.42,
    doorFrontZ: 0.28,
    seatedScale: 0.68,
    steeringY: 0.86,
    steeringZ: 0.36,
    openTop: true,
  },
  boat_khmer_wooden: {
    bodyW: 0.92,
    bodyH: 0.32,
    bodyL: 2.52,
    cabinW: 0.84,
    cabinH: 0.58,
    cabinL: 1.72,
    cabinZ: 0.0,
    floorY: 0.09,
    seatY: 0.24,
    seatZ: -0.08,
    seatOffsetX: 0.0,
    doorLen: 0.56,
    doorFrontZ: 0.42,
    seatedScale: 0.6,
    steeringY: 0.45,
    steeringZ: 0.16,
    openTop: true,
  },
  boat_speedboat_blue: {
    bodyW: 1.06,
    bodyH: 0.36,
    bodyL: 2.38,
    cabinW: 0.94,
    cabinH: 0.52,
    cabinL: 1.24,
    cabinZ: -0.08,
    floorY: 0.1,
    seatY: 0.27,
    seatZ: 0.04,
    seatOffsetX: 0.24,
    doorLen: 0.52,
    doorFrontZ: 0.46,
    seatedScale: 0.56,
    steeringY: 0.5,
    steeringZ: 0.42,
    openTop: true,
  },
  plane_passenger_white: {
    bodyW: 0.92,
    bodyH: 0.72,
    bodyL: 2.85,
    cabinW: 0.88,
    cabinH: 0.68,
    cabinL: 1.85,
    cabinZ: 0.1,
    floorY: 0.16,
    seatY: 0.42,
    seatZ: 0.42,
    seatOffsetX: 0.18,
    doorLen: 0.42,
    doorFrontZ: 0.62,
    seatedScale: 0.44,
    steeringY: 0.48,
    steeringZ: 0.72,
    openTop: false,
  },
  plane_jet_fighter: {
    bodyW: 0.78,
    bodyH: 0.46,
    bodyL: 2.6,
    cabinW: 0.66,
    cabinH: 0.46,
    cabinL: 1.25,
    cabinZ: 0.18,
    floorY: 0.14,
    seatY: 0.36,
    seatZ: 0.28,
    seatOffsetX: 0.0,
    doorLen: 0.56,
    doorFrontZ: 0.85,
    seatedScale: 0.44,
    steeringY: 0.4,
    steeringZ: 0.56,
    openTop: false,
  },
  plane_propeller_red: {
    bodyW: 0.68,
    bodyH: 0.56,
    bodyL: 2.05,
    cabinW: 0.58,
    cabinH: 0.42,
    cabinL: 0.96,
    cabinZ: -0.05,
    floorY: 0.14,
    seatY: 0.44,
    seatZ: -0.04,
    seatOffsetX: 0.0,
    doorLen: 0.38,
    doorFrontZ: 0.14,
    seatedScale: 0.48,
    steeringY: 0.46,
    steeringZ: 0.14,
    openTop: true,
  },
  plane_seaplane_yellow: {
    bodyW: 0.88,
    bodyH: 0.62,
    bodyL: 2.15,
    cabinW: 0.84,
    cabinH: 0.58,
    cabinL: 1.28,
    cabinZ: 0.12,
    floorY: 0.12,
    seatY: 0.36,
    seatZ: 0.28,
    seatOffsetX: 0.19,
    doorLen: 0.42,
    doorFrontZ: 0.38,
    seatedScale: 0.46,
    steeringY: 0.44,
    steeringZ: 0.62,
    openTop: false,
  },
  plane_cargo_green: {
    bodyW: 1.2,
    bodyH: 0.86,
    bodyL: 2.65,
    cabinW: 1.12,
    cabinH: 0.78,
    cabinL: 2.05,
    cabinZ: 0.1,
    floorY: 0.16,
    seatY: 0.44,
    seatZ: 0.64,
    seatOffsetX: 0.24,
    doorLen: 0.68,
    doorFrontZ: -1.15,
    seatedScale: 0.46,
    steeringY: 0.46,
    steeringZ: 0.88,
    openTop: false,
  },
  heli_rescue_red: {
    bodyW: 1.14,
    bodyH: 0.78,
    bodyL: 1.95,
    cabinW: 1.08,
    cabinH: 0.68,
    cabinL: 1.45,
    cabinZ: 0.22,
    floorY: 0.16,
    seatY: 0.38,
    seatZ: 0.38,
    seatOffsetX: 0.22,
    doorLen: 0.56,
    doorFrontZ: 0.56,
    seatedScale: 0.48,
    steeringY: 0.44,
    steeringZ: 0.66,
    openTop: false,
  },
  plane_private_gold: {
    bodyW: 0.78,
    bodyH: 0.64,
    bodyL: 2.45,
    cabinW: 0.74,
    cabinH: 0.58,
    cabinL: 1.55,
    cabinZ: 0.1,
    floorY: 0.14,
    seatY: 0.38,
    seatZ: 0.36,
    seatOffsetX: 0.16,
    doorLen: 0.4,
    doorFrontZ: 0.62,
    seatedScale: 0.43,
    steeringY: 0.44,
    steeringZ: 0.66,
    openTop: false,
  },
  drone_evtol_cyan: {
    bodyW: 1.24,
    bodyH: 0.56,
    bodyL: 1.82,
    cabinW: 1.06,
    cabinH: 0.64,
    cabinL: 1.32,
    cabinZ: 0.02,
    floorY: 0.18,
    seatY: 0.38,
    seatZ: 0.16,
    seatOffsetX: 0.22,
    doorLen: 0.62,
    doorFrontZ: 0.68,
    seatedScale: 0.48,
    steeringY: 0.42,
    steeringZ: 0.46,
    openTop: false,
  },
  balloon_hot_air: {
    bodyW: 1.0,
    bodyH: 0.64,
    bodyL: 1.0,
    cabinW: 0.92,
    cabinH: 0.58,
    cabinL: 0.92,
    cabinZ: 0.0,
    floorY: 0.1,
    seatY: 0.42,
    seatZ: 0.0,
    seatOffsetX: 0.22,
    doorLen: 0.5,
    doorFrontZ: 0.42,
    seatedScale: 0.58,
    steeringY: 0.78,
    steeringZ: 0.12,
    openTop: true,
  },
  tank_battle_green: {
    bodyW: 1.36,
    bodyH: 0.44,
    bodyL: 2.22,
    cabinW: 1.12,
    cabinH: 0.48,
    cabinL: 1.18,
    cabinZ: 0.06,
    floorY: 0.24,
    seatY: 0.76,
    seatZ: 0.06,
    seatOffsetX: 0.26,
    doorLen: 0.48,
    doorFrontZ: 0.35,
    seatedScale: 0.46,
    steeringY: 0.92,
    steeringZ: 0.36,
    openTop: true,
  },
  apc_armored_olive: {
    bodyW: 1.36,
    bodyH: 0.62,
    bodyL: 2.48,
    cabinW: 1.2,
    cabinH: 0.6,
    cabinL: 1.8,
    cabinZ: 0.0,
    floorY: 0.3,
    seatY: 0.72,
    seatZ: 0.35,
    seatOffsetX: 0.26,
    doorLen: 0.62,
    doorFrontZ: 0.56,
    seatedScale: 0.48,
    steeringY: 0.92,
    steeringZ: 0.72,
    openTop: false,
  },
  jeep_military_4x4: {
    bodyW: 1.16,
    bodyH: 0.38,
    bodyL: 2.08,
    cabinW: 1.04,
    cabinH: 0.52,
    cabinL: 1.1,
    cabinZ: -0.1,
    floorY: 0.24,
    seatY: 0.46,
    seatZ: -0.1,
    seatOffsetX: 0.24,
    doorLen: 0.58,
    doorFrontZ: 0.32,
    seatedScale: 0.54,
    steeringY: 0.72,
    steeringZ: 0.26,
    openTop: true,
  },
  artillery_howitzer: {
    bodyW: 1.4,
    bodyH: 0.46,
    bodyL: 2.4,
    cabinW: 1.26,
    cabinH: 0.66,
    cabinL: 1.48,
    cabinZ: -0.22,
    floorY: 0.28,
    seatY: 0.98,
    seatZ: -0.22,
    seatOffsetX: 0.28,
    doorLen: 0.6,
    doorFrontZ: 0.16,
    seatedScale: 0.46,
    steeringY: 1.15,
    steeringZ: 0.14,
    openTop: true,
  },
  missile_launcher_truck: {
    bodyW: 1.36,
    bodyH: 0.72,
    bodyL: 2.75,
    cabinW: 1.22,
    cabinH: 0.68,
    cabinL: 0.92,
    cabinZ: 0.86,
    floorY: 0.38,
    seatY: 0.76,
    seatZ: 0.86,
    seatOffsetX: 0.28,
    doorLen: 0.54,
    doorFrontZ: 1.22,
    seatedScale: 0.46,
    steeringY: 0.96,
    steeringZ: 1.12,
    openTop: false,
  },
  radar_defense_truck: {
    bodyW: 1.34,
    bodyH: 0.72,
    bodyL: 2.65,
    cabinW: 1.2,
    cabinH: 0.68,
    cabinL: 0.92,
    cabinZ: 0.86,
    floorY: 0.36,
    seatY: 0.74,
    seatZ: 0.86,
    seatOffsetX: 0.26,
    doorLen: 0.52,
    doorFrontZ: 1.2,
    seatedScale: 0.46,
    steeringY: 0.94,
    steeringZ: 1.1,
    openTop: false,
  },
  patrol_gunboat_navy: {
    bodyW: 1.18,
    bodyH: 0.42,
    bodyL: 2.65,
    cabinW: 0.9,
    cabinH: 0.56,
    cabinL: 1.08,
    cabinZ: -0.25,
    floorY: 0.44,
    seatY: 0.56,
    seatZ: 0.38,
    seatOffsetX: 0.24,
    doorLen: 0.56,
    doorFrontZ: 0.62,
    seatedScale: 0.52,
    steeringY: 0.84,
    steeringZ: 0.58,
    openTop: true,
  },
  mech_walker_armor: {
    bodyW: 1.16,
    bodyH: 0.74,
    bodyL: 0.94,
    cabinW: 0.92,
    cabinH: 0.64,
    cabinL: 0.76,
    cabinZ: 0.08,
    floorY: 0.96,
    seatY: 1.28,
    seatZ: 0.16,
    seatOffsetX: 0.2,
    doorLen: 0.5,
    doorFrontZ: 0.42,
    seatedScale: 0.42,
    steeringY: 1.48,
    steeringZ: 0.38,
    openTop: false,
  },
};

export interface SeatAssignmentActorLike {
  id: string;
  characterId: string;
  seatAssignment?: Story3DActorSeatAssignment;
}

export function getVehicleSeatLocalSpec(
  vehicleId: Story3DVehicleCharacterId,
  seatRole: Story3DCarSeatRole
): CarSeatLocalSpec {
  const dim = CAR_CABIN_DIMENSIONS[vehicleId];
  const isDriver = seatRole === "driver";
  if (vehicleId === "car_tuktuk_khmer") {
    // Driver sits front center gripping handlebars; passenger sits on rear emerald/brown bench
    return {
      vehicleId,
      seatRole,
      doorSide: isDriver ? "left" : "right",
      seatX: 0,
      seatY: isDriver ? 0.32 : 0.44,
      seatZ: isDriver ? 0.18 : -0.44,
      outsideDoorX: isDriver ? -0.92 : 0.92,
      outsideDoorZ: isDriver ? 0.14 : -0.36,
      seatedScale: dim.seatedScale,
      steeringWheelX: 0,
      steeringWheelY: dim.steeringY,
      steeringWheelZ: dim.steeringZ,
    };
  }
  if (vehicleId === "moto_scooter_mint" || vehicleId === "moto_sport_red") {
    return {
      vehicleId,
      seatRole,
      doorSide: isDriver ? "left" : "right",
      seatX: 0,
      seatY: isDriver ? dim.seatY : dim.seatY + 0.06,
      seatZ: isDriver ? dim.seatZ : -0.46,
      outsideDoorX: isDriver ? -0.78 : 0.78,
      outsideDoorZ: isDriver ? dim.seatZ : -0.42,
      seatedScale: dim.seatedScale,
      steeringWheelX: 0,
      steeringWheelY: dim.steeringY,
      steeringWheelZ: dim.steeringZ,
    };
  }
  if (vehicleId === "bike_city_amber") {
    return {
      vehicleId,
      seatRole,
      doorSide: isDriver ? "left" : "right",
      seatX: 0,
      seatY: isDriver ? dim.seatY : 0.56,
      seatZ: isDriver ? dim.seatZ : -0.58,
      outsideDoorX: isDriver ? -0.74 : 0.74,
      outsideDoorZ: isDriver ? dim.seatZ : -0.52,
      seatedScale: dim.seatedScale,
      steeringWheelX: 0,
      steeringWheelY: dim.steeringY,
      steeringWheelZ: dim.steeringZ,
    };
  }
  if (vehicleId === "boat_khmer_wooden") {
    return {
      vehicleId,
      seatRole,
      doorSide: isDriver ? "left" : "right",
      seatX: 0,
      seatY: dim.seatY,
      seatZ: isDriver ? -0.1 : 0.5,
      outsideDoorX: isDriver ? -0.88 : 0.88,
      outsideDoorZ: isDriver ? -0.1 : 0.5,
      seatedScale: dim.seatedScale,
      steeringWheelX: 0,
      steeringWheelY: dim.steeringY,
      steeringWheelZ: dim.steeringZ,
    };
  }
  if (vehicleId === "plane_jet_fighter" || vehicleId === "plane_propeller_red") {
    // Tandem cockpit: pilot sits forward gripping flight stick; passenger sits right behind!
    return {
      vehicleId,
      seatRole,
      doorSide: isDriver ? "left" : "right",
      seatX: 0,
      seatY: dim.seatY,
      seatZ: isDriver ? dim.seatZ : dim.seatZ - 0.5,
      outsideDoorX: isDriver ? -1.05 : 1.05,
      outsideDoorZ: isDriver ? dim.seatZ : dim.seatZ - 0.45,
      seatedScale: dim.seatedScale,
      steeringWheelX: 0,
      steeringWheelY: dim.steeringY,
      steeringWheelZ: dim.steeringZ,
    };
  }
  const sideSign = isDriver ? -1 : 1;
  return {
    vehicleId,
    seatRole,
    doorSide: isDriver ? "left" : "right",
    seatX: sideSign * dim.seatOffsetX,
    seatY: dim.seatY,
    seatZ: dim.seatZ,
    outsideDoorX: sideSign * (dim.cabinW * 0.5 + 0.52),
    outsideDoorZ: dim.seatZ,
    seatedScale: dim.seatedScale,
    steeringWheelX: -dim.seatOffsetX,
    steeringWheelY: dim.steeringY,
    steeringWheelZ: dim.steeringZ,
  };
}

export function normalizeSeatAssignment(
  raw?: Story3DActorSeatAssignment | null
): Story3DActorSeatAssignment | undefined {
  if (!raw || typeof raw.vehicleActorId !== "string" || !raw.vehicleActorId.trim()) {
    return undefined;
  }
  const seatRole: Story3DCarSeatRole = raw.seatRole === "passenger" ? "passenger" : "driver";
  const doorMode: Story3DCarDoorMode =
    raw.doorMode === "open" || raw.doorMode === "closed" ? raw.doorMode : "auto";
  const ridingGesture: Story3DRidingGesture =
    raw.ridingGesture === "drive_steer" ||
    raw.ridingGesture === "fly_pilot" ||
    raw.ridingGesture === "pedal_cruise" ||
    raw.ridingGesture === "row_boat" ||
    raw.ridingGesture === "wave_window" ||
    raw.ridingGesture === "bounce_dance" ||
    raw.ridingGesture === "talk_smile"
      ? raw.ridingGesture
      : "auto";
  return {
    vehicleActorId: raw.vehicleActorId.trim(),
    seatRole,
    doorMode,
    ridingGesture,
  };
}

export function isSeatOccupied(
  actors: readonly SeatAssignmentActorLike[],
  vehicleActorId: string,
  seatRole: Story3DCarSeatRole,
  excludeActorId?: string
): boolean {
  return actors.some(
    (a) =>
      a.id !== excludeActorId &&
      a.seatAssignment?.vehicleActorId === vehicleActorId &&
      a.seatAssignment?.seatRole === seatRole
  );
}

export function pickFirstAvailableSeat(
  actors: readonly SeatAssignmentActorLike[],
  vehicleActorId: string,
  excludeActorId?: string
): Story3DCarSeatRole | null {
  if (!isSeatOccupied(actors, vehicleActorId, "driver", excludeActorId)) {
    return "driver";
  }
  if (!isSeatOccupied(actors, vehicleActorId, "passenger", excludeActorId)) {
    return "passenger";
  }
  return null;
}

export function getVehicleOccupants<T extends SeatAssignmentActorLike>(
  actors: readonly T[],
  vehicleActorId: string
): { driver: T | null; passenger: T | null } {
  let driver: T | null = null;
  let passenger: T | null = null;
  for (const actor of actors) {
    if (isStory3DVehicleCharacterId(actor.characterId)) continue;
    const seat = actor.seatAssignment;
    if (!seat || seat.vehicleActorId !== vehicleActorId) continue;
    if (seat.seatRole === "driver") driver = actor;
    else if (seat.seatRole === "passenger") passenger = actor;
  }
  return { driver, passenger };
}

export interface CarBoardingRuntime {
  actorId: string;
  vehicleActorId: string;
  seatRole: Story3DCarSeatRole;
  phase: CarBoardingPhase;
  phaseTimer: number;
  /** 0 = outside door, 1 = seated inside cabin */
  seatBlend: number;
  /** 0 = closed, 1 = open */
  requestedDoorLeft: number;
  requestedDoorRight: number;
  activeExiting: boolean;
}

export function createCarBoardingRuntime(
  actorId: string,
  vehicleActorId: string,
  seatRole: Story3DCarSeatRole,
  startSeated = false
): CarBoardingRuntime {
  return {
    actorId,
    vehicleActorId,
    seatRole,
    phase: startSeated ? "seated" : "walking_to_door",
    phaseTimer: 0,
    seatBlend: startSeated ? 1 : 0,
    requestedDoorLeft: 0,
    requestedDoorRight: 0,
    activeExiting: false,
  };
}

export function triggerBoardingExit(rt: CarBoardingRuntime): void {
  if (rt.phase === "exiting_open_door" || rt.phase === "exiting_step_out" || rt.phase === "standing") {
    return;
  }
  rt.phase = "exiting_open_door";
  rt.phaseTimer = 0;
  rt.activeExiting = true;
}

function setDoorRequest(rt: CarBoardingRuntime, side: "left" | "right", amt: number): void {
  const clamped = Math.max(0, Math.min(1, amt));
  if (side === "left") {
    rt.requestedDoorLeft = clamped;
    rt.requestedDoorRight = 0;
  } else {
    rt.requestedDoorRight = clamped;
    rt.requestedDoorLeft = 0;
  }
}

export interface StepBoardingResult {
  phase: CarBoardingPhase;
  seatBlend: number;
  doorLeft: number;
  doorRight: number;
  walkingAmt: number;
  hopOffsetY: number;
  finishedExit: boolean;
}

/**
 * Deterministic finite-state machine for entering and exiting a 3D car.
 * Phases: walking_to_door -> opening_door -> entering -> closing_door -> seated
 * Exit:   exiting_open_door -> exiting_step_out -> standing
 */
export function stepCarBoardingRuntime(
  rt: CarBoardingRuntime,
  dt: number,
  doorSide: "left" | "right"
): StepBoardingResult {
  const safeDt = Math.max(0, Math.min(0.12, dt));
  rt.phaseTimer += safeDt;

  let walkingAmt = 0;
  let hopOffsetY = 0;
  let finishedExit = false;

  switch (rt.phase) {
    case "walking_to_door": {
      const dur = 0.55;
      walkingAmt = 1;
      rt.seatBlend = 0;
      setDoorRequest(rt, doorSide, 0);
      if (rt.phaseTimer >= dur) {
        rt.phase = "opening_door";
        rt.phaseTimer = 0;
      }
      break;
    }
    case "opening_door": {
      const dur = 0.38;
      const p = Math.min(1, rt.phaseTimer / dur);
      rt.seatBlend = 0;
      setDoorRequest(rt, doorSide, p);
      if (rt.phaseTimer >= dur) {
        rt.phase = "entering";
        rt.phaseTimer = 0;
      }
      break;
    }
    case "entering": {
      const dur = 0.5;
      const p = Math.min(1, rt.phaseTimer / dur);
      // Smooth cubic ease-in-out
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      rt.seatBlend = ease;
      hopOffsetY = Math.sin(p * Math.PI) * 0.14;
      walkingAmt = 1 - p * 0.7;
      setDoorRequest(rt, doorSide, 1);
      if (rt.phaseTimer >= dur) {
        rt.phase = "closing_door";
        rt.phaseTimer = 0;
        rt.seatBlend = 1;
      }
      break;
    }
    case "closing_door": {
      const dur = 0.36;
      const p = Math.min(1, rt.phaseTimer / dur);
      rt.seatBlend = 1;
      setDoorRequest(rt, doorSide, 1 - p);
      if (rt.phaseTimer >= dur) {
        rt.phase = "seated";
        rt.phaseTimer = 0;
        setDoorRequest(rt, doorSide, 0);
      }
      break;
    }
    case "seated": {
      rt.seatBlend = 1;
      setDoorRequest(rt, doorSide, 0);
      break;
    }
    case "exiting_open_door": {
      const dur = 0.35;
      const p = Math.min(1, rt.phaseTimer / dur);
      rt.seatBlend = 1;
      setDoorRequest(rt, doorSide, p);
      if (rt.phaseTimer >= dur) {
        rt.phase = "exiting_step_out";
        rt.phaseTimer = 0;
      }
      break;
    }
    case "exiting_step_out": {
      const dur = 0.52;
      const p = Math.min(1, rt.phaseTimer / dur);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      rt.seatBlend = 1 - ease;
      hopOffsetY = Math.sin(p * Math.PI) * 0.12;
      walkingAmt = p;
      setDoorRequest(rt, doorSide, 1 - Math.max(0, (p - 0.55) / 0.45));
      if (rt.phaseTimer >= dur) {
        rt.phase = "standing";
        rt.phaseTimer = 0;
        rt.seatBlend = 0;
        rt.activeExiting = false;
        setDoorRequest(rt, doorSide, 0);
        finishedExit = true;
      }
      break;
    }
    default: {
      rt.seatBlend = 0;
      setDoorRequest(rt, doorSide, 0);
      break;
    }
  }

  return {
    phase: rt.phase,
    seatBlend: rt.seatBlend,
    doorLeft: rt.requestedDoorLeft,
    doorRight: rt.requestedDoorRight,
    walkingAmt,
    hopOffsetY,
    finishedExit,
  };
}

export function resolveCarBoardingDoorOpen(params: {
  manualLeftOpen: boolean;
  manualRightOpen: boolean;
  occupantLeftDoorMode?: Story3DCarDoorMode;
  occupantRightDoorMode?: Story3DCarDoorMode;
  runtimeDoorLeft: number;
  runtimeDoorRight: number;
}): { leftTarget: number; rightTarget: number } {
  let leftTarget = params.manualLeftOpen ? 1 : params.runtimeDoorLeft;
  let rightTarget = params.manualRightOpen ? 1 : params.runtimeDoorRight;

  if (params.occupantLeftDoorMode === "open") leftTarget = 1;
  else if (params.occupantLeftDoorMode === "closed" && !params.manualLeftOpen) leftTarget = 0;

  if (params.occupantRightDoorMode === "open") rightTarget = 1;
  else if (params.occupantRightDoorMode === "closed" && !params.manualRightOpen) rightTarget = 0;

  return {
    leftTarget: Math.max(0, Math.min(1, leftTarget)),
    rightTarget: Math.max(0, Math.min(1, rightTarget)),
  };
}

export interface SeatedDollGesturePose {
  bodyOffsetY: number;
  bodyPitchX: number;
  bodyYawY: number;
  bodyRollZ: number;
  headPitchX: number;
  headYawY: number;
  headRollZ: number;
  leftArmX: number;
  leftArmY: number;
  leftArmZ: number;
  rightArmX: number;
  rightArmY: number;
  rightArmZ: number;
  leftLegX: number;
  rightLegX: number;
  leftLegZ: number;
  rightLegZ: number;
  mouthOpenBoost: number;
}

/**
 * Lively seated/riding pose solver for cars, motorcycles, bicycles (pedaling),
 * wooden rowboats (oar rowing), and speedboats — synced to steering, spin, and waves.
 */
export function computeSeatedDollGesturePose(params: {
  seatRole: Story3DCarSeatRole;
  ridingGesture: Story3DRidingGesture;
  vehicleAction: string;
  vehicleSteerY: number;
  vehicleBodyYOffset: number;
  vehicleBodyRollZ: number;
  isSpeaking: boolean;
  timeSec: number;
  phaseOffset?: number;
  vehicleCategory?: Story3DVehicleCategory;
  vehicleId?: Story3DVehicleCharacterId;
  wheelSpinX?: number;
  oarSway?: number;
}): SeatedDollGesturePose {
  const t = params.timeSec + (params.phaseOffset ?? 0);
  const isDriver = params.seatRole === "driver";
  const sideSign = isDriver ? -1 : 1;
  const category: Story3DVehicleCategory =
    params.vehicleCategory ??
    (params.vehicleId ? getVehicleCategory(params.vehicleId) : "car");
  const isTwoWheeler = category === "moto" || category === "bike";
  const isWoodenBoat = params.vehicleId === "boat_khmer_wooden";

  const resolvedGesture: Exclude<Story3DRidingGesture, "auto"> =
    params.ridingGesture !== "auto"
      ? params.ridingGesture
      : params.vehicleAction === "wave"
        ? "wave_window"
        : params.vehicleAction === "dance" || params.vehicleAction === "cheer_hop"
          ? "bounce_dance"
          : params.isSpeaking || params.vehicleAction === "talk"
            ? "talk_smile"
            : category === "bike" && isDriver
              ? "pedal_cruise"
              : isWoodenBoat && isDriver
                ? "row_boat"
                : category === "aircraft" && isDriver
                  ? "fly_pilot"
                  : isDriver
                    ? "drive_steer"
                    : "wave_window";

  const steer = params.vehicleSteerY;
  const bounce = Math.sin(t * 7.4) * 0.018 + params.vehicleBodyYOffset * 0.35;
  const leanZ =
    -steer * (isTwoWheeler ? 0.52 : 0.28) +
    Math.sin(t * 2.3) * 0.045 -
    params.vehicleBodyRollZ * (isTwoWheeler ? 0.25 : 0.4);

  let bodyOffsetY = bounce;
  let bodyPitchX =
    category === "moto"
      ? (isDriver ? 0.14 : 0.08) + Math.sin(t * 4.2) * 0.03
      : 0.04 + Math.sin(t * 3.8) * 0.025;
  let bodyYawY = 0;
  let bodyRollZ = leanZ;
  let headPitchX = Math.sin(t * 2.9) * 0.04;
  let headYawY = steer * 0.65 + Math.sin(t * 1.45) * 0.14;
  let headRollZ = Math.sin(t * 2.6) * 0.06 - leanZ * 0.4;

  // Straddle legs slightly outward on motorcycles/bicycles, tucked inside cars/boats
  let leftLegX = isTwoWheeler ? -1.05 + Math.sin(t * 4.5) * 0.04 : -1.36 + Math.sin(t * 4.5) * 0.03;
  let rightLegX = isTwoWheeler ? -1.05 - Math.sin(t * 4.5) * 0.04 : -1.36 - Math.sin(t * 4.5) * 0.03;
  const leftLegZ = isTwoWheeler ? -0.24 : 0;
  const rightLegZ = isTwoWheeler ? 0.24 : 0;

  // Base hands gripping steering wheel / handlebars (driver) or resting/holding (passenger)
  let leftArmX = isDriver ? -1.18 + steer * 0.38 : -0.78 + Math.sin(t * 2.6) * 0.08;
  let leftArmY = isDriver ? -0.18 + steer * 0.22 : -0.06;
  let leftArmZ = isDriver ? -0.16 : -0.18;
  let rightArmX = isDriver ? -1.18 - steer * 0.38 : -0.78 - Math.sin(t * 2.6) * 0.08;
  let rightArmY = isDriver ? 0.18 + steer * 0.22 : 0.06;
  let rightArmZ = isDriver ? 0.16 : 0.18;
  let mouthOpenBoost = params.isSpeaking ? Math.max(0.1, Math.abs(Math.sin(t * 13.8)) * 0.72) : 0;

  // Active bicycle pedaling synced with crankset spin!
  if (category === "bike" && isDriver && (resolvedGesture === "pedal_cruise" || resolvedGesture === "drive_steer")) {
    const pedalPhase = params.wheelSpinX ?? t * 4.2;
    const sinP = Math.sin(pedalPhase);
    const cosP = Math.cos(pedalPhase);
    leftLegX = -1.12 + sinP * 0.44;
    rightLegX = -1.12 - sinP * 0.44;
    bodyOffsetY += Math.abs(cosP) * 0.032;
    bodyRollZ += sinP * 0.095;
    bodyPitchX = 0.16 + Math.abs(sinP) * 0.04;
    leftArmX = -1.14 + steer * 0.36;
    rightArmX = -1.14 - steer * 0.36;
  }

  // Rhythmic wooden boat rowing synced directly with articulated twin oars!
  if (resolvedGesture === "row_boat") {
    const rowWave = params.oarSway !== undefined ? Math.max(-1, Math.min(1, params.oarSway / 0.65)) : Math.sin(t * 3.6);
    bodyPitchX = -0.18 * rowWave + 0.06;
    bodyOffsetY += Math.abs(rowWave) * 0.025;
    headPitchX = 0.1 * rowWave;
    leftArmX = -1.25 + rowWave * 0.46;
    rightArmX = -1.25 + rowWave * 0.46;
    leftArmZ = -0.34 - Math.abs(rowWave) * 0.12;
    rightArmZ = 0.34 + Math.abs(rowWave) * 0.12;
    leftArmY = 0.16 * rowWave;
    rightArmY = -0.16 * rowWave;
  } else if (resolvedGesture === "fly_pilot") {
    // Focused aviation pilot pose: gripping yoke/cyclic stick, leaning into banks, scanning sky!
    bodyPitchX = -0.04 + Math.sin(t * 2.1) * 0.04;
    bodyRollZ = -steer * 0.42 + params.vehicleBodyRollZ * 0.25;
    headYawY = steer * 0.8 + Math.sin(t * 1.15) * 0.22;
    headPitchX = -0.06 + Math.sin(t * 1.8) * 0.05;
    leftArmX = -1.28 + steer * 0.34;
    rightArmX = -1.28 - steer * 0.34;
    leftArmY = -0.14 + steer * 0.18;
    rightArmY = 0.14 + steer * 0.18;
    leftArmZ = -0.12;
    rightArmZ = 0.12;
  } else if (resolvedGesture === "wave_window") {
    const waveOsc = Math.sin(t * 9.6);
    if (isDriver) {
      leftArmX = -1.78 + Math.sin(t * 4.8) * 0.12;
      leftArmZ = -0.58 - waveOsc * 0.32;
      leftArmY = -0.18;
      headYawY = -0.26 + Math.sin(t * 2.4) * 0.16;
    } else {
      rightArmX = -1.82 + Math.sin(t * 4.8) * 0.12;
      rightArmZ = 0.58 + waveOsc * 0.32;
      rightArmY = 0.18;
      headYawY = 0.26 + Math.sin(t * 2.4) * 0.16;
    }
    bodyRollZ += sideSign * 0.08;
    mouthOpenBoost = Math.max(mouthOpenBoost, 0.24 + Math.max(0, waveOsc) * 0.22);
  } else if (resolvedGesture === "bounce_dance") {
    const beat = Math.sin(t * 6.8);
    bodyOffsetY += Math.abs(beat) * 0.055;
    bodyRollZ += beat * 0.15;
    bodyYawY += Math.sin(t * 3.4) * 0.18;
    headPitchX += Math.abs(Math.sin(t * 6.8)) * 0.12;
    headRollZ += -beat * 0.14;
    if (isDriver) {
      leftArmX = -1.15 + steer * 0.42 + beat * 0.14;
      rightArmX = -1.68 - Math.abs(beat) * 0.22;
      rightArmZ = 0.35 + beat * 0.22;
    } else {
      leftArmX = -1.85 + beat * 0.28;
      rightArmX = -1.85 - beat * 0.28;
      leftArmZ = -0.28;
      rightArmZ = 0.28;
    }
  } else if (resolvedGesture === "talk_smile") {
    const nod = Math.sin(t * 5.6);
    headPitchX += nod * 0.14;
    headYawY = -sideSign * 0.38 + Math.sin(t * 2.5) * 0.16;
    bodyYawY = -sideSign * 0.14;
    mouthOpenBoost = Math.max(mouthOpenBoost, 0.18 + Math.abs(Math.sin(t * 12.2)) * 0.65);
    if (isDriver) {
      rightArmX = -1.08 + Math.sin(t * 6.4) * 0.24;
      rightArmZ = 0.26 + Math.cos(t * 5.1) * 0.14;
    } else {
      leftArmX = -1.08 + Math.sin(t * 6.2) * 0.26;
      leftArmZ = -0.26 - Math.cos(t * 5.3) * 0.14;
    }
  }

  return {
    bodyOffsetY,
    bodyPitchX,
    bodyYawY,
    bodyRollZ,
    headPitchX,
    headYawY,
    headRollZ,
    leftArmX,
    leftArmY,
    leftArmZ,
    rightArmX,
    rightArmY,
    rightArmZ,
    leftLegX,
    rightLegX,
    leftLegZ,
    rightLegZ,
    mouthOpenBoost,
  };
}

export function describeSeatAssignmentPromptEn(
  assignment?: Story3DActorSeatAssignment | null
): string {
  const norm = normalizeSeatAssignment(assignment);
  if (!norm) return "";
  const roleEn = norm.seatRole === "driver" ? "sitting in the driver seat steering" : "riding as a happy passenger";
  const gestureEn =
    norm.ridingGesture === "fly_pilot"
      ? ", gripping the flight yoke and piloting smoothly through the sky"
      : norm.ridingGesture === "pedal_cruise"
        ? ", actively pedaling along"
        : norm.ridingGesture === "row_boat"
          ? ", rhythmically rowing the wooden oars across rippling water"
          : norm.ridingGesture === "wave_window"
            ? ", joyfully waving warmly"
            : norm.ridingGesture === "bounce_dance"
              ? ", happily bouncing and dancing while riding"
              : norm.ridingGesture === "talk_smile"
                ? ", cheerfully talking and smiling"
                : "";
  return `${roleEn} on the vehicle${gestureEn}`;
}

export interface VehicleActionVerbKm {
  enterKm: string;
  exitKm: string;
}

export function getVehicleActionVerbKm(vehicleId: Story3DVehicleCharacterId): VehicleActionVerbKm {
  const cat = getVehicleCategory(vehicleId);
  if (cat === "moto") return { enterKm: "ជិះម៉ូតូ", exitKm: "ចុះពីម៉ូតូ" };
  if (cat === "bike") return { enterKm: "ជិះកង់", exitKm: "ចុះពីកង់" };
  if (cat === "boat") return { enterKm: "ជិះទូក", exitKm: "ចុះពីទូក" };
  if (cat === "aircraft") {
    if (vehicleId === "balloon_hot_air") return { enterKm: "ឡើងប៉េងប៉ោង", exitKm: "ចុះពីប៉េងប៉ោង" };
    if (vehicleId === "heli_rescue_red") return { enterKm: "ជិះឧទ្ធម្ភាគចក្រ", exitKm: "ចុះពីឧទ្ធម្ភាគចក្រ" };
    return { enterKm: "ជិះយន្តហោះ", exitKm: "ចុះពីយន្តហោះ" };
  }
  if (cat === "military") {
    if (vehicleId === "tank_battle_green") return { enterKm: "ឡើងរថក្រោះ", exitKm: "ចុះពីរថក្រោះ" };
    if (vehicleId === "apc_armored_olive") return { enterKm: "ឡើងរថពាសដែក", exitKm: "ចុះពីរថពាសដែក" };
    if (vehicleId === "patrol_gunboat_navy") return { enterKm: "ឡើងនាវាចម្បាំង", exitKm: "ចុះពីនាវាចម្បាំង" };
    if (vehicleId === "mech_walker_armor") return { enterKm: "បើកមនុស្សយន្ត", exitKm: "ចុះពីមនុស្សយន្ត" };
    return { enterKm: "ជិះយានយោធា", exitKm: "ចុះពីយានយោធា" };
  }
  return { enterKm: "ចូលឡាន", exitKm: "ចេញពីឡាន" };
}

export interface SeatedWildlifeFit {
  /** Multiplier applied relative to car worldScale (for open-air rides and enclosed cars). */
  scaleMult: number;
  /** Local vertical adjustment (in car units) so feet/bottom rest directly on seat/saddle/bench. */
  seatYOffset: number;
}

const WILDLIFE_BASE_SCALE_BY_ID: Record<string, { car: number; open: number; yOffset: number }> = {
  wildlife_elephant: { car: 0.30, open: 0.38, yOffset: 0.0 },
  wildlife_elephant_family: { car: 0.25, open: 0.32, yOffset: 0.0 },
  wildlife_crocodile: { car: 0.36, open: 0.44, yOffset: 0.01 },
  wildlife_grandma_child: { car: 0.38, open: 0.46, yOffset: -0.02 },
  wildlife_bird_family: { car: 0.40, open: 0.48, yOffset: 0.0 },
  wildlife_tiger: { car: 0.38, open: 0.48, yOffset: 0.0 },
  wildlife_bear: { car: 0.36, open: 0.45, yOffset: 0.0 },
  wildlife_deer: { car: 0.38, open: 0.47, yOffset: 0.0 },
  wildlife_wolf: { car: 0.40, open: 0.50, yOffset: 0.0 },
  wildlife_muntjac: { car: 0.42, open: 0.52, yOffset: 0.0 },
  wildlife_eagle: { car: 0.42, open: 0.52, yOffset: -0.04 },
  wildlife_owl: { car: 0.48, open: 0.58, yOffset: 0.0 },
  wildlife_snake: { car: 0.42, open: 0.52, yOffset: 0.01 },
  wildlife_tiger_cub: { car: 0.48, open: 0.58, yOffset: 0.0 },
  wildlife_monkey: { car: 0.50, open: 0.60, yOffset: 0.0 },
  wildlife_rabbit: { car: 0.52, open: 0.64, yOffset: 0.0 },
  wildlife_khmer_kite_boy: { car: 0.46, open: 0.56, yOffset: 0.0 },
  wildlife_khmer_girl_sampeah: { car: 0.48, open: 0.58, yOffset: -0.02 },
  wildlife_youth_rain: { car: 0.46, open: 0.56, yOffset: -0.02 },
  wildlife_child_rain: { car: 0.48, open: 0.58, yOffset: -0.02 },
};

export function getSeatedWildlifeFit(
  characterId: string,
  vehicleId: Story3DVehicleCharacterId
): SeatedWildlifeFit {
  const entry = WILDLIFE_BASE_SCALE_BY_ID[characterId] ?? { car: 0.42, open: 0.52, yOffset: 0.0 };
  const cat = getVehicleCategory(vehicleId);
  const scaleMult =
    cat === "boat"
      ? entry.open * 1.12
      : cat === "aircraft"
        ? vehicleId === "balloon_hot_air"
          ? entry.open * 1.05
          : entry.car * 1.02
        : cat === "military"
          ? vehicleId === "jeep_military_4x4" || vehicleId === "patrol_gunboat_navy"
            ? entry.open * 1.02
            : entry.car * 0.98
          : cat === "moto" || cat === "bike"
            ? entry.open
            : entry.car;
  return {
    scaleMult,
    seatYOffset:
      cat === "car" || cat === "aircraft" || cat === "military"
        ? entry.yOffset
        : entry.yOffset + 0.01,
  };
}

export interface SeatedWildlifeMotionResult {
  bounceY: number;
  pitchX: number;
  yawY: number;
  rollZ: number;
}

export function computeSeatedWildlifeMotion(params: {
  seatRole: Story3DCarSeatRole;
  ridingGesture: Story3DRidingGesture;
  vehicleId: Story3DVehicleCharacterId;
  vehicleAction: string;
  vehicleSteerY: number;
  vehicleBodyRollZ: number;
  wheelSpinX?: number;
  oarSway?: number;
  timeSec: number;
  phaseOffset?: number;
}): SeatedWildlifeMotionResult {
  const {
    seatRole,
    ridingGesture,
    vehicleId,
    vehicleAction,
    vehicleSteerY,
    vehicleBodyRollZ,
    wheelSpinX = 0,
    oarSway = 0,
    timeSec,
    phaseOffset = 0,
  } = params;
  const cat = getVehicleCategory(vehicleId);
  const t = timeSec + phaseOffset;
  const isDriver = seatRole === "driver";
  const resolved =
    ridingGesture === "auto"
      ? cat === "bike" && isDriver
        ? "pedal_cruise"
        : vehicleId === "boat_khmer_wooden" && isDriver
          ? "row_boat"
          : cat === "aircraft" && isDriver
            ? "fly_pilot"
            : vehicleAction === "dance"
              ? "bounce_dance"
              : vehicleAction === "wave"
                ? "wave_window"
                : isDriver
                  ? "drive_steer"
                  : "wave_window"
      : ridingGesture;

  let bounceY = Math.abs(Math.sin(t * 2.8)) * 0.018;
  let pitchX = 0;
  let yawY = Math.max(-0.32, Math.min(0.32, vehicleSteerY * 0.48));
  let rollZ = -vehicleBodyRollZ * 0.35;

  if (resolved === "pedal_cruise") {
    const pedal = Math.sin(wheelSpinX * 1.35 + (isDriver ? 0 : 1.1));
    bounceY += Math.abs(pedal) * 0.032;
    pitchX = 0.08 + pedal * 0.05;
    rollZ += pedal * 0.08;
  } else if (resolved === "row_boat") {
    const stroke = Math.abs(oarSway) > 0.001 ? oarSway : Math.sin(t * 3.1);
    pitchX = stroke * 0.22;
    bounceY += Math.abs(stroke) * 0.015;
    rollZ += Math.sin(t * 2.2) * 0.04;
  } else if (resolved === "bounce_dance") {
    const beat = Math.sin(t * 7.6);
    bounceY += Math.abs(beat) * 0.065;
    rollZ += beat * 0.14;
    yawY += Math.cos(t * 3.8) * 0.18;
    pitchX += Math.abs(beat) * 0.05;
  } else if (resolved === "wave_window") {
    const sideSign = isDriver ? -1 : 1;
    yawY += sideSign * 0.16 + Math.sin(t * 2.9) * 0.12;
    rollZ += Math.sin(t * 5.2) * 0.07;
    bounceY += Math.abs(Math.sin(t * 4.5)) * 0.025;
  } else if (resolved === "talk_smile") {
    pitchX += Math.sin(t * 5.4) * 0.06;
    yawY += Math.sin(t * 2.6) * 0.14;
    bounceY += Math.abs(Math.sin(t * 4.0)) * 0.02;
  } else if (resolved === "fly_pilot") {
    pitchX = -0.05 + Math.sin(t * 2.4) * 0.04;
    rollZ += -vehicleSteerY * 0.32;
    yawY += Math.sin(t * 1.4) * 0.16;
    bounceY += Math.abs(Math.sin(t * 6.0)) * 0.012;
  } else if (cat === "moto") {
    pitchX = 0.07;
    rollZ += -vehicleSteerY * 0.28;
    bounceY += Math.abs(Math.sin(t * 9.5)) * 0.01;
  }

  return { bounceY, pitchX, yawY, rollZ };
}
