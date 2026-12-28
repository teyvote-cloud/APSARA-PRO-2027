import React from "react";
import {
  Bike,
  CarFront,
  DoorClosed,
  DoorOpen,
  Hand,
  LogIn,
  LogOut,
  MessageCircle,
  Music,
  Navigation,
  Plane,
  Sailboat,
  Shield,
  Sparkles,
  UserPlus,
  Waves,
} from "lucide-react";
import type { Story3DActor } from "../utils/story3dState";
import {
  getVehicleCategory,
  isOpenAirRideVehicle,
  isStory3DVehicleCharacterId,
  type Story3DVehicleCharacterId,
} from "../utils/story3dVehicles";
import {
  getStory3DCharacterMeta,
} from "../utils/story3dWildlife";
import {
  getVehicleActionVerbKm,
  getVehicleOccupants,
  isSeatOccupied,
  normalizeSeatAssignment,
  pickFirstAvailableSeat,
  type Story3DCarDoorMode,
  type Story3DCarSeatRole,
  type Story3DRidingGesture,
} from "../utils/story3dCarBoarding";

export interface ManualCarDoorState {
  left: boolean;
  right: boolean;
}

export interface Story3DCarBoardingPanelProps {
  selectedActor: Story3DActor;
  actors: readonly Story3DActor[];
  manualDoors?: ManualCarDoorState;
  onBoardActor: (
    dollActorId: string,
    vehicleActorId: string,
    seatRole: Story3DCarSeatRole,
    doorMode?: Story3DCarDoorMode,
    ridingGesture?: Story3DRidingGesture
  ) => void;
  onExitActor: (dollActorId: string) => void;
  onUpdateSeatOptions: (
    dollActorId: string,
    patch: {
      seatRole?: Story3DCarSeatRole;
      doorMode?: Story3DCarDoorMode;
      ridingGesture?: Story3DRidingGesture;
    }
  ) => void;
  onSetManualDoors: (vehicleActorId: string, next: ManualCarDoorState) => void;
  onQuickSpawnCarAndBoard: (
    dollActorId: string,
    vehicleId: Story3DVehicleCharacterId
  ) => void;
  onToggleAircraftFlight?: (vehicleActorId: string, takeoff: boolean) => void;
}

const DOOR_MODES: Array<{ id: Story3DCarDoorMode; labelKm: string }> = [
  { id: "auto", labelKm: "ស្វ័យប្រវត្តិ" },
  { id: "open", labelKm: "បើកទ្វារ" },
  { id: "closed", labelKm: "បិទទ្វារ" },
];

const RIDING_GESTURES: Array<{
  id: Story3DRidingGesture;
  labelKm: string;
  icon: React.ReactNode;
}> = [
  { id: "auto", labelKm: "ស្វ័យប្រវត្តិ", icon: <Sparkles className="w-3 h-3" /> },
  { id: "drive_steer", labelKm: "បើកកាច់ចង្កូត", icon: <Navigation className="w-3 h-3" /> },
  { id: "fly_pilot", labelKm: "បើកយន្តហោះ", icon: <Plane className="w-3 h-3" /> },
  { id: "pedal_cruise", labelKm: "ធាក់កង់", icon: <Bike className="w-3 h-3" /> },
  { id: "row_boat", labelKm: "ចែវទូក", icon: <Waves className="w-3 h-3" /> },
  { id: "wave_window", labelKm: "បក់ដៃ", icon: <Hand className="w-3 h-3" /> },
  { id: "bounce_dance", labelKm: "រាំញាក់ខ្លួន", icon: <Music className="w-3 h-3" /> },
  { id: "talk_smile", labelKm: "និយាយញញឹម", icon: <MessageCircle className="w-3 h-3" /> },
];

export const Story3DCarBoardingPanel: React.FC<Story3DCarBoardingPanelProps> = ({
  selectedActor,
  actors,
  manualDoors,
  onBoardActor,
  onExitActor,
  onUpdateSeatOptions,
  onSetManualDoors,
  onQuickSpawnCarAndBoard,
  onToggleAircraftFlight,
}) => {
  const isVehicle = isStory3DVehicleCharacterId(selectedActor.characterId);

  // Case 1: Selected actor is a 3D vehicle (car, moto, bike, or boat) -> door controls (cars only) & seat slots
  if (isVehicle) {
    const vId = selectedActor.characterId as Story3DVehicleCharacterId;
    const isOpenAir = isOpenAirRideVehicle(vId);
    const vCat = getVehicleCategory(vId);
    const doors: ManualCarDoorState = manualDoors ?? { left: false, right: false };
    const occupants = getVehicleOccupants(actors, selectedActor.id);
    const availableDolls = actors.filter(
      (a) =>
        !isStory3DVehicleCharacterId(a.characterId) &&
        !a.seatAssignment
    );

    const headerLabel =
      vCat === "military"
        ? "បញ្ជាសព្វាវុធ ទ្វារ/ដំបូល & កៅអី 3D"
        : vCat === "aircraft"
          ? "បើកយន្តហោះ ដំបូល/ទ្វារ & កៅអី 3D"
          : vCat === "moto"
            ? "ដាក់តួអង្គជិះម៉ូតូ 3D"
            : vCat === "bike"
              ? "ដាក់តួអង្គជិះកង់ 3D"
              : vCat === "boat"
                ? "ដាក់តួអង្គជិះទូក 3D"
                : "ទ្វារឡាន & ដាក់តួអង្គចូលក្នុង";
    const HeaderIcon =
      vCat === "military"
        ? Shield
        : vCat === "aircraft"
          ? Plane
          : vCat === "bike"
            ? Bike
            : vCat === "boat"
              ? Sailboat
              : CarFront;
    const isFlying =
      vCat === "aircraft" &&
      (selectedActor.action === "soar_glide" ||
        selectedActor.action === "walk_center" ||
        selectedActor.action === "alert_flee" ||
        selectedActor.action === "kite_run" ||
        selectedActor.action === "dance" ||
        selectedActor.action === "cheer_hop");

    const renderSlot = (seatRole: Story3DCarSeatRole, labelKm: string) => {
      const occ = seatRole === "driver" ? occupants.driver : occupants.passenger;
      if (occ) {
        const meta = getStory3DCharacterMeta(occ.characterId);
        return (
          <div className="flex items-center justify-between gap-2 rounded-md border border-emerald-400/35 bg-emerald-950/25 px-2 py-1.5">
            <div className="min-w-0">
              <div className="text-[9.5px] text-emerald-300/90 font-medium">{labelKm}</div>
              <div className="text-[11px] font-semibold text-white truncate">{meta.nameKm}</div>
            </div>
            <button
              type="button"
              data-testid={`story3d-car-eject-${seatRole}`}
              onClick={() => onExitActor(occ.id)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/40 text-[10px] font-medium text-rose-100 transition cursor-pointer shrink-0"
            >
              <LogOut className="w-3 h-3" />
              <span>ចុះ</span>
            </button>
          </div>
        );
      }

      const firstFreeDoll = availableDolls[0];
      return (
        <div className="flex flex-col gap-1.5 rounded-md border border-white/10 bg-[#0B0E14] px-2 py-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[9.5px] text-slate-400 font-medium">{labelKm}</div>
              <div className="text-[10.5px] text-slate-500 truncate">ទំនេរ</div>
            </div>
            {firstFreeDoll ? (
              <button
                type="button"
                data-testid={`story3d-car-board-${seatRole}`}
                onClick={() => onBoardActor(firstFreeDoll.id, selectedActor.id, seatRole)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded bg-amber-500/20 hover:bg-amber-500/35 border border-amber-300/45 text-[10px] font-medium text-amber-100 transition cursor-pointer shrink-0"
              >
                <UserPlus className="w-3 h-3" />
                <span className="max-w-[96px] truncate">
                  {getStory3DCharacterMeta(firstFreeDoll.characterId).nameKm}
                </span>
              </button>
            ) : (
              <span className="text-[9.5px] text-slate-500 shrink-0">គ្មានតួទំនេរ</span>
            )}
          </div>
          {availableDolls.length > 1 && (
            <select
              aria-label={`ជ្រើសតួអង្គដាក់ ${labelKm}`}
              data-testid={`story3d-car-board-select-${seatRole}`}
              value=""
              onChange={(e) => {
                if (e.target.value) {
                  onBoardActor(e.target.value, selectedActor.id, seatRole);
                }
              }}
              className="w-full px-1.5 py-1 rounded bg-[#070B12] border border-white/12 text-[10px] text-slate-200 focus:border-amber-400/60 focus:outline-none cursor-pointer"
            >
              <option value="">+ ជ្រើសតួអង្គផ្សេងទៀត...</option>
              {availableDolls.map((cand) => (
                <option key={cand.id} value={cand.id}>
                  {getStory3DCharacterMeta(cand.characterId).nameKm}
                </option>
              ))}
            </select>
          )}
        </div>
      );
    };

    return (
      <div
        data-testid="story3d-car-boarding-panel"
        className="rounded-lg border border-amber-400/30 bg-[#08101A]/90 p-2.5 space-y-2.5"
      >
        <div className="flex items-center gap-1.5">
          <HeaderIcon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[11px] font-semibold text-amber-200">
            {headerLabel}
          </span>
        </div>

        {/* Takeoff / Land Quick Flight Control (aircraft only) */}
        {vCat === "aircraft" && onToggleAircraftFlight && (
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="story3d-aircraft-takeoff"
              onClick={() => onToggleAircraftFlight(selectedActor.id, true)}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border text-[10.5px] font-semibold transition cursor-pointer ${
                isFlying
                  ? "bg-sky-500/30 border-sky-300/75 text-sky-50"
                  : "bg-[#0B0E14] border-sky-400/35 text-sky-200 hover:bg-sky-500/20"
              }`}
            >
              <Plane className="w-3.5 h-3.5" />
              <span>ហោះឡើង</span>
            </button>
            <button
              type="button"
              data-testid="story3d-aircraft-land"
              onClick={() => onToggleAircraftFlight(selectedActor.id, false)}
              className={`inline-flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-md border text-[10.5px] font-semibold transition cursor-pointer ${
                !isFlying
                  ? "bg-emerald-500/25 border-emerald-300/65 text-emerald-50"
                  : "bg-[#0B0E14] border-white/15 text-slate-300 hover:bg-emerald-500/15"
              }`}
            >
              <DoorClosed className="w-3.5 h-3.5" />
              <span>ចុះចត</span>
            </button>
          </div>
        )}

        {/* Manual Hinged Door / Canopy / Cargo Ramp Controls */}
        {!isOpenAir && (
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            data-testid="story3d-car-door-both"
            onClick={() => onSetManualDoors(selectedActor.id, { left: true, right: true })}
            className={`inline-flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md border text-[10px] font-medium transition cursor-pointer ${
              doors.left && doors.right
                ? "bg-amber-500/25 border-amber-300/65 text-amber-100"
                : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-amber-300/40"
            }`}
          >
            <DoorOpen className="w-3 h-3" />
            <span>បើកទាំង ២</span>
          </button>
          <button
            type="button"
            data-testid="story3d-car-door-left"
            onClick={() =>
              onSetManualDoors(selectedActor.id, { ...doors, left: !doors.left })
            }
            className={`inline-flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md border text-[10px] font-medium transition cursor-pointer ${
              doors.left
                ? "bg-sky-500/25 border-sky-300/65 text-sky-100"
                : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-sky-300/40"
            }`}
          >
            <DoorOpen className="w-3 h-3" />
            <span>ទ្វារឆ្វេង</span>
          </button>
          <button
            type="button"
            data-testid="story3d-car-door-right"
            onClick={() =>
              onSetManualDoors(selectedActor.id, { ...doors, right: !doors.right })
            }
            className={`inline-flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md border text-[10px] font-medium transition cursor-pointer ${
              doors.right
                ? "bg-sky-500/25 border-sky-300/65 text-sky-100"
                : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-sky-300/40"
            }`}
          >
            <DoorOpen className="w-3 h-3" />
            <span>ទ្វារស្ដាំ</span>
          </button>
          <button
            type="button"
            data-testid="story3d-car-door-close"
            onClick={() => onSetManualDoors(selectedActor.id, { left: false, right: false })}
            className={`inline-flex flex-col items-center justify-center gap-0.5 py-1.5 px-1 rounded-md border text-[10px] font-medium transition cursor-pointer ${
              !doors.left && !doors.right
                ? "bg-slate-600/35 border-slate-400/50 text-white"
                : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-white/25"
            }`}
          >
            <DoorClosed className="w-3 h-3" />
            <span>បិទទ្វារ</span>
          </button>
        </div>
        )}

        {/* Driver & Passenger Seat Slots */}
        <div className="space-y-1.5">
          {renderSlot(
            "driver",
            vCat === "military"
              ? "អ្នកបញ្ជា / អ្នកបើក"
              : vCat === "aircraft"
                ? "អាកាសយានិក / អ្នកបើក"
                : vCat === "boat"
                  ? "អ្នកចែវ/បើកទូក"
                  : "កៅអីអ្នកបើកបរ"
          )}
          {renderSlot(
            "passenger",
            vCat === "military"
              ? "អ្នកបាញ់ / អ្នកជិះ"
              : vCat === "aircraft"
                ? "កៅអីអ្នកដំណើរ"
                : vCat === "moto" || vCat === "bike"
                  ? "អ្នកជិះក្រោយ"
                  : "កៅអីអ្នកជិះ"
          )}
        </div>
      </div>
    );
  }

  // Case 2: Selected actor is a doll -> board / switch seat / door mode / riding gestures
  const carsInScene = actors.filter((a) => isStory3DVehicleCharacterId(a.characterId));
  const seat = normalizeSeatAssignment(selectedActor.seatAssignment);
  const currentCar = seat ? carsInScene.find((c) => c.id === seat.vehicleActorId) ?? null : null;

  return (
    <div
      data-testid="story3d-car-boarding-panel"
      className="rounded-lg border border-amber-400/30 bg-[#08101A]/90 p-2.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <CarFront className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[11px] font-semibold text-amber-200 truncate">
            ជិះឡាន ម៉ូតូ កង់ ទូក យន្តហោះ &amp; សព្វាវុធ 3D
          </span>
        </div>
        {currentCar && (
          <span className="text-[9.5px] font-medium px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-100 shrink-0">
            {seat?.seatRole === "driver" ? "កំពុងបើក" : "កំពុងជិះ"}
          </span>
        )}
      </div>

      {carsInScene.length === 0 ? (
        <div className="space-y-1.5">
          <p className="text-[10.5px] text-slate-400 leading-relaxed">
            ចុចបន្ថែមយានជំនិះ ហើយឲ្យតួអង្គជិះភ្លាម!
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              data-testid="story3d-quick-spawn-sports"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "car_sports_red")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/32 border border-amber-300/55 text-[10.5px] font-semibold text-amber-100 transition cursor-pointer"
            >
              <CarFront className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ ឡានស្ព័រ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-tuktuk"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "car_tuktuk_khmer")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-300/55 text-[10.5px] font-semibold text-emerald-100 transition cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ កង់បីខ្មែរ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-moto"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "moto_scooter_mint")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-teal-500/20 hover:bg-teal-500/32 border border-teal-300/55 text-[10.5px] font-semibold text-teal-100 transition cursor-pointer"
            >
              <Bike className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ ម៉ូតូស្កូតទ័រ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-bike"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "bike_city_amber")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-yellow-500/20 hover:bg-yellow-500/32 border border-yellow-300/55 text-[10.5px] font-semibold text-yellow-100 transition cursor-pointer"
            >
              <Bike className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ កង់ទីក្រុង</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-boat"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "boat_khmer_wooden")}
              className="col-span-2 inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-sky-500/20 hover:bg-sky-500/32 border border-sky-300/55 text-[10.5px] font-semibold text-sky-100 transition cursor-pointer"
            >
              <Sailboat className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ ទូកឈើខ្មែរ (ចែវទូករស់រវើក)</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-plane"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "plane_passenger_white")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-blue-500/20 hover:bg-blue-500/32 border border-blue-300/55 text-[10.5px] font-semibold text-blue-100 transition cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ យន្តហោះដឹកអ្នកដំណើរ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-heli"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "heli_rescue_red")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-rose-500/20 hover:bg-rose-500/32 border border-rose-300/55 text-[10.5px] font-semibold text-rose-100 transition cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ ឧទ្ធម្ភាគចក្រ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-jet"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "plane_jet_fighter")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-orange-500/20 hover:bg-orange-500/32 border border-orange-300/55 text-[10.5px] font-semibold text-orange-100 transition cursor-pointer"
            >
              <Plane className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ យន្តហោះចម្បាំង</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-balloon"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "balloon_hot_air")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-pink-500/20 hover:bg-pink-500/32 border border-pink-300/55 text-[10.5px] font-semibold text-pink-100 transition cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ ប៉េងប៉ោងខ្យល់ក្តៅ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-tank"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "tank_battle_green")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-lime-500/20 hover:bg-lime-500/32 border border-lime-300/55 text-[10.5px] font-semibold text-lime-100 transition cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ រថក្រោះប្រយុទ្ធ</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-apc"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "apc_armored_olive")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-emerald-500/20 hover:bg-emerald-500/32 border border-emerald-300/55 text-[10.5px] font-semibold text-emerald-100 transition cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ រថពាសដែក 8x8</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-missile"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "missile_launcher_truck")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-amber-500/20 hover:bg-amber-500/32 border border-amber-300/55 text-[10.5px] font-semibold text-amber-100 transition cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ រថយន្តមីស៊ីល</span>
            </button>
            <button
              type="button"
              data-testid="story3d-quick-spawn-mech"
              onClick={() => onQuickSpawnCarAndBoard(selectedActor.id, "mech_walker_armor")}
              className="inline-flex items-center justify-center gap-1 px-2 py-1.5 rounded-md bg-cyan-500/20 hover:bg-cyan-500/32 border border-cyan-300/55 text-[10.5px] font-semibold text-cyan-100 transition cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">+ មនុស្សយន្តពាសដែក</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {/* Pick which vehicle to enter */}
          <div className="space-y-1">
            {carsInScene.map((car) => {
              const carMeta = getStory3DCharacterMeta(car.characterId);
              const verbs = getVehicleActionVerbKm(car.characterId as Story3DVehicleCharacterId);
              const isInThisCar = seat?.vehicleActorId === car.id;
              const driverBusy = isSeatOccupied(actors, car.id, "driver", selectedActor.id);
              const passengerBusy = isSeatOccupied(actors, car.id, "passenger", selectedActor.id);
              const firstOpen = pickFirstAvailableSeat(actors, car.id, selectedActor.id);

              return (
                <div
                  key={car.id}
                  className={`rounded-md border p-1.5 space-y-1.5 transition ${
                    isInThisCar
                      ? "border-amber-300/60 bg-amber-500/12"
                      : "border-white/10 bg-[#0B0E14]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10.5px] font-semibold text-slate-100 truncate">
                      {carMeta.nameKm}
                    </span>
                    {isInThisCar ? (
                      <button
                        type="button"
                        data-testid="story3d-doll-exit-car"
                        onClick={() => onExitActor(selectedActor.id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-rose-500/22 hover:bg-rose-500/35 border border-rose-400/45 text-[10px] font-medium text-rose-100 transition cursor-pointer shrink-0"
                      >
                        <LogOut className="w-3 h-3" />
                        <span>{verbs.exitKm}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        data-testid={`story3d-doll-enter-${car.id}`}
                        disabled={!firstOpen}
                        onClick={() =>
                          firstOpen && onBoardActor(selectedActor.id, car.id, firstOpen)
                        }
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/22 hover:bg-amber-500/35 border border-amber-300/50 text-[10px] font-semibold text-amber-100 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                      >
                        <LogIn className="w-3 h-3" />
                        <span>{firstOpen ? verbs.enterKm : "ពេញ"}</span>
                      </button>
                    )}
                  </div>

                  {/* Seat role chips */}
                  <div className="grid grid-cols-2 gap-1">
                    {(
                      [
                        { role: "driver" as const, label: "អ្នកបើកបរ", busy: driverBusy },
                        { role: "passenger" as const, label: "អ្នកជិះ", busy: passengerBusy },
                      ] as const
                    ).map((opt) => {
                      const active = isInThisCar && seat?.seatRole === opt.role;
                      return (
                        <button
                          key={opt.role}
                          type="button"
                          data-testid={`story3d-seat-${opt.role}`}
                          disabled={opt.busy}
                          onClick={() => {
                            if (isInThisCar) {
                              onUpdateSeatOptions(selectedActor.id, { seatRole: opt.role });
                            } else {
                              onBoardActor(selectedActor.id, car.id, opt.role);
                            }
                          }}
                          className={`py-1 px-1.5 rounded text-[10px] border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            active
                              ? "bg-amber-500/25 border-amber-300/65 text-amber-100 font-semibold"
                              : "bg-black/25 border-white/10 text-slate-300 hover:border-amber-300/40"
                          }`}
                        >
                          {opt.label}
                          {opt.busy ? " (ពេញ)" : ""}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Door Mode (cars only) & Lively Riding Gestures (when riding any vehicle) */}
          {seat && currentCar && (
            <>
              {!isOpenAirRideVehicle(currentCar.characterId as Story3DVehicleCharacterId) && (
                <div className="space-y-1 pt-0.5">
                  <div className="text-[10px] text-slate-400">របៀបបើក/បិទទ្វារ</div>
                  <div className="grid grid-cols-3 gap-1">
                    {DOOR_MODES.map((dm) => {
                      const selected = (seat.doorMode ?? "auto") === dm.id;
                      return (
                        <button
                          key={dm.id}
                          type="button"
                          data-testid={`story3d-door-mode-${dm.id}`}
                          onClick={() =>
                            onUpdateSeatOptions(selectedActor.id, { doorMode: dm.id })
                          }
                          className={`py-1 px-1 rounded text-[10px] border transition cursor-pointer ${
                            selected
                              ? "bg-sky-500/25 border-sky-300/60 text-sky-100 font-semibold"
                              : "bg-[#0B0E14] border-white/10 text-slate-400 hover:text-slate-200"
                          }`}
                        >
                          {dm.labelKm}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <div className="text-[10px] text-slate-400">កាយវិការរស់រវើកពេលជិះ</div>
                <div className="grid grid-cols-2 gap-1">
                  {RIDING_GESTURES.map((g) => {
                    const selected = (seat.ridingGesture ?? "auto") === g.id;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        data-testid={`story3d-riding-gesture-${g.id}`}
                        onClick={() =>
                          onUpdateSeatOptions(selectedActor.id, { ridingGesture: g.id })
                        }
                        className={`inline-flex items-center justify-center gap-1 py-1 px-1.5 rounded text-[10px] border transition cursor-pointer ${
                          selected
                            ? "bg-emerald-500/22 border-emerald-300/60 text-emerald-100 font-semibold"
                            : "bg-[#0B0E14] border-white/10 text-slate-300 hover:border-emerald-300/40"
                        } ${g.id === "auto" ? "col-span-2" : ""}`}
                      >
                        {g.icon}
                        <span>{g.labelKm}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
