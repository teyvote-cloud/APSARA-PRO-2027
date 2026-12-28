import React, { useState } from "react";
import {
  Apple,
  Car,
  Copy,
  Crosshair,
  DoorClosed,
  DoorOpen,
  Droplets,
  Fence,
  Flame,
  Footprints,
  Hammer,
  Hand,
  Home,
  Infinity as InfinityIcon,
  Landmark,
  Layers,
  Lock,
  Monitor,
  Music,
  PawPrint,
  PencilRuler,
  Plane,
  Plus,
  RefreshCw,
  RotateCcw,
  RotateCw,
  Route,
  Search,
  Shield,
  ShoppingBag,
  Smartphone,
  Sprout,
  Store,
  Tablet,
  Tractor,
  Trash2,
  Trees,
  Tv,
  Unlock,
  Utensils,
  UtensilsCrossed,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import {
  PROP_POS_LIMIT,
  PROP_SCALE_MAX,
  PROP_SCALE_MIN,
  PROP_Y_MAX,
  PROP_Y_MIN,
  STORY3D_PROP_CATEGORIES,
  STORY3D_PROP_CATEGORY_META,
  STORY3D_SCENE_PROP_CATALOG,
  STORY3D_SCENE_PROP_TYPES,
  countLockedSceneProps,
  getDiningSpec,
  getElectronicsSubgroup,
  getFruitTreeSpec,
  getHouseSpec,
  getMeatSpec,
  getScenePropsByCategory,
  getShopSpec,
  hasDoorPropType,
  isConstructionPropType,
  isDiningPropType,
  isFarmPropType,
  isFirePropType,
  isFruitTreePropType,
  isGateDoorPropType,
  isHousePropType,
  isKhmerMusicPropType,
  isMeatPropType,
  isPetPropType,
  isShopPropType,
  isWaterPropType,
  isWeaponPropType,
  normalizePropRotationDeg,
  type ElectronicsDeviceSubgroup,
  type Story3DSceneProp,
  type Story3DScenePropCategory,
  type Story3DScenePropType,
} from "../utils/story3dSceneProps";
import {
  STORY3D_WILDLIFE_CATALOG,
  STORY3D_WILDLIFE_IDS,
  type Story3DCharacterId,
} from "../utils/story3dWildlife";
import {
  STORY3D_AIRCRAFT_IDS,
  STORY3D_CAR_IDS,
  STORY3D_MILITARY_IDS,
  STORY3D_RIDE_IDS,
  STORY3D_VEHICLE_CATALOG,
  STORY3D_VEHICLE_IDS,
} from "../utils/story3dVehicles";
import {
  matchesVehicleSearch,
  matchesWildlifeSearch,
} from "../utils/characterCountryFilter";

interface Story3DPropsPanelProps {
  propsList: readonly Story3DSceneProp[];
  selectedPropId: string | null;
  onSelectProp: (propId: string | null) => void;
  onAddProp: (propType: Story3DScenePropType) => void;
  onDuplicateProp: (propId: string) => void;
  onUpdateProp: (propId: string, patch: Partial<Omit<Story3DSceneProp, "id" | "propType">>) => void;
  onRemoveProp: (propId: string) => void;
  onClearProps: () => void;
  onToggleLockAllProps?: () => void;
  onPickFruit?: (propId: string) => void;
  onRegrowFruit?: (propId: string) => void;
  onBuyAtShop?: (propId: string) => void;
  onSellAtShop?: (propId: string) => void;
  onVisitHouse?: (propId: string) => void;
  onCookMeat?: (propId: string) => void;
  onRestockMeat?: (propId: string) => void;
  onDineProp?: (propId: string) => void;
  onRestockDining?: (propId: string) => void;
  activeSceneMissingCount?: number;
  totalProjectMissingCount?: number;
  scenesWithMissingCount?: number;
  onAutoPlaceSceneMissing?: () => void;
  onAutoPlaceAllScenesMissing?: () => void;
  onAddEntity?: (characterId: Story3DCharacterId) => void;
  onOpenFenceDraw?: () => void;
  onAddKhmerMusicEnsemble?: () => void;
}

function CategoryIcon({ category, className = "w-3 h-3 shrink-0" }: { category: Story3DScenePropCategory; className?: string }) {
  switch (category) {
    case "road":
      return <Route className={className} />;
    case "bridge":
      return <Landmark className={className} />;
    case "house":
      return <Home className={className} />;
    case "fence":
      return <Fence className={className} />;
    case "shop":
      return <Store className={className} />;
    case "tree":
      return <Trees className={className} />;
    case "fruit_tree":
      return <Apple className={className} />;
    case "plant":
      return <Sprout className={className} />;
    case "kitchen":
      return <UtensilsCrossed className={className} />;
    case "meat":
      return <Flame className={className} />;
    case "dining":
      return <Utensils className={className} />;
    case "electronics":
      return <Smartphone className={className} />;
    case "weapons":
      return <Crosshair className={className} />;
    case "fire":
      return <Flame className={className} />;
    case "water":
      return <Droplets className={className} />;
    case "farm":
      return <Tractor className={className} />;
    case "construction":
      return <Hammer className={className} />;
    case "pets":
      return <PawPrint className={className} />;
    case "khmer_music":
      return <Music className={className} />;
  }
}

function PropItemIcon({ propType, category, className = "w-3 h-3 shrink-0 opacity-90" }: { propType: Story3DScenePropType; category: Story3DScenePropCategory; className?: string }) {
  if (category === "electronics") {
    const sub = getElectronicsSubgroup(propType);
    if (sub === "phone") return <Smartphone className={className} />;
    if (sub === "pc") return <Monitor className={className} />;
    if (sub === "tv") return <Tv className={className} />;
    if (sub === "tablet") return <Tablet className={className} />;
  }
  return <CategoryIcon category={category} className={className} />;
}

export const Story3DPropsPanel: React.FC<Story3DPropsPanelProps> = ({
  propsList,
  selectedPropId,
  onSelectProp,
  onAddProp,
  onDuplicateProp,
  onUpdateProp,
  onRemoveProp,
  onClearProps,
  onToggleLockAllProps,
  onPickFruit,
  onRegrowFruit,
  onBuyAtShop,
  onSellAtShop,
  onVisitHouse,
  onCookMeat,
  onRestockMeat,
  onDineProp,
  onRestockDining,
  activeSceneMissingCount = 0,
  totalProjectMissingCount = 0,
  scenesWithMissingCount = 0,
  onAutoPlaceSceneMissing,
  onAutoPlaceAllScenesMissing,
  onAddEntity,
  onOpenFenceDraw,
  onAddKhmerMusicEnsemble,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<
    Story3DScenePropCategory | "all" | "wildlife" | "vehicles" | "aircraft" | "military"
  >("all");
  const [electronicsSubFilter, setElectronicsSubFilter] = useState<
    "all" | ElectronicsDeviceSubgroup
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isPropCategory =
    categoryFilter !== "wildlife" &&
    categoryFilter !== "vehicles" &&
    categoryFilter !== "aircraft" &&
    categoryFilter !== "military";
  const categoryTypes = isPropCategory
    ? getScenePropsByCategory(categoryFilter)
    : [];
  const subFilteredTypes =
    categoryFilter === "electronics" && electronicsSubFilter !== "all"
      ? categoryTypes.filter((t) => getElectronicsSubgroup(t) === electronicsSubFilter)
      : categoryTypes;
  const visibleTypes = isPropCategory
    ? normalizedQuery
      ? subFilteredTypes.filter((type) => {
          const meta = STORY3D_SCENE_PROP_CATALOG[type];
          return (
            meta.nameKm.toLowerCase().includes(normalizedQuery) ||
            meta.type.toLowerCase().includes(normalizedQuery) ||
            meta.promptEn.toLowerCase().includes(normalizedQuery)
          );
        })
      : subFilteredTypes
    : [];
  const visibleWildlife =
    onAddEntity &&
    (categoryFilter === "wildlife" ||
      (categoryFilter === "all" && normalizedQuery.length > 0))
      ? STORY3D_WILDLIFE_IDS.filter((id) => matchesWildlifeSearch(id, searchQuery))
      : [];
  const visibleRides =
    onAddEntity &&
    (categoryFilter === "vehicles" ||
      (categoryFilter === "all" && normalizedQuery.length > 0))
      ? STORY3D_RIDE_IDS.filter((id) => matchesVehicleSearch(id, searchQuery))
      : [];
  const visibleCars =
    onAddEntity &&
    (categoryFilter === "vehicles" ||
      (categoryFilter === "all" && normalizedQuery.length > 0))
      ? STORY3D_CAR_IDS.filter((id) => matchesVehicleSearch(id, searchQuery))
      : [];
  const visibleAircraft =
    onAddEntity &&
    (categoryFilter === "aircraft" ||
      categoryFilter === "vehicles" ||
      (categoryFilter === "all" && normalizedQuery.length > 0))
      ? STORY3D_AIRCRAFT_IDS.filter((id) => matchesVehicleSearch(id, searchQuery))
      : [];
  const visibleMilitary =
    onAddEntity &&
    (categoryFilter === "military" ||
      categoryFilter === "vehicles" ||
      (categoryFilter === "all" && normalizedQuery.length > 0))
      ? STORY3D_MILITARY_IDS.filter((id) => matchesVehicleSearch(id, searchQuery))
      : [];
  const totalVisibleCount =
    visibleTypes.length +
    visibleWildlife.length +
    visibleRides.length +
    visibleCars.length +
    visibleAircraft.length +
    visibleMilitary.length;
  const selectedProp = propsList.find((p) => p.id === selectedPropId) ?? null;
  const lockedCount = countLockedSceneProps(propsList);
  const unlockedCount = propsList.length - lockedCount;
  const allPropsLocked = propsList.length > 0 && lockedCount === propsList.length;

  return (
    <div className="flex flex-col gap-3" data-testid="story3d-props-panel">
      {/* One-click Auto-Capture & Place Missing Props CTA */}
      {(activeSceneMissingCount > 0 && onAutoPlaceSceneMissing) ||
      (totalProjectMissingCount > 0 && onAutoPlaceAllScenesMissing) ? (
        <div className="flex flex-col gap-1.5">
          {activeSceneMissingCount > 0 && onAutoPlaceSceneMissing && (
            <button
              type="button"
              data-testid="story3d-props-panel-auto-place-scene"
              onClick={onAutoPlaceSceneMissing}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-emerald-500 hover:brightness-110 text-[#04151a] text-[11px] font-bold shadow-sm cursor-pointer transition"
            >
              <Wand2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                ចាប់យក &amp; ដាក់វត្ថុខ្វះទាំងអស់ ({activeSceneMissingCount} វត្ថុ)
              </span>
            </button>
          )}
          {totalProjectMissingCount > activeSceneMissingCount && onAutoPlaceAllScenesMissing && (
            <button
              type="button"
              data-testid="story3d-props-panel-auto-place-all"
              onClick={onAutoPlaceAllScenesMissing}
              className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/18 hover:bg-amber-500/28 border border-amber-400/45 text-amber-100 text-[10.5px] font-semibold cursor-pointer transition"
            >
              <Layers className="w-3 h-3 shrink-0" />
              <span>
                ដាក់វត្ថុខ្វះគ្រប់ឈុត ({totalProjectMissingCount} វត្ថុ · {scenesWithMissingCount} ឈុត)
              </span>
            </button>
          )}
        </div>
      ) : null}

      {/* Header + unlimited indicator */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="text-[11px] font-semibold text-sky-200 truncate">
            បន្ថែមវត្ថុក្នុងឈុត
          </span>
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-medium text-emerald-200 shrink-0">
            <InfinityIcon className="w-2.5 h-2.5" />
            <span>គ្មានដែនកំណត់</span>
          </span>
        </div>
        {propsList.length > 0 && (
          <div className="flex items-center gap-1 shrink-0">
            {onToggleLockAllProps && (
              <button
                type="button"
                data-testid="story3d-props-lock-all"
                onClick={onToggleLockAllProps}
                title={allPropsLocked ? "ដោះសោវត្ថុទាំងអស់" : "ចាក់សោវត្ថុទាំងអស់"}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold border transition cursor-pointer shrink-0 ${
                  allPropsLocked
                    ? "bg-amber-500/25 border-amber-400/70 text-amber-100 hover:bg-amber-500/35"
                    : lockedCount > 0
                      ? "bg-amber-500/12 border-amber-400/40 text-amber-200 hover:bg-amber-500/25"
                      : "bg-white/[0.04] border-white/10 text-slate-300 hover:text-amber-200 hover:border-amber-400/40"
                }`}
              >
                {allPropsLocked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
                <span>
                  {allPropsLocked ? `ជាប់សោ (${lockedCount})` : `ចាក់សោ (${lockedCount}/${propsList.length})`}
                </span>
              </button>
            )}
            <button
              type="button"
              data-testid="story3d-props-clear"
              disabled={unlockedCount === 0}
              title={
                unlockedCount === 0
                  ? "វត្ថុទាំងអស់កំពុងជាប់សោ — ដោះសោមុនលុប"
                  : lockedCount > 0
                    ? `លុបតែវត្ថុមិនបានចាក់សោ (${unlockedCount}) · រក្សាទុក ${lockedCount} ជាប់សោ`
                    : "លុបវត្ថុទាំងអស់"
              }
              onClick={() => {
                if (unlockedCount === 0) return;
                if (!confirmClear) {
                  setConfirmClear(true);
                  window.setTimeout(() => setConfirmClear(false), 3000);
                  return;
                }
                setConfirmClear(false);
                onClearProps();
              }}
              className={`px-2 py-0.5 rounded text-[10px] font-semibold border transition shrink-0 ${
                unlockedCount === 0
                  ? "bg-white/[0.03] border-white/10 text-slate-600 cursor-not-allowed"
                  : confirmClear
                    ? "bg-rose-500/30 border-rose-400 text-rose-100 cursor-pointer"
                    : "bg-white/[0.04] border-white/10 text-slate-400 hover:text-rose-200 hover:border-rose-400/40 cursor-pointer"
              }`}
            >
              {confirmClear
                ? "ចុចម្ដងទៀតដើម្បីលុប"
                : lockedCount > 0
                  ? `លុប (${unlockedCount})`
                  : `លុបទាំងអស់ (${propsList.length})`}
            </button>
          </div>
        )}
      </div>

      {onOpenFenceDraw && (
        <button
          type="button"
          data-testid="story3d-props-fence-draw-btn"
          onClick={onOpenFenceDraw}
          className="w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/50 text-emerald-100 text-[11px] font-semibold cursor-pointer transition"
        >
          <PencilRuler className="w-3.5 h-3.5 shrink-0" />
          <span>គូសខ្សែសង់របងស្វ័យប្រវត្តិ</span>
        </button>
      )}

      {/* Category filter bar */}
      <div className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
            categoryFilter === "all"
              ? "bg-sky-500/25 border-sky-400/70 text-sky-100"
              : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200"
          }`}
        >
          <span>ទាំងអស់</span>
          <span className="font-mono text-[9.5px] opacity-75">({STORY3D_SCENE_PROP_TYPES.length})</span>
        </button>
        {STORY3D_PROP_CATEGORIES.map((cat) => {
          const meta = STORY3D_PROP_CATEGORY_META[cat];
          const count = getScenePropsByCategory(cat).length;
          const active = categoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              data-testid={`story3d-prop-cat-${cat}`}
              onClick={() => setCategoryFilter(cat)}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                active
                  ? "bg-sky-500/25 border-sky-400/70 text-sky-100"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-slate-200"
              }`}
            >
              <CategoryIcon category={cat} className="w-2.5 h-2.5 shrink-0" />
              <span>{meta.labelKm}</span>
              <span className="font-mono text-[9.5px] opacity-70">({count})</span>
            </button>
          );
        })}
        {onAddEntity && (
          <>
            <button
              type="button"
              data-testid="story3d-prop-cat-wildlife"
              aria-pressed={categoryFilter === "wildlife"}
              onClick={() => setCategoryFilter("wildlife")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                categoryFilter === "wildlife"
                  ? "bg-lime-500/25 border-lime-400/70 text-lime-100"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-lime-200 hover:border-lime-400/40"
              }`}
            >
              <PawPrint className="w-2.5 h-2.5 shrink-0" />
              <span>សត្វព្រៃ</span>
              <span className="font-mono text-[9.5px] opacity-75">({STORY3D_WILDLIFE_IDS.length})</span>
            </button>
            <button
              type="button"
              data-testid="story3d-prop-cat-vehicles"
              aria-pressed={categoryFilter === "vehicles"}
              onClick={() => setCategoryFilter("vehicles")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                categoryFilter === "vehicles"
                  ? "bg-cyan-500/25 border-cyan-400/70 text-cyan-100"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-cyan-200 hover:border-cyan-400/40"
              }`}
            >
              <Car className="w-2.5 h-2.5 shrink-0" />
              <span>យានជំនិះ</span>
              <span className="font-mono text-[9.5px] opacity-75">({STORY3D_VEHICLE_IDS.length})</span>
            </button>
            <button
              type="button"
              data-testid="story3d-prop-cat-aircraft"
              aria-pressed={categoryFilter === "aircraft"}
              onClick={() => setCategoryFilter("aircraft")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                categoryFilter === "aircraft"
                  ? "bg-sky-500/25 border-sky-400/70 text-sky-100"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-sky-200 hover:border-sky-400/40"
              }`}
            >
              <Plane className="w-2.5 h-2.5 shrink-0" />
              <span>យន្តហោះ</span>
              <span className="font-mono text-[9.5px] opacity-75">({STORY3D_AIRCRAFT_IDS.length})</span>
            </button>
            <button
              type="button"
              data-testid="story3d-prop-cat-military"
              aria-pressed={categoryFilter === "military"}
              onClick={() => setCategoryFilter("military")}
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10.5px] font-medium border transition cursor-pointer ${
                categoryFilter === "military"
                  ? "bg-lime-500/25 border-lime-400/70 text-lime-100"
                  : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-lime-200 hover:border-lime-400/40"
              }`}
            >
              <Shield className="w-2.5 h-2.5 shrink-0" />
              <span>សព្វាវុធ</span>
              <span className="font-mono text-[9.5px] opacity-75">({STORY3D_MILITARY_IDS.length})</span>
            </button>
          </>
        )}
      </div>

      {/* Electronics sub-filter chips: Smartphones / Computers / TVs / Tablets */}
      {categoryFilter === "electronics" && (
        <div className="flex flex-wrap gap-1" data-testid="story3d-electronics-subfilters">
          {(
            [
              { id: "all", label: "ទាំងអស់", Icon: Smartphone },
              { id: "phone", label: "ទូរស័ព្ទដៃ", Icon: Smartphone },
              { id: "pc", label: "កុំព្យូទ័រ", Icon: Monitor },
              { id: "tv", label: "TV ទូរទស្សន៍", Icon: Tv },
              { id: "tablet", label: "ថេបផ្លេត", Icon: Tablet },
            ] as const
          ).map(({ id, label, Icon }) => {
            const count =
              id === "all"
                ? getScenePropsByCategory("electronics").length
                : getScenePropsByCategory("electronics").filter(
                    (t) => getElectronicsSubgroup(t) === id
                  ).length;
            const active = electronicsSubFilter === id;
            return (
              <button
                key={id}
                type="button"
                data-testid={`story3d-electronics-sub-${id}`}
                onClick={() => setElectronicsSubFilter(id)}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium border transition cursor-pointer ${
                  active
                    ? "bg-cyan-500/28 border-cyan-300/75 text-cyan-50"
                    : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-cyan-100"
                }`}
              >
                <Icon className="w-2.5 h-2.5 shrink-0" />
                <span>{label}</span>
                <span className="font-mono text-[9px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      )}

      {categoryFilter === "khmer_music" && onAddKhmerMusicEnsemble && (
        <div className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-amber-500/12 border border-amber-300/35">
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-amber-100 leading-tight">
              វង់តន្ត្រីប្រពៃណីខ្មែរទាំង ៣០ មុខ
            </div>
            <div className="text-[10px] text-amber-200/80 leading-tight mt-0.5">
              តួអង្គគ្រប់វ័យ (៨ ខែ–៨៣ ឆ្នាំ) ស្គាល់ លេង ស្តាប់ &amp; រាំវង់-សារ៉ាវ៉ាន់
            </div>
          </div>
          <button
            type="button"
            data-testid="story3d-add-khmer-ensemble-30"
            onClick={onAddKhmerMusicEnsemble}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-400/25 hover:bg-amber-400/35 border border-amber-300/60 text-[10.5px] font-semibold text-amber-50 transition cursor-pointer"
          >
            <Music className="w-3 h-3" />
            <span>ដាក់ទាំង ៣០</span>
          </button>
        </div>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="w-3 h-3 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          data-testid="story3d-prop-search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="ស្វែងរកវត្ថុ សត្វព្រៃ ឬយានជំនិះ (ខ្មែរ/អង់គ្លេស)..."
          className="w-full pl-7 pr-7 py-1.5 rounded-lg bg-[#0B0E14] border border-white/12 text-[11px] text-white placeholder:text-slate-500 focus:border-sky-400/60 focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            data-testid="story3d-prop-search-clear"
            onClick={() => setSearchQuery("")}
            aria-label="លុបពាក្យស្វែងរក"
            className="p-0.5 rounded text-slate-400 hover:text-white absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* 1-click Add Prop / Wildlife / Vehicle Grid */}
      {totalVisibleCount === 0 ? (
        <div className="px-3 py-3 rounded-lg bg-[#0B0E14] border border-dashed border-white/15 text-[11px] text-slate-400 text-center">
          រកមិនឃើញវត្ថុដែលត្រូវនឹង “{searchQuery.trim()}” ទេ
          {categoryFilter !== "all" && (
            <button
              type="button"
              onClick={() => setCategoryFilter("all")}
              className="block mx-auto mt-1 text-[10.5px] text-sky-300 hover:underline cursor-pointer"
            >
              ស្វែងរកក្នុងប្រភេទទាំងអស់
            </button>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-[210px] overflow-y-auto pr-0.5">
          {visibleTypes.length > 0 && (
            <div className="grid grid-cols-2 gap-1.5">
              {visibleTypes.map((type) => {
                const meta = STORY3D_SCENE_PROP_CATALOG[type];
                const catMeta = STORY3D_PROP_CATEGORY_META[meta.category];
                return (
                  <button
                    key={type}
                    type="button"
                    data-testid={`story3d-add-prop-${type}`}
                    onClick={() => onAddProp(type)}
                    className={`flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg border text-[11px] font-medium transition cursor-pointer text-left ${catMeta.badgeClass}`}
                    title={`ចុចដើម្បីបន្ថែម ${meta.nameKm}`}
                  >
                    <span className="inline-flex items-center gap-1.5 min-w-0">
                      <PropItemIcon propType={type} category={meta.category} className="w-3 h-3 shrink-0 opacity-90" />
                      <span className="truncate">{meta.nameKm}</span>
                    </span>
                    <Plus className="w-3 h-3 shrink-0 opacity-75" />
                  </button>
                );
              })}
            </div>
          )}

          {visibleWildlife.length > 0 && onAddEntity && (
            <div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-lime-200 mb-1">
                <PawPrint className="w-3 h-3" />
                <span>សត្វព្រៃ 3D (Pixar) · {visibleWildlife.length}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {visibleWildlife.map((wId) => {
                  const wMeta = STORY3D_WILDLIFE_CATALOG[wId];
                  return (
                    <button
                      key={wId}
                      type="button"
                      data-testid={`story3d-add-${wId}`}
                      onClick={() => onAddEntity(wId)}
                      title={`ចុចដើម្បីបន្ថែម ${wMeta.nameKm}`}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-lime-500/12 hover:bg-lime-500/25 border border-lime-400/35 text-[11px] font-medium text-lime-100 cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <PawPrint className="w-3 h-3 shrink-0 opacity-90" />
                        <span className="truncate">{wMeta.nameKm}</span>
                      </span>
                      <Plus className="w-3 h-3 shrink-0 opacity-75" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {visibleAircraft.length > 0 && onAddEntity && (
            <div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-sky-200 mb-1">
                <Plane className="w-3 h-3" />
                <span>យន្តហោះ &amp; អាកាសយាន 3D ({visibleAircraft.length} ប្រភេទ)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {visibleAircraft.map((vId) => {
                  const vMeta = STORY3D_VEHICLE_CATALOG[vId];
                  return (
                    <button
                      key={vId}
                      type="button"
                      data-testid={`story3d-add-${vId}`}
                      onClick={() => onAddEntity(vId)}
                      title={`ចុចដើម្បីបន្ថែម ${vMeta.nameKm} — ${vMeta.descKm}`}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-sky-500/12 hover:bg-sky-500/25 border border-sky-400/35 text-[11px] font-medium text-sky-100 cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Plane className="w-3 h-3 shrink-0 opacity-90" />
                        <span className="truncate">{vMeta.nameKm}</span>
                      </span>
                      <Plus className="w-3 h-3 shrink-0 opacity-75" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {visibleMilitary.length > 0 && onAddEntity && (
            <div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-lime-200 mb-1">
                <Shield className="w-3 h-3" />
                <span>សព្វាវុធ &amp; យានយន្តយោធា 3D ({visibleMilitary.length} ប្រភេទ)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {visibleMilitary.map((vId) => {
                  const vMeta = STORY3D_VEHICLE_CATALOG[vId];
                  return (
                    <button
                      key={vId}
                      type="button"
                      data-testid={`story3d-add-${vId}`}
                      onClick={() => onAddEntity(vId)}
                      title={`ចុចដើម្បីបន្ថែម ${vMeta.nameKm} — ${vMeta.descKm}`}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-lime-500/12 hover:bg-lime-500/25 border border-lime-400/35 text-[11px] font-medium text-lime-100 cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Shield className="w-3 h-3 shrink-0 opacity-90" />
                        <span className="truncate">{vMeta.nameKm}</span>
                      </span>
                      <Plus className="w-3 h-3 shrink-0 opacity-75" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {visibleRides.length > 0 && onAddEntity && (
            <div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-teal-200 mb-1">
                <Car className="w-3 h-3" />
                <span>ម៉ូតូ កង់ &amp; ទូក 3D ({visibleRides.length} ស្ទីល)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {visibleRides.map((vId) => {
                  const vMeta = STORY3D_VEHICLE_CATALOG[vId];
                  return (
                    <button
                      key={vId}
                      type="button"
                      data-testid={`story3d-add-${vId}`}
                      onClick={() => onAddEntity(vId)}
                      title={`ចុចដើម្បីបន្ថែម ${vMeta.nameKm}`}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-teal-500/12 hover:bg-teal-500/25 border border-teal-400/35 text-[11px] font-medium text-teal-100 cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Car className="w-3 h-3 shrink-0 opacity-90" />
                        <span className="truncate">{vMeta.nameKm}</span>
                      </span>
                      <Plus className="w-3 h-3 shrink-0 opacity-75" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {visibleCars.length > 0 && onAddEntity && (
            <div>
              <div className="flex items-center gap-1 text-[10px] font-semibold text-cyan-200 mb-1">
                <Car className="w-3 h-3" />
                <span>ឧបករណ៍ ឡាន 3D ({visibleCars.length} ស្ទីល)</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {visibleCars.map((vId) => {
                  const vMeta = STORY3D_VEHICLE_CATALOG[vId];
                  return (
                    <button
                      key={vId}
                      type="button"
                      data-testid={`story3d-add-${vId}`}
                      onClick={() => onAddEntity(vId)}
                      title={`ចុចដើម្បីបន្ថែម ${vMeta.nameKm}`}
                      className="flex items-center justify-between gap-1 px-2 py-1.5 rounded-lg bg-cyan-500/12 hover:bg-cyan-500/25 border border-cyan-400/35 text-[11px] font-medium text-cyan-100 cursor-pointer text-left"
                    >
                      <span className="inline-flex items-center gap-1.5 min-w-0">
                        <Car className="w-3 h-3 shrink-0 opacity-90" />
                        <span className="truncate">{vMeta.nameKm}</span>
                      </span>
                      <Plus className="w-3 h-3 shrink-0 opacity-75" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Placed Props List */}
      <div className="flex flex-col gap-1.5 pt-2 border-t border-white/10">
        <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-300">
          <span>វត្ថុក្នុងឈុតនេះ ({propsList.length})</span>
          <span className="text-[10px] font-normal text-slate-500">អូសផ្ទាល់លើឆាក 3D បាន</span>
        </div>

        {propsList.length === 0 ? (
          <div className="px-3 py-3 rounded-lg bg-[#0B0E14] border border-dashed border-white/15 text-[11px] text-slate-400 text-center">
            មិនទាន់មានវត្ថុបន្ថែមទេ — ចុចផ្លូវ ស្ពាន ផ្ទះ របង ខ្លោងទ្វារ ហាង ដើមឈើ រុក្ខជាតិ ផ្ទះបាយ សាច់ ឬតុ & អាហារញ៉ាំខាងលើដើម្បីដាក់។
          </div>
        ) : (
          <div className="flex flex-col gap-1 max-h-[150px] overflow-y-auto pr-0.5">
            {propsList.map((prop) => {
              const meta = STORY3D_SCENE_PROP_CATALOG[prop.propType];
              const isSelected = prop.id === selectedPropId;
              return (
                <div
                  key={prop.id}
                  data-testid={`story3d-prop-row-${prop.id}`}
                  data-locked={prop.locked ? "true" : "false"}
                  onClick={() => onSelectProp(prop.id)}
                  className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg border text-[11px] transition cursor-pointer ${
                    isSelected
                      ? prop.locked
                        ? "bg-amber-500/18 border-amber-400/80 text-amber-100"
                        : "bg-sky-500/20 border-sky-400/70 text-sky-100"
                      : prop.locked
                        ? "bg-amber-500/10 border-amber-400/35 text-amber-100/90 hover:bg-amber-500/16"
                        : "bg-[#0B0E14] border-white/10 text-slate-300 hover:bg-white/[0.06]"
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <CategoryIcon
                      category={meta.category}
                      className={`w-3 h-3 shrink-0 ${STORY3D_PROP_CATEGORY_META[meta.category].accentClass}`}
                    />
                    <span className="truncate font-medium">{prop.labelKm || meta.nameKm}</span>
                    {prop.locked && (
                      <span className="inline-flex items-center gap-0.5 px-1 py-0.5 rounded bg-amber-500/20 border border-amber-400/45 text-[9px] font-semibold text-amber-200 shrink-0">
                        <Lock className="w-2.5 h-2.5" />
                        <span>សោ</span>
                      </span>
                    )}
                    <span className="font-mono text-[9.5px] text-slate-400 shrink-0">
                      ({prop.x.toFixed(1)}, {prop.z.toFixed(1)})
                    </span>
                  </div>
                  <div className="flex items-center gap-0.5 shrink-0">
                    {hasDoorPropType(prop.propType) && (() => {
                      const isHouse = isHousePropType(prop.propType);
                      const isGate = isGateDoorPropType(prop.propType);
                      return (
                        <button
                          type="button"
                          data-testid={`story3d-toggle-shop-door-${prop.id}`}
                          title={
                            isHouse
                              ? prop.doorOpen
                                ? "បិទទ្វារផ្ទះ"
                                : "បើកទ្វារផ្ទះ (ចូលគេងបាន)"
                              : isGate
                                ? prop.doorOpen
                                  ? "បិទទ្វារខ្លោងទ្វារ"
                                  : "បើកទ្វារខ្លោងទ្វារ (ដើរកាត់បាន)"
                                : prop.doorOpen
                                  ? "បិទទ្វារហាង"
                                  : "បើកទ្វារហាង (ចេញចូលបាន)"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateProp(prop.id, { doorOpen: prop.doorOpen ? undefined : true });
                          }}
                          className={`p-1 rounded border transition cursor-pointer ${
                            prop.doorOpen
                              ? "bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/35"
                              : "bg-white/[0.04] border-white/10 text-slate-400 hover:text-amber-200 hover:border-amber-400/40"
                          }`}
                        >
                          {prop.doorOpen ? <DoorOpen className="w-3 h-3" /> : <DoorClosed className="w-3 h-3" />}
                        </button>
                      );
                    })()}
                    {isFruitTreePropType(prop.propType) && onPickFruit && (
                      <button
                        type="button"
                        data-testid={`story3d-pick-fruit-row-${prop.id}`}
                        title={`ឱ្យតួអង្គដើរទៅបេះ${getFruitTreeSpec(prop.propType)?.fruitNameKm ?? "ផ្លែឈើ"}ញ៉ាំ`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onPickFruit(prop.id);
                        }}
                        className="p-1 rounded border bg-amber-500/20 border-amber-400/50 text-amber-200 hover:bg-amber-500/35 transition cursor-pointer"
                      >
                        <Hand className="w-3 h-3" />
                      </button>
                    )}
                    {isMeatPropType(prop.propType) && onCookMeat && (
                      <button
                        type="button"
                        data-testid={`story3d-cook-meat-row-${prop.id}`}
                        title={`ឱ្យតួអង្គយក${getMeatSpec(prop.propType)?.rawNameKm ?? "សាច់"}ទៅធ្វើ${getMeatSpec(prop.propType)?.cookedNameKm ?? "ម្ហូប"}ញ៉ាំ`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onCookMeat(prop.id);
                        }}
                        className="p-1 rounded border bg-orange-500/20 border-orange-400/50 text-orange-200 hover:bg-orange-500/35 transition cursor-pointer"
                      >
                        <Flame className="w-3 h-3" />
                      </button>
                    )}
                    {isDiningPropType(prop.propType) && onDineProp && (
                      <button
                        type="button"
                        data-testid={`story3d-dine-row-${prop.id}`}
                        title={getDiningSpec(prop.propType)?.actionLabelKm ?? "អង្គុយញ៉ាំអាហារ"}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDineProp(prop.id);
                        }}
                        className="p-1 rounded border bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/35 transition cursor-pointer"
                      >
                        <Utensils className="w-3 h-3" />
                      </button>
                    )}
                    {isHousePropType(prop.propType) && onVisitHouse && (() => {
                      const hSpec = getHouseSpec(prop.propType);
                      return (
                        <button
                          type="button"
                          data-testid={`story3d-visit-house-row-${prop.id}`}
                          title={
                            hSpec?.hasFullStairs
                              ? "ឱ្យតួអង្គដើរឡើងចុះជណ្តើរ និងចូលផ្ទះ"
                              : "ឱ្យតួអង្គដើរចូលចេញផ្ទះ"
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            onVisitHouse(prop.id);
                          }}
                          className="p-1 rounded border bg-violet-500/20 border-violet-400/50 text-violet-200 hover:bg-violet-500/35 transition cursor-pointer"
                        >
                          <Footprints className="w-3 h-3" />
                        </button>
                      );
                    })()}
                    {isShopPropType(prop.propType) && onBuyAtShop && (
                      <button
                        type="button"
                        data-testid={`story3d-buy-shop-row-${prop.id}`}
                        title={`ឱ្យតួអង្គចូលទិញ${getShopSpec(prop.propType)?.itemNameKm ?? "ឥវ៉ាន់"}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onBuyAtShop(prop.id);
                        }}
                        className="p-1 rounded border bg-sky-500/20 border-sky-400/50 text-sky-200 hover:bg-sky-500/35 transition cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" />
                      </button>
                    )}
                    {isShopPropType(prop.propType) && onSellAtShop && (
                      <button
                        type="button"
                        data-testid={`story3d-sell-shop-row-${prop.id}`}
                        title="ឱ្យតួអង្គទៅលក់ដូរនៅហាងនេះ"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSellAtShop(prop.id);
                        }}
                        className="p-1 rounded border bg-emerald-500/20 border-emerald-400/50 text-emerald-200 hover:bg-emerald-500/35 transition cursor-pointer"
                      >
                        <Store className="w-3 h-3" />
                      </button>
                    )}
                    {isWeaponPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-weapon-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បិទចលនាស្វ័យប្រវត្តិ (កំពុងដំណើរការ)"
                            : "បើកចលនាស្វ័យប្រវត្តិ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-amber-500/25 border-amber-400/55 text-amber-200 hover:bg-amber-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Zap className="w-3 h-3" />
                      </button>
                    )}
                    {isFirePropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-fire-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បន្ថយភ្លើង / បិទឆេះស្វ័យប្រវត្តិ"
                            : "បើកភ្លើងឆេះស្វ័យប្រវត្តិ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-orange-500/25 border-orange-400/60 text-orange-200 hover:bg-orange-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Flame className="w-3 h-3" />
                      </button>
                    )}
                    {isWaterPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-water-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បញ្ឈប់ / បិទទឹកស្វ័យប្រវត្តិ"
                            : "បើកទឹក/ភ្លៀងស្វ័យប្រវត្តិ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-sky-500/25 border-sky-400/60 text-sky-200 hover:bg-sky-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Droplets className="w-3 h-3" />
                      </button>
                    )}
                    {isFarmPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-farm-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បញ្ឈប់ / បិទឧបករណ៍កសិកម្មស្វ័យប្រវត្តិ"
                            : "បើកឧបករណ៍កសិកម្មស្វ័យប្រវត្តិ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-lime-500/25 border-lime-400/60 text-lime-200 hover:bg-lime-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Tractor className="w-3 h-3" />
                      </button>
                    )}
                    {isConstructionPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-construction-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បញ្ឈប់ / បិទឧបករណ៍សាងសង់ស្វ័យប្រវត្តិ"
                            : "បើកឧបករណ៍សាងសង់ស្វ័យប្រវត្តិ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-amber-500/25 border-amber-400/60 text-amber-200 hover:bg-amber-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Hammer className="w-3 h-3" />
                      </button>
                    )}
                    {isPetPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-pet-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បិទចលនាស្វ័យប្រវត្តិសត្វចិញ្ចឹម"
                            : "បើកចលនាស្វ័យប្រវត្តិសត្វចិញ្ចឹម"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-pink-500/25 border-pink-400/60 text-pink-200 hover:bg-pink-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <PawPrint className="w-3 h-3" />
                      </button>
                    )}
                    {isKhmerMusicPropType(prop.propType) && (
                      <button
                        type="button"
                        data-testid={`story3d-khmer-music-auto-row-${prop.id}`}
                        aria-pressed={prop.autoActive !== false}
                        title={
                          prop.autoActive !== false
                            ? "បិទចលនាឧបករណ៍តន្ត្រីខ្មែរ"
                            : "បើកចលនាឧបករណ៍តន្ត្រីខ្មែរ"
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onUpdateProp(prop.id, { autoActive: !(prop.autoActive !== false) });
                        }}
                        className={`p-1 rounded border transition cursor-pointer ${
                          prop.autoActive !== false
                            ? "bg-amber-500/25 border-amber-400/60 text-amber-200 hover:bg-amber-500/35"
                            : "bg-slate-800/70 border-slate-600/50 text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        <Music className="w-3 h-3" />
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid={`story3d-toggle-lock-prop-${prop.id}`}
                      aria-pressed={Boolean(prop.locked)}
                      title={prop.locked ? "ដោះសោទីតាំងវត្ថុ" : "ចាក់សោទីតាំងវត្ថុ (កុំឱ្យរើ ឬលុបដោយច្រឡំ)"}
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateProp(prop.id, { locked: prop.locked ? false : true });
                      }}
                      className={`p-1 rounded border transition cursor-pointer ${
                        prop.locked
                          ? "bg-amber-500/25 border-amber-400/60 text-amber-200 hover:bg-amber-500/35"
                          : "bg-white/[0.03] border-white/10 text-slate-400 hover:text-amber-200 hover:border-amber-400/40"
                      }`}
                    >
                      {prop.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                    </button>
                    <button
                      type="button"
                      title="ចម្លងបន្ថែម"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDuplicateProp(prop.id);
                      }}
                      className="p-1 rounded hover:bg-white/10 text-slate-400 hover:text-sky-200 cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={Boolean(prop.locked)}
                      title={prop.locked ? "សូមដោះសោមុនលុបវត្ថុនេះ" : "លុបវត្ថុ"}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (prop.locked) return;
                        onRemoveProp(prop.id);
                      }}
                      className={`p-1 rounded ${
                        prop.locked
                          ? "text-slate-600 cursor-not-allowed opacity-50"
                          : "hover:bg-rose-500/20 text-slate-400 hover:text-rose-200 cursor-pointer"
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Selected Prop Transform Inspector */}
      {selectedProp && (
        <div
          data-testid="story3d-selected-prop-editor"
          data-locked={selectedProp.locked ? "true" : "false"}
          className={`p-2.5 rounded-lg bg-[#0B0E14] border flex flex-col gap-2 ${
            selectedProp.locked ? "border-amber-400/55" : "border-sky-400/35"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className={`text-[11px] font-semibold truncate ${selectedProp.locked ? "text-amber-200" : "text-sky-200"}`}>
              កែសម្រួល៖ {STORY3D_SCENE_PROP_CATALOG[selectedProp.propType].nameKm}
            </span>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                data-testid="story3d-selected-prop-lock-toggle"
                aria-pressed={Boolean(selectedProp.locked)}
                onClick={() =>
                  onUpdateProp(selectedProp.id, { locked: selectedProp.locked ? false : true })
                }
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold cursor-pointer transition ${
                  selectedProp.locked
                    ? "bg-amber-500/25 border-amber-400/75 text-amber-100 hover:bg-amber-500/35"
                    : "bg-white/[0.06] border-white/15 text-slate-200 hover:border-amber-400/55 hover:text-amber-100"
                }`}
              >
                {selectedProp.locked ? <Lock className="w-2.5 h-2.5" /> : <Unlock className="w-2.5 h-2.5" />}
                <span>{selectedProp.locked ? "ដោះសោ" : "ចាក់សោ"}</span>
              </button>
              <button
                type="button"
                onClick={() => onDuplicateProp(selectedProp.id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-[10px] font-semibold text-sky-100 hover:bg-sky-500/30 cursor-pointer"
              >
                <Copy className="w-2.5 h-2.5" />
                <span>ចម្លង</span>
              </button>
              <button
                type="button"
                disabled={Boolean(selectedProp.locked)}
                title={selectedProp.locked ? "សូមដោះសោមុនលុបវត្ថុនេះ" : "លុបវត្ថុ"}
                onClick={() => {
                  if (selectedProp.locked) return;
                  onRemoveProp(selectedProp.id);
                }}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border text-[10px] font-semibold ${
                  selectedProp.locked
                    ? "bg-white/[0.03] border-white/10 text-slate-600 cursor-not-allowed"
                    : "bg-rose-500/18 border-rose-400/40 text-rose-100 hover:bg-rose-500/30 cursor-pointer"
                }`}
              >
                <Trash2 className="w-2.5 h-2.5" />
                <span>លុប</span>
              </button>
            </div>
          </div>

          {selectedProp.locked && (
            <div
              data-testid="story3d-selected-prop-locked-banner"
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-md bg-amber-500/14 border border-amber-400/45 text-[10.5px] text-amber-100"
            >
              <Lock className="w-3 h-3 shrink-0 text-amber-300" />
              <span>ទីតាំងត្រូវបានចាក់សោ — មិនអាចអូស បង្វិល ឬលុបដោយច្រឡំបានទេ</span>
            </div>
          )}

          <input
            type="text"
            value={selectedProp.labelKm ?? ""}
            placeholder={STORY3D_SCENE_PROP_CATALOG[selectedProp.propType].nameKm}
            onChange={(e) =>
              onUpdateProp(selectedProp.id, {
                labelKm: e.target.value.trim() ? e.target.value : undefined,
              })
            }
            className="w-full px-2 py-1 rounded bg-[#0F141E] border border-white/15 text-[11px] text-white focus:border-sky-400/60 focus:outline-none"
          />

          {hasDoorPropType(selectedProp.propType) && (() => {
            const isHouse = isHousePropType(selectedProp.propType);
            const isGate = isGateDoorPropType(selectedProp.propType);
            return (
              <button
                type="button"
                data-testid="story3d-selected-shop-door-toggle"
                onClick={() =>
                  onUpdateProp(selectedProp.id, {
                    doorOpen: selectedProp.doorOpen ? undefined : true,
                  })
                }
                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                  selectedProp.doorOpen
                    ? "bg-emerald-500/20 border-emerald-400/60 text-emerald-100 hover:bg-emerald-500/30"
                    : "bg-amber-500/15 border-amber-400/45 text-amber-100 hover:bg-amber-500/25"
                }`}
              >
                <span className="inline-flex items-center gap-1.5">
                  {selectedProp.doorOpen ? (
                    <DoorOpen className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <DoorClosed className="w-3.5 h-3.5 shrink-0" />
                  )}
                  <span>
                    {isHouse
                      ? selectedProp.doorOpen
                        ? "ទ្វារផ្ទះកំពុងបើក (ចូលគេងបាន)"
                        : "ទ្វារផ្ទះកំពុងបិទ"
                      : isGate
                        ? selectedProp.doorOpen
                          ? "ទ្វារខ្លោងទ្វារកំពុងបើក (ដើរកាត់បាន)"
                          : "ទ្វារខ្លោងទ្វារកំពុងបិទ"
                        : selectedProp.doorOpen
                          ? "ទ្វារហាងកំពុងបើក (ចេញចូលបាន)"
                          : "ទ្វារហាងកំពុងបិទ"}
                  </span>
                </span>
                <span className="text-[10px] opacity-85">
                  {selectedProp.doorOpen ? "ចុចបិទ" : "ចុចបើក"}
                </span>
              </button>
            );
          })()}

          {isHousePropType(selectedProp.propType) && (() => {
            const hSpec = getHouseSpec(selectedProp.propType);
            const styleLabel = hSpec?.styleGroup === "modern" ? "ផ្ទះសម័យទំនើប" : "ផ្ទះបុរាណ";
            const hasStairs = Boolean(hSpec?.hasFullStairs);
            return (
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px] text-slate-300 px-0.5">
                  <span>{styleLabel}</span>
                  <span className="text-violet-200">
                    {hasStairs ? "មានជណ្តើរឡើងចុះ • ទ្វារស្វ័យប្រវត្តិ" : "ទ្វារស្វ័យប្រវត្តិ"}
                  </span>
                </div>
                {onVisitHouse && (
                  <button
                    type="button"
                    data-testid="story3d-selected-house-visit"
                    onClick={() => onVisitHouse(selectedProp.id)}
                    className="w-full flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-violet-500/20 border-violet-400/55 text-violet-100 hover:bg-violet-500/30 text-[11px] font-semibold transition cursor-pointer"
                  >
                    <Footprints className="w-3.5 h-3.5 shrink-0" />
                    <span>{hasStairs ? "ចូល & ឡើងចុះជណ្តើរ" : "ចូល / ចេញផ្ទះ"}</span>
                  </button>
                )}
              </div>
            );
          })()}

          {isFruitTreePropType(selectedProp.propType) && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="story3d-selected-fruit-pick"
                onClick={() => onPickFruit?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-amber-500/20 border-amber-400/55 text-amber-100 hover:bg-amber-500/30 text-[11px] font-semibold transition cursor-pointer"
              >
                <Hand className="w-3.5 h-3.5 shrink-0" />
                <span>បេះ{getFruitTreeSpec(selectedProp.propType)?.fruitNameKm ?? "ផ្លែ"}ញ៉ាំ</span>
              </button>
              <button
                type="button"
                data-testid="story3d-selected-fruit-regrow"
                onClick={() => onRegrowFruit?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-emerald-500/18 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/28 text-[11px] font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>ដាំផ្លែឡើងវិញ</span>
              </button>
            </div>
          )}

          {isMeatPropType(selectedProp.propType) && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="story3d-selected-meat-cook"
                onClick={() => onCookMeat?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-orange-500/20 border-orange-400/55 text-orange-100 hover:bg-orange-500/30 text-[11px] font-semibold transition cursor-pointer"
              >
                <Flame className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">
                  យកធ្វើ{getMeatSpec(selectedProp.propType)?.cookedNameKm ?? "ម្ហូប"}
                </span>
              </button>
              <button
                type="button"
                data-testid="story3d-selected-meat-restock"
                onClick={() => onRestockMeat?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-emerald-500/18 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/28 text-[11px] font-semibold transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                <span>បន្ថែមសាច់ឡើងវិញ</span>
              </button>
            </div>
          )}

          {isDiningPropType(selectedProp.propType) && (() => {
            const dSpec = getDiningSpec(selectedProp.propType);
            const canRestock = dSpec && dSpec.kind !== "chair";
            return (
              <div className={canRestock ? "grid grid-cols-2 gap-1.5" : "grid grid-cols-1 gap-1.5"}>
                <button
                  type="button"
                  data-testid="story3d-selected-dining-action"
                  onClick={() => onDineProp?.(selectedProp.id)}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-emerald-500/20 border-emerald-400/55 text-emerald-100 hover:bg-emerald-500/30 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Utensils className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {dSpec?.actionLabelKm ?? "អង្គុយញ៉ាំអាហារ"}
                  </span>
                </button>
                {canRestock && (
                  <button
                    type="button"
                    data-testid="story3d-selected-dining-restock"
                    onClick={() => onRestockDining?.(selectedProp.id)}
                    className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-sky-500/18 border-sky-400/50 text-sky-100 hover:bg-sky-500/28 text-[11px] font-semibold transition cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5 shrink-0" />
                    <span>បន្ថែមអាហារឡើងវិញ</span>
                  </button>
                )}
              </div>
            );
          })()}

          {isShopPropType(selectedProp.propType) && (
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                data-testid="story3d-selected-shop-buy"
                onClick={() => onBuyAtShop?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-sky-500/20 border-sky-400/55 text-sky-100 hover:bg-sky-500/30 text-[11px] font-semibold transition cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5 shrink-0" />
                <span>ទិញ{getShopSpec(selectedProp.propType)?.itemNameKm ?? "ឥវ៉ាន់"}</span>
              </button>
              <button
                type="button"
                data-testid="story3d-selected-shop-sell"
                onClick={() => onSellAtShop?.(selectedProp.id)}
                className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-emerald-500/18 border-emerald-400/50 text-emerald-100 hover:bg-emerald-500/28 text-[11px] font-semibold transition cursor-pointer"
              >
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span>លក់ដូរ</span>
              </button>
            </div>
          )}

          {isWeaponPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-weapon-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-amber-500/25 border-amber-400/60 text-amber-100 hover:bg-amber-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-weapon-fire"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:weapon-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-rose-500/20 border-rose-400/55 text-rose-100 hover:bg-rose-500/30 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Crosshair className="w-3.5 h-3.5 shrink-0" />
                  <span>បាញ់សាកល្បង</span>
                </button>
              </div>
            );
          })()}

          {isFirePropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-fire-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-orange-500/25 border-orange-400/60 text-orange-100 hover:bg-orange-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-fire-flare"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:fire-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-amber-500/22 border-amber-400/55 text-amber-100 hover:bg-amber-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5 shrink-0" />
                  <span>ដុតឆេះខ្លាំង</span>
                </button>
              </div>
            );
          })()}

          {isWaterPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-water-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-sky-500/25 border-sky-400/60 text-sky-100 hover:bg-sky-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-water-splash"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:water-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-cyan-500/22 border-cyan-400/55 text-cyan-100 hover:bg-cyan-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Droplets className="w-3.5 h-3.5 shrink-0" />
                  <span>បាញ់ទឹកខ្លាំង</span>
                </button>
              </div>
            );
          })()}

          {isFarmPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-farm-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-lime-500/25 border-lime-400/60 text-lime-100 hover:bg-lime-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-farm-burst"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:farm-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-emerald-500/22 border-emerald-400/55 text-emerald-100 hover:bg-emerald-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Tractor className="w-3.5 h-3.5 shrink-0" />
                  <span>ប្រើប្រាស់ខ្លាំង</span>
                </button>
              </div>
            );
          })()}

          {isConstructionPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-construction-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-amber-500/25 border-amber-400/60 text-amber-100 hover:bg-amber-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-construction-burst"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:construction-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-orange-500/22 border-orange-400/55 text-orange-100 hover:bg-orange-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Hammer className="w-3.5 h-3.5 shrink-0" />
                  <span>សាងសង់ខ្លាំង</span>
                </button>
              </div>
            );
          })()}

          {isPetPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-pet-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-pink-500/25 border-pink-400/60 text-pink-100 hover:bg-pink-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-pet-burst"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:pet-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-rose-500/22 border-rose-400/55 text-rose-100 hover:bg-rose-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <PawPrint className="w-3.5 h-3.5 shrink-0" />
                  <span>លេង &amp; អង្អែល</span>
                </button>
              </div>
            );
          })()}

          {isKhmerMusicPropType(selectedProp.propType) && (() => {
            const isAuto = selectedProp.autoActive !== false;
            return (
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  data-testid="story3d-selected-khmer-music-auto"
                  aria-pressed={isAuto}
                  onClick={() => onUpdateProp(selectedProp.id, { autoActive: !isAuto })}
                  className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    isAuto
                      ? "bg-amber-500/25 border-amber-400/60 text-amber-100 hover:bg-amber-500/35"
                      : "bg-slate-800/70 border-slate-600/60 text-slate-300 hover:bg-slate-700/80"
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 shrink-0" />
                  <span>{isAuto ? "ស្វ័យប្រវត្តិ: បើក" : "ស្វ័យប្រវត្តិ: បិទ"}</span>
                </button>
                <button
                  type="button"
                  data-testid="story3d-selected-khmer-music-burst"
                  onClick={() => {
                    window.dispatchEvent(
                      new CustomEvent("story3d:khmer-music-burst", {
                        detail: { propId: selectedProp.id },
                      })
                    );
                  }}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border bg-amber-500/22 border-amber-400/55 text-amber-100 hover:bg-amber-500/32 text-[11px] font-semibold transition cursor-pointer"
                >
                  <Music className="w-3.5 h-3.5 shrink-0" />
                  <span>លេងភ្លេង &amp; រាំ</span>
                </button>
              </div>
            );
          })()}

          <div className={`grid grid-cols-2 gap-2 ${selectedProp.locked ? "opacity-55" : ""}`}>
            <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
              <span className="flex justify-between">
                <span>ឆ្វេង/ស្ដាំ (X)</span>
                <span className="font-mono text-slate-200">{selectedProp.x.toFixed(1)}m</span>
              </span>
              <input
                type="range"
                data-testid="story3d-selected-prop-x"
                disabled={Boolean(selectedProp.locked)}
                min={-PROP_POS_LIMIT}
                max={PROP_POS_LIMIT}
                step={0.2}
                value={selectedProp.x}
                onChange={(e) => onUpdateProp(selectedProp.id, { x: Number(e.target.value) })}
                className={selectedProp.locked ? "accent-amber-400 cursor-not-allowed" : "accent-sky-400 cursor-pointer"}
              />
            </label>
            <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
              <span className="flex justify-between">
                <span>មុខ/ក្រោយ (Z)</span>
                <span className="font-mono text-slate-200">{selectedProp.z.toFixed(1)}m</span>
              </span>
              <input
                type="range"
                data-testid="story3d-selected-prop-z"
                disabled={Boolean(selectedProp.locked)}
                min={-PROP_POS_LIMIT}
                max={PROP_POS_LIMIT}
                step={0.2}
                value={selectedProp.z}
                onChange={(e) => onUpdateProp(selectedProp.id, { z: Number(e.target.value) })}
                className={selectedProp.locked ? "accent-amber-400 cursor-not-allowed" : "accent-sky-400 cursor-pointer"}
              />
            </label>
          </div>

          <div className={`grid grid-cols-2 gap-2 ${selectedProp.locked ? "opacity-55" : ""}`}>
            <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
              <span className="flex justify-between">
                <span>កម្ពស់ (Y)</span>
                <span className="font-mono text-slate-200">{(selectedProp.y ?? 0).toFixed(1)}m</span>
              </span>
              <input
                type="range"
                disabled={Boolean(selectedProp.locked)}
                min={PROP_Y_MIN}
                max={PROP_Y_MAX}
                step={0.1}
                value={selectedProp.y ?? 0}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onUpdateProp(selectedProp.id, { y: val === 0 ? undefined : val });
                }}
                className={selectedProp.locked ? "accent-amber-400 cursor-not-allowed" : "accent-sky-400 cursor-pointer"}
              />
            </label>
            <label className="flex flex-col gap-0.5 text-[10px] text-slate-400">
              <span className="flex justify-between items-center">
                <span>ទំហំ</span>
                <span className="flex items-center gap-1 font-mono text-slate-200">
                  {selectedProp.scale.toFixed(2)}×
                  <button
                    type="button"
                    disabled={Boolean(selectedProp.locked)}
                    onClick={() => onUpdateProp(selectedProp.id, { scale: 1 })}
                    className={`text-[9px] text-sky-300 ${selectedProp.locked ? "cursor-not-allowed opacity-50" : "hover:underline cursor-pointer"}`}
                  >
                    1×
                  </button>
                </span>
              </span>
              <input
                type="range"
                disabled={Boolean(selectedProp.locked)}
                min={PROP_SCALE_MIN}
                max={PROP_SCALE_MAX}
                step={0.05}
                value={selectedProp.scale}
                onChange={(e) => onUpdateProp(selectedProp.id, { scale: Number(e.target.value) })}
                className={selectedProp.locked ? "accent-amber-400 cursor-not-allowed" : "accent-sky-400 cursor-pointer"}
              />
            </label>
          </div>

          <div className={`flex flex-col gap-1 ${selectedProp.locked ? "opacity-55" : ""}`}>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>បង្វិល ({selectedProp.rotationDeg}°)</span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={Boolean(selectedProp.locked)}
                  title="បង្វិល -90°"
                  onClick={() =>
                    onUpdateProp(selectedProp.id, {
                      rotationDeg: normalizePropRotationDeg(selectedProp.rotationDeg - 90),
                    })
                  }
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[9.5px] text-slate-200 ${selectedProp.locked ? "cursor-not-allowed" : "hover:bg-white/15 cursor-pointer"}`}
                >
                  <RotateCcw className="w-2.5 h-2.5" />
                  <span>90°</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(selectedProp.locked)}
                  title="បង្វិល +90°"
                  onClick={() =>
                    onUpdateProp(selectedProp.id, {
                      rotationDeg: normalizePropRotationDeg(selectedProp.rotationDeg + 90),
                    })
                  }
                  className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[9.5px] text-slate-200 ${selectedProp.locked ? "cursor-not-allowed" : "hover:bg-white/15 cursor-pointer"}`}
                >
                  <RotateCw className="w-2.5 h-2.5" />
                  <span>90°</span>
                </button>
                <button
                  type="button"
                  disabled={Boolean(selectedProp.locked)}
                  onClick={() => onUpdateProp(selectedProp.id, { rotationDeg: 0 })}
                  className={`px-1.5 py-0.5 rounded bg-white/[0.06] border border-white/10 text-[9.5px] text-slate-200 ${selectedProp.locked ? "cursor-not-allowed" : "hover:bg-white/15 cursor-pointer"}`}
                >
                  0°
                </button>
              </div>
            </div>
            <input
              type="range"
              disabled={Boolean(selectedProp.locked)}
              min={0}
              max={359}
              step={1}
              value={selectedProp.rotationDeg}
              onChange={(e) =>
                onUpdateProp(selectedProp.id, {
                  rotationDeg: normalizePropRotationDeg(Number(e.target.value)),
                })
              }
              className={`w-full ${selectedProp.locked ? "accent-amber-400 cursor-not-allowed" : "accent-sky-400 cursor-pointer"}`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
