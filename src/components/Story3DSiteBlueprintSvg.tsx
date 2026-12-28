import React from "react";
import {
  COMPASS_DIRECTION_META,
  type CompassDirection,
  type SiteSpatialNode,
  type SiteZoneCategory,
} from "../utils/story3dSiteExtractor";

const CATEGORY_STYLE: Readonly<
  Record<SiteZoneCategory, { fill: string; stroke: string; text: string }>
> = {
  structure_and_house: {
    fill: "rgba(245, 158, 11, 0.24)",
    stroke: "#fbbf24",
    text: "#fef3c7",
  },
  perimeter_and_access: {
    fill: "rgba(56, 189, 248, 0.20)",
    stroke: "#38bdf8",
    text: "#e0f2fe",
  },
  landscape_and_agro: {
    fill: "rgba(16, 185, 129, 0.22)",
    stroke: "#34d399",
    text: "#d1fae5",
  },
  construction_equipment: {
    fill: "rgba(249, 115, 22, 0.22)",
    stroke: "#fb923c",
    text: "#ffedd5",
  },
  props_and_utilities: {
    fill: "rgba(129, 140, 248, 0.22)",
    stroke: "#a5b4fc",
    text: "#e0e7ff",
  },
};

interface Story3DSiteBlueprintSvgProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
  nodes: readonly SiteSpatialNode[];
  houseFacing: CompassDirection;
  selectedNodeId: string | null;
  onSelectNode: (id: string) => void;
  zoom?: number;
  panX?: number;
  panY?: number;
  expanded?: boolean;
  onPointerDown?: React.PointerEventHandler<SVGSVGElement>;
  onPointerMove?: React.PointerEventHandler<SVGSVGElement>;
  onPointerUp?: React.PointerEventHandler<SVGSVGElement>;
  onPointerLeave?: React.PointerEventHandler<SVGSVGElement>;
  onWheel?: React.WheelEventHandler<SVGSVGElement>;
  isDragging?: boolean;
  didDragRef?: React.MutableRefObject<boolean>;
}

const COMPASS_ORDER: readonly CompassDirection[] = ["N", "E", "S", "W"];

function labelAtBottom(front: CompassDirection): Record<"bottom" | "top" | "left" | "right", string> {
  const idx = COMPASS_ORDER.indexOf(front);
  const f = idx >= 0 ? idx : 1; // default E
  const bottom = COMPASS_ORDER[f];
  const left = COMPASS_ORDER[(f + 1) % 4];
  const top = COMPASS_ORDER[(f + 2) % 4];
  const right = COMPASS_ORDER[(f + 3) % 4];
  return {
    bottom: COMPASS_DIRECTION_META[bottom].shortKm,
    top: COMPASS_DIRECTION_META[top].shortKm,
    left: COMPASS_DIRECTION_META[left].shortKm,
    right: COMPASS_DIRECTION_META[right].shortKm,
  };
}

export const Story3DSiteBlueprintSvg: React.FC<Story3DSiteBlueprintSvgProps> = ({
  svgRef,
  nodes,
  houseFacing,
  selectedNodeId,
  onSelectNode,
  zoom = 1,
  panX = 0,
  panY = 0,
  expanded = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerLeave,
  onWheel,
  isDragging = false,
  didDragRef,
}) => {
  const W = 640;
  const H = 360;
  const safeZoom = Math.max(1, Math.min(4, Number.isFinite(zoom) ? zoom : 1));
  const vbW = W / safeZoom;
  const vbH = H / safeZoom;
  const maxPanX = Math.max(0, (W - vbW) / 2);
  const maxPanY = Math.max(0, (H - vbH) / 2);
  const clampedPanX = Math.max(-maxPanX, Math.min(maxPanX, panX));
  const clampedPanY = Math.max(-maxPanY, Math.min(maxPanY, panY));
  const vbX = (W - vbW) / 2 + clampedPanX;
  const vbY = (H - vbH) / 2 + clampedPanY;

  const handleNodeClick = (id: string) => {
    if (didDragRef?.current) return;
    onSelectNode(id);
  };

  // Map world coordinates [-4.5..4.5] x [-3.2..3.2] into the blueprint plot frame
  const plotLeft = 46;
  const plotTop = 36;
  const plotW = 548;
  const plotH = 278;

  const toX = (wx: number) => plotLeft + ((wx + 4.5) / 9.0) * plotW;
  const toY = (wz: number) => plotTop + ((wz + 3.2) / 6.4) * plotH;
  const scaleX = (meters: number) => (meters / 9.0) * plotW;
  const scaleY = (meters: number) => (meters / 6.4) * plotH;

  const dirs = labelAtBottom(houseFacing);
  const hasFence = nodes.some((n) => n.name_en === "fence" || n.name_en === "fence_pillars");

  // Keep house, road, driveway, gate sorted logically so major shapes sit cleanly beneath detail arrows
  const drawOrder = [...nodes].sort((a, b) => {
    const rank = (n: SiteSpatialNode) => {
      if (n.blueprintShape === "road") return 0;
      if (n.blueprintShape === "driveway") return 1;
      if (n.blueprintShape === "fence") return 2;
      if (n.blueprintShape === "garden" || n.blueprintShape === "vegetable" || n.blueprintShape === "orchard") return 3;
      if (n.blueprintShape === "pond" || n.blueprintShape === "parking" || n.blueprintShape === "shed") return 4;
      if (n.blueprintShape === "house") return 5;
      if (n.blueprintShape === "gate") return 6;
      return 7;
    };
    return rank(a) - rank(b);
  });

  const renderArrow = (
    cx: number,
    cy: number,
    deg: number,
    len: number,
    color: string,
    bold = false
  ) => {
    const rad = (deg * Math.PI) / 180;
    const x2 = cx + Math.cos(rad) * len;
    const y2 = cy + Math.sin(rad) * len;
    return (
      <line
        x1={cx}
        y1={cy}
        x2={x2}
        y2={y2}
        stroke={color}
        strokeWidth={bold ? 2.4 : 1.4}
        markerEnd={bold ? "url(#bp-arrow-amber)" : "url(#bp-arrow-cyan)"}
      />
    );
  };

  return (
    <svg
      ref={svgRef}
      data-testid="site-extractor-blueprint-svg"
      viewBox={`${vbX.toFixed(2)} ${vbY.toFixed(2)} ${vbW.toFixed(2)} ${vbH.toFixed(2)}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerLeave={onPointerLeave}
      onWheel={onWheel}
      className={`w-full rounded-lg border border-sky-400/35 bg-[#061321] select-none touch-none ${
        expanded ? "h-[58vh] min-h-[420px] max-h-[760px]" : "h-auto"
      } ${safeZoom > 1 ? (isDragging ? "cursor-grabbing" : "cursor-grab") : ""}`}
    >
      <defs>
        <pattern id="bp-minor-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(56,189,248,0.08)" strokeWidth="0.6" />
        </pattern>
        <pattern id="bp-major-grid" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill="url(#bp-minor-grid)" />
          <path d="M 64 0 L 0 0 0 64" fill="none" stroke="rgba(56,189,248,0.16)" strokeWidth="1" />
        </pattern>
        <marker id="bp-arrow-amber" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M 0 1 L 7 4 L 0 7 Z" fill="#fbbf24" />
        </marker>
        <marker id="bp-arrow-cyan" markerWidth="7" markerHeight="7" refX="5" refY="3.5" orient="auto">
          <path d="M 0 0.8 L 6 3.5 L 0 6.2 Z" fill="#7dd3fc" />
        </marker>
      </defs>

      {/* Blueprint Paper & Grid */}
      <rect width={W} height={H} fill="#061321" />
      <rect width={W} height={H} fill="url(#bp-major-grid)" />

      {/* Outer Frame */}
      <rect x="8" y="8" width={W - 16} height={H - 16} rx="6" fill="none" stroke="rgba(125,211,252,0.32)" strokeWidth="1.2" />

      {/* Property Lot Boundary / Fence */}
      <rect
        x={plotLeft}
        y={plotTop}
        width={plotW}
        height={plotH}
        rx="4"
        fill="rgba(15, 23, 42, 0.28)"
        stroke={hasFence ? "#38bdf8" : "rgba(148,163,184,0.45)"}
        strokeWidth={hasFence ? 3.0 : 1.4}
        strokeDasharray={hasFence ? undefined : "7 4"}
      />
      {hasFence && (
        <g pointerEvents="none">
          {[
            [plotLeft, plotTop],
            [plotLeft + plotW, plotTop],
            [plotLeft, plotTop + plotH],
            [plotLeft + plotW, plotTop + plotH],
          ].map(([px, py], i) => (
            <rect
              key={i}
              x={px - 4.5}
              y={py - 4.5}
              width="9"
              height="9"
              rx="1.5"
              fill="#0c4a6e"
              stroke="#7dd3fc"
              strokeWidth="1.4"
            />
          ))}
          <rect
            x={plotLeft + 8}
            y={plotTop + plotH - 19}
            width="84"
            height="14"
            rx="3"
            fill="rgba(6, 19, 33, 0.88)"
            stroke="rgba(56, 189, 248, 0.65)"
            strokeWidth="0.9"
          />
          <text
            x={plotLeft + 50}
            y={plotTop + plotH - 9.5}
            textAnchor="middle"
            fill="#e0f2fe"
            fontSize="7.4"
            fontWeight="700"
          >
            ខ្សែរបងជុំវិញ
          </text>
        </g>
      )}

      {/* Dimension Lines */}
      <line x1={plotLeft} y1="22" x2={plotLeft + plotW} y2="22" stroke="rgba(125,211,252,0.45)" strokeWidth="0.9" />
      <text x={plotLeft + plotW / 2} y="18" textAnchor="middle" fill="#7dd3fc" fontSize="9.5" fontWeight="600">
        ខាងក្រោយ · {dirs.top} (18m)
      </text>
      <text x={plotLeft + plotW / 2} y={H - 15} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="700">
        ខាងមុខ & ផ្លូវ · បែរទៅ{dirs.bottom} ▲
      </text>
      <text
        x="24"
        y={plotTop + plotH / 2}
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="9"
        transform={`rotate(-90 24 ${plotTop + plotH / 2})`}
      >
        ឆ្វេង · {dirs.left} (12m)
      </text>
      <text
        x={W - 22}
        y={plotTop + plotH / 2}
        textAnchor="middle"
        fill="#94a3b8"
        fontSize="9"
        transform={`rotate(90 ${W - 22} ${plotTop + plotH / 2})`}
      >
        ស្ដាំ · {dirs.right} (12m)
      </text>

      {/* Road strip running along front edge outside the fence */}
      <rect x={plotLeft - 6} y={plotTop + plotH + 2} width={plotW + 12} height="22" fill="rgba(30,41,59,0.92)" stroke="rgba(148,163,184,0.4)" strokeWidth="1" />
      <line x1={plotLeft} y1={plotTop + plotH + 13} x2={plotLeft + plotW} y2={plotTop + plotH + 13} stroke="rgba(251,191,36,0.48)" strokeWidth="1.2" strokeDasharray="10 8" />
      <text x={plotLeft + 10} y={plotTop + plotH + 16} fill="#cbd5e1" fontSize="7.2" fontWeight="600">
        ផ្លូវមុខផ្ទះ (Main Road)
      </text>

      {/* Architectural straight Driveway connecting Main Gate straight up to House Porch */}
      {(() => {
        const houseNode = nodes.find(
          (n) => n.name_en === "main_house" || n.name_en === "khmer_stilt_house"
        );
        const hx = houseNode ? toX(houseNode.x) : toX(0);
        const hy = houseNode ? toY(houseNode.z) : toY(-0.2);
        const hHalfH = houseNode ? Math.max(18, scaleY(houseNode.blueprintH)) / 2 : 30;
        const gateY = plotTop + plotH;
        if (gateY > hy + hHalfH + 6) {
          return (
            <g>
              <rect
                x={hx - 24}
                y={hy + hHalfH}
                width="48"
                height={gateY - (hy + hHalfH) + 2}
                fill="rgba(56,189,248,0.12)"
                stroke="rgba(56,189,248,0.38)"
                strokeWidth="1"
                strokeDasharray="4 2"
              />
              {/* Main Gate centered strictly on bottom fence line */}
              <rect
                x={hx - 30}
                y={gateY - 5}
                width="60"
                height="10"
                rx="1.5"
                fill="rgba(56,189,248,0.58)"
                stroke="#e0f2fe"
                strokeWidth="1.8"
              />
              <path
                d={`M ${hx - 24} ${gateY} A 22 22 0 0 0 ${hx - 2} ${gateY - 22}`}
                fill="none"
                stroke="rgba(125,211,252,0.88)"
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <path
                d={`M ${hx + 24} ${gateY} A 22 22 0 0 1 ${hx + 2} ${gateY - 22}`}
                fill="none"
                stroke="rgba(125,211,252,0.88)"
                strokeWidth="1.3"
                strokeDasharray="3 2"
              />
              <rect
                x={hx + 34}
                y={gateY - 19}
                width="86"
                height="15"
                rx="3"
                fill="rgba(6, 19, 33, 0.92)"
                stroke="rgba(56, 189, 248, 0.78)"
                strokeWidth="1"
              />
              <text x={hx + 77} y={gateY - 9} textAnchor="middle" fill="#e0f2fe" fontSize="7.6" fontWeight="700">
                ខ្លោងទ្វារធំ ({houseFacing})
              </text>
            </g>
          );
        }
        return null;
      })()}

      {/* Compass Rose (top-right corner) */}
      <g transform="translate(596, 46)">
        <circle r="22" fill="rgba(6,19,33,0.9)" stroke="rgba(125,211,252,0.55)" strokeWidth="1.2" />
        <polygon points="0,-16 4,-2 0,2 -4,-2" fill="#fbbf24" />
        <polygon points="0,16 3,2 0,-2 -3,2" fill="rgba(148,163,184,0.55)" />
        <text x="0" y="-18" textAnchor="middle" fill="#fbbf24" fontSize="6.5" fontWeight="700">
          {labelAtBottom(houseFacing).top.split(" ")[0]}
        </text>
        <text x="0" y="21" textAnchor="middle" fill="#7dd3fc" fontSize="6" fontWeight="600">
          {houseFacing}
        </text>
      </g>

      {/* Subtle architectural center axis line */}
      <line
        x1={toX(0)}
        y1={plotTop}
        x2={toX(0)}
        y2={plotTop + plotH}
        stroke="rgba(56,189,248,0.14)"
        strokeDasharray="4 4"
      />

      {/* Dedicated Construction Equipment / Tool Staging Pad (bottom-left/right strip so yard stays clutter-free) */}
      {(() => {
        const equipNodes = nodes.filter((n) => n.category === "construction_equipment");
        if (equipNodes.length === 0) return null;
        const isShedMode = equipNodes.every((n) => n.zone === "storage_shed" || n.zone === "rear_left");
        const boxX = isShedMode ? plotLeft + 10 : plotLeft + plotW - 144;
        const boxY = isShedMode ? plotTop + 68 : plotTop + plotH - 56;
        const boxW = isShedMode ? 124 : 134;
        const boxH = isShedMode ? 44 : 46;
        const anySelected = equipNodes.some((n) => n.id === selectedNodeId);
        return (
          <g
            data-testid="blueprint-equipment-staging-pad"
            onClick={() => handleNodeClick(equipNodes[0].id)}
            className="cursor-pointer"
          >
            <rect
              x={boxX}
              y={boxY}
              width={boxW}
              height={boxH}
              rx="4"
              fill={isShedMode ? "rgba(16,185,129,0.12)" : "rgba(249,115,22,0.16)"}
              stroke={anySelected ? "#ffffff" : isShedMode ? "#34d399" : "#fb923c"}
              strokeWidth={anySelected ? 1.8 : 1.2}
              strokeDasharray="4 2"
            />
            <text
              x={boxX + boxW / 2}
              y={boxY + 15}
              textAnchor="middle"
              fill={isShedMode ? "#a7f3d0" : "#fed7aa"}
              fontSize="7.4"
              fontWeight="700"
            >
              {isShedMode ? `ឧបករណ៍ថែសួន (${equipNodes.length})` : `តំបន់គ្រឿងចក្រ (${equipNodes.length})`}
            </text>
            <text
              x={boxX + boxW / 2}
              y={boxY + 28}
              textAnchor="middle"
              fill="#cbd5e1"
              fontSize="6.1"
            >
              {equipNodes.slice(0, 3).map((e) => e.name_km.slice(0, 7)).join(" · ")}
            </text>
            <text
              x={boxX + boxW / 2}
              y={boxY + 39}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="5.6"
            >
              {isShedMode ? "ទុកក្នុងរោងទុកឧបករណ៍" : "ដាក់ជ្រុងការងារ (មិនជាន់ផ្ទះ)"}
            </text>
          </g>
        );
      })()}

      {/* Draw all major architectural blueprint zones (sub-parts & equipment are grouped cleanly above) */}
      {drawOrder
        .filter(
          (n) =>
            n.name_en !== "main_road" &&
            n.name_en !== "main_gate" &&
            n.name_en !== "driveway" &&
            n.name_en !== "porch" &&
            n.name_en !== "roof_eaves" &&
            n.name_en !== "windows" &&
            n.name_en !== "fence" &&
            n.name_en !== "fence_pillars" &&
            n.name_en !== "drainage_channel" &&
            n.name_en !== "irrigation_system" &&
            n.name_en !== "drip_irrigation_kit" &&
            n.name_en !== "trellis_poles" &&
            n.name_en !== "garden_walkway" &&
            n.name_en !== "garden_bench" &&
            n.name_en !== "compost_bin" &&
            n.name_en !== "solar_lights" &&
            n.name_en !== "waste_bin" &&
            n.category !== "construction_equipment"
        )
        .map((node) => {
        const cx = toX(node.x);
        const cy = toY(node.z);
        const rw = Math.max(26, scaleX(node.blueprintW));
        const rh = Math.max(18, scaleY(node.blueprintH));
        const style = CATEGORY_STYLE[node.category];
        const isSel = selectedNodeId === node.id;
        const isMainHouse = node.name_en === "main_house" || node.name_en === "khmer_stilt_house";
        const showArrow =
          isSel ||
          isMainHouse ||
          node.blueprintShape === "parking" ||
          node.blueprintShape === "shed" ||
          node.blueprintShape === "pond";

        return (
          <g
            key={node.id}
            data-testid={`blueprint-node-${node.name_en}`}
            onClick={() => handleNodeClick(node.id)}
            className="cursor-pointer"
          >
            {/* Selection highlight halo */}
            {isSel && (
              <rect
                x={cx - rw / 2 - 4}
                y={cy - rh / 2 - 4}
                width={rw + 8}
                height={rh + 8}
                rx="6"
                fill="none"
                stroke="#ffffff"
                strokeWidth="1.8"
                strokeDasharray="4 2"
              />
            )}

            {/* Newly appended node indicator (when extending an existing blueprint) */}
            {node.origin === "added" && (
              <g>
                <rect
                  x={cx - rw / 2 - 2.5}
                  y={cy - rh / 2 - 2.5}
                  width={rw + 5}
                  height={rh + 5}
                  rx="5"
                  fill="none"
                  stroke="#34d399"
                  strokeWidth="1.4"
                  strokeDasharray="3 2"
                />
                <circle
                  cx={cx + rw / 2 + 2}
                  cy={cy - rh / 2 - 2}
                  r="6"
                  fill="#059669"
                  stroke="#a7f3d0"
                  strokeWidth="1"
                />
                <text
                  x={cx + rw / 2 + 2}
                  y={cy - rh / 2 + 1}
                  textAnchor="middle"
                  fill="#ecfdf5"
                  fontSize="8.5"
                  fontWeight="800"
                >
                  +
                </text>
              </g>
            )}

            {/* Shape specialization */}
            {node.blueprintShape === "house" ? (
              <>
                <rect
                  x={cx - rw / 2}
                  y={cy - rh / 2}
                  width={rw}
                  height={rh}
                  rx="3"
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={isMainHouse ? 2.2 : 1.3}
                />
                {/* Attached Front Porch + Pitched roof ridge line */}
                {isMainHouse && (
                  <>
                    <rect
                      x={cx - rw * 0.34}
                      y={cy + rh / 2}
                      width={rw * 0.68}
                      height="14"
                      rx="2"
                      fill="rgba(245, 158, 11, 0.16)"
                      stroke="rgba(251, 191, 36, 0.7)"
                      strokeWidth="1.1"
                    />
                    <text
                      x={cx}
                      y={cy + rh / 2 + 9.5}
                      textAnchor="middle"
                      fill="#fde68a"
                      fontSize="6.4"
                      fontWeight="600"
                    >
                      រានហាលមុខផ្ទះ
                    </text>
                    <line
                      x1={cx - rw / 2}
                      y1={cy}
                      x2={cx + rw / 2}
                      y2={cy}
                      stroke="rgba(251,191,36,0.65)"
                      strokeWidth="1.2"
                      strokeDasharray="4 2"
                    />
                    <line
                      x1={cx - rw / 2}
                      y1={cy - rh / 2}
                      x2={cx - rw / 4}
                      y2={cy}
                      stroke="rgba(251,191,36,0.35)"
                      strokeWidth="0.9"
                    />
                    <line
                      x1={cx + rw / 2}
                      y1={cy - rh / 2}
                      x2={cx + rw / 4}
                      y2={cy}
                      stroke="rgba(251,191,36,0.35)"
                      strokeWidth="0.9"
                    />
                    {/* Front Door notch on bottom wall */}
                    <rect x={cx - 10} y={cy + rh / 2 - 3} width="20" height="5" fill="#fbbf24" />
                  </>
                )}
              </>
            ) : node.blueprintShape === "pond" ? (
              <>
                <ellipse cx={cx} cy={cy} rx={rw / 2} ry={rh / 2} fill="rgba(14,165,233,0.28)" stroke="#38bdf8" strokeWidth="1.6" />
                <ellipse cx={cx} cy={cy} rx={rw / 3} ry={rh / 3} fill="none" stroke="rgba(125,211,252,0.4)" strokeWidth="0.9" />
              </>
            ) : node.blueprintShape === "vegetable" ? (
              <>
                <rect x={cx - rw / 2} y={cy - rh / 2} width={rw} height={rh} rx="3" fill={style.fill} stroke={style.stroke} strokeWidth="1.3" />
                <line x1={cx - rw / 2 + 5} y1={cy - rh / 6} x2={cx + rw / 2 - 5} y2={cy - rh / 6} stroke="rgba(52,211,153,0.55)" strokeWidth="2.5" />
                <line x1={cx - rw / 2 + 5} y1={cy + rh / 6} x2={cx + rw / 2 - 5} y2={cy + rh / 6} stroke="rgba(52,211,153,0.55)" strokeWidth="2.5" />
              </>
            ) : node.blueprintShape === "orchard" ? (
              <>
                <rect x={cx - rw / 2} y={cy - rh / 2} width={rw} height={rh} rx="6" fill="rgba(16,185,129,0.14)" stroke={style.stroke} strokeWidth="1.2" strokeDasharray="4 2" />
                <circle cx={cx - rw / 4} cy={cy - rh / 5} r="8" fill="rgba(52,211,153,0.35)" stroke="#34d399" strokeWidth="1" />
                <circle cx={cx + rw / 4} cy={cy - rh / 5} r="8" fill="rgba(52,211,153,0.35)" stroke="#34d399" strokeWidth="1" />
                <circle cx={cx} cy={cy + rh / 5} r="9" fill="rgba(52,211,153,0.35)" stroke="#34d399" strokeWidth="1" />
              </>
            ) : node.blueprintShape === "gate" ? (
              <>
                <rect x={cx - rw / 2} y={cy - 4} width={rw} height="8" fill="rgba(56,189,248,0.32)" stroke="#38bdf8" strokeWidth="1.5" />
                <path
                  d={`M ${cx - rw / 2 + 4} ${cy} A ${rw / 3} ${rw / 3} 0 0 1 ${cx - 4} ${cy + rw / 3}`}
                  fill="none"
                  stroke="rgba(125,211,252,0.75)"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
                <path
                  d={`M ${cx + rw / 2 - 4} ${cy} A ${rw / 3} ${rw / 3} 0 0 0 ${cx + 4} ${cy + rw / 3}`}
                  fill="none"
                  stroke="rgba(125,211,252,0.75)"
                  strokeWidth="1"
                  strokeDasharray="3 2"
                />
              </>
            ) : (
              <rect
                x={cx - rw / 2}
                y={cy - rh / 2}
                width={rw}
                height={rh}
                rx="3"
                fill={style.fill}
                stroke={style.stroke}
                strokeWidth={node.inferred ? 1 : 1.4}
                strokeDasharray={node.inferred ? "3 2" : undefined}
              />
            )}

            {/* Facing Direction Vector Arrow */}
            {showArrow &&
              renderArrow(
                cx,
                isMainHouse ? cy + rh / 2 + 15 : cy,
                node.facingArrowDeg,
                isMainHouse ? 22 : 16,
                isMainHouse ? "#fbbf24" : "#7dd3fc",
                isMainHouse
              )}

            {/* Crisp Khmer / short label */}
            <text
              x={cx}
              y={isMainHouse ? cy - 2 : cy + 3}
              textAnchor="middle"
              fill={style.text}
              fontSize={isMainHouse ? 9.5 : rw >= 60 ? 7.5 : 6.2}
              fontWeight={isMainHouse ? 700 : 600}
            >
              {isMainHouse ? `${node.name_km} (${node.facingDir})` : node.name_km.slice(0, rw >= 60 ? 12 : 7)}
            </text>
            {isMainHouse && (
              <g>
                <rect
                  x={cx - 42}
                  y={cy + rh / 2 + 40}
                  width="84"
                  height="14"
                  rx="4"
                  fill="rgba(6,19,33,0.92)"
                  stroke="rgba(251,191,36,0.65)"
                  strokeWidth="0.9"
                />
                <text
                  x={cx}
                  y={cy + rh / 2 + 49.5}
                  textAnchor="middle"
                  fill="#fbbf24"
                  fontSize="7.2"
                  fontWeight="700"
                >
                  មុខផ្ទះ → {COMPASS_DIRECTION_META[node.facingDir].shortKm}
                </text>
              </g>
            )}
            <title>{`${node.name_km} (${node.name_en}) · ${node.facingLabelKm} · ${node.placementReasonKm}`}</title>
          </g>
        );
      })}
    </svg>
  );
};
