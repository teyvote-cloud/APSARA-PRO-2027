import {
  DOLL_EMOTION_CATALOG,
  normalizeDollEmotion,
} from "./roamingDollState.ts";

export type Story3DVehicleCharacterId =
  | "car_sports_red"
  | "car_suv_blue"
  | "car_police"
  | "car_firetruck"
  | "car_ambulance"
  | "car_taxi_yellow"
  | "car_vintage_mint"
  | "car_pickup_orange"
  | "car_bus_school"
  | "car_tuktuk_khmer"
  | "moto_scooter_mint"
  | "moto_sport_red"
  | "bike_city_amber"
  | "boat_khmer_wooden"
  | "boat_speedboat_blue"
  | "plane_passenger_white"
  | "plane_jet_fighter"
  | "plane_propeller_red"
  | "plane_seaplane_yellow"
  | "plane_cargo_green"
  | "heli_rescue_red"
  | "plane_private_gold"
  | "drone_evtol_cyan"
  | "balloon_hot_air"
  | "tank_battle_green"
  | "apc_armored_olive"
  | "jeep_military_4x4"
  | "artillery_howitzer"
  | "missile_launcher_truck"
  | "radar_defense_truck"
  | "patrol_gunboat_navy"
  | "mech_walker_armor";

export type Story3DVehicleCategory = "car" | "moto" | "bike" | "boat" | "aircraft" | "military";

export const STORY3D_CAR_IDS: readonly Story3DVehicleCharacterId[] = [
  "car_sports_red",
  "car_suv_blue",
  "car_police",
  "car_firetruck",
  "car_ambulance",
  "car_taxi_yellow",
  "car_vintage_mint",
  "car_pickup_orange",
  "car_bus_school",
  "car_tuktuk_khmer",
] as const;

export const STORY3D_RIDE_IDS: readonly Story3DVehicleCharacterId[] = [
  "moto_scooter_mint",
  "moto_sport_red",
  "bike_city_amber",
  "boat_khmer_wooden",
  "boat_speedboat_blue",
] as const;

export const STORY3D_AIRCRAFT_IDS: readonly Story3DVehicleCharacterId[] = [
  "plane_passenger_white",
  "plane_jet_fighter",
  "plane_propeller_red",
  "plane_seaplane_yellow",
  "plane_cargo_green",
  "heli_rescue_red",
  "plane_private_gold",
  "drone_evtol_cyan",
  "balloon_hot_air",
] as const;

export const STORY3D_MILITARY_IDS: readonly Story3DVehicleCharacterId[] = [
  "tank_battle_green",
  "apc_armored_olive",
  "jeep_military_4x4",
  "artillery_howitzer",
  "missile_launcher_truck",
  "radar_defense_truck",
  "patrol_gunboat_navy",
  "mech_walker_armor",
] as const;

export const STORY3D_VEHICLE_IDS: readonly Story3DVehicleCharacterId[] = [
  ...STORY3D_CAR_IDS,
  ...STORY3D_RIDE_IDS,
  ...STORY3D_AIRCRAFT_IDS,
  ...STORY3D_MILITARY_IDS,
] as const;

export interface Story3DVehicleMeta {
  id: Story3DVehicleCharacterId;
  group: "vehicle";
  category: Story3DVehicleCategory;
  nameKm: string;
  descKm: string;
  accentColor: string;
  defaultScale: number;
  baseWorldScale: number;
  promptSubjectEn: string;
  promptActionEn: string;
}

export const STORY3D_VEHICLE_CATALOG: Record<
  Story3DVehicleCharacterId,
  Story3DVehicleMeta
> = {
  car_sports_red: {
    id: "car_sports_red",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានស្ព័រក្រហម",
    descKm: "Supercar ក្រហម · ស្លាបក្រោយ & ផ្សែងទុយោ",
    accentColor: "#ef4444",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated glossy crimson red sports coupe car with white racing stripes, rear GT spoiler wing, shiny alloy wheels, dual exhaust pipes, and big expressive eyes on the windshield",
    promptActionEn:
      "revving playfully with bouncy suspension, spinning wheels, winking headlights, and gentle exhaust puffs",
  },
  car_suv_blue: {
    id: "car_suv_blue",
    group: "vehicle",
    category: "car",
    nameKm: "ឡាន SUV ខៀវ",
    descKm: "SUV គ្រួសារខៀវ · ធ្នើរដំបូល & កង់បម្រុង",
    accentColor: "#2563eb",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated friendly cobalt blue adventure SUV with roof luggage rack, rear spare tire, chunky off-road wheel arches, and cheerful windshield eyes",
    promptActionEn:
      "bouncing warmly on tall springs, steering front wheels left and right, and smiling joyfully",
  },
  car_police: {
    id: "car_police",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានប៉ូលិស",
    descKm: "ស-ខ្មៅ · ភ្លើងស៊ីរ៉ែនក្រហម-ខៀវភ្លឹបភ្លែត",
    accentColor: "#3b82f6",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated black-and-white police patrol sedan with gold star badge decals, flashing red-and-blue roof lightbar, and confident expressive windshield eyes",
    promptActionEn:
      "flashing alternating red and blue roof lights while gently rocking and steering smartly",
  },
  car_firetruck: {
    id: "car_firetruck",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានពន្លត់អគ្គិភ័យ",
    descKm: "ក្រហម · ជណ្តើរដំបូលលើក-បង្វិល & ភ្លើង",
    accentColor: "#dc2626",
    defaultScale: 1.04,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated bright red fire rescue truck with chrome bumper, articulating silver roof rescue ladder, side equipment panels, flashing amber-red beacons, and brave friendly eyes",
    promptActionEn:
      "raising and swaying its roof rescue ladder with flashing emergency lights and lively chassis bounce",
  },
  car_ambulance: {
    id: "car_ambulance",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានសង្គ្រោះបន្ទាន់",
    descKm: "ស-ក្រហម · សញ្ញាឈើឆ្កាង & ភ្លើងភ្លឹបភ្លែត",
    accentColor: "#f43f5e",
    defaultScale: 1.02,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated clean white rescue ambulance van with crimson cross emblems, red reflective stripe, pulsing red-blue emergency roof lights, and caring expressive eyes",
    promptActionEn:
      "bobbing cheerfully with pulsing red and blue beacons and gentle side-to-side suspension motion",
  },
  car_taxi_yellow: {
    id: "car_taxi_yellow",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានតាក់ស៊ីលឿង",
    descKm: "លឿង · ឆ្នូតការ៉ូ & ផ្លាកភ្លើង TAXI",
    accentColor: "#eab308",
    defaultScale: 1.0,
    baseWorldScale: 0.9,
    promptSubjectEn:
      "Pixar-style 3D animated sunny yellow city taxi sedan with black-and-white checkered racing stripes, glowing roof TAXI light box, and friendly winking windshield eyes",
    promptActionEn:
      "cruising playfully with cheerful front-wheel shimmies, blinking headlights, and smiling bumper",
  },
  car_vintage_mint: {
    id: "car_vintage_mint",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានបុរាណម៉ីន",
    descKm: "Retro បើកដំបូល · ពណ៌បៃតងម៉ីន & ក្រែម",
    accentColor: "#14b8a6",
    defaultScale: 1.0,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated retro mint-green and cream open-top convertible roadster with rounded chrome fenders, tan leather interior, twin round headlights, and charming classic windshield eyes",
    promptActionEn:
      "cruising gently with graceful bouncy poise, subtle steering sway, and bright sparkling eyes",
  },
  car_pickup_orange: {
    id: "car_pickup_orange",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានភីកអាប់ទឹកក្រូច",
    descKm: "ទឹកក្រូច · ទ្រុងក្រោយ & ភ្លើងដំបូល",
    accentColor: "#f97316",
    defaultScale: 1.02,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated rugged burnt-orange pickup truck with open cargo bed, chrome roll bar with dual roof floodlights, knobby off-road tires, and cheerful eyes",
    promptActionEn:
      "flexing tough off-road suspension with bouncy wheel hops and spirited steering turns",
  },
  car_bus_school: {
    id: "car_bus_school",
    group: "vehicle",
    category: "car",
    nameKm: "ឡានក្រុងសាលាលឿង",
    descKm: "លឿង · បង្អួចធំ & ផ្លាក STOP បត់បិទបើក",
    accentColor: "#f59e0b",
    defaultScale: 1.05,
    baseWorldScale: 0.92,
    promptSubjectEn:
      "Pixar-style 3D animated adorable rounded yellow school mini-bus with panoramic tinted windows, swinging red STOP sign arm, smiling wide front bumper, and happy windshield eyes",
    promptActionEn:
      "bouncing joyfully while flipping its red STOP sign arm and greeting warmly with flashing lights",
  },
  car_tuktuk_khmer: {
    id: "car_tuktuk_khmer",
    group: "vehicle",
    category: "car",
    nameKm: "កង់បីខ្មែរ (Tuk-Tuk)",
    descKm: "បៃតង-មាស · ដំបូលរំយោល & កង់ ៣ រស់រវើក",
    accentColor: "#10b981",
    defaultScale: 1.0,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated iconic Cambodian emerald-green and gold motorized three-wheel Tuk-Tuk with fringed awning canopy, golden trim curtains, bright round headlamp, and joyful eyes on the windshield",
    promptActionEn:
      "scooting playfully with lively three-wheel balance wobble, swinging gold canopy fringe, and cheerful blinking",
  },
  moto_scooter_mint: {
    id: "moto_scooter_mint",
    group: "vehicle",
    category: "moto",
    nameKm: "ម៉ូតូស្កូតទ័រ 3D",
    descKm: "ម៉ីន-ក្រែម · ចង្កូតបត់ កន្ត្រក់ផ្កា & កៅអីឌុប",
    accentColor: "#14b8a6",
    defaultScale: 1.0,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated retro mint-green and cream city scooter motorcycle with chrome handlebars, glowing round headlamp, front woven basket, leather dual saddle seat for driver and passenger, side mirrors, and spinning alloy wheels",
    promptActionEn:
      "cruising playfully while leaning smoothly into turns with spinning wheels, steering handlebars, glowing headlight, and gentle engine vibration",
  },
  moto_sport_red: {
    id: "moto_sport_red",
    group: "vehicle",
    category: "moto",
    nameKm: "ម៉ូតូស្ព័រក្រហម 3D",
    descKm: "ក្រហម-ខ្មៅ · ស៊ីម៉ាំងស្ព័រ & ផ្សែងទុយោ",
    accentColor: "#ef4444",
    defaultScale: 1.0,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated sleek glossy crimson red and carbon-black sport motorcycle with aerodynamic fairing, tinted visor windshield, gold front suspension forks, upturned racing exhaust pipe emitting gentle puffs, and wide alloy tires",
    promptActionEn:
      "revving energetically with bouncy suspension, leaning into sporty curves, spinning wide tires, and pulsing bright twin headlamps",
  },
  bike_city_amber: {
    id: "bike_city_amber",
    group: "vehicle",
    category: "bike",
    nameKm: "កង់ទីក្រុង 3D",
    descKm: "មាស-ក្រែម · ធាក់ឈ្នាន់បង្វិល & កន្ត្រក់ផ្កា",
    accentColor: "#f59e0b",
    defaultScale: 1.0,
    baseWorldScale: 1.0,
    promptSubjectEn:
      "Pixar-style 3D animated charming amber-gold and cream vintage city bicycle with chrome spoke wheels, spinning crankset and pedals, wicker front flower basket, brass handlebar bell, spring leather saddle, and rear passenger rack seat",
    promptActionEn:
      "gliding cheerfully as both spoke wheels and crank pedals spin in rhythm with playful handlebar steering and gentle rider balance sway",
  },
  boat_khmer_wooden: {
    id: "boat_khmer_wooden",
    group: "vehicle",
    category: "boat",
    nameKm: "ទូកឈើខ្មែរ 3D",
    descKm: "ឈើក្រហម-មាស · ច្រវាទូកពីរ & រលកទឹក",
    accentColor: "#d97706",
    defaultScale: 1.02,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated traditional Cambodian carved wooden sampan rowboat with gracefully upturned gilded prow and stern, planked teak interior benches, twin articulated wooden oars, golden lotus bow accent, and shimmering turquoise water ripples",
    promptActionEn:
      "gliding peacefully over gentle water waves with buoyant pitch and roll bobbing while both wooden oars sweep rhythmically through rippling water",
  },
  boat_speedboat_blue: {
    id: "boat_speedboat_blue",
    group: "vehicle",
    category: "boat",
    nameKm: "ទូកលឿនខៀវ 3D",
    descKm: "ខៀវ-ស · ម៉ាស៊ីនកន្ទុយ កង្ហារ & ពពុះទឹក",
    accentColor: "#0ea5e9",
    defaultScale: 1.02,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated sleek ocean-blue and crisp white modern speedboat with sculpted V-hull bow, clear wrap-around windshield, cream leather captain and passenger seats, steering wheel, stern outboard motor with spinning propeller, and foamy white wake ripples",
    promptActionEn:
      "skimming swiftly over bright ripples with spirited bow bounce, banking gently into turns, spinning stern propeller, and trailing sparkling white water spray",
  },
  plane_passenger_white: {
    id: "plane_passenger_white",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះដឹកអ្នកដំណើរ 3D",
    descKm: "ស-ខៀវ-មាស · ម៉ាស៊ីនទួរប៊ីនពីរ ទ្វារបើកបាន & ភ្លើងស្លាប",
    accentColor: "#38bdf8",
    defaultScale: 1.06,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated glossy pearl-white and royal-blue commercial passenger airliner with gold racing cheatline, swept wings with winglets, twin underwing turbofan engines with spinning blades, glowing cabin windows, red and green wingtip navigation lights, blinking tail strobe, and hinged boarding door",
    promptActionEn:
      "spools up its twin turbofan turbines, climbs gracefully into the sky with gentle wing banking, blinking navigation beacons, and soft white contrail plumes",
  },
  plane_jet_fighter: {
    id: "plane_jet_fighter",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះចម្បាំង 3D",
    descKm: "ខៀវដែក-ទឹកក្រូច · កញ្ចក់ដំបូលបើកបាន & ភ្លើងម៉ាស៊ីនក្រោយ",
    accentColor: "#f97316",
    defaultScale: 1.04,
    baseWorldScale: 0.95,
    promptSubjectEn:
      "Pixar-style 3D animated sleek metallic slate-blue supersonic fighter jet with vibrant orange squadron stripes, delta swept wings, twin angled vertical tail fins, opening tinted bubble glass canopy, wingtip guide rails, and glowing pulsing afterburner cone",
    promptActionEn:
      "fires its glowing afterburner plume, climbs swiftly with crisp sporty wing rolls, flashing wingtip strobes, and heroic jet poise",
  },
  plane_propeller_red: {
    id: "plane_propeller_red",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះស្លាបកង្ហារ 3D",
    descKm: "ក្រហម-មាស · ស្លាបពីរជាន់ កង្ហារមុខវិល & បន្ទប់បើក",
    accentColor: "#ef4444",
    defaultScale: 1.02,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated charming vintage crimson-red and gold biplane propeller aircraft with stacked upper and lower wings braced by wooden struts, spinning nose propeller with translucent blur disc, classic radial engine cowl, open leather cockpit, and retro roundels",
    promptActionEn:
      "buzzes playfully with high-speed spinning nose propeller, cheerful wing-rocking turns, and puffy white stunt smoke trail",
  },
  plane_seaplane_yellow: {
    id: "plane_seaplane_yellow",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះលើទឹក 3D",
    descKm: "លឿង-បៃតង · ពោងទឹកពីរ កង្ហារមុខ & ទ្វារបើកបាន",
    accentColor: "#eab308",
    defaultScale: 1.04,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated sunny yellow and turquoise amphibious seaplane with high wing, twin buoyant pontoon floats beneath the cabin, spinning nose propeller, opening side cabin hatch, glowing landing lamp, and shimmering water ripple halo",
    promptActionEn:
      "skims lightly off the shimmering water surface on its twin floats, spinning its nose propeller and tilting cheerfully as it takes flight",
  },
  plane_cargo_green: {
    id: "plane_cargo_green",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះដឹកទំនិញ 3D",
    descKm: "បៃតង-ប្រផេះ · ម៉ាស៊ីន ៤ & ទ្វារកន្ទុយបើកចុះឡើង",
    accentColor: "#22c55e",
    defaultScale: 1.08,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated sturdy olive-green and slate heavy cargo transport airplane with high swept wings, four spinning turboprop wing engines, tall T-tail stabilizer, blinking amber beacons, and wide articulated rear cargo ramp door",
    promptActionEn:
      "rumbles steadily with all four turboprop propellers spinning in sync, lowers and raises its rear cargo ramp when parked, and cruises with mighty calm lift",
  },
  heli_rescue_red: {
    id: "heli_rescue_red",
    group: "vehicle",
    category: "aircraft",
    nameKm: "ឧទ្ធម្ភាគចក្រសង្គ្រោះ 3D",
    descKm: "ក្រហម-ស · ស្លាបចក្រលើ-ក្រោយវិល & ភ្លើងបាញ់រក",
    accentColor: "#f43f5e",
    defaultScale: 1.05,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated bright red and crisp white rescue helicopter with rounded glass bubble cockpit, four-blade spinning main rotor, spinning tail rotor, tubular landing skids, flashing roof beacon, nose searchlight, white cross emblem, and opening side sliding door",
    promptActionEn:
      "hovers heroically with spinning main and tail rotors, pulsing red-white emergency beacons, sweeping searchlight glow, and lively forward tilt in flight",
  },
  plane_private_gold: {
    id: "plane_private_gold",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះឯកជនមាស 3D",
    descKm: "មាស-ខ្មៅ · រាងស្អាតប្រណីត & ជណ្តើរទ្វារបើកបាន",
    accentColor: "#f59e0b",
    defaultScale: 1.05,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated sleek champagne-gold and obsidian luxury private business jet with swept wings, T-tail, twin rear fuselage turbofan engines, warm glowing oval cabin windows, and opening side airstair door",
    promptActionEn:
      "glides effortlessly with silky wing banking, spinning rear turbine fans, warm window glow, and shimmering golden contrail accents",
  },
  drone_evtol_cyan: {
    id: "drone_evtol_cyan",
    group: "vehicle",
    category: "aircraft",
    nameKm: "យន្តហោះដ្រូន eVTOL 3D",
    descKm: "ស-ខៀវភ្លឺ · កង្ហារ ៤ រុំព័ទ្ធ LED & កញ្ចក់បើកឡើង",
    accentColor: "#06b6d4",
    defaultScale: 1.02,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated futuristic pearlescent white and cyan passenger eVTOL quadcopter air taxi with clear bubble pod canopy that opens upward, four shrouded spinning lift rotors ringed in glowing cyan LEDs, and sleek twin landing skids",
    promptActionEn:
      "lifts vertically with four glowing spinning shrouded rotors, hovers smoothly with sci-fi poise, and leans briskly forward as it zips through the sky",
  },
  balloon_hot_air: {
    id: "balloon_hot_air",
    group: "vehicle",
    category: "aircraft",
    nameKm: "ប៉េងប៉ោងខ្យល់ក្តៅ 3D",
    descKm: "ពណ៌ឥន្ទធនូ · កន្ត្រកត្បាញ & អណ្តាតភ្លើងឧស្ម័ន",
    accentColor: "#ec4899",
    defaultScale: 1.06,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated vibrant striped coral, gold, teal, and violet hot-air balloon with woven wicker passenger basket, tension suspension ropes, sandbags, and warm flickering amber gas burner flame inside the envelope mouth",
    promptActionEn:
      "floats serenely upward and drifts with buoyant bobbing sway while its warm golden gas burner flickers softly inside the glowing balloon canopy",
  },
  tank_battle_green: {
    id: "tank_battle_green",
    group: "vehicle",
    category: "military",
    nameKm: "រថក្រោះប្រយុទ្ធ 3D",
    descKm: "បៃតងកងទ័ព · ច្រវាក់កង់វិល ប៉មវិល ៣៦០° & កាណុងលើកចុះឡើង",
    accentColor: "#65a30d",
    defaultScale: 1.05,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated olive-green armored main battle tank with articulated rubber-padded caterpillar treads, rotating sloped turret, elevating rifled cannon barrel with muzzle brake, commander hatch, armored side skirts, whip antenna, and glowing amber beacon",
    promptActionEn:
      "rumbles steadily forward on rolling treads while sweeping its heavy turret left and right, elevating the main cannon with a crisp recoil bounce and flashing tactical beacon",
  },
  apc_armored_olive: {
    id: "apc_armored_olive",
    group: "vehicle",
    category: "military",
    nameKm: "រថពាសដែក 3D",
    descKm: "បៃតងប្រផេះ · កង់ ៨ រ៉ឺម៉កក្រោយបើក & ប៉មដំបូលបង្វិល",
    accentColor: "#84cc16",
    defaultScale: 1.04,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated chunky eight-wheel armored personnel carrier (APC) with sloped desert-olive steel armor plates, eight off-road tires, remote roof autocannon turret, lowering rear troop ramp door, armored vision slits, and amber rooftop strobe",
    promptActionEn:
      "cruises robustly over rough ground with bouncy eight-wheel suspension, scanning its roof turret smartly and flashing its tactical beacon",
  },
  jeep_military_4x4: {
    id: "jeep_military_4x4",
    group: "vehicle",
    category: "military",
    nameKm: "រថយន្តយោធា 4x4 3D",
    descKm: "បៃតងតាក់ទិក · ដំបូលបើក កង់ធំ & កាំភ្លើងដំបូលបង្វិល",
    accentColor: "#4d7c0f",
    defaultScale: 1.0,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated rugged olive-drab 4x4 tactical military reconnaissance jeep with open rollbar cage, chunky spare tire, folding windshield, roof-mounted swiveling turret prop, front brush guard, jerry can, and bright round headlights",
    promptActionEn:
      "bounces briskly on rugged 4x4 springs with steering front wheels, glowing round headlights, and a swiveling roof scout turret",
  },
  artillery_howitzer: {
    id: "artillery_howitzer",
    group: "vehicle",
    category: "military",
    nameKm: "កាំភ្លើងធំហូវីតស័រ 3D",
    descKm: "ខ្សាច់-បៃតង · កាណុងវែងលើកខ្ពស់ & ច្រវាក់កង់ធំ",
    accentColor: "#ca8a04",
    defaultScale: 1.06,
    baseWorldScale: 0.95,
    promptSubjectEn:
      "Pixar-style 3D animated desert-olive self-propelled howitzer artillery vehicle on heavy tracked chassis with tall armored rear casemate turret, extra-long elevating barrel with hydraulic recoil recuperator, rear stabilizer spades, and flashing amber warning light",
    promptActionEn:
      "locks its heavy hull steady, smoothly elevates its long artillery barrel toward the sky, and performs a rhythmic recoil pulse with glowing muzzle spark",
  },
  missile_launcher_truck: {
    id: "missile_launcher_truck",
    group: "vehicle",
    category: "military",
    nameKm: "រថយន្តបាញ់មីស៊ីល 3D",
    descKm: "បៃតង-ទឹកក្រូច · ប្រអប់មីស៊ីល ៤ គ្រាប់លើកបាញ់ & ភ្លើងសញ្ញា",
    accentColor: "#ea580c",
    defaultScale: 1.06,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated heavy 6x6 tactical military rocket launcher truck with armored cab, elevating quad-tube missile launch pod showing bright white-and-orange rocket nose cones, rear blast deflector vents, and blinking warning beacons",
    promptActionEn:
      "raises its quad-tube launcher pod skyward, pulses warm exhaust glow from the rear launch vents, and blinks red-and-amber tactical readiness strobes",
  },
  radar_defense_truck: {
    id: "radar_defense_truck",
    group: "vehicle",
    category: "military",
    nameKm: "រថយន្តរ៉ាដាការពារអាកាស 3D",
    descKm: "ប្រផេះ-បៃតង · ចានរ៉ាដាវិល ៣៦០° & ភ្លើងស្កេនពណ៌បៃតង",
    accentColor: "#10b981",
    defaultScale: 1.05,
    baseWorldScale: 0.94,
    promptSubjectEn:
      "Pixar-style 3D animated 6x6 mobile air-defense radar command truck with armored shelter cabin, continuously rotating parabolic phased-array radar dish featuring glowing emerald scan bar, twin side defense interceptor tubes, and tall aviation beacon mast",
    promptActionEn:
      "spins its large radar dish continuously 360 degrees with a bright emerald sweep glow while monitoring the sky and flashing aviation strobes",
  },
  patrol_gunboat_navy: {
    id: "patrol_gunboat_navy",
    group: "vehicle",
    category: "military",
    nameKm: "នាវាចម្បាំងល្បាត 3D",
    descKm: "ប្រផេះទ័ពជើងទឹក · រលកទឹក ប៉មក្បាលនាវា & រ៉ាដាវិល",
    accentColor: "#475569",
    defaultScale: 1.08,
    baseWorldScale: 0.96,
    promptSubjectEn:
      "Pixar-style 3D animated sleek navy-gray naval patrol gunboat with stepped armored command bridge, tinted panoramic windows, rotating bow deck cannon turret, spinning roof radar crossbar, twin aft exhaust stacks, and shimmering water ripple wake",
    promptActionEn:
      "bobs smoothly on gentle ocean waves while spinning its bridge radar bar, sweeping the bow turret, and trailing white foamy wake spray",
  },
  mech_walker_armor: {
    id: "mech_walker_armor",
    group: "vehicle",
    category: "military",
    nameKm: "មនុស្សយន្តពាសដែក 3D",
    descKm: "ប្រផេះ-មាស · ជើងដើរ កាប៊ីនកញ្ចក់បើកឡើង & កាំភ្លើងដៃ",
    accentColor: "#0ea5e9",
    defaultScale: 1.04,
    baseWorldScale: 0.98,
    promptSubjectEn:
      "Pixar-style 3D animated heroic bipedal armored tactical mech walker with chunky articulated mechanical legs, opening cyan-tinted bubble cockpit visor canopy, wide shoulder micro-missile pods, twin arm rotary autocannons, and glowing jump-jet thruster pack",
    promptActionEn:
      "strides heavily with articulated leg sway, rotates its armored torso, flashes cyan cockpit optics, and pulses bright thruster flames from its backpack",
  },
};

export function isStory3DVehicleCharacterId(
  id: string
): id is Story3DVehicleCharacterId {
  return id in STORY3D_VEHICLE_CATALOG;
}

export function getVehicleCategory(id: Story3DVehicleCharacterId): Story3DVehicleCategory {
  return STORY3D_VEHICLE_CATALOG[id].category;
}

export function isAircraftVehicleId(id: string): id is Story3DVehicleCharacterId {
  return isStory3DVehicleCharacterId(id) && STORY3D_VEHICLE_CATALOG[id].category === "aircraft";
}

export function isMilitaryVehicleId(id: string): id is Story3DVehicleCharacterId {
  return isStory3DVehicleCharacterId(id) && STORY3D_VEHICLE_CATALOG[id].category === "military";
}

export function isOpenAirRideVehicle(id: Story3DVehicleCharacterId): boolean {
  const cat = STORY3D_VEHICLE_CATALOG[id].category;
  return (
    cat === "moto" ||
    cat === "bike" ||
    cat === "boat" ||
    id === "balloon_hot_air" ||
    id === "jeep_military_4x4" ||
    id === "patrol_gunboat_navy"
  );
}

export interface VehiclePose {
  /** Forward/back gentle cruise offset along local Z */
  forwardOffset: number;
  /** Suspension vertical bounce (meters) */
  bodyYOffset: number;
  /** Pitch forward (positive = nose dive / bow) / backward (negative = wheelie) */
  bodyPitchX: number;
  /** Roll side-to-side (suspension lean during dance/turn) */
  bodyRollZ: number;
  /** Chassis yaw wiggle */
  bodyYawY: number;
  /** Squash & stretch for lively hops */
  squashX: number;
  squashY: number;
  /** Cumulative wheel spin angle (radians) */
  wheelSpinX: number;
  /** Front wheel steering angle (radians) */
  steerY: number;
  /** Windshield eye blink scale (1 open .. 0.08 closed) */
  eyeScaleY: number;
  /** Eye horizontal dart offset */
  eyeLookX: number;
  /** Expressive bumper mouth open (0..1) */
  mouthOpen: number;
  /** Headlight glow intensity (0.2..2.0) */
  headlightGlow: number;
  /** Left headlight wink intensity multiplier (0.2..1.4) */
  leftWink: number;
  /** Alternating emergency roof light phase (-1 blue, 0 off/dim, +1 red) */
  sirenPhase: number;
  /** Roof rescue ladder pitch (Fire Truck) */
  ladderPitchX: number;
  /** Swinging STOP sign arm angle (School Bus) */
  stopArmYawY: number;
  /** Secondary accessory sway (Tuk-Tuk canopy curtains, exhaust puffs) */
  accessorySway: number;
  /** Exhaust puff pulse scale (0..1) */
  exhaustPulse: number;
}

/**
 * Pure deterministic vehicle animation solver supporting all Story3D actions, emotions, and lip-sync speaking.
 */
export function computeVehiclePoseAtTime(
  id: Story3DVehicleCharacterId,
  action: string,
  emotion: string,
  isSpeaking: boolean,
  timeSec: number,
  _durationSec: number,
  phaseOffset = 0
): VehiclePose {
  const t = timeSec + phaseOffset;
  const category = getVehicleCategory(id);

  // Natural periodic windshield blink
  const blinkWave = Math.sin(t * 0.92 + Math.sin(t * 0.31) * 1.4);
  let eyeScaleY = blinkWave > 0.96 ? 0.1 : 1.0;
  let eyeLookX = Math.sin(t * 0.85) * 0.032;

  // Emotion adjustments across all 37 emotions
  const normEmotion = normalizeDollEmotion(emotion);
  const emoMeta = DOLL_EMOTION_CATALOG[normEmotion];
  const isExcited =
    emoMeta.group === "positive" ||
    normEmotion === "surprised" ||
    normEmotion === "impatient_eager";
  const isSad =
    normEmotion === "sad" ||
    normEmotion === "hopeless" ||
    normEmotion === "lonely" ||
    normEmotion === "disappointed" ||
    normEmotion === "bored" ||
    normEmotion === "exhausted_tired" ||
    normEmotion === "regretful" ||
    normEmotion === "guilty";
  const isAngry =
    normEmotion === "angry" ||
    normEmotion === "hate_resentful" ||
    normEmotion === "stressed" ||
    normEmotion === "determined" ||
    normEmotion === "jealous_envious";
  const isShocked =
    normEmotion === "surprised" ||
    normEmotion === "shocked" ||
    normEmotion === "scared_fearful";

  if (isSad) {
    eyeScaleY = Math.min(eyeScaleY, 0.68);
  } else if (isShocked) {
    eyeScaleY = Math.min(1.26, eyeScaleY * 1.2);
  } else if (normEmotion === "shy_bashful" || normEmotion === "embarrassed") {
    eyeScaleY = Math.min(eyeScaleY, 0.85);
    eyeLookX += 0.015;
  }

  let forwardOffset = 0;
  let bodyYOffset = Math.sin(t * 9.5) * 0.008; // gentle engine purr
  let bodyPitchX = Math.sin(t * 4.75) * 0.012;
  let bodyRollZ = Math.sin(t * 2.1) * 0.015;
  let bodyYawY = 0;
  let squashX = 1.0;
  let squashY = 1.0;
  let wheelSpinX = 0;
  let steerY = Math.sin(t * 0.9) * 0.08;
  let mouthOpen = isSpeaking ? Math.max(0.08, Math.abs(Math.sin(t * 14.5)) * 0.92) : 0;
  let headlightGlow = isAngry ? 1.55 : isExcited ? 1.25 : 0.85;
  let leftWink = 1.0;
  let sirenPhase = Math.sin(t * 9.2);
  let ladderPitchX = -0.1 + Math.sin(t * 1.6) * 0.08;
  let stopArmYawY = 0;
  let accessorySway = Math.sin(t * 3.4) * 0.12;
  let exhaustPulse = Math.max(0, Math.sin(t * 8.2));

  switch (action) {
    case "walk":
    case "walk_drink":
    case "kite_run":
    case "alert_flee": {
      forwardOffset = Math.sin(t * 1.1) * 0.34;
      const speed = action === "alert_flee" ? 9.5 : 5.4;
      wheelSpinX = t * speed;
      steerY = Math.sin(t * 1.45) * 0.22;
      bodyYOffset = Math.abs(Math.sin(t * 6.5)) * 0.042;
      bodyPitchX = Math.sin(t * 3.25) * 0.032;
      bodyRollZ = -steerY * 0.28;
      exhaustPulse = Math.max(0, Math.sin(t * 13.5));
      headlightGlow = 1.2;
      accessorySway = Math.sin(t * 6.8) * 0.24;
      break;
    }
    case "wave": {
      // Friendly headlight wink + front-wheel shimmy + hood bounce!
      steerY = Math.sin(t * 7.8) * 0.36;
      bodyYOffset = Math.abs(Math.sin(t * 5.2)) * 0.068;
      bodyPitchX = -Math.sin(t * 5.2) * 0.085;
      bodyRollZ = Math.sin(t * 3.9) * 0.075;
      leftWink = Math.sin(t * 4.5) > 0.35 ? 0.15 : 1.35;
      stopArmYawY = Math.PI * 0.45 * (0.5 + 0.5 * Math.sin(t * 5.0));
      headlightGlow = 1.3;
      wheelSpinX = Math.sin(t * 2.5) * 0.35;
      break;
    }
    case "dance":
    case "play_fight": {
      // Joyful lowrider bounce + rhythmic side lean!
      const hop = Math.abs(Math.sin(t * 5.8));
      bodyYOffset = hop * 0.14;
      bodyRollZ = Math.sin(t * 2.9) * 0.14;
      bodyPitchX = Math.sin(t * 5.8) * 0.095;
      bodyYawY = Math.sin(t * 1.45) * 0.16;
      squashY = 0.92 + hop * 0.14;
      squashX = 1 / Math.sqrt(squashY);
      steerY = Math.sin(t * 5.8) * 0.28;
      wheelSpinX = Math.sin(t * 3.4) * 1.1;
      ladderPitchX = -0.35 + Math.sin(t * 3.2) * 0.22;
      stopArmYawY = Math.PI * 0.48 * (0.5 + 0.5 * Math.sin(t * 6.0));
      headlightGlow = 1.05 + hop * 0.65;
      sirenPhase = Math.sin(t * 12.5);
      accessorySway = Math.sin(t * 7.6) * 0.32;
      break;
    }
    case "cheer_hop": {
      // Energetic wheelie jump with spring landing squash!
      const cycle = (t * 1.35) % 1;
      const inAir = cycle < 0.58;
      const airT = inAir ? cycle / 0.58 : 0;
      const arc = inAir ? Math.sin(airT * Math.PI) : 0;
      bodyYOffset = arc * 0.36;
      bodyPitchX = inAir ? -arc * 0.22 : Math.sin((cycle - 0.58) * Math.PI * 2.4) * 0.06;
      squashY = inAir ? 1.0 + arc * 0.12 : 0.86 + ((cycle - 0.58) / 0.42) * 0.14;
      squashX = 1 / Math.sqrt(squashY);
      wheelSpinX = t * 6.4;
      headlightGlow = 1.45;
      mouthOpen = Math.max(mouthOpen, 0.45 + arc * 0.4);
      ladderPitchX = -0.45 - arc * 0.16;
      exhaustPulse = inAir ? 1.0 : 0.35;
      break;
    }
    case "bow":
    case "sampeah_rest": {
      // Polite braking nose-dive bow!
      const bowAmt = 0.5 + 0.5 * Math.sin(t * 2.2);
      bodyPitchX = 0.16 * bowAmt;
      bodyYOffset = -0.02 * bowAmt;
      eyeScaleY = bowAmt > 0.65 ? 0.16 : eyeScaleY;
      headlightGlow = 0.72 + (1 - bowAmt) * 0.4;
      stopArmYawY = Math.PI * 0.25 * bowAmt;
      break;
    }
    case "talk": {
      // Expressive conversation nods + steering gestures
      bodyPitchX = Math.sin(t * 4.2) * 0.055;
      bodyRollZ = Math.sin(t * 2.6) * 0.045;
      bodyYOffset = Math.abs(Math.sin(t * 4.2)) * 0.032;
      steerY = Math.sin(t * 3.1) * 0.24;
      mouthOpen = Math.max(0.18, Math.abs(Math.sin(t * 13.8)) * 0.95);
      eyeLookX = Math.sin(t * 2.4) * 0.048;
      break;
    }
    default: {
      if (isSad) {
        bodyPitchX = 0.06;
        bodyYOffset = Math.sin(t * 3.0) * 0.005;
        headlightGlow = 0.45;
      } else if (isExcited) {
        bodyYOffset = Math.abs(Math.sin(t * 5.0)) * 0.035;
        steerY = Math.sin(t * 3.0) * 0.14;
      }
      break;
    }
  }

  // Vehicle-category tuning so motorcycles lean, bicycles pedal, and boats glide/row on waves
  if (category === "boat") {
    const waveSpeed = action === "walk" || action === "alert_flee" ? 3.8 : 2.1;
    bodyYOffset += Math.sin(t * waveSpeed) * 0.048 + 0.035;
    bodyPitchX += Math.sin(t * waveSpeed * 0.85 + 0.8) * 0.055;
    bodyRollZ += Math.cos(t * waveSpeed * 0.65) * 0.075;
    accessorySway = Math.sin(t * (id === "boat_khmer_wooden" ? 3.6 : 5.2)) * 0.65; // Oar sweep angle
    wheelSpinX = t * (id === "boat_speedboat_blue" ? 16 : 0); // Outboard propeller spin
    exhaustPulse = Math.max(0.2, 0.55 + 0.45 * Math.sin(t * 9.5)); // Wake spray foam
  } else if (category === "bike") {
    const pedalRate =
      action === "walk" || action === "alert_flee" || action === "kite_run"
        ? 5.6
        : action === "dance" || action === "cheer_hop"
          ? 4.4
          : 2.3;
    wheelSpinX = Math.max(wheelSpinX, t * pedalRate);
    bodyRollZ += Math.sin(t * pedalRate * 0.5) * 0.055;
    bodyYOffset += Math.abs(Math.sin(t * pedalRate)) * 0.018;
  } else if (category === "moto") {
    bodyRollZ += -steerY * 0.45;
    if (action === "walk" || action === "alert_flee") {
      wheelSpinX = Math.max(wheelSpinX, t * 7.8);
      bodyPitchX -= 0.025;
    } else if (action === "idle") {
      bodyYOffset = Math.sin(t * 14.0) * 0.008;
      bodyRollZ += Math.sin(t * 1.9) * 0.022;
    }
  } else if (category === "aircraft") {
    const isBalloon = id === "balloon_hot_air";
    const isVTOL = id === "heli_rescue_red" || id === "drone_evtol_cyan";
    const isJet = id === "plane_jet_fighter" || id === "plane_private_gold";
    const isAirborneAction =
      action === "soar_glide" ||
      action === "walk_center" ||
      action === "walk" ||
      action === "walk_drink" ||
      action === "kite_run" ||
      action === "alert_flee" ||
      action === "drive_forward" ||
      action === "dance" ||
      action === "play_fight" ||
      action === "cheer_hop";
    const rotorIdleSpeed = isBalloon ? 0 : isJet ? 9.5 : 8.5;
    const rotorFlightSpeed = isBalloon ? 0 : isJet ? 36.0 : isVTOL ? 28.0 : 32.0;

    if (isBalloon) {
      // Hot-air balloon always feels buoyant and alive; rises higher when flying!
      const cruiseAlt = isAirborneAction ? 1.55 : action === "wave" || action === "talk" ? 0.58 : 0.34;
      bodyYOffset = cruiseAlt + Math.sin(t * 1.45) * 0.14;
      bodyPitchX = Math.sin(t * 0.92) * 0.035;
      bodyRollZ = Math.cos(t * 0.78) * 0.048;
      bodyYawY = Math.sin(t * 0.45) * 0.14;
      forwardOffset = isAirborneAction ? Math.sin(t * 0.75) * 0.42 : 0;
      wheelSpinX = t * 0.4;
      exhaustPulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 5.2 + Math.sin(t * 13.1) * 0.6)); // burner flame flicker
      sirenPhase = Math.sin(t * 4.2);
      headlightGlow = 0.9 + exhaustPulse * 0.85;
      accessorySway = Math.sin(t * 2.1) * 0.18;
    } else if (isAirborneAction) {
      const targetAlt =
        action === "cheer_hop"
          ? 1.45 + Math.abs(Math.sin(t * 3.1)) * 0.55
          : action === "dance" || action === "play_fight"
            ? 1.15 + Math.sin(t * 3.2) * 0.24
            : isJet
              ? 1.42
              : isVTOL
                ? 1.32
                : 1.25;
      const bankOsc = Math.sin(t * (isJet ? 1.9 : 1.35));
      forwardOffset =
        action === "dance" || action === "play_fight"
          ? Math.sin(t * 1.8) * 0.38
          : Math.sin(t * 1.1) * 0.52;
      bodyYOffset = targetAlt + Math.sin(t * 2.2) * 0.12;
      bodyRollZ =
        action === "dance" || action === "play_fight"
          ? bankOsc * 0.34
          : -bankOsc * (isJet ? 0.28 : 0.18);
      bodyPitchX = isVTOL
        ? 0.09 + Math.sin(t * 2.1) * 0.045
        : -0.065 + Math.cos(t * 1.7) * 0.05;
      bodyYawY = bankOsc * (isJet ? 0.22 : 0.14);
      wheelSpinX = t * rotorFlightSpeed;
      steerY = bankOsc * 0.25;
      exhaustPulse = 0.72 + 0.28 * Math.sin(t * 18.0);
      headlightGlow = 1.65;
      sirenPhase = Math.sin(t * 11.5);
      accessorySway = Math.sin(t * 14.0) * 0.35;
    } else if (action === "wave") {
      // Friendly wing-rock greeting with flashing landing lights!
      const rock = Math.sin(t * 4.4);
      bodyYOffset = (isVTOL ? 0.42 : 0.18) + Math.abs(rock) * 0.08;
      bodyRollZ = rock * 0.22;
      bodyPitchX = -0.04 + Math.sin(t * 2.6) * 0.04;
      wheelSpinX = t * (rotorIdleSpeed * 1.8);
      leftWink = Math.sin(t * 5.2) > 0.2 ? 0.2 : 1.7;
      headlightGlow = 1.5;
      exhaustPulse = 0.42 + 0.25 * Math.abs(rock);
      sirenPhase = Math.sin(t * 9.0);
    } else if (action === "bow" || action === "sampeah_rest") {
      const bowAmt = 0.5 + 0.5 * Math.sin(t * 2.2);
      bodyYOffset = 0.03 * (1 - bowAmt);
      bodyPitchX = 0.12 * bowAmt;
      bodyRollZ = 0;
      wheelSpinX = t * rotorIdleSpeed * 0.65;
      headlightGlow = 0.7 + (1 - bowAmt) * 0.5;
      exhaustPulse = 0.15;
    } else if (action === "talk") {
      bodyYOffset = (isVTOL ? 0.26 : 0.08) + Math.abs(Math.sin(t * 3.8)) * 0.04;
      bodyPitchX = Math.sin(t * 4.2) * 0.05;
      bodyRollZ = Math.sin(t * 2.5) * 0.06;
      wheelSpinX = t * rotorIdleSpeed * 1.35;
      exhaustPulse = 0.38 + 0.22 * Math.abs(Math.sin(t * 8.0));
      headlightGlow = 1.25;
      mouthOpen = Math.max(0.18, Math.abs(Math.sin(t * 13.8)) * 0.85);
    } else {
      // Parked & alive: gently idling rotors/props, blinking nav lights, warm engine purr
      bodyYOffset = Math.sin(t * 8.2) * 0.006;
      bodyPitchX = Math.sin(t * 3.6) * 0.008;
      bodyRollZ = Math.sin(t * 1.8) * 0.012;
      wheelSpinX = t * rotorIdleSpeed;
      exhaustPulse = isJet ? 0.22 + 0.12 * Math.sin(t * 10.0) : 0.12;
      headlightGlow = 0.85 + 0.25 * Math.max(0, Math.sin(t * 3.4));
      sirenPhase = Math.sin(t * 6.5);
    }
  } else if (category === "military") {
    const isGunboat = id === "patrol_gunboat_navy";
    const isMech = id === "mech_walker_armor";
    const isRadar = id === "radar_defense_truck";
    const isHowitzer = id === "artillery_howitzer";
    const isMissile = id === "missile_launcher_truck";
    const isDriveAction =
      action === "walk" ||
      action === "walk_center" ||
      action === "walk_drink" ||
      action === "kite_run" ||
      action === "alert_flee" ||
      action === "drive_forward" ||
      action === "soar_glide";
    const isCombatPulse =
      action === "play_fight" ||
      action === "cheer_hop" ||
      action === "dance";

    if (isGunboat) {
      const waveRate = isDriveAction ? 3.4 : 2.0;
      bodyYOffset = Math.sin(t * waveRate) * 0.055 + 0.04;
      bodyPitchX = Math.sin(t * waveRate * 0.85 + 0.6) * 0.055;
      bodyRollZ = Math.cos(t * waveRate * 0.7) * 0.068;
      forwardOffset = isDriveAction ? Math.sin(t * 1.15) * 0.36 : 0;
      wheelSpinX = t * (isDriveAction ? 14.0 : 5.5); // radar bar & rear propeller spin
      stopArmYawY = Math.sin(t * 0.9) * 0.65; // bow deck turret sweep
      ladderPitchX = -0.18 + Math.sin(t * 1.6) * 0.12;
      exhaustPulse = isCombatPulse ? 0.95 * Math.max(0, Math.sin(t * 12)) : 0.35 + 0.25 * Math.sin(t * 8);
      sirenPhase = Math.sin(t * 8.0);
    } else if (isMech) {
      const strideRate = isDriveAction ? 5.6 : isCombatPulse ? 7.0 : 2.0;
      const stride = Math.sin(t * strideRate);
      bodyYOffset = isDriveAction
        ? Math.abs(stride) * 0.09
        : action === "cheer_hop"
          ? Math.max(0, Math.sin(t * 3.8)) * 0.42
          : Math.sin(t * 2.8) * 0.025;
      bodyPitchX = isDriveAction ? 0.08 + Math.sin(t * strideRate * 2) * 0.03 : Math.sin(t * 1.6) * 0.03;
      bodyRollZ = isDriveAction ? stride * 0.08 : Math.sin(t * 1.4) * 0.025;
      stopArmYawY = Math.sin(t * 1.15) * (isCombatPulse ? 0.52 : 0.28); // torso swivel
      accessorySway = isDriveAction ? stride * 0.52 : isCombatPulse ? stride * 0.32 : Math.sin(t * 1.8) * 0.08; // articulated leg swing
      ladderPitchX = isCombatPulse ? -0.22 + Math.sin(t * 9.0) * 0.12 : -0.06 + Math.sin(t * 2.0) * 0.08; // arm cannon recoil
      wheelSpinX = t * (isCombatPulse ? 18.0 : 8.0); // gatling barrel spin
      exhaustPulse = isCombatPulse || action === "cheer_hop" ? 0.78 + 0.22 * Math.sin(t * 20) : 0.28; // jump-jet glow
      headlightGlow = isCombatPulse ? 1.8 : 1.25;
      sirenPhase = Math.sin(t * 9.5);
    } else {
      // Tracked tanks, howitzer, APC, jeep, missile truck, radar truck
      const speedMult = action === "alert_flee" ? 8.2 : isDriveAction ? 5.2 : 0;
      forwardOffset = isDriveAction ? Math.sin(t * 1.05) * 0.34 : 0;
      wheelSpinX = isRadar ? t * 2.8 : t * (speedMult || 0.35);
      bodyYOffset = isDriveAction
        ? Math.abs(Math.sin(t * 8.0)) * 0.038
        : Math.sin(t * 11.0) * 0.009; // heavy diesel idle rumble
      const recoilCycle = isCombatPulse ? Math.max(0, Math.sin(t * 5.2)) : 0;
      const recoilKick = recoilCycle > 0.88 ? (recoilCycle - 0.88) / 0.12 : 0;
      bodyPitchX = (isDriveAction ? Math.sin(t * 4.0) * 0.025 : 0) - recoilKick * 0.09;
      bodyRollZ = isDriveAction ? -steerY * 0.2 : Math.sin(t * 1.9) * 0.012;
      stopArmYawY =
        action === "wave"
          ? Math.sin(t * 3.8) * 0.65
          : isRadar
            ? t * 1.8
            : Math.sin(t * 0.85) * (isHowitzer ? 0.32 : 0.58);
      ladderPitchX = isHowitzer
        ? -0.58 + Math.sin(t * 1.1) * 0.18 + recoilKick * 0.14
        : isMissile
          ? -0.62 + Math.sin(t * 1.0) * 0.14 + recoilKick * 0.12
          : -0.14 + Math.sin(t * 1.5) * 0.12 + recoilKick * 0.16;
      exhaustPulse =
        recoilKick > 0.1
          ? 0.95
          : isCombatPulse
            ? 0.55 + 0.35 * Math.abs(Math.sin(t * 10))
            : isDriveAction
              ? 0.42 + 0.22 * Math.sin(t * 12)
              : 0.14;
      headlightGlow = isCombatPulse ? 1.85 : isRadar ? 1.35 : isDriveAction ? 1.25 : 0.9;
      sirenPhase = Math.sin(t * (isCombatPulse ? 14.0 : 6.2));
      accessorySway = Math.sin(t * (isDriveAction ? 9.5 : 3.2)) * (isDriveAction ? 0.26 : 0.1);
    }
  }

  return {
    forwardOffset,
    bodyYOffset,
    bodyPitchX,
    bodyRollZ,
    bodyYawY,
    squashX,
    squashY,
    wheelSpinX,
    steerY,
    eyeScaleY,
    eyeLookX,
    mouthOpen,
    headlightGlow,
    leftWink,
    sirenPhase,
    ladderPitchX,
    stopArmYawY,
    accessorySway,
    exhaustPulse,
  };
}
