import * as THREE from "three";
import type { Story3DScenePropType } from "../utils/story3dSceneProps";

export interface ElectronicsPropBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
  trackTex: <T extends THREE.Texture>(t: T) => T;
  maxAnisotropy: number;
}

type ScreenTheme =
  | "phone_ios"
  | "phone_split"
  | "phone_flip"
  | "phone_game"
  | "phone_budget"
  | "phone_map"
  | "phone_camera"
  | "phone_charge"
  | "pc_office"
  | "pc_game"
  | "pc_creative"
  | "pc_code"
  | "tv_cinema"
  | "tv_sports"
  | "tv_art"
  | "tv_retro"
  | "tv_broadcast"
  | "tablet_notes"
  | "tablet_draw"
  | "tablet_kids"
  | "tablet_book"
  | "tablet_pos"
  | "tablet_smarthome";

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawScreenCanvas(theme: ScreenTheme, w: number, h: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // Base background gradient tailored per device type
  const grad = ctx.createLinearGradient(0, 0, w, h);
  switch (theme) {
    case "phone_ios":
    case "phone_budget": {
      grad.addColorStop(0, "#0f172a");
      grad.addColorStop(0.5, "#1e3a8a");
      grad.addColorStop(1, "#06b6d4");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Wallpaper glow circles
      ctx.fillStyle = "rgba(244,114,182,0.45)";
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.3, w * 0.34, 0, Math.PI * 2);
      ctx.fill();
      // Status bar + dynamic island
      ctx.fillStyle = "#020617";
      drawRoundedRect(ctx, w * 0.32, h * 0.025, w * 0.36, h * 0.032, 12);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.font = `bold ${Math.round(w * 0.19)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("09:41", w / 2, h * 0.22);
      // App icons grid
      const colors = ["#38bdf8", "#34d399", "#fbbf24", "#fb7185", "#a78bfa", "#f97316", "#22d3ee", "#4ade80"];
      const cols = 4;
      const padX = w * 0.1;
      const gap = w * 0.045;
      const iconSize = (w - padX * 2 - gap * (cols - 1)) / cols;
      for (let i = 0; i < 8; i++) {
        const cx = padX + (i % cols) * (iconSize + gap);
        const cy = h * 0.56 + Math.floor(i / cols) * (iconSize + gap * 1.4);
        ctx.fillStyle = colors[i];
        drawRoundedRect(ctx, cx, cy, iconSize, iconSize, iconSize * 0.24);
        ctx.fill();
      }
      // Dock
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      drawRoundedRect(ctx, w * 0.07, h * 0.87, w * 0.86, h * 0.095, 18);
      ctx.fill();
      break;
    }
    case "phone_split": {
      grad.addColorStop(0, "#111827");
      grad.addColorStop(1, "#1e293b");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Left panel: photo gallery / chat
      ctx.fillStyle = "#0ea5e9";
      drawRoundedRect(ctx, w * 0.03, h * 0.06, w * 0.44, h * 0.42, 12);
      ctx.fill();
      ctx.fillStyle = "#fde68a";
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.2, w * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#334155";
      for (let i = 0; i < 3; i++) {
        drawRoundedRect(ctx, w * 0.03, h * (0.54 + i * 0.13), w * 0.44, h * 0.095, 8);
        ctx.fill();
      }
      // Hinge seam
      ctx.fillStyle = "#020617";
      ctx.fillRect(w * 0.494, 0, w * 0.012, h);
      // Right panel: productivity cards
      ctx.fillStyle = "#6366f1";
      drawRoundedRect(ctx, w * 0.53, h * 0.06, w * 0.44, h * 0.24, 12);
      ctx.fill();
      ctx.fillStyle = "#10b981";
      drawRoundedRect(ctx, w * 0.53, h * 0.34, w * 0.21, h * 0.28, 10);
      ctx.fill();
      ctx.fillStyle = "#f59e0b";
      drawRoundedRect(ctx, w * 0.76, h * 0.34, w * 0.21, h * 0.28, 10);
      ctx.fill();
      ctx.fillStyle = "#e2e8f0";
      drawRoundedRect(ctx, w * 0.53, h * 0.67, w * 0.44, h * 0.22, 12);
      ctx.fill();
      break;
    }
    case "phone_flip": {
      grad.addColorStop(0, "#7c3aed");
      grad.addColorStop(0.55, "#ec4899");
      grad.addColorStop(1, "#f97316");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.font = `bold ${Math.round(w * 0.22)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("18:20", w / 2, h * 0.35);
      ctx.fillStyle = "rgba(255,255,255,0.28)";
      drawRoundedRect(ctx, w * 0.14, h * 0.55, w * 0.72, h * 0.28, 16);
      ctx.fill();
      break;
    }
    case "phone_game":
    case "pc_game": {
      grad.addColorStop(0, "#09090b");
      grad.addColorStop(0.5, "#1e1b4b");
      grad.addColorStop(1, "#0f172a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Neon perspective grid
      ctx.strokeStyle = "rgba(34,211,238,0.45)";
      ctx.lineWidth = 2;
      for (let i = 0; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo((w / 8) * i, h * 0.55);
        ctx.lineTo(w * 0.5 + ((i - 4) / 4) * w * 0.9, h);
        ctx.stroke();
      }
      for (let i = 0; i < 4; i++) {
        const yy = h * (0.58 + i * 0.11);
        ctx.beginPath();
        ctx.moveTo(0, yy);
        ctx.lineTo(w, yy);
        ctx.stroke();
      }
      // Synthwave sun + HUD bars
      const sun = ctx.createRadialGradient(w * 0.5, h * 0.42, 4, w * 0.5, h * 0.42, h * 0.22);
      sun.addColorStop(0, "#fde047");
      sun.addColorStop(0.55, "#f43f5e");
      sun.addColorStop(1, "rgba(168,85,247,0)");
      ctx.fillStyle = sun;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.42, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#22c55e";
      drawRoundedRect(ctx, w * 0.04, h * 0.06, w * 0.26, h * 0.055, 6);
      ctx.fill();
      ctx.fillStyle = "#ec4899";
      drawRoundedRect(ctx, w * 0.7, h * 0.06, w * 0.26, h * 0.055, 6);
      ctx.fill();
      break;
    }
    case "phone_map": {
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, 0, w, h);
      // Green park zones + blue river
      ctx.fillStyle = "#86efac";
      drawRoundedRect(ctx, w * 0.08, h * 0.15, w * 0.36, h * 0.28, 12);
      ctx.fill();
      drawRoundedRect(ctx, w * 0.56, h * 0.58, w * 0.38, h * 0.25, 12);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = w * 0.07;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.72);
      ctx.bezierCurveTo(w * 0.35, h * 0.5, w * 0.65, h * 0.4, w, h * 0.22);
      ctx.stroke();
      // Route path + pin
      ctx.strokeStyle = "#2563eb";
      ctx.lineWidth = w * 0.032;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, h * 0.8);
      ctx.lineTo(w * 0.48, h * 0.55);
      ctx.lineTo(w * 0.72, h * 0.32);
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.32, w * 0.06, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      drawRoundedRect(ctx, w * 0.08, h * 0.04, w * 0.84, h * 0.08, 10);
      ctx.fill();
      break;
    }
    case "phone_camera": {
      grad.addColorStop(0, "#0284c7");
      grad.addColorStop(0.55, "#38bdf8");
      grad.addColorStop(0.56, "#166534");
      grad.addColorStop(1, "#14532d");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Grid lines + focus box
      ctx.strokeStyle = "rgba(255,255,255,0.45)";
      ctx.lineWidth = 2;
      ctx.strokeRect(w * 0.32, h * 0.3, w * 0.36, h * 0.22);
      // Shutter bar
      ctx.fillStyle = "rgba(0,0,0,0.72)";
      ctx.fillRect(0, h * 0.78, w, h * 0.22);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.89, w * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.89, w * 0.13, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case "phone_charge": {
      ctx.fillStyle = "#020617";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(56,189,248,0.22)";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, w * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.48, w * 0.28, -Math.PI / 2, Math.PI * 1.15);
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.font = `bold ${Math.round(w * 0.2)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("86%", w / 2, h * 0.51);
      ctx.fillStyle = "#38bdf8";
      ctx.font = `bold ${Math.round(w * 0.08)}px sans-serif`;
      ctx.fillText("FAST CHARGE", w / 2, h * 0.72);
      break;
    }
    case "pc_office":
    case "pc_code": {
      ctx.fillStyle = theme === "pc_code" ? "#0f172a" : "#f1f5f9";
      ctx.fillRect(0, 0, w, h);
      // Top bar
      ctx.fillStyle = theme === "pc_code" ? "#1e293b" : "#0284c7";
      ctx.fillRect(0, 0, w, h * 0.1);
      // Sidebar
      ctx.fillStyle = theme === "pc_code" ? "#1e293b" : "#e2e8f0";
      ctx.fillRect(0, h * 0.1, w * 0.22, h * 0.82);
      // Content cards / code lines
      if (theme === "pc_code") {
        const lineCols = ["#38bdf8", "#a78bfa", "#34d399", "#fbbf24", "#e2e8f0", "#fb7185"];
        for (let i = 0; i < 10; i++) {
          ctx.fillStyle = lineCols[i % lineCols.length];
          drawRoundedRect(ctx, w * 0.27, h * (0.16 + i * 0.072), w * (0.28 + ((i * 19) % 38) / 100), h * 0.036, 4);
          ctx.fill();
        }
      } else {
        ctx.fillStyle = "#ffffff";
        drawRoundedRect(ctx, w * 0.26, h * 0.16, w * 0.34, h * 0.34, 8);
        ctx.fill();
        drawRoundedRect(ctx, w * 0.63, h * 0.16, w * 0.32, h * 0.34, 8);
        ctx.fill();
        drawRoundedRect(ctx, w * 0.26, h * 0.55, w * 0.69, h * 0.3, 8);
        ctx.fill();
        // Bar chart inside card
        const barCols = ["#0ea5e9", "#10b981", "#f59e0b", "#6366f1", "#ec4899"];
        for (let i = 0; i < 5; i++) {
          const bh = h * (0.08 + ((i * 7 + 3) % 5) * 0.038);
          ctx.fillStyle = barCols[i];
          ctx.fillRect(w * (0.31 + i * 0.12), h * 0.81 - bh, w * 0.06, bh);
        }
      }
      // Taskbar
      ctx.fillStyle = theme === "pc_code" ? "#020617" : "#0f172a";
      ctx.fillRect(0, h * 0.91, w, h * 0.09);
      break;
    }
    case "pc_creative":
    case "tablet_draw": {
      ctx.fillStyle = "#18181b";
      ctx.fillRect(0, 0, w, h);
      // Center art canvas
      ctx.fillStyle = "#fefce8";
      ctx.fillRect(w * 0.18, h * 0.12, w * 0.58, h * 0.72);
      // Painting strokes
      const pGrad = ctx.createLinearGradient(w * 0.18, h * 0.12, w * 0.76, h * 0.84);
      pGrad.addColorStop(0, "#fb7185");
      pGrad.addColorStop(0.5, "#fbbf24");
      pGrad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = pGrad;
      ctx.beginPath();
      ctx.arc(w * 0.46, h * 0.48, h * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#10b981";
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.84);
      ctx.lineTo(w * 0.44, h * 0.5);
      ctx.lineTo(w * 0.76, h * 0.84);
      ctx.closePath();
      ctx.fill();
      // Color palette wheel panel
      ctx.fillStyle = "#27272a";
      ctx.fillRect(w * 0.8, h * 0.12, w * 0.16, h * 0.72);
      const sw = ["#ef4444", "#f59e0b", "#22c55e", "#06b6d4", "#8b5cf6", "#ec4899"];
      sw.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(w * 0.88, h * (0.22 + i * 0.1), w * 0.036, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case "tv_cinema":
    case "tv_broadcast": {
      grad.addColorStop(0, "#0c4a6e");
      grad.addColorStop(0.45, "#0284c7");
      grad.addColorStop(0.7, "#fb923c");
      grad.addColorStop(1, "#7c2d12");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Glowing sunset ocean mountains
      ctx.fillStyle = "#fef08a";
      ctx.beginPath();
      ctx.arc(w * 0.52, h * 0.54, h * 0.17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1e293b";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.lineTo(w * 0.25, h * 0.48);
      ctx.lineTo(w * 0.5, h * 0.72);
      ctx.lineTo(w * 0.78, h * 0.44);
      ctx.lineTo(w, h * 0.75);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      if (theme === "tv_broadcast") {
        ctx.fillStyle = "#dc2626";
        drawRoundedRect(ctx, w * 0.04, h * 0.07, w * 0.16, h * 0.1, 6);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${Math.round(h * 0.065)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText("LIVE 4K", w * 0.12, h * 0.14);
        ctx.fillStyle = "rgba(15,23,42,0.88)";
        ctx.fillRect(0, h * 0.85, w, h * 0.15);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(w * 0.03, h * 0.89, w * 0.58, h * 0.065);
      }
      break;
    }
    case "tv_sports": {
      ctx.fillStyle = "#15803d";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 4;
      ctx.strokeRect(w * 0.08, h * 0.12, w * 0.84, h * 0.76);
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.12);
      ctx.lineTo(w / 2, h * 0.88);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, h * 0.18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      drawRoundedRect(ctx, w * 0.05, h * 0.05, w * 0.28, h * 0.1, 6);
      ctx.fill();
      ctx.fillStyle = "#fde047";
      ctx.font = `bold ${Math.round(h * 0.07)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("2  -  1", w * 0.19, h * 0.125);
      break;
    }
    case "tv_art": {
      ctx.fillStyle = "#faf3e0";
      ctx.fillRect(0, 0, w, h);
      // Warm minimalist gallery abstract artwork
      ctx.fillStyle = "#c2410c";
      ctx.beginPath();
      ctx.arc(w * 0.34, h * 0.48, h * 0.26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#0f766e";
      drawRoundedRect(ctx, w * 0.48, h * 0.24, w * 0.28, h * 0.52, 8);
      ctx.fill();
      ctx.fillStyle = "#eab308";
      ctx.beginPath();
      ctx.arc(w * 0.68, h * 0.34, h * 0.12, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case "tv_retro": {
      const bars = ["#e5e5e5", "#facc15", "#22d3ee", "#22c55e", "#e879f9", "#ef4444", "#2563eb"];
      bars.forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect((w / bars.length) * i, 0, w / bars.length + 1, h * 0.72);
      });
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(0, h * 0.72, w, h * 0.28);
      // Subtle scanlines
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
      break;
    }
    case "tablet_notes": {
      ctx.fillStyle = "#fffdf7";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(0, 0, w, h * 0.12);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      for (let i = 1; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(w * 0.08, h * (0.14 + i * 0.095));
        ctx.lineTo(w * 0.92, h * (0.14 + i * 0.095));
        ctx.stroke();
      }
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, h * 0.42);
      ctx.bezierCurveTo(w * 0.35, h * 0.26, w * 0.55, h * 0.58, w * 0.82, h * 0.36);
      ctx.stroke();
      break;
    }
    case "tablet_kids": {
      grad.addColorStop(0, "#38bdf8");
      grad.addColorStop(1, "#fde047");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      const tiles = [
        { label: "A", bg: "#ef4444" },
        { label: "B", bg: "#3b82f6" },
        { label: "C", bg: "#10b981" },
        { label: "1", bg: "#a855f7" },
        { label: "2", bg: "#f97316" },
        { label: "3", bg: "#ec4899" },
      ];
      tiles.forEach((t, i) => {
        const tx = w * (0.08 + (i % 3) * 0.3);
        const ty = h * (0.14 + Math.floor(i / 3) * 0.4);
        ctx.fillStyle = t.bg;
        drawRoundedRect(ctx, tx, ty, w * 0.24, h * 0.32, 16);
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = `bold ${Math.round(h * 0.2)}px sans-serif`;
        ctx.textAlign = "center";
        ctx.fillText(t.label, tx + w * 0.12, ty + h * 0.23);
      });
      break;
    }
    case "tablet_book": {
      ctx.fillStyle = "#faf6ea";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#334155";
      ctx.fillRect(w * 0.12, h * 0.1, w * 0.5, h * 0.05);
      ctx.fillStyle = "#94a3b8";
      for (let i = 0; i < 11; i++) {
        ctx.fillRect(w * 0.12, h * (0.2 + i * 0.065), w * (0.68 - ((i * 7) % 18) / 100), h * 0.025);
      }
      break;
    }
    case "tablet_pos": {
      ctx.fillStyle = "#f8fafc";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h * 0.12);
      const itemCols = ["#fb923c", "#22c55e", "#38bdf8", "#f43f5e", "#a855f7", "#eab308"];
      for (let i = 0; i < 6; i++) {
        const ix = w * (0.04 + (i % 3) * 0.21);
        const iy = h * (0.18 + Math.floor(i / 3) * 0.36);
        ctx.fillStyle = itemCols[i];
        drawRoundedRect(ctx, ix, iy, w * 0.18, h * 0.3, 10);
        ctx.fill();
      }
      // Order receipt panel on right
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(w * 0.7, h * 0.12, w * 0.3, h * 0.88);
      ctx.fillStyle = "#10b981";
      drawRoundedRect(ctx, w * 0.74, h * 0.78, w * 0.22, h * 0.14, 10);
      ctx.fill();
      break;
    }
    case "tablet_smarthome": {
      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#1e293b";
      drawRoundedRect(ctx, w * 0.05, h * 0.08, w * 0.42, h * 0.4, 14);
      ctx.fill();
      drawRoundedRect(ctx, w * 0.53, h * 0.08, w * 0.42, h * 0.4, 14);
      ctx.fill();
      drawRoundedRect(ctx, w * 0.05, h * 0.54, w * 0.9, h * 0.36, 14);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      ctx.font = `bold ${Math.round(h * 0.16)}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText("24°C", w * 0.26, h * 0.34);
      ctx.fillStyle = "#fbbf24";
      ctx.fillText("ON", w * 0.74, h * 0.34);
      ctx.fillStyle = "#34d399";
      drawRoundedRect(ctx, w * 0.1, h * 0.66, w * 0.32, h * 0.12, 8);
      ctx.fill();
      ctx.fillStyle = "#6366f1";
      drawRoundedRect(ctx, w * 0.48, h * 0.66, w * 0.4, h * 0.12, 8);
      ctx.fill();
      break;
    }
  }
  return canvas;
}

/**
 * Procedural builder pool for all 32 modern electronics 3D scene props:
 * Smartphones (8), Computers (8), TVs (8), and Tablets (8).
 * Every prop is a composite multi-part THREE.Group with bottom-center ground pivot (y = 0),
 * realistic PBR materials (anodized metals vs glossy screens vs matte plastics/woods),
 * and cached SRGBColorSpace CanvasTexture screens.
 */
export function createStory3DElectronicsBuilder(deps: ElectronicsPropBuilderDeps) {
  const { trackGeo, trackMat, trackTex, maxAnisotropy } = deps;

  const boxGeoCache = new Map<string, THREE.BoxGeometry>();
  const cylGeoCache = new Map<string, THREE.CylinderGeometry>();

  const getBox = (w: number, h: number, d: number): THREE.BoxGeometry => {
    const key = `${w.toFixed(4)}_${h.toFixed(4)}_${d.toFixed(4)}`;
    let g = boxGeoCache.get(key);
    if (!g) {
      g = trackGeo(new THREE.BoxGeometry(w, h, d));
      boxGeoCache.set(key, g);
    }
    return g;
  };

  const getCyl = (rt: number, rb: number, h: number, seg = 16): THREE.CylinderGeometry => {
    const key = `${rt.toFixed(4)}_${rb.toFixed(4)}_${h.toFixed(4)}_${seg}`;
    let g = cylGeoCache.get(key);
    if (!g) {
      g = trackGeo(new THREE.CylinderGeometry(rt, rb, h, seg));
      cylGeoCache.set(key, g);
    }
    return g;
  };

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0,
    castShadow = true
  ): THREE.Mesh => {
    const m = new THREE.Mesh(getBox(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- Shared PBR Material Library ---
  const aluminum = trackMat(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.28, metalness: 0.88 }));
  const titanium = trackMat(new THREE.MeshStandardMaterial({ color: 0x8e8d8a, roughness: 0.26, metalness: 0.9 }));
  const spaceBlack = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2026, roughness: 0.34, metalness: 0.72 }));
  const matteObsidian = trackMat(new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.68, metalness: 0.14 }));
  const glassDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.08, metalness: 0.25 }));
  const glossyChrome = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.96 }));
  const whitePlastic = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42, metalness: 0.05 }));
  const walnutWood = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.74, metalness: 0.04 }));
  const oakWood = trackMat(new THREE.MeshStandardMaterial({ color: 0xc29b6f, roughness: 0.72, metalness: 0.03 }));
  const rubberBlack = trackMat(new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.9, metalness: 0.02 }));
  const steelFrame = trackMat(new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.38, metalness: 0.8 }));
  const accentBlue = trackMat(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.32, metalness: 0.35 }));
  const accentRose = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.35, metalness: 0.32 }));
  const accentYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.42, metalness: 0.12 }));
  const accentOrange = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.55, metalness: 0.08 }));
  const accentTeal = trackMat(new THREE.MeshStandardMaterial({ color: 0x14b8a6, roughness: 0.46, metalness: 0.12 }));
  const leatherDark = trackMat(new THREE.MeshStandardMaterial({ color: 0x262120, roughness: 0.84, metalness: 0.04 }));
  const rgbCyan = trackMat(new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5, roughness: 0.25 }));
  const rgbMagenta = trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 1.4, roughness: 0.25 }));
  const rgbGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x22c55e, emissiveIntensity: 1.2, roughness: 0.25 }));
  const cameraLens = trackMat(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.05, metalness: 0.9 }));
  const speakerFabric = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.92, metalness: 0.02 }));
  const keycapMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.62, metalness: 0.12 }));
  const goldTrim = trackMat(new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.26, metalness: 0.9 }));

  const screenMatCache = new Map<ScreenTheme, THREE.MeshStandardMaterial>();
  const getScreenMat = (theme: ScreenTheme, w = 256, h = 256): THREE.MeshStandardMaterial => {
    let m = screenMatCache.get(theme);
    if (!m) {
      const tex = trackTex(new THREE.CanvasTexture(drawScreenCanvas(theme, w, h)));
      tex.colorSpace = THREE.SRGBColorSpace;
      if (maxAnisotropy > 1) tex.anisotropy = maxAnisotropy;
      m = trackMat(
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: 0xffffff,
          emissiveMap: tex,
          emissiveIntensity: 0.68,
          roughness: 0.12,
          metalness: 0.08,
        })
      );
      screenMatCache.set(theme, m);
    }
    return m;
  };

  // --- Helper: sleek smartphone display stand (grounded at y = 0) ---
  const addPhoneStand = (root: THREE.Group, baseW = 0.24, baseD = 0.22, mat: THREE.Material = aluminum): THREE.Group => {
    addBox(root, baseW, 0.024, baseD, mat, 0, 0.012, 0);
    const neck = addBox(root, 0.055, 0.22, 0.022, mat, 0, 0.12, -0.055);
    neck.rotation.x = -0.22;
    const holder = new THREE.Group();
    holder.position.set(0, 0.24, 0.01);
    holder.rotation.x = -0.2;
    root.add(holder);
    // Small lip holding the bottom of the device
    addBox(holder, baseW * 0.72, 0.018, 0.065, mat, 0, -0.17, 0.015);
    return holder;
  };

  // --- Helper: compact desk for computers (grounded at y = 0) ---
  const addComputerDesk = (root: THREE.Group, w: number, d: number, topMat: THREE.Material = oakWood, legMat: THREE.Material = spaceBlack): number => {
    const deskH = 0.74;
    addBox(root, w, 0.045, d, topMat, 0, deskH - 0.0225, 0);
    const lx = w / 2 - 0.06;
    const lz = d / 2 - 0.06;
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        addBox(root, 0.045, deskH - 0.045, 0.045, legMat, sx * lx, (deskH - 0.045) / 2, sz * lz);
      }
    }
    return deskH;
  };

  // --- Helper: flat monitor on articulated stand ---
  const addMonitor = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    theme: ScreenTheme,
    baseY: number,
    x = 0,
    z = -0.14,
    bezelMat: THREE.Material = matteObsidian,
    standMat: THREE.Material = aluminum
  ): THREE.Group => {
    const grp = new THREE.Group();
    grp.position.set(x, baseY, z);
    parent.add(grp);
    // Foot plate
    addBox(grp, Math.min(0.28, w * 0.36), 0.018, 0.18, standMat, 0, 0.009, 0.02);
    // Neck column
    addBox(grp, 0.052, h * 0.56 + 0.09, 0.036, standMat, 0, (h * 0.56 + 0.09) / 2 + 0.01, -0.04);
    const panelY = h * 0.5 + 0.12;
    // Outer frame bezel
    addBox(grp, w, h, 0.032, bezelMat, 0, panelY, 0);
    // Glowing screen face (+Z)
    const screen = addBox(grp, w - 0.032, h - 0.036, 0.008, getScreenMat(theme, 512, 320), 0, panelY + 0.005, 0.015, false);
    screen.name = "electronicsScreen";
    // Status LED
    addBox(grp, 0.018, 0.008, 0.008, rgbCyan, w * 0.38, panelY - h * 0.48, 0.018, false);
    return grp;
  };

  // --- Helper: low-profile keyboard & mouse ---
  const addKeyboardMouse = (parent: THREE.Object3D, baseY: number, x = 0, z = 0.18, rgb = false): void => {
    addBox(parent, 0.42, 0.018, 0.14, rgb ? spaceBlack : aluminum, x, baseY + 0.009, z);
    addBox(parent, 0.39, 0.012, 0.11, rgb ? rgbCyan : keycapMat, x, baseY + 0.021, z);
    // Mouse
    const mouse = new THREE.Mesh(getCyl(0.028, 0.032, 0.024, 14), rgb ? spaceBlack : whitePlastic);
    mouse.scale.set(0.95, 1, 1.55);
    mouse.position.set(x + 0.3, baseY + 0.012, z + 0.01);
    mouse.castShadow = true;
    parent.add(mouse);
    if (rgb) {
      addBox(parent, 0.008, 0.006, 0.045, rgbMagenta, x + 0.3, baseY + 0.025, z + 0.01, false);
    }
  };

  // --- 1. SMARTPHONES (8) ---
  const buildPhoneFlagshipPro = (): THREE.Group => {
    const root = new THREE.Group();
    const holder = addPhoneStand(root, 0.25, 0.22, titanium);
    addBox(holder, 0.21, 0.42, 0.024, titanium, 0, 0.04, 0);
    addBox(holder, 0.194, 0.4, 0.006, getScreenMat("phone_ios", 256, 512), 0, 0.04, 0.013, false).name = "electronicsScreen";
    // Rear triple-camera island
    addBox(holder, 0.085, 0.095, 0.016, spaceBlack, -0.045, 0.18, -0.018);
    for (const [cx, cy] of [[-0.065, 0.205], [-0.065, 0.155], [-0.022, 0.18]] as const) {
      const lens = new THREE.Mesh(getCyl(0.017, 0.017, 0.012, 14), cameraLens);
      lens.rotation.x = Math.PI / 2;
      lens.position.set(cx, cy, -0.026);
      holder.add(lens);
    }
    return root;
  };

  const buildPhoneFoldableBook = (): THREE.Group => {
    const root = new THREE.Group();
    const holder = addPhoneStand(root, 0.38, 0.24, spaceBlack);
    // Left half
    const left = new THREE.Group();
    left.position.set(-0.008, 0.04, 0);
    left.rotation.y = 0.14;
    holder.add(left);
    addBox(left, 0.2, 0.38, 0.018, spaceBlack, -0.1, 0, 0);
    // Right half
    const right = new THREE.Group();
    right.position.set(0.008, 0.04, 0);
    right.rotation.y = -0.14;
    holder.add(right);
    addBox(right, 0.2, 0.38, 0.018, spaceBlack, 0.1, 0, 0);
    // Center metallic hinge spine
    addBox(holder, 0.024, 0.382, 0.026, glossyChrome, 0, 0.04, -0.008);
    // Wide inner split-screen display across center
    addBox(holder, 0.37, 0.356, 0.007, getScreenMat("phone_split", 512, 384), 0, 0.04, 0.018, false).name = "electronicsScreen";
    return root;
  };

  const buildPhoneFlipCompact = (): THREE.Group => {
    const root = new THREE.Group();
    // Base lower half sitting flush on ground pad
    addBox(root, 0.28, 0.02, 0.24, spaceBlack, 0, 0.01, 0);
    addBox(root, 0.19, 0.022, 0.2, accentRose, 0, 0.031, 0.01);
    // Hinge
    const hinge = new THREE.Mesh(getCyl(0.014, 0.014, 0.19, 14), glossyChrome);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(0, 0.042, -0.085);
    root.add(hinge);
    // Angled upper screen half
    const top = new THREE.Group();
    top.position.set(0, 0.042, -0.085);
    top.rotation.x = -0.32;
    root.add(top);
    addBox(top, 0.19, 0.24, 0.02, accentRose, 0, 0.12, 0);
    addBox(top, 0.172, 0.215, 0.006, getScreenMat("phone_flip", 256, 384), 0, 0.12, 0.011, false).name = "electronicsScreen";
    // Rear mini cover display
    addBox(top, 0.12, 0.1, 0.006, glassDark, 0, 0.15, -0.011);
    return root;
  };

  const buildPhoneGamingRgb = (): THREE.Group => {
    const root = new THREE.Group();
    addBox(root, 0.44, 0.028, 0.24, spaceBlack, 0, 0.014, 0);
    const holder = new THREE.Group();
    holder.position.set(0, 0.16, 0);
    holder.rotation.x = -0.18;
    root.add(holder);
    // Landscape rugged gaming body
    addBox(holder, 0.44, 0.22, 0.032, matteObsidian, 0, 0, 0);
    addBox(holder, 0.4, 0.19, 0.007, getScreenMat("phone_game", 512, 256), 0, 0, 0.017, false).name = "electronicsScreen";
    // Glowing RGB side bars & rear cooling module
    addBox(holder, 0.014, 0.18, 0.036, rgbCyan, -0.222, 0, 0, false);
    addBox(holder, 0.014, 0.18, 0.036, rgbMagenta, 0.222, 0, 0, false);
    addBox(holder, 0.14, 0.09, 0.022, steelFrame, 0, 0, -0.024);
    addBox(root, 0.34, 0.008, 0.008, rgbCyan, 0, 0.03, 0.115, false);
    return root;
  };

  const buildPhoneBudgetDual = (): THREE.Group => {
    const root = new THREE.Group();
    const holder = addPhoneStand(root, 0.22, 0.2, whitePlastic);
    addBox(holder, 0.2, 0.4, 0.022, accentBlue, 0, 0.035, 0);
    addBox(holder, 0.184, 0.376, 0.006, getScreenMat("phone_budget", 256, 512), 0, 0.035, 0.012, false).name = "electronicsScreen";
    // Dual vertical camera bump
    addBox(holder, 0.056, 0.096, 0.012, whitePlastic, -0.052, 0.16, -0.015);
    for (const cy of [0.185, 0.135]) {
      const l = new THREE.Mesh(getCyl(0.015, 0.015, 0.01, 12), cameraLens);
      l.rotation.x = Math.PI / 2;
      l.position.set(-0.052, cy, -0.022);
      holder.add(l);
    }
    return root;
  };

  const buildPhoneRuggedOutdoor = (): THREE.Group => {
    const root = new THREE.Group();
    const holder = addPhoneStand(root, 0.26, 0.24, rubberBlack);
    addBox(holder, 0.23, 0.44, 0.042, rubberBlack, 0, 0.045, 0);
    // Corner shock bumpers in yellow
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        addBox(holder, 0.045, 0.065, 0.048, accentYellow, sx * 0.1, 0.045 + sy * 0.195, 0);
      }
    }
    addBox(holder, 0.185, 0.37, 0.007, getScreenMat("phone_map", 256, 512), 0, 0.045, 0.022, false).name = "electronicsScreen";
    // Side rugged SOS button
    addBox(holder, 0.014, 0.06, 0.022, accentOrange, 0.12, 0.08, 0);
    return root;
  };

  const buildPhoneCameraUltra = (): THREE.Group => {
    const root = new THREE.Group();
    const holder = addPhoneStand(root, 0.25, 0.22, spaceBlack);
    addBox(holder, 0.215, 0.43, 0.026, leatherDark, 0, 0.04, 0);
    addBox(holder, 0.198, 0.408, 0.006, getScreenMat("phone_camera", 256, 512), 0, 0.04, 0.014, false).name = "electronicsScreen";
    // Oversized circular pro camera housing on rear
    const ring = new THREE.Mesh(getCyl(0.068, 0.068, 0.024, 24), goldTrim);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.15, -0.02);
    holder.add(ring);
    const lensDisc = new THREE.Mesh(getCyl(0.056, 0.056, 0.026, 24), cameraLens);
    lensDisc.rotation.x = Math.PI / 2;
    lensDisc.position.set(0, 0.15, -0.022);
    holder.add(lensDisc);
    return root;
  };

  const buildPhoneChargingDock = (): THREE.Group => {
    const root = new THREE.Group();
    // Weighted circular Qi base pad
    const base = new THREE.Mesh(getCyl(0.14, 0.155, 0.026, 24), whitePlastic);
    base.position.set(0, 0.013, 0);
    base.castShadow = true;
    root.add(base);
    // Glowing charging ring
    const ringGeo = trackGeo(new THREE.TorusGeometry(0.115, 0.006, 10, 28));
    const ring = new THREE.Mesh(ringGeo, rgbCyan);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.028, 0);
    root.add(ring);
    // Tilted MagSafe arm
    const arm = addBox(root, 0.036, 0.28, 0.024, aluminum, 0, 0.15, -0.06);
    arm.rotation.x = -0.24;
    const puck = new THREE.Mesh(getCyl(0.075, 0.075, 0.018, 20), whitePlastic);
    puck.rotation.x = Math.PI / 2 - 0.24;
    puck.position.set(0, 0.28, -0.02);
    root.add(puck);
    // Floating magnetic smartphone attached to puck
    const phone = new THREE.Group();
    phone.position.set(0, 0.28, 0.005);
    phone.rotation.x = -0.24;
    root.add(phone);
    addBox(phone, 0.2, 0.4, 0.022, titanium, 0, 0, 0);
    addBox(phone, 0.184, 0.376, 0.006, getScreenMat("phone_charge", 256, 512), 0, 0, 0.012, false).name = "electronicsScreen";
    return root;
  };

  // --- 2. COMPUTERS (8) ---
  const buildPcDesktopOffice = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.38, 0.72, oakWood, steelFrame);
    addMonitor(root, 0.66, 0.39, "pc_office", deskY, -0.14, -0.14);
    addKeyboardMouse(root, deskY, -0.14, 0.16, false);
    // Matte office PC tower on right
    addBox(root, 0.23, 0.46, 0.44, spaceBlack, 0.47, deskY + 0.23, -0.06);
    addBox(root, 0.2, 0.03, 0.012, aluminum, 0.47, deskY + 0.38, 0.165);
    addBox(root, 0.016, 0.016, 0.008, rgbCyan, 0.52, deskY + 0.42, 0.165, false);
    return root;
  };

  const buildPcGamingRgb = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.56, 0.76, matteObsidian, spaceBlack);
    // Desk RGB edge strip
    addBox(root, 1.52, 0.012, 0.012, rgbMagenta, 0, deskY - 0.01, 0.382, false);
    addMonitor(root, 0.78, 0.42, "pc_game", deskY, -0.18, -0.15, matteObsidian, spaceBlack);
    addKeyboardMouse(root, deskY, -0.18, 0.17, true);
    // Tempered-glass RGB gaming tower
    addBox(root, 0.25, 0.52, 0.48, matteObsidian, 0.52, deskY + 0.26, -0.05);
    addBox(root, 0.012, 0.44, 0.4, glassDark, 0.39, deskY + 0.26, -0.05);
    // 3 glowing front RGB intake fans
    for (let i = 0; i < 3; i++) {
      const fanMat = i === 0 ? rgbCyan : i === 1 ? rgbMagenta : rgbGreen;
      const fan = new THREE.Mesh(getCyl(0.062, 0.062, 0.014, 18), fanMat);
      fan.rotation.x = Math.PI / 2;
      fan.position.set(0.52, deskY + 0.12 + i * 0.14, 0.195);
      root.add(fan);
    }
    return root;
  };

  const buildPcAllInOne = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.18, 0.66, whitePlastic, oakWood);
    // Sleek iMac-style slim stand & aluminum chin
    addBox(root, 0.22, 0.014, 0.18, aluminum, 0, deskY + 0.007, -0.1);
    addBox(root, 0.11, 0.2, 0.018, aluminum, 0, deskY + 0.1, -0.14).rotation.x = 0.14;
    // Wide colorful chin panel + slim top display
    addBox(root, 0.68, 0.46, 0.022, accentBlue, 0, deskY + 0.36, -0.12);
    addBox(root, 0.64, 0.36, 0.008, getScreenMat("pc_office", 512, 320), 0, deskY + 0.395, -0.105, false).name = "electronicsScreen";
    addKeyboardMouse(root, deskY, 0, 0.15, false);
    return root;
  };

  const buildPcUltrawideStudio = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.56, 0.74, walnutWood, spaceBlack);
    // 3-segment curved ultrawide panel
    const centerY = deskY + 0.38;
    addBox(root, 0.28, 0.018, 0.2, spaceBlack, 0, deskY + 0.009, -0.14);
    addBox(root, 0.06, 0.3, 0.04, spaceBlack, 0, deskY + 0.16, -0.18);
    addBox(root, 0.56, 0.38, 0.028, matteObsidian, 0, centerY, -0.16);
    addBox(root, 0.54, 0.35, 0.008, getScreenMat("pc_creative", 512, 256), 0, centerY, -0.143, false).name = "electronicsScreen";
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.28, centerY, -0.16);
      wing.rotation.y = side * -0.22;
      root.add(wing);
      addBox(wing, 0.28, 0.38, 0.028, matteObsidian, side * 0.14, 0, 0);
      addBox(wing, 0.26, 0.35, 0.008, getScreenMat("pc_creative", 512, 256), side * 0.14, 0, 0.017, false);
    }
    // Twin studio monitor speakers
    for (const sx of [-0.62, 0.62]) {
      addBox(root, 0.15, 0.24, 0.18, spaceBlack, sx, deskY + 0.12, -0.12);
      const woofer = new THREE.Mesh(getCyl(0.048, 0.048, 0.012, 16), accentYellow);
      woofer.rotation.x = Math.PI / 2;
      woofer.position.set(sx, deskY + 0.095, -0.026);
      root.add(woofer);
    }
    addKeyboardMouse(root, deskY, 0, 0.18, false);
    return root;
  };

  const buildPcLaptopUltrabook = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 0.78, 0.54, oakWood, steelFrame);
    // Lower aluminum deck
    addBox(root, 0.44, 0.018, 0.3, aluminum, 0, deskY + 0.009, 0.02);
    addBox(root, 0.38, 0.006, 0.14, keycapMat, 0, deskY + 0.02, -0.02);
    addBox(root, 0.13, 0.004, 0.075, steelFrame, 0, deskY + 0.019, 0.1);
    // Open thin screen lid
    const lid = new THREE.Group();
    lid.position.set(0, deskY + 0.018, -0.13);
    lid.rotation.x = -0.22;
    root.add(lid);
    addBox(lid, 0.44, 0.28, 0.014, aluminum, 0, 0.14, 0);
    addBox(lid, 0.41, 0.25, 0.006, getScreenMat("pc_code", 512, 320), 0, 0.142, 0.008, false).name = "electronicsScreen";
    return root;
  };

  const buildPcLaptopGaming = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 0.84, 0.58, matteObsidian, spaceBlack);
    // Chunkier gaming deck with rear vents + RGB keyboard glow
    addBox(root, 0.48, 0.028, 0.34, spaceBlack, 0, deskY + 0.014, 0.02);
    addBox(root, 0.41, 0.008, 0.15, rgbMagenta, 0, deskY + 0.03, -0.02, false);
    addBox(root, 0.48, 0.01, 0.01, rgbCyan, 0, deskY + 0.01, 0.19, false);
    const lid = new THREE.Group();
    lid.position.set(0, deskY + 0.028, -0.15);
    lid.rotation.x = -0.2;
    root.add(lid);
    addBox(lid, 0.48, 0.3, 0.02, matteObsidian, 0, 0.15, 0);
    addBox(lid, 0.44, 0.265, 0.007, getScreenMat("pc_game", 512, 320), 0, 0.152, 0.011, false).name = "electronicsScreen";
    return root;
  };

  const buildPcWorkstationDual = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.62, 0.78, oakWood, spaceBlack);
    // Wide dark desk mat
    addBox(root, 0.96, 0.006, 0.36, speakerFabric, -0.14, deskY + 0.003, 0.12, false);
    // Left angled monitor + right coding monitor
    const m1 = addMonitor(root, 0.58, 0.35, "pc_office", deskY, -0.44, -0.14, spaceBlack, steelFrame);
    m1.rotation.y = 0.14;
    const m2 = addMonitor(root, 0.58, 0.35, "pc_code", deskY, 0.18, -0.14, spaceBlack, steelFrame);
    m2.rotation.y = -0.14;
    addKeyboardMouse(root, deskY, -0.14, 0.16, false);
    // Workstation tower
    addBox(root, 0.24, 0.5, 0.46, steelFrame, 0.62, deskY + 0.25, -0.04);
    return root;
  };

  const buildPcMiniServer = (): THREE.Group => {
    const root = new THREE.Group();
    const deskY = addComputerDesk(root, 1.02, 0.62, oakWood, whitePlastic);
    addMonitor(root, 0.58, 0.35, "pc_code", deskY, -0.1, -0.12, matteObsidian, aluminum);
    // Compact brushed silver Mini PC cube
    addBox(root, 0.22, 0.075, 0.22, aluminum, 0.34, deskY + 0.0375, -0.08);
    addBox(root, 0.018, 0.012, 0.008, rgbGreen, 0.41, deskY + 0.035, 0.032, false);
    addKeyboardMouse(root, deskY, -0.1, 0.14, false);
    return root;
  };

  // --- 3. TVs (8) ---
  const buildTvSmartOledWall = (): THREE.Group => {
    const root = new THREE.Group();
    // Weighted brushed pedestal base + vertical mounting column
    addBox(root, 0.88, 0.045, 0.54, spaceBlack, 0, 0.0225, 0);
    addBox(root, 0.14, 1.18, 0.08, steelFrame, 0, 0.61, -0.08);
    // Decorative wall backdrop panel
    addBox(root, 1.56, 1.15, 0.045, walnutWood, 0, 1.12, -0.05);
    // Ultra-thin bezel-less OLED screen
    addBox(root, 1.46, 0.86, 0.026, matteObsidian, 0, 1.14, 0.0);
    addBox(root, 1.42, 0.82, 0.008, getScreenMat("tv_cinema", 512, 288), 0, 1.14, 0.016, false).name = "electronicsScreen";
    return root;
  };

  const buildTv4kStandModern = (): THREE.Group => {
    const root = new THREE.Group();
    // Mid-century walnut media console
    addBox(root, 1.82, 0.46, 0.48, walnutWood, 0, 0.37, 0);
    for (const lx of [-0.78, 0.78]) {
      for (const lz of [-0.16, 0.16]) {
        const leg = new THREE.Mesh(getCyl(0.024, 0.018, 0.14, 10), oakWood);
        leg.position.set(lx, 0.07, lz);
        root.add(leg);
      }
    }
    // Slatted door trim lines
    for (const sx of [-0.52, 0, 0.52]) {
      addBox(root, 0.48, 0.36, 0.014, oakWood, sx, 0.37, 0.242);
    }
    // 4K TV resting on console with twin boomerang feet
    for (const fx of [-0.54, 0.54]) {
      addBox(root, 0.045, 0.07, 0.24, glossyChrome, fx, 0.635, 0.02);
    }
    addBox(root, 1.56, 0.9, 0.04, matteObsidian, 0, 1.1, 0.0);
    addBox(root, 1.51, 0.85, 0.008, getScreenMat("tv_sports", 512, 288), 0, 1.1, 0.023, false).name = "electronicsScreen";
    return root;
  };

  const buildTvCurvedCinema = (): THREE.Group => {
    const root = new THREE.Group();
    // Sculpted chrome pedestal base
    addBox(root, 0.9, 0.036, 0.48, glossyChrome, 0, 0.018, 0);
    addBox(root, 0.2, 0.62, 0.09, steelFrame, 0, 0.33, -0.06);
    const cy = 1.02;
    // Center + two angled curved wing segments
    addBox(root, 0.72, 0.86, 0.036, matteObsidian, 0, cy, -0.02);
    addBox(root, 0.7, 0.82, 0.008, getScreenMat("tv_cinema", 512, 288), 0, cy, 0.002, false).name = "electronicsScreen";
    for (const side of [-1, 1]) {
      const wing = new THREE.Group();
      wing.position.set(side * 0.36, cy, -0.02);
      wing.rotation.y = side * -0.18;
      root.add(wing);
      addBox(wing, 0.44, 0.86, 0.036, matteObsidian, side * 0.22, 0, 0);
      addBox(wing, 0.42, 0.82, 0.008, getScreenMat("tv_cinema", 512, 288), side * 0.22, 0, 0.022, false);
    }
    // Ambient rear glow bar
    addBox(root, 1.24, 0.04, 0.02, rgbCyan, 0, cy, -0.06, false);
    return root;
  };

  const buildTvHomeTheater = (): THREE.Group => {
    const root = new THREE.Group();
    // Wide low media console
    addBox(root, 1.72, 0.42, 0.5, matteObsidian, 0, 0.21, 0);
    // Soundbar
    addBox(root, 1.28, 0.085, 0.12, speakerFabric, 0, 0.462, 0.14);
    addBox(root, 0.24, 0.01, 0.01, rgbCyan, 0, 0.46, 0.203, false);
    // Giant cinema TV above console
    addBox(root, 1.66, 0.96, 0.042, matteObsidian, 0, 1.12, -0.08);
    addBox(root, 1.6, 0.9, 0.008, getScreenMat("tv_cinema", 512, 288), 0, 1.12, -0.056, false).name = "electronicsScreen";
    // Twin floor-standing tower speakers + subwoofer
    for (const sx of [-1.06, 1.06]) {
      addBox(root, 0.26, 1.18, 0.3, walnutWood, sx, 0.59, 0.04);
      addBox(root, 0.21, 0.96, 0.02, speakerFabric, sx, 0.62, 0.192);
      for (const wy of [0.36, 0.62, 0.88]) {
        const cone = new THREE.Mesh(getCyl(0.062, 0.062, 0.014, 16), goldTrim);
        cone.rotation.x = Math.PI / 2;
        cone.position.set(sx, wy, 0.205);
        root.add(cone);
      }
    }
    return root;
  };

  const buildTvOutdoorLedBillboard = (): THREE.Group => {
    const root = new THREE.Group();
    // Weighted concrete base blocks
    for (const bx of [-0.92, 0.92]) {
      addBox(root, 0.48, 0.24, 0.82, aluminum, bx, 0.12, 0);
      addBox(root, 0.14, 2.38, 0.14, steelFrame, bx, 1.32, 0);
    }
    // Cross truss braces
    addBox(root, 2.0, 0.12, 0.12, steelFrame, 0, 1.15, -0.02);
    addBox(root, 2.0, 0.12, 0.12, steelFrame, 0, 2.38, -0.02);
    // Giant outdoor LED display cabinet
    addBox(root, 2.48, 1.44, 0.16, matteObsidian, 0, 1.78, 0.08);
    addBox(root, 2.36, 1.32, 0.014, getScreenMat("tv_broadcast", 512, 288), 0, 1.78, 0.165, false).name = "electronicsScreen";
    return root;
  };

  const buildTvEaselFrame = (): THREE.Group => {
    const root = new THREE.Group();
    // Angled Scandinavian oak tripod legs
    const fl = addBox(root, 0.048, 1.42, 0.048, oakWood, -0.46, 0.68, 0.08);
    fl.rotation.z = -0.14;
    const fr = addBox(root, 0.048, 1.42, 0.048, oakWood, 0.46, 0.68, 0.08);
    fr.rotation.z = 0.14;
    const backLeg = addBox(root, 0.048, 1.34, 0.048, oakWood, 0, 0.62, -0.26);
    backLeg.rotation.x = 0.34;
    // Light oak picture-frame TV bezel + gallery art screen
    addBox(root, 1.34, 0.84, 0.042, oakWood, 0, 1.12, 0.04);
    addBox(root, 1.24, 0.74, 0.01, getScreenMat("tv_art", 512, 288), 0, 1.12, 0.064, false).name = "electronicsScreen";
    return root;
  };

  const buildTvRetroCrt = (): THREE.Group => {
    const root = new THREE.Group();
    // Four short mid-century wooden legs
    for (const lx of [-0.32, 0.32]) {
      for (const lz of [-0.2, 0.2]) {
        addBox(root, 0.055, 0.26, 0.055, oakWood, lx, 0.13, lz);
      }
    }
    // Deep vintage walnut wood cabinet
    addBox(root, 0.84, 0.64, 0.56, walnutWood, 0, 0.58, 0);
    // Curved CRT screen bezel + glowing color bars
    addBox(root, 0.56, 0.46, 0.04, matteObsidian, -0.09, 0.58, 0.28);
    addBox(root, 0.5, 0.4, 0.012, getScreenMat("tv_retro", 512, 384), -0.09, 0.58, 0.3, false).name = "electronicsScreen";
    // Right rotary dials + speaker grille
    for (const dy of [0.68, 0.56]) {
      const dial = new THREE.Mesh(getCyl(0.042, 0.042, 0.032, 16), goldTrim);
      dial.rotation.x = Math.PI / 2;
      dial.position.set(0.3, dy, 0.285);
      root.add(dial);
    }
    addBox(root, 0.16, 0.16, 0.016, speakerFabric, 0.3, 0.42, 0.28);
    // Rabbit-ear V antennas
    const antL = addBox(root, 0.014, 0.44, 0.014, glossyChrome, -0.1, 1.08, -0.04);
    antL.rotation.z = 0.48;
    const antR = addBox(root, 0.014, 0.44, 0.014, glossyChrome, 0.1, 1.08, -0.04);
    antR.rotation.z = -0.48;
    return root;
  };

  const buildTvPortableRolling = (): THREE.Group => {
    const root = new THREE.Group();
    // Rolling steel X-base with 4 caster wheels
    for (const cx of [-0.46, 0.46]) {
      for (const cz of [-0.28, 0.28]) {
        const wheel = new THREE.Mesh(getCyl(0.05, 0.05, 0.036, 14), rubberBlack);
        wheel.rotation.z = Math.PI / 2;
        wheel.position.set(cx, 0.05, cz);
        root.add(wheel);
      }
      addBox(root, 0.06, 0.05, 0.62, steelFrame, cx, 0.12, 0);
      addBox(root, 0.055, 1.32, 0.055, steelFrame, cx * 0.72, 0.78, -0.06);
    }
    // Utility tray shelf
    addBox(root, 0.78, 0.032, 0.34, matteObsidian, 0, 0.74, 0.06);
    // Conference Smart TV + top webcam bar
    addBox(root, 1.18, 0.7, 0.04, matteObsidian, 0, 1.28, 0.0);
    addBox(root, 1.14, 0.66, 0.008, getScreenMat("pc_office", 512, 288), 0, 1.28, 0.023, false).name = "electronicsScreen";
    addBox(root, 0.24, 0.045, 0.055, spaceBlack, 0, 1.655, 0.02);
    return root;
  };

  // --- 4. TABLETS (8) ---
  const buildTabletProStylus = (): THREE.Group => {
    const root = new THREE.Group();
    addBox(root, 0.36, 0.022, 0.28, aluminum, 0, 0.011, 0);
    const arm = addBox(root, 0.07, 0.26, 0.02, aluminum, 0, 0.14, -0.07);
    arm.rotation.x = -0.22;
    const body = new THREE.Group();
    body.position.set(0, 0.26, 0.01);
    body.rotation.x = -0.22;
    root.add(body);
    addBox(body, 0.56, 0.39, 0.02, titanium, 0, 0, 0);
    addBox(body, 0.52, 0.355, 0.007, getScreenMat("tablet_notes", 512, 384), 0, 0, 0.012, false).name = "electronicsScreen";
    // White stylus pen resting on base
    const stylus = new THREE.Mesh(getCyl(0.01, 0.01, 0.34, 12), whitePlastic);
    stylus.rotation.z = Math.PI / 2;
    stylus.position.set(0, 0.032, 0.1);
    root.add(stylus);
    return root;
  };

  const buildTabletKeyboardFolio = (): THREE.Group => {
    const root = new THREE.Group();
    // Base folio keyboard deck
    addBox(root, 0.56, 0.022, 0.38, leatherDark, 0, 0.011, 0.02);
    addBox(root, 0.5, 0.008, 0.18, keycapMat, 0, 0.024, -0.02);
    addBox(root, 0.16, 0.006, 0.095, steelFrame, 0, 0.023, 0.13);
    // Upright docked tablet screen
    const screenGrp = new THREE.Group();
    screenGrp.position.set(0, 0.022, -0.15);
    screenGrp.rotation.x = -0.18;
    root.add(screenGrp);
    addBox(screenGrp, 0.56, 0.39, 0.024, leatherDark, 0, 0.2, 0);
    addBox(screenGrp, 0.52, 0.355, 0.007, getScreenMat("pc_office", 512, 384), 0, 0.2, 0.014, false).name = "electronicsScreen";
    return root;
  };

  const buildTabletDrawingPen = (): THREE.Group => {
    const root = new THREE.Group();
    addBox(root, 0.6, 0.026, 0.42, spaceBlack, 0, 0.013, 0);
    const panel = new THREE.Group();
    panel.position.set(0, 0.24, 0.02);
    panel.rotation.x = -0.52;
    root.add(panel);
    addBox(panel, 0.72, 0.46, 0.032, matteObsidian, 0, 0, 0);
    addBox(panel, 0.58, 0.4, 0.008, getScreenMat("tablet_draw", 512, 320), -0.035, 0, 0.018, false).name = "electronicsScreen";
    // Side express-key dial
    const dial = new THREE.Mesh(getCyl(0.034, 0.034, 0.018, 18), aluminum);
    dial.rotation.x = Math.PI / 2;
    dial.position.set(0.305, 0, 0.02);
    panel.add(dial);
    // Stylus holder cup
    const cup = new THREE.Mesh(getCyl(0.032, 0.038, 0.08, 16), steelFrame);
    cup.position.set(0.42, 0.04, 0.06);
    root.add(cup);
    const pen = new THREE.Mesh(getCyl(0.009, 0.009, 0.26, 10), spaceBlack);
    pen.position.set(0.42, 0.14, 0.06);
    pen.rotation.z = -0.18;
    root.add(pen);
    return root;
  };

  const buildTabletKidsRugged = (): THREE.Group => {
    const root = new THREE.Group();
    // Bright shockproof handle kickstand resting on ground
    addBox(root, 0.52, 0.04, 0.34, accentTeal, 0, 0.02, -0.04);
    const body = new THREE.Group();
    body.position.set(0, 0.26, 0);
    body.rotation.x = -0.2;
    root.add(body);
    // Thick rounded foam protective frame
    addBox(body, 0.62, 0.44, 0.056, accentTeal, 0, 0, 0);
    addBox(body, 0.56, 0.38, 0.058, accentYellow, 0, 0, 0.002);
    addBox(body, 0.48, 0.31, 0.01, getScreenMat("tablet_kids", 512, 320), 0, 0, 0.031, false).name = "electronicsScreen";
    // Top carry handle
    addBox(body, 0.32, 0.042, 0.048, accentOrange, 0, 0.245, 0);
    return root;
  };

  const buildTabletMiniReader = (): THREE.Group => {
    const root = new THREE.Group();
    // Warm wooden desk cradle
    addBox(root, 0.3, 0.038, 0.22, oakWood, 0, 0.019, 0);
    const tablet = new THREE.Group();
    tablet.position.set(0, 0.2, 0);
    tablet.rotation.x = -0.2;
    root.add(tablet);
    addBox(tablet, 0.3, 0.4, 0.02, matteObsidian, 0, 0, 0);
    addBox(tablet, 0.26, 0.35, 0.007, getScreenMat("tablet_book", 256, 384), 0, 0.008, 0.012, false).name = "electronicsScreen";
    return root;
  };

  const buildTabletPosKiosk = (): THREE.Group => {
    const root = new THREE.Group();
    // Sturdy swivel retail base + curved pole
    addBox(root, 0.34, 0.032, 0.3, spaceBlack, 0, 0.016, 0);
    const pole = addBox(root, 0.075, 0.34, 0.075, aluminum, 0, 0.18, -0.02);
    pole.rotation.x = -0.15;
    const screenGrp = new THREE.Group();
    screenGrp.position.set(0, 0.36, 0.02);
    screenGrp.rotation.x = -0.32;
    root.add(screenGrp);
    addBox(screenGrp, 0.56, 0.39, 0.032, whitePlastic, 0, 0, 0);
    addBox(screenGrp, 0.52, 0.35, 0.008, getScreenMat("tablet_pos", 512, 320), 0, 0, 0.018, false).name = "electronicsScreen";
    // Attached contactless card reader
    addBox(root, 0.14, 0.055, 0.2, matteObsidian, 0.28, 0.028, 0.04);
    addBox(root, 0.1, 0.008, 0.04, rgbGreen, 0.28, 0.058, 0.02, false);
    return root;
  };

  const buildTabletFoldableWide = (): THREE.Group => {
    const root = new THREE.Group();
    addBox(root, 0.52, 0.026, 0.3, spaceBlack, 0, 0.013, 0);
    const grp = new THREE.Group();
    grp.position.set(0, 0.25, 0);
    grp.rotation.x = -0.2;
    root.add(grp);
    const left = new THREE.Group();
    left.position.set(-0.01, 0, 0);
    left.rotation.y = 0.12;
    grp.add(left);
    addBox(left, 0.38, 0.44, 0.018, titanium, -0.19, 0, 0);
    const right = new THREE.Group();
    right.position.set(0.01, 0, 0);
    right.rotation.y = -0.12;
    grp.add(right);
    addBox(right, 0.38, 0.44, 0.018, titanium, 0.19, 0, 0);
    addBox(grp, 0.024, 0.444, 0.026, glossyChrome, 0, 0, -0.008);
    addBox(grp, 0.72, 0.41, 0.008, getScreenMat("phone_split", 512, 320), 0, 0, 0.018, false).name = "electronicsScreen";
    return root;
  };

  const buildTabletWallSmartHome = (): THREE.Group => {
    const root = new THREE.Group();
    // Sleek matte architectural floor pedestal stand
    addBox(root, 0.42, 0.035, 0.36, spaceBlack, 0, 0.0175, 0);
    addBox(root, 0.075, 1.06, 0.055, aluminum, 0, 0.55, -0.04);
    const head = new THREE.Group();
    head.position.set(0, 1.1, 0.02);
    head.rotation.x = -0.28;
    root.add(head);
    addBox(head, 0.56, 0.38, 0.028, spaceBlack, 0, 0, 0);
    addBox(head, 0.52, 0.34, 0.008, getScreenMat("tablet_smarthome", 512, 320), 0, 0, 0.016, false).name = "electronicsScreen";
    return root;
  };

  const createElectronicsProp = (propType: Story3DScenePropType): THREE.Group | null => {
    switch (propType) {
      case "phone_flagship_pro":
        return buildPhoneFlagshipPro();
      case "phone_foldable_book":
        return buildPhoneFoldableBook();
      case "phone_flip_compact":
        return buildPhoneFlipCompact();
      case "phone_gaming_rgb":
        return buildPhoneGamingRgb();
      case "phone_budget_dual":
        return buildPhoneBudgetDual();
      case "phone_rugged_outdoor":
        return buildPhoneRuggedOutdoor();
      case "phone_camera_ultra":
        return buildPhoneCameraUltra();
      case "phone_charging_dock":
        return buildPhoneChargingDock();
      case "pc_desktop_office":
        return buildPcDesktopOffice();
      case "pc_gaming_rgb":
        return buildPcGamingRgb();
      case "pc_all_in_one":
        return buildPcAllInOne();
      case "pc_ultrawide_studio":
        return buildPcUltrawideStudio();
      case "pc_laptop_ultrabook":
        return buildPcLaptopUltrabook();
      case "pc_laptop_gaming":
        return buildPcLaptopGaming();
      case "pc_workstation_dual":
        return buildPcWorkstationDual();
      case "pc_mini_server":
        return buildPcMiniServer();
      case "tv_smart_oled_wall":
        return buildTvSmartOledWall();
      case "tv_4k_stand_modern":
        return buildTv4kStandModern();
      case "tv_curved_cinema":
        return buildTvCurvedCinema();
      case "tv_home_theater":
        return buildTvHomeTheater();
      case "tv_outdoor_led_billboard":
        return buildTvOutdoorLedBillboard();
      case "tv_easel_frame":
        return buildTvEaselFrame();
      case "tv_retro_crt":
        return buildTvRetroCrt();
      case "tv_portable_rolling":
        return buildTvPortableRolling();
      case "tablet_pro_stylus":
        return buildTabletProStylus();
      case "tablet_keyboard_folio":
        return buildTabletKeyboardFolio();
      case "tablet_drawing_pen":
        return buildTabletDrawingPen();
      case "tablet_kids_rugged":
        return buildTabletKidsRugged();
      case "tablet_mini_reader":
        return buildTabletMiniReader();
      case "tablet_pos_kiosk":
        return buildTabletPosKiosk();
      case "tablet_foldable_wide":
        return buildTabletFoldableWide();
      case "tablet_wall_smarthome":
        return buildTabletWallSmartHome();
      default:
        return null;
    }
  };

  return { createElectronicsProp };
}
