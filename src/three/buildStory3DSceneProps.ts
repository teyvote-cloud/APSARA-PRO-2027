import * as THREE from "three";
import type { Story3DScenePropType } from "../utils/story3dSceneProps";
import { createStory3DConstructionBuilder } from "./buildStory3DConstructionProps";
import { createStory3DElectronicsBuilder } from "./buildStory3DElectronicsProps";
import { createStory3DFarmBuilder } from "./buildStory3DFarmProps";
import { createStory3DFireBuilder } from "./buildStory3DFireProps";
import { createStory3DKhmerMusicBuilder } from "./buildStory3DKhmerMusicProps";
import { createStory3DPetBuilder } from "./buildStory3DPetProps";
import { createStory3DWaterBuilder } from "./buildStory3DWaterProps";
import { createStory3DWeaponBuilder } from "./buildStory3DWeaponProps";

export interface Story3DScenePropPool {
  create: (propType: Story3DScenePropType) => THREE.Group;
  updateSway: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
  updateFruitTree: (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    pickedIndices: ReadonlySet<number>,
    regrowProgressByIndex: ReadonlyMap<number, number>,
    shakeIntensity: number
  ) => void;
  createHeldFruit: (propType: Story3DScenePropType) => THREE.Group;
  createHeldShopItem: (propType: Story3DScenePropType) => THREE.Group;
  createHeldMeat: (propType: Story3DScenePropType, cooked: boolean) => THREE.Group;
  updateMeatPlatter: (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    takenCount: number,
    bounceIntensity: number
  ) => void;
  createHeldDiningItem: (propType: Story3DScenePropType) => THREE.Group;
  updateDiningProp: (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    takenCount: number,
    bounceIntensity: number
  ) => void;
  updateShop: (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    doorOpen: boolean,
    dt: number
  ) => void;
  dispose: () => void;
}

function makeCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  opts?: { repeatX?: number; repeatY?: number; anisotropy?: number }
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (opts?.repeatX || opts?.repeatY) {
    tex.repeat.set(opts.repeatX ?? 1, opts.repeatY ?? 1);
  }
  if (opts?.anisotropy && opts.anisotropy > 1) {
    tex.anisotropy = opts.anisotropy;
  }
  return tex;
}

/**
 * Shared procedural GPU asset pool for unlimited 3D scene props.
 * All 50 prop types share cached geometries, PBR materials, and CanvasTextures so
 * scenes with dozens or hundreds of roads, bridges, houses, shops, trees, plants,
 * and kitchen/dining items stay crisp and fast without duplicating textures or leaking GPU memory.
 */
export function createStory3DScenePropPool(maxAnisotropy = 1): Story3DScenePropPool {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  const electronicsBuilder = createStory3DElectronicsBuilder({
    trackGeo,
    trackMat,
    trackTex,
    maxAnisotropy,
  });
  const weaponBuilder = createStory3DWeaponBuilder({
    trackGeo,
    trackMat,
  });
  const fireBuilder = createStory3DFireBuilder({
    trackGeo,
    trackMat,
  });
  const waterBuilder = createStory3DWaterBuilder({
    trackGeo,
    trackMat,
  });
  const farmBuilder = createStory3DFarmBuilder({
    trackGeo,
    trackMat,
  });
  const constructionBuilder = createStory3DConstructionBuilder({
    trackGeo,
    trackMat,
  });
  const petBuilder = createStory3DPetBuilder({
    trackGeo,
    trackMat,
  });
  const khmerMusicBuilder = createStory3DKhmerMusicBuilder({
    trackGeo,
    trackMat,
  });

  // --- Procedural Textures ---
  const asphaltTex = trackTex(
    makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#363b44";
        ctx.fillRect(0, 0, w, h);
        // Subtle asphalt grain
        for (let i = 0; i < 4200; i += 1) {
          const x = (i * 73) % w;
          const y = (i * 41 + Math.floor(i / 7) * 19) % h;
          const shade = 44 + ((i * 17) % 28);
          ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
          ctx.fillRect(x, y, 2, 2);
        }
        // Subtle tire tracks
        ctx.fillStyle = "rgba(18,22,28,0.22)";
        ctx.fillRect(0, h * 0.24, w, h * 0.14);
        ctx.fillRect(0, h * 0.62, w, h * 0.14);
        // White edge lines
        ctx.fillStyle = "#e8edf2";
        ctx.fillRect(0, 14, w, 9);
        ctx.fillRect(0, h - 23, w, 9);
        // Dashed yellow center line
        ctx.fillStyle = "#f4c430";
        for (let x = 18; x < w; x += 96) {
          ctx.fillRect(x, h / 2 - 5, 56, 10);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const crosswalkTex = trackTex(
    makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#363b44";
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 2800; i += 1) {
          const x = (i * 89) % w;
          const y = (i * 37) % h;
          const shade = 44 + ((i * 13) % 26);
          ctx.fillStyle = `rgb(${shade},${shade + 2},${shade + 6})`;
          ctx.fillRect(x, y, 2, 2);
        }
        // Edge borders
        ctx.fillStyle = "#e8edf2";
        ctx.fillRect(0, 12, w, 8);
        ctx.fillRect(0, h - 20, w, 8);
        // Crisp zebra stripes
        ctx.fillStyle = "#f3f4f6";
        for (let y = 30; y < h - 30; y += 34) {
          ctx.fillRect(w * 0.22, y, w * 0.56, 20);
        }
        // Stop lines
        ctx.fillRect(w * 0.12, 16, 12, h - 32);
        ctx.fillRect(w * 0.88 - 12, 16, 12, h - 32);
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const cobbleTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#6c655c";
        ctx.fillRect(0, 0, w, h);
        const rows = 8;
        const cols = 6;
        const bh = h / rows;
        const bw = w / cols;
        for (let r = 0; r < rows; r += 1) {
          const offset = r % 2 === 0 ? 0 : bw * 0.5;
          for (let c = -1; c <= cols; c += 1) {
            const x = c * bw + offset;
            const y = r * bh;
            const tone = 128 + (((r * 31 + c * 17) & 31) - 12);
            ctx.fillStyle = `rgb(${tone + 10},${tone + 4},${tone - 4})`;
            ctx.beginPath();
            ctx.roundRect(x + 2, y + 2, bw - 4, bh - 4, 5);
            ctx.fill();
            ctx.strokeStyle = "rgba(50,45,38,0.45)";
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      },
      { repeatX: 2, repeatY: 1, anisotropy: maxAnisotropy }
    )
  );

  const dirtTex = trackTex(
    makeCanvasTexture(
      512,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#a67546";
        ctx.fillRect(0, 0, w, h);
        // Wheel ruts
        ctx.fillStyle = "rgba(110,68,32,0.45)";
        ctx.fillRect(0, h * 0.24, w, h * 0.16);
        ctx.fillRect(0, h * 0.6, w, h * 0.16);
        // Soft sandy center ridge
        ctx.fillStyle = "rgba(210,168,116,0.28)";
        ctx.fillRect(0, h * 0.43, w, h * 0.14);
        // Grass edge dust
        ctx.fillStyle = "rgba(92,126,52,0.42)";
        ctx.fillRect(0, 0, w, 18);
        ctx.fillRect(0, h - 18, w, 18);
        // Pebbles
        for (let i = 0; i < 650; i += 1) {
          const x = (i * 59) % w;
          const y = (i * 31 + (i % 9) * 17) % h;
          ctx.fillStyle = i % 2 === 0 ? "rgba(235,204,160,0.45)" : "rgba(88,58,32,0.4)";
          ctx.fillRect(x, y, 3, 2);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const plankTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#7c5231";
        ctx.fillRect(0, 0, w, h);
        const planks = 8;
        const ph = h / planks;
        for (let i = 0; i < planks; i += 1) {
          const y = i * ph;
          const tone = 115 + ((i * 23) % 28);
          ctx.fillStyle = `rgb(${tone + 18},${tone - 14},${tone - 42})`;
          ctx.fillRect(0, y + 1, w, ph - 2);
          ctx.fillStyle = "rgba(42,24,10,0.55)";
          ctx.fillRect(0, y + ph - 2, w, 2);
          ctx.fillStyle = "rgba(255,225,190,0.08)";
          ctx.fillRect(0, y + 3, w, 2);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const brickTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#c9bca9";
        ctx.fillRect(0, 0, w, h);
        const rows = 10;
        const cols = 4;
        const bh = h / rows;
        const bw = w / cols;
        for (let r = 0; r < rows; r += 1) {
          const off = r % 2 === 0 ? 0 : bw * 0.5;
          for (let c = -1; c <= cols; c += 1) {
            const tone = 148 + (((r * 19 + c * 29) & 31) - 10);
            ctx.fillStyle = `rgb(${tone + 26},${tone - 48},${tone - 66})`;
            ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
          }
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const roofTileTex = trackTex(
    makeCanvasTexture(
      256,
      256,
      (ctx, w, h) => {
        ctx.fillStyle = "#9c3e26";
        ctx.fillRect(0, 0, w, h);
        const rows = 12;
        const cols = 8;
        const rh = h / rows;
        const cw = w / cols;
        for (let r = 0; r < rows; r += 1) {
          const off = r % 2 === 0 ? 0 : cw * 0.5;
          for (let c = -1; c <= cols; c += 1) {
            const shade = 145 + ((r * 17 + c * 23) % 34);
            ctx.fillStyle = `rgb(${shade + 22},${Math.floor(shade * 0.44)},${Math.floor(shade * 0.28)})`;
            ctx.beginPath();
            ctx.arc(c * cw + off + cw * 0.5, r * rh + rh * 0.55, cw * 0.5, 0, Math.PI, false);
            ctx.fill();
            ctx.strokeStyle = "rgba(45,16,10,0.45)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }
        }
      },
      { repeatX: 2, repeatY: 2, anisotropy: maxAnisotropy }
    )
  );

  const stripedAwningRed = trackTex(
    makeCanvasTexture(
      256,
      64,
      (ctx, w, h) => {
        for (let i = 0; i < 8; i += 1) {
          ctx.fillStyle = i % 2 === 0 ? "#c83c32" : "#fff5e4";
          ctx.fillRect(i * (w / 8), 0, w / 8, h);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const stripedAwningGreen = trackTex(
    makeCanvasTexture(
      256,
      64,
      (ctx, w, h) => {
        for (let i = 0; i < 8; i += 1) {
          ctx.fillStyle = i % 2 === 0 ? "#1f5f47" : "#f6eedf";
          ctx.fillRect(i * (w / 8), 0, w / 8, h);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  const stripedAwningPink = trackTex(
    makeCanvasTexture(
      256,
      64,
      (ctx, w, h) => {
        for (let i = 0; i < 8; i += 1) {
          ctx.fillStyle = i % 2 === 0 ? "#e685a2" : "#fff7f2";
          ctx.fillRect(i * (w / 8), 0, w / 8, h);
        }
      },
      { anisotropy: maxAnisotropy }
    )
  );

  // --- Shared PBR Materials ---
  const matAsphalt = trackMat(
    new THREE.MeshStandardMaterial({
      map: asphaltTex,
      roughness: 0.9,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const matCrosswalk = trackMat(
    new THREE.MeshStandardMaterial({
      map: crosswalkTex,
      roughness: 0.88,
      metalness: 0.04,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const matCobble = trackMat(
    new THREE.MeshStandardMaterial({
      map: cobbleTex,
      roughness: 0.86,
      metalness: 0.05,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const matDirt = trackMat(
    new THREE.MeshStandardMaterial({
      map: dirtTex,
      roughness: 0.96,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const matCurb = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb0a99d, roughness: 0.88, metalness: 0.04 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ map: plankTex, roughness: 0.84, metalness: 0.04 })
  );
  const matDarkWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b3120, roughness: 0.86, metalness: 0.04 })
  );
  const matSandstone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9b886b, roughness: 0.92, metalness: 0.04 })
  );
  const matMossStone = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6f7567, roughness: 0.92, metalness: 0.04 })
  );
  const matVermilion = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc22f26, roughness: 0.48, metalness: 0.08 })
  );
  const matGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6b446, roughness: 0.28, metalness: 0.82 })
  );
  const matBrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9a441, roughness: 0.32, metalness: 0.78 })
  );
  const matIron = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2a313b, roughness: 0.36, metalness: 0.74 })
  );
  const matRoofTile = trackMat(
    new THREE.MeshStandardMaterial({ map: roofTileTex, roughness: 0.78, metalness: 0.06 })
  );
  const matDarkTile = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2d3540, roughness: 0.62, metalness: 0.14 })
  );
  const matCreamWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf4ead8, roughness: 0.86, metalness: 0.02 })
  );
  const matModernWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe9eef2, roughness: 0.56, metalness: 0.06 })
  );
  const matBakeryWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf9e5d7, roughness: 0.82, metalness: 0.02 })
  );
  const matBrick = trackMat(
    new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.88, metalness: 0.04 })
  );
  const matGlass = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x99d6f2,
      roughness: 0.12,
      metalness: 0.25,
      transparent: true,
      opacity: 0.62,
    })
  );
  const matWarmGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe49e,
      emissive: 0xffb347,
      emissiveIntensity: 0.78,
      roughness: 0.35,
    })
  );
  const matLanternGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffebd0,
      emissive: 0xffa83b,
      emissiveIntensity: 0.95,
      roughness: 0.3,
    })
  );
  const matRedLantern = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd93829,
      emissive: 0xb82414,
      emissiveIntensity: 0.55,
      roughness: 0.42,
    })
  );
  const matAwningRed = trackMat(
    new THREE.MeshStandardMaterial({ map: stripedAwningRed, roughness: 0.82, side: THREE.DoubleSide })
  );
  const matAwningGreen = trackMat(
    new THREE.MeshStandardMaterial({ map: stripedAwningGreen, roughness: 0.82, side: THREE.DoubleSide })
  );
  const matAwningPink = trackMat(
    new THREE.MeshStandardMaterial({ map: stripedAwningPink, roughness: 0.82, side: THREE.DoubleSide })
  );
  const matBark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b4b32, roughness: 0.92, metalness: 0.02 })
  );
  const matDarkBark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x45302a, roughness: 0.92, metalness: 0.02 })
  );
  const matPalmLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b7d32, roughness: 0.76, side: THREE.DoubleSide })
  );
  const matBananaLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5aa134, roughness: 0.68, side: THREE.DoubleSide })
  );
  const matLeafDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x2d6a36, roughness: 0.82 })
  );
  const matLeafMid = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x438a40, roughness: 0.78 })
  );
  const matLeafLight = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x62ab48, roughness: 0.76 })
  );
  const matPineLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x26593a, roughness: 0.84 })
  );
  const matSakuraA = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7b2c8, roughness: 0.76 })
  );
  const matSakuraB = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfcd6e2, roughness: 0.74 })
  );
  const matBamboo = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6e9c40, roughness: 0.56, metalness: 0.04 })
  );
  const matBambooLeaf = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d8b35, roughness: 0.74, side: THREE.DoubleSide })
  );
  const matFruitOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe68428, roughness: 0.62 })
  );
  const matFruitRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc93838, roughness: 0.56 })
  );
  const matSoil = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x5c422c, roughness: 0.96 })
  );
  const matWater = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f88a8,
      roughness: 0.14,
      metalness: 0.15,
      transparent: true,
      opacity: 0.78,
    })
  );
  const matLotusPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.68, side: THREE.DoubleSide })
  );
  const matFlowerColors = [
    trackMat(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.68 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.64 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.68 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x93c5fd, roughness: 0.68 })),
    trackMat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.66 })),
  ];
  const matRiceGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb7bf43, roughness: 0.8, side: THREE.DoubleSide })
  );

  // --- Shared Kitchen Materials ---
  const matSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.82 })
  );
  const matCastIron = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f242c, roughness: 0.52, metalness: 0.66 })
  );
  const matCeramicWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.04 })
  );
  const matCeramicCream = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.28, metalness: 0.02 })
  );
  const matFridgeMint = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa7e3d4, roughness: 0.24, metalness: 0.14 })
  );
  const matClayStove = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb4532a, roughness: 0.86, metalness: 0.02 })
  );
  const matGlazedJar = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6b3a1f, roughness: 0.28, metalness: 0.16 })
  );
  const matBrothGold = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe69c2e, roughness: 0.18, metalness: 0.06 })
  );
  const matFlameBlue = trackMat(
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 })
  );
  const matFlameOrange = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.9 })
  );
  const matEmberGlow = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xff5a1f,
      emissiveIntensity: 1.25,
      roughness: 0.65,
    })
  );
  const matSteam = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf1f5f9, transparent: true, opacity: 0.44, depthWrite: false })
  );
  const matSoapBlue = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.25, metalness: 0.08 })
  );
  const matBasket = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc29354, roughness: 0.86, metalness: 0.02 })
  );
  const matChiliRed = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.36 })
  );
  const matLimeGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.48 })
  );
  const matCarrotOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.56 })
  );
  const matGarlicWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.66 })
  );
  const matCookerLed = trackMat(
    new THREE.MeshBasicMaterial({ color: 0xf43f5e })
  );
  const matKitchenWater = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      roughness: 0.1,
      metalness: 0.12,
      transparent: true,
      opacity: 0.72,
    })
  );
  const matCounterTop = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdfccb0, roughness: 0.62, metalness: 0.03 })
  );
  const matCopper = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xc97343, roughness: 0.28, metalness: 0.78 })
  );

  // --- Shared Primitive Geometries ---
  const geoRoadSlab = trackGeo(new THREE.BoxGeometry(4.0, 0.05, 2.35));
  const geoCurbLong = trackGeo(new THREE.BoxGeometry(4.0, 0.1, 0.16));
  const geoBox1 = trackGeo(new THREE.BoxGeometry(1, 1, 1));
  const geoCyl1 = trackGeo(new THREE.CylinderGeometry(1, 1, 1, 10));
  const geoSphere1 = trackGeo(new THREE.SphereGeometry(1, 12, 10));
  const geoDodeca1 = trackGeo(new THREE.DodecahedronGeometry(1, 1));
  const geoCone4 = trackGeo(new THREE.ConeGeometry(1, 1, 4));
  const geoCone7 = trackGeo(new THREE.ConeGeometry(1, 1, 7));
  const geoTorus1 = trackGeo(new THREE.TorusGeometry(1, 0.18, 8, 18));
  const geoTorusHalf = trackGeo(new THREE.TorusGeometry(1, 0.18, 8, 14, Math.PI));
  const geoWaterJarLathe = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.19, 0),
        new THREE.Vector2(0.32, 0.24),
        new THREE.Vector2(0.34, 0.48),
        new THREE.Vector2(0.24, 0.72),
        new THREE.Vector2(0.28, 0.8),
      ],
      14
    )
  );
  const geoBowlLathe = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.08, 0),
        new THREE.Vector2(0.16, 0.08),
        new THREE.Vector2(0.19, 0.17),
        new THREE.Vector2(0.17, 0.17),
        new THREE.Vector2(0.14, 0.09),
        new THREE.Vector2(0, 0.03),
      ],
      14
    )
  );
  const geoWokLathe = trackGeo(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.14, 0),
        new THREE.Vector2(0.28, 0.08),
        new THREE.Vector2(0.34, 0.19),
        new THREE.Vector2(0.31, 0.19),
        new THREE.Vector2(0.25, 0.09),
        new THREE.Vector2(0, 0.025),
      ],
      16
    )
  );

  const addMesh = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx = 1,
    sy = 1,
    sz = 1,
    rx = 0,
    ry = 0,
    rz = 0,
    castShadow = true
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.scale.set(sx, sy, sz);
    if (rx || ry || rz) m.rotation.set(rx, ry, rz);
    m.castShadow = castShadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // --- Shared PBR materials for additional roads, bridges, fences, gates & iconic trees ---
  const matWillowLeaf = trackMat(new THREE.MeshStandardMaterial({ color: 0x5f9c4e, roughness: 0.78, metalness: 0.02 }));
  const matFlameRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9381e, roughness: 0.62, metalness: 0.03 }));
  const matFlamboyantOrange = trackMat(new THREE.MeshStandardMaterial({ color: 0xef6c00, roughness: 0.6, metalness: 0.03 }));
  const matChampaCream = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff8e1, roughness: 0.48, metalness: 0.02 }));
  const matHedgeGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x2e6f36, roughness: 0.84, metalness: 0.02 }));
  const matWhitePicket = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.56, metalness: 0.04 }));
  const matThatch = trackMat(new THREE.MeshStandardMaterial({ color: 0x9b7a42, roughness: 0.94, metalness: 0.01 }));
  const matConcreteDeck = trackMat(new THREE.MeshStandardMaterial({ color: 0x9fa5ac, roughness: 0.82, metalness: 0.05 }));

  // --- Builders per prop type ---
  const buildRoad = (
    kind:
      | "asphalt"
      | "cobble"
      | "dirt"
      | "crosswalk"
      | "boardwalk"
      | "brick_path"
      | "stepping_stone"
      | "sidewalk"
  ): THREE.Group => {
    const g = new THREE.Group();
    if (kind === "boardwalk") {
      // Elevated wooden plank lakeside boardwalk with cross-sleepers & low side edging
      addMesh(g, geoBox1, matDarkWood, 0, 0.02, -0.82, 3.84, 0.04, 0.14, 0, 0, 0, false);
      addMesh(g, geoBox1, matDarkWood, 0, 0.02, 0.82, 3.84, 0.04, 0.14, 0, 0, 0, false);
      for (let i = 0; i < 12; i += 1) {
        const px = -1.76 + i * 0.32;
        addMesh(g, geoBox1, i % 2 === 0 ? matWood : matDarkWood, px, 0.055, 0, 0.28, 0.045, 2.08, 0, 0, 0, false);
      }
      for (const sx of [-1.82, 0, 1.82]) {
        for (const sz of [-1.06, 1.06]) {
          addMesh(g, geoBox1, matDarkWood, sx, 0.14, sz, 0.12, 0.24, 0.12);
        }
      }
      addMesh(g, geoBox1, matWood, 0, 0.16, -1.06, 3.76, 0.055, 0.07, 0, 0, 0, false);
      addMesh(g, geoBox1, matWood, 0, 0.16, 1.06, 3.76, 0.055, 0.07, 0, 0, 0, false);
      return g;
    }
    if (kind === "brick_path") {
      addMesh(g, geoBox1, matBrick, 0, 0.025, 0, 3.84, 0.05, 2.04, 0, 0, 0, false);
      addMesh(g, geoCurbLong, matSandstone, 0, 0.05, -1.08, 3.84 / 4.0, 0.9, 0.85, 0, 0, 0, false);
      addMesh(g, geoCurbLong, matSandstone, 0, 0.05, 1.08, 3.84 / 4.0, 0.9, 0.85, 0, 0, 0, false);
      // Corner garden edging stones
      for (const sx of [-1.75, 1.75]) {
        addMesh(g, geoBox1, matMossStone, sx, 0.07, -1.08, 0.26, 0.14, 0.24, 0, 0, 0, false);
        addMesh(g, geoBox1, matMossStone, sx, 0.07, 1.08, 0.26, 0.14, 0.24, 0, 0, 0, false);
      }
      return g;
    }
    if (kind === "stepping_stone") {
      // Soft grass/soil runner base with natural irregular flagstone slabs
      addMesh(g, geoBox1, matSoil, 0, 0.015, 0, 3.6, 0.03, 1.62, 0, 0, 0, false);
      const stones: Array<[number, number, number, number, number]> = [
        [-1.4, -0.18, 0.72, 0.56, 0.12],
        [-0.78, 0.2, 0.66, 0.52, -0.18],
        [-0.12, -0.14, 0.74, 0.58, 0.08],
        [0.54, 0.18, 0.68, 0.54, -0.14],
        [1.18, -0.1, 0.72, 0.56, 0.2],
      ];
      for (const [sx, sz, sw, sd, rotY] of stones) {
        addMesh(g, geoCyl1, matSandstone, sx, 0.045, sz, sw * 0.5, 0.06, sd * 0.5, 0, rotY, 0, false);
        addMesh(g, geoDodeca1, matLeafMid, sx + 0.34, 0.04, sz + (sz > 0 ? -0.34 : 0.34), 0.14, 0.06, 0.12, 0, rotY, 0, false);
      }
      return g;
    }
    if (kind === "sidewalk") {
      // Urban stone-tiled sidewalk promenade with concrete curb & steel bollards
      addMesh(g, geoBox1, matConcreteDeck, 0, 0.04, 0, 4.0, 0.08, 2.24, 0, 0, 0, false);
      for (let i = -3; i <= 3; i += 1) {
        addMesh(g, geoBox1, matCurb, i * 0.56, 0.082, 0, 0.03, 0.01, 2.18, 0, 0, 0, false);
      }
      addMesh(g, geoCurbLong, matCurb, 0, 0.07, 1.12, 1.0, 1.25, 1.25, 0, 0, 0, false);
      addMesh(g, geoCurbLong, matCurb, 0, 0.065, -1.12, 1.0, 1.1, 1.0, 0, 0, 0, false);
      for (const bx of [-1.45, 0, 1.45]) {
        addMesh(g, geoCyl1, matIron, bx, 0.28, 1.02, 0.06, 0.42, 0.06);
        addMesh(g, geoCyl1, matBrass, bx, 0.49, 1.02, 0.068, 0.05, 0.068);
      }
      return g;
    }

    const w = kind === "cobble" ? 3.8 : 4.0;
    const d = kind === "cobble" ? 2.15 : 2.35;
    const mat =
      kind === "asphalt"
        ? matAsphalt
        : kind === "cobble"
          ? matCobble
          : kind === "crosswalk"
            ? matCrosswalk
            : matDirt;
    addMesh(g, geoRoadSlab, mat, 0, 0.025, 0, w / 4.0, 1, d / 2.35, 0, 0, 0, false);

    if (kind === "asphalt" || kind === "crosswalk") {
      addMesh(g, geoCurbLong, matCurb, 0, 0.05, -d / 2 - 0.06, w / 4.0, 1, 1, 0, 0, 0, false);
      addMesh(g, geoCurbLong, matCurb, 0, 0.05, d / 2 + 0.06, w / 4.0, 1, 1, 0, 0, 0, false);
    } else if (kind === "cobble") {
      addMesh(g, geoCurbLong, matSandstone, 0, 0.045, -d / 2 - 0.04, w / 4.0, 0.85, 0.8, 0, 0, 0, false);
      addMesh(g, geoCurbLong, matSandstone, 0, 0.045, d / 2 + 0.04, w / 4.0, 0.85, 0.8, 0, 0, 0, false);
    } else {
      // Dirt road edge stones & grassy tufts
      for (let i = -3; i <= 3; i += 2) {
        addMesh(g, geoDodeca1, matMossStone, i * 0.55, 0.05, -d / 2 - 0.04, 0.14, 0.07, 0.11, 0, i * 0.7, 0, false);
        addMesh(g, geoDodeca1, matMossStone, i * 0.52 + 0.25, 0.05, d / 2 + 0.04, 0.12, 0.06, 0.1, 0, i * 0.5, 0, false);
      }
    }
    return g;
  };

  const buildBridge = (
    kind: "wood" | "stone" | "red_jp" | "bamboo" | "concrete" | "stepping_stone"
  ): THREE.Group => {
    const g = new THREE.Group();
    if (kind === "stepping_stone") {
      // Low flat sandstone slab stepping bridge over shallow streams
      for (let i = 0; i < 4; i += 1) {
        const sx = -1.42 + i * 0.95;
        addMesh(g, geoBox1, matSandstone, sx, 0.11, 0, 0.88, 0.1, 1.32);
        addMesh(g, geoCyl1, matMossStone, sx - 0.24, 0.05, -0.44, 0.14, 0.12, 0.14);
        addMesh(g, geoCyl1, matMossStone, sx + 0.24, 0.05, 0.44, 0.14, 0.12, 0.14);
      }
      for (const sx of [-1.9, 1.9]) {
        for (const sz of [-0.66, 0.66]) {
          addMesh(g, geoBox1, matMossStone, sx, 0.22, sz, 0.22, 0.44, 0.22);
          addMesh(g, geoCone4, matSandstone, sx, 0.48, sz, 0.16, 0.12, 0.16, 0, Math.PI / 4, 0);
        }
      }
      return g;
    }

    const deckMat =
      kind === "stone"
        ? matSandstone
        : kind === "bamboo"
          ? matBamboo
          : kind === "concrete"
            ? matConcreteDeck
            : matWood;
    const railMat =
      kind === "stone"
        ? matSandstone
        : kind === "red_jp"
          ? matVermilion
          : kind === "bamboo"
            ? matDarkBark
            : kind === "concrete"
              ? matSteel
              : matDarkWood;
    const segCount = 9;
    const spanX = 3.8;
    const archH = kind === "red_jp" ? 0.62 : kind === "concrete" ? 0.28 : 0.42;

    // Arched deck planks
    for (let i = 0; i < segCount; i += 1) {
      const t = i / (segCount - 1) - 0.5; // -0.5..0.5
      const x = t * spanX;
      const y = Math.cos(t * Math.PI) * archH;
      const slope = -Math.sin(t * Math.PI) * (archH * Math.PI) / spanX;
      addMesh(g, geoBox1, deckMat, x, y + 0.06, 0, spanX / segCount + 0.08, 0.12, 1.48, 0, 0, slope);
      if (kind !== "stone") {
        // Side beams under deck
        addMesh(g, geoBox1, railMat, x, y - 0.02, -0.68, spanX / segCount + 0.08, 0.14, 0.1, 0, 0, slope);
        addMesh(g, geoBox1, railMat, x, y - 0.02, 0.68, spanX / segCount + 0.08, 0.14, 0.1, 0, 0, slope);
      }
    }

    // Railings & posts
    for (const side of [-0.68, 0.68]) {
      for (let i = 0; i < 5; i += 1) {
        const t = i / 4 - 0.5;
        const x = t * (spanX - 0.2);
        const y = Math.cos(t * Math.PI) * archH;
        const postH = kind === "red_jp" ? 0.58 : kind === "concrete" ? 0.64 : 0.5;
        if (kind === "bamboo") {
          addMesh(g, geoCyl1, matBamboo, x, y + postH * 0.5 + 0.08, side, 0.055, postH, 0.055);
          addMesh(g, geoCyl1, matDarkWood, x, y + postH + 0.06, side, 0.064, 0.05, 0.064);
        } else {
          addMesh(g, geoBox1, railMat, x, y + postH * 0.5 + 0.08, side, 0.11, postH, 0.11);
        }
        if (kind === "red_jp") {
          addMesh(g, geoSphere1, matBrass, x, y + postH + 0.12, side, 0.08, 0.09, 0.08);
        } else if (kind === "stone") {
          addMesh(g, geoCone4, matGold, x, y + postH + 0.16, side, 0.09, 0.18, 0.09, 0, Math.PI / 4, 0);
        } else if (kind === "concrete" && (i === 0 || i === 4)) {
          addMesh(g, geoSphere1, matLanternGlow, x, y + postH + 0.16, side, 0.09, 0.09, 0.09, 0, 0, 0, false);
        }
      }
      // Curved rail bars
      for (let i = 0; i < 8; i += 1) {
        const t = (i + 0.5) / 8 - 0.5;
        const x = t * (spanX - 0.2);
        const y = Math.cos(t * Math.PI) * archH;
        const slope = -Math.sin(t * Math.PI) * (archH * Math.PI) / (spanX - 0.2);
        const barMat = kind === "bamboo" ? matBamboo : railMat;
        addMesh(g, geoBox1, barMat, x, y + 0.56, side, (spanX - 0.2) / 8 + 0.04, 0.075, 0.08, 0, 0, slope);
        addMesh(g, geoBox1, barMat, x, y + 0.34, side, (spanX - 0.2) / 8 + 0.04, 0.055, 0.06, 0, 0, slope);
      }
    }

    // End abutments
    const baseMat =
      kind === "wood" || kind === "bamboo"
        ? matMossStone
        : kind === "concrete"
          ? matCurb
          : matSandstone;
    for (const sx of [-spanX * 0.5, spanX * 0.5]) {
      addMesh(g, geoBox1, baseMat, sx, 0.08, 0, 0.38, 0.16, 1.66);
    }
    return g;
  };

  // Shared cozy bedroom builder placed inside every openable house
  const addCozyHouseBed = (
    parent: THREE.Object3D,
    x: number,
    floorY: number,
    z: number,
    blanketMat: THREE.Material
  ): void => {
    // Low timber bed frame / sleeping mat
    addMesh(parent, geoBox1, matDarkWood, x, floorY + 0.1, z, 0.78, 0.18, 0.92, 0, 0, 0, false);
    // Soft mattress
    addMesh(parent, geoBox1, matCeramicWhite, x, floorY + 0.22, z, 0.72, 0.1, 0.86, 0, 0, 0, false);
    // Fluffy white pillow toward back wall
    addMesh(parent, geoSphere1, matCeramicCream, x, floorY + 0.3, z - 0.3, 0.24, 0.08, 0.15, 0, 0, 0, false);
    // Folded cozy blanket
    addMesh(parent, geoBox1, blanketMat, x, floorY + 0.28, z + 0.12, 0.7, 0.07, 0.56, 0, 0, 0, false);
    // Tiny warm interior lamp glow on back wall
    addMesh(parent, geoSphere1, matWarmGlow, x + 0.44, floorY + 0.55, z - 0.38, 0.07, 0.09, 0.07, 0, 0, 0, false);
  };

  const buildHouseKhmerStilt = (): THREE.Group => {
    const g = new THREE.Group();
    // 6 stilts
    for (const sx of [-0.95, 0, 0.95]) {
      for (const sz of [-0.65, 0.65]) {
        addMesh(g, geoCyl1, matDarkWood, sx, 0.52, sz, 0.075, 1.04, 0.075);
      }
    }
    // Floor deck + veranda
    addMesh(g, geoBox1, matWood, 0, 1.04, 0, 2.35, 0.1, 1.65);
    addMesh(g, geoBox1, matWood, 0, 1.08, 0.92, 2.4, 0.08, 0.55);
    // Veranda railing
    addMesh(g, geoBox1, matDarkWood, -0.32, 1.42, 1.15, 1.65, 0.06, 0.06);
    for (const px of [-1.1, -0.55, 0, 0.48]) {
      addMesh(g, geoBox1, matDarkWood, px, 1.25, 1.15, 0.06, 0.34, 0.06);
    }
    // Realistic wooden staircase running flush from ground (z=2.02, y=0) to veranda edge (z=1.195, y=1.12)
    const stairCenterX = 0.8;
    const stairHalfW = 0.25;
    const stairBottomZ = 2.02;
    const stairTopZ = 1.195;
    const stairTopY = 1.12;
    const stairRun = stairBottomZ - stairTopZ;
    const stairLen = Math.hypot(stairRun, stairTopY);
    const stairMidZ = (stairBottomZ + stairTopZ) * 0.5;
    const stairMidY = stairTopY * 0.5;
    const stairTiltX = -Math.atan2(stairRun, stairTopY);
    // Twin diagonal side stringers
    addMesh(g, geoBox1, matDarkWood, stairCenterX - stairHalfW, stairMidY, stairMidZ, 0.055, stairLen, 0.08, stairTiltX, 0, 0);
    addMesh(g, geoBox1, matDarkWood, stairCenterX + stairHalfW, stairMidY, stairMidZ, 0.055, stairLen, 0.08, stairTiltX, 0, 0);
    // 6 flat horizontal wooden treads
    const treadCount = 6;
    for (let i = 0; i < treadCount; i += 1) {
      const t = (i + 0.5) / treadCount;
      const ty = t * stairTopY;
      const tz = stairBottomZ - t * stairRun;
      addMesh(g, geoBox1, matWood, stairCenterX, ty, tz, stairHalfW * 2 + 0.04, 0.045, 0.19);
    }
    // Twin handrails & bottom/top newel posts
    for (const side of [-1, 1] as const) {
      const rx = stairCenterX + side * (stairHalfW + 0.015);
      addMesh(g, geoBox1, matDarkWood, rx, 0.24, stairBottomZ, 0.045, 0.48, 0.045);
      addMesh(g, geoBox1, matDarkWood, rx, stairTopY + 0.18, stairTopZ + 0.02, 0.045, 0.42, 0.045);
      addMesh(g, geoBox1, matWood, rx, stairMidY + 0.42, stairMidZ, 0.042, stairLen, 0.048, stairTiltX, 0, 0);
    }
    // Hollow cabin walls leaving doorway x: 0.24..0.80 wide open
    addMesh(g, geoBox1, matWood, 0, 1.6, -0.62, 2.15, 1.05, 0.1);
    addMesh(g, geoBox1, matWood, -1.03, 1.6, 0, 0.1, 1.05, 1.35);
    addMesh(g, geoBox1, matWood, 1.03, 1.6, 0, 0.1, 1.05, 1.35);
    addMesh(g, geoBox1, matWood, -0.42, 1.6, 0.63, 1.32, 1.05, 0.1);
    addMesh(g, geoBox1, matWood, 0.94, 1.6, 0.63, 0.28, 1.05, 0.1);
    addMesh(g, geoBox1, matWood, 0.52, 2.02, 0.63, 0.58, 0.22, 0.1);
    addMesh(g, geoBox1, matWarmGlow, -0.6, 1.68, 0.69, 0.32, 0.3, 0.05);
    addMesh(g, geoBox1, matWarmGlow, -0.08, 1.68, 0.69, 0.32, 0.3, 0.05);
    // Cozy sleeping bed inside
    addCozyHouseBed(g, -0.35, 1.09, -0.04, matAwningRed);
    // Hinged wooden door swinging outward onto veranda
    const doorPivot = new THREE.Group();
    doorPivot.name = "shopDoorLeft";
    doorPivot.position.set(0.24, 1.5, 0.64);
    addMesh(doorPivot, geoBox1, matDarkWood, 0.28, 0, 0, 0.56, 0.84, 0.06);
    addMesh(doorPivot, geoSphere1, matGold, 0.48, -0.02, 0.04, 0.035, 0.035, 0.035);
    g.add(doorPivot);
    // Stepped gable roof + golden finials
    addMesh(g, geoCone4, matRoofTile, 0, 2.52, 0, 2.34, 0.94, 1.64, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 2.94, 0, 1.72, 0.09, 0.12);
    addMesh(g, geoCone4, matGold, -0.88, 3.06, 0, 0.08, 0.34, 0.08, 0, 0, 0.32);
    addMesh(g, geoCone4, matGold, 0.88, 3.06, 0, 0.08, 0.34, 0.08, 0, 0, -0.32);
    return g;
  };

  const buildHouseCottage = (): THREE.Group => {
    const g = new THREE.Group();
    // Stone base foundation
    addMesh(g, geoBox1, matSandstone, 0, 0.11, 0, 2.35, 0.22, 1.85);
    // Hollow cream walls leaving doorway x: -0.76..-0.14 open
    addMesh(g, geoBox1, matCreamWall, 0, 0.92, -0.75, 2.15, 1.42, 0.12);
    addMesh(g, geoBox1, matCreamWall, -1.02, 0.92, 0, 0.12, 1.42, 1.62);
    addMesh(g, geoBox1, matCreamWall, 1.02, 0.92, 0, 0.12, 1.42, 1.62);
    addMesh(g, geoBox1, matCreamWall, -0.92, 0.92, 0.75, 0.32, 1.42, 0.12);
    addMesh(g, geoBox1, matCreamWall, 0.47, 0.92, 0.75, 1.22, 1.42, 0.12);
    addMesh(g, geoBox1, matCreamWall, -0.45, 1.4, 0.75, 0.64, 0.46, 0.12);
    // Cozy cottage bedroom inside
    addCozyHouseBed(g, 0.36, 0.22, -0.12, matFridgeMint);
    // Hinged cottage front door with brass handle
    const doorPivot = new THREE.Group();
    doorPivot.name = "shopDoorLeft";
    doorPivot.position.set(-0.76, 0.69, 0.76);
    addMesh(doorPivot, geoBox1, matDarkWood, 0.31, 0, 0, 0.62, 0.94, 0.07);
    addMesh(doorPivot, geoSphere1, matBrass, 0.52, -0.02, 0.048, 0.04, 0.04, 0.04);
    g.add(doorPivot);
    // Roof + chimney
    addMesh(g, geoCone4, matRoofTile, 0, 2.02, 0, 2.28, 0.98, 1.8, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matBrick, 0.68, 2.22, -0.35, 0.32, 0.66, 0.32);
    addMesh(g, geoBox1, matCurb, 0.68, 2.58, -0.35, 0.38, 0.08, 0.38);
    // Warm window + flower box
    addMesh(g, geoBox1, matWarmGlow, 0.48, 0.96, 0.82, 0.54, 0.46, 0.06);
    addMesh(g, geoBox1, matDarkWood, 0.48, 0.69, 0.89, 0.62, 0.12, 0.18);
    addMesh(g, geoSphere1, matFlowerColors[0], 0.34, 0.79, 0.91, 0.08, 0.07, 0.08);
    addMesh(g, geoSphere1, matFlowerColors[1], 0.5, 0.8, 0.91, 0.08, 0.07, 0.08);
    addMesh(g, geoSphere1, matFlowerColors[2], 0.64, 0.79, 0.91, 0.08, 0.07, 0.08);
    return g;
  };

  const buildHouseModern = (): THREE.Group => {
    const g = new THREE.Group();
    // Base pad & porch step
    addMesh(g, geoBox1, matCurb, 0, 0.08, 0.1, 2.65, 0.16, 2.1);
    // Hollow ground floor walls leaving doorway x: -1.10..-0.54 open
    addMesh(g, geoBox1, matModernWall, -0.15, 0.78, -0.74, 2.2, 1.24, 0.12);
    addMesh(g, geoBox1, matModernWall, -1.19, 0.78, 0, 0.12, 1.24, 1.6);
    addMesh(g, geoBox1, matModernWall, 0.89, 0.78, 0, 0.12, 1.24, 1.6);
    addMesh(g, geoBox1, matModernWall, 0.21, 0.78, 0.74, 1.48, 1.24, 0.12);
    addMesh(g, geoBox1, matModernWall, -0.82, 1.28, 0.74, 0.6, 0.26, 0.12);
    // Cozy modern bedroom inside
    addCozyHouseBed(g, 0.22, 0.16, -0.12, matSoapBlue);
    // Upper cantilevered floor
    addMesh(g, geoBox1, matModernWall, 0.08, 1.92, 0.1, 2.48, 1.04, 1.72);
    // Flat dark fascia roof
    addMesh(g, geoBox1, matIron, 0.08, 2.5, 0.1, 2.64, 0.14, 1.88);
    // Timber accent strips beside doorway
    addMesh(g, geoBox1, matWood, -1.18, 1.32, 0.82, 0.16, 2.18, 0.08);
    addMesh(g, geoBox1, matWood, -0.49, 1.32, 0.82, 0.14, 2.18, 0.08);
    // Glass balcony railing & glowing large windows
    addMesh(g, geoBox1, matWarmGlow, 0.25, 0.8, 0.81, 1.15, 0.92, 0.05);
    addMesh(g, geoBox1, matWarmGlow, 0.35, 1.9, 0.97, 1.5, 0.68, 0.05);
    addMesh(g, geoBox1, matGlass, 0.35, 1.56, 1.08, 1.68, 0.34, 0.04, 0, 0, 0, false);
    addMesh(g, geoBox1, matIron, 0.35, 1.74, 1.08, 1.72, 0.04, 0.06);
    // Hinged modern front door
    const doorPivot = new THREE.Group();
    doorPivot.name = "shopDoorLeft";
    doorPivot.position.set(-1.1, 0.66, 0.78);
    addMesh(doorPivot, geoBox1, matDarkWood, 0.28, 0, 0, 0.56, 0.98, 0.06);
    addMesh(doorPivot, geoSphere1, matSteel, 0.48, -0.02, 0.04, 0.036, 0.036, 0.036);
    g.add(doorPivot);
    return g;
  };

  const buildHouseJapanese = (): THREE.Group => {
    const g = new THREE.Group();
    // Stone foundation + tatami floor
    addMesh(g, geoBox1, matMossStone, 0, 0.1, 0, 2.32, 0.2, 1.78);
    addMesh(g, geoBox1, matBasket, 0, 0.205, 0, 2.0, 0.02, 1.46, 0, 0, 0, false);
    // Hollow plaster & timber machiya frame leaving center shoji doorway (-0.48..0.48) open
    addMesh(g, geoBox1, matCreamWall, 0, 0.84, -0.72, 2.12, 1.28, 0.12);
    addMesh(g, geoBox1, matCreamWall, -1.0, 0.84, 0, 0.12, 1.28, 1.56);
    addMesh(g, geoBox1, matCreamWall, 1.0, 0.84, 0, 0.12, 1.28, 1.56);
    addMesh(g, geoBox1, matCreamWall, -0.77, 0.84, 0.72, 0.58, 1.28, 0.12);
    addMesh(g, geoBox1, matCreamWall, 0.77, 0.84, 0.72, 0.58, 1.28, 0.12);
    addMesh(g, geoBox1, matCreamWall, 0, 1.32, 0.72, 1.0, 0.32, 0.12);
    for (const px of [-1.05, -0.48, 0.48, 1.05]) {
      addMesh(g, geoBox1, matDarkWood, px, 0.84, 0.79, 0.08, 1.28, 0.08);
    }
    // Cozy traditional Japanese futon inside
    addCozyHouseBed(g, 0, 0.2, -0.14, matVermilion);
    // Lower eaves
    addMesh(g, geoBox1, matDarkTile, 0, 1.48, 0.96, 2.36, 0.1, 0.56, 0.26, 0, 0);
    // Shoji glowing windows
    addMesh(g, geoBox1, matWarmGlow, -0.77, 0.84, 0.79, 0.46, 0.56, 0.04);
    addMesh(g, geoBox1, matWarmGlow, 0.77, 0.84, 0.79, 0.46, 0.56, 0.04);
    // Sliding shoji double doors
    const slideL = new THREE.Group();
    slideL.name = "shopDoorSlideL";
    slideL.position.set(-0.24, 0.68, 0.76);
    slideL.userData.closedX = 0.24;
    slideL.userData.openShift = 0.48;
    addMesh(slideL, geoBox1, matDarkWood, 0, 0, 0, 0.48, 0.96, 0.05);
    addMesh(slideL, geoBox1, matCreamWall, 0, 0.04, 0.01, 0.38, 0.76, 0.045);
    g.add(slideL);

    const slideR = new THREE.Group();
    slideR.name = "shopDoorSlideR";
    slideR.position.set(0.24, 0.68, 0.76);
    slideR.userData.closedX = 0.24;
    slideR.userData.openShift = 0.48;
    addMesh(slideR, geoBox1, matDarkWood, 0, 0, 0, 0.48, 0.96, 0.05);
    addMesh(slideR, geoBox1, matCreamWall, 0, 0.04, 0.01, 0.38, 0.76, 0.045);
    g.add(slideR);

    // Indigo noren curtain
    addMesh(g, geoBox1, matIron, 0, 1.12, 0.84, 0.68, 0.2, 0.03);
    // Upper hipped dark tile roof
    addMesh(g, geoCone4, matDarkTile, 0, 1.98, 0, 2.48, 0.88, 1.88, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 2.36, 0, 1.42, 0.08, 0.12);
    // Hanging warm porch lantern
    addMesh(g, geoCyl1, matRedLantern, 0.44, 1.2, 1.12, 0.09, 0.22, 0.09);
    return g;
  };

  // --- Extra interior & vendor PBR materials (shared across all shop instances) ---
  const matShopFloor = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb08962, roughness: 0.78, metalness: 0.04 })
  );
  const matShopCeiling = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe6dbc9, roughness: 0.88, side: THREE.DoubleSide })
  );
  const matSkinWarm = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.65, metalness: 0.0 })
  );
  const matSkinKhmer = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe4ad84, roughness: 0.66, metalness: 0.0 })
  );
  const matVendorHairDark = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1a151c, roughness: 0.5, metalness: 0.08 })
  );
  const matVendorHairBrown = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4b3123, roughness: 0.54, metalness: 0.06 })
  );
  const matVendorViolet = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.66, metalness: 0.06 })
  );
  const matVendorGreen = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.72, metalness: 0.04 })
  );
  const matVendorPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.68, metalness: 0.04 })
  );
  const matVendorNavy = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.05 })
  );
  const matClothWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfaf7f2, roughness: 0.74, metalness: 0.02 })
  );
  const matEyeInk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x141016, roughness: 0.4, metalness: 0.05 })
  );
  const matBlush = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.8, transparent: true, opacity: 0.55 })
  );
  const matBread = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xd9943d, roughness: 0.78 })
  );
  const matGlassDoor = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcbeeff,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
    })
  );
  const kramaTexShop = trackTex(
    makeCanvasTexture(
      128,
      128,
      (ctx, w, h) => {
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "#dc2626";
        for (let i = 0; i < w; i += 32) {
          ctx.globalAlpha = 0.8;
          ctx.fillRect(i, 0, 16, h);
          ctx.globalAlpha = 0.55;
          ctx.fillRect(0, i, w, 16);
        }
        ctx.globalAlpha = 1;
      },
      { repeatX: 2, repeatY: 1, anisotropy: maxAnisotropy }
    )
  );
  const matShopKrama = trackMat(
    new THREE.MeshStandardMaterial({ map: kramaTexShop, roughness: 0.82 })
  );

  /** Builds a lively stylized 3D vendor / shopkeeper behind the counter inside a shop. */
  const buildShopVendor = (
    role: "khmer" | "cafe" | "bakery" | "ramen"
  ): THREE.Group => {
    const v = new THREE.Group();
    v.name = "shopVendor";
    const skin = role === "khmer" ? matSkinKhmer : matSkinWarm;
    const hair = role === "cafe" ? matVendorHairBrown : matVendorHairDark;
    const shirt =
      role === "khmer"
        ? matVendorViolet
        : role === "cafe"
          ? matCreamWall
          : role === "bakery"
            ? matClothWhite
            : matVendorNavy;
    const apron =
      role === "khmer"
        ? matShopKrama
        : role === "cafe"
          ? matVendorGreen
          : role === "bakery"
            ? matVendorPink
            : matVermilion;

    const torsoGroup = new THREE.Group();
    torsoGroup.name = "vendorBody";
    v.add(torsoGroup);

    // Legs / lower skirt
    addMesh(torsoGroup, geoCyl1, matVendorNavy, -0.07, 0.2, 0, 0.055, 0.4, 0.055, 0, 0, 0, false);
    addMesh(torsoGroup, geoCyl1, matVendorNavy, 0.07, 0.2, 0, 0.055, 0.4, 0.055, 0, 0, 0, false);
    // Torso & apron
    addMesh(torsoGroup, geoCyl1, shirt, 0, 0.54, 0, 0.16, 0.4, 0.14, 0, 0, 0, false);
    addMesh(torsoGroup, geoBox1, apron, 0, 0.46, 0.11, 0.24, 0.38, 0.06, 0, 0, 0, false);
    // Left arm resting near counter
    addMesh(torsoGroup, geoCyl1, shirt, -0.2, 0.56, 0.05, 0.048, 0.26, 0.048, -0.45, 0, 0.25, false);
    addMesh(torsoGroup, geoSphere1, skin, -0.22, 0.46, 0.14, 0.048, 0.048, 0.048, 0, 0, 0, false);

    // Right arm waving / greeting customers!
    const armPivot = new THREE.Group();
    armPivot.name = "vendorWaveArm";
    armPivot.position.set(0.18, 0.68, 0.02);
    addMesh(armPivot, geoCyl1, shirt, 0.04, 0.11, 0.02, 0.048, 0.24, 0.048, -0.25, 0, -0.35, false);
    addMesh(armPivot, geoSphere1, skin, 0.09, 0.23, 0.06, 0.05, 0.05, 0.05, 0, 0, 0, false);
    torsoGroup.add(armPivot);

    // Head
    const head = new THREE.Group();
    head.name = "vendorHead";
    head.position.set(0, 0.88, 0.01);
    torsoGroup.add(head);
    addMesh(head, geoSphere1, skin, 0, 0.06, 0, 0.185, 0.175, 0.17, 0, 0, 0, false);
    addMesh(head, geoSphere1, hair, 0, 0.11, -0.025, 0.195, 0.155, 0.18, 0, 0, 0, false);
    // Friendly eyes & rosy cheeks
    addMesh(head, geoSphere1, matEyeInk, -0.062, 0.065, 0.158, 0.024, 0.028, 0.016, 0, 0, 0, false);
    addMesh(head, geoSphere1, matEyeInk, 0.062, 0.065, 0.158, 0.024, 0.028, 0.016, 0, 0, 0, false);
    addMesh(head, geoSphere1, matBlush, -0.1, 0.025, 0.145, 0.032, 0.018, 0.012, 0, 0, 0, false);
    addMesh(head, geoSphere1, matBlush, 0.1, 0.025, 0.145, 0.032, 0.018, 0.012, 0, 0, 0, false);

    // Role-specific headgear / cultural detail
    if (role === "khmer") {
      // Hair bun + white Romduol flower + krama shoulder scarf
      addMesh(head, geoSphere1, hair, 0, 0.12, -0.19, 0.095, 0.095, 0.09, 0, 0, 0, false);
      addMesh(head, geoSphere1, matClothWhite, -0.13, 0.16, 0.08, 0.042, 0.042, 0.028, 0, 0, 0, false);
      addMesh(torsoGroup, geoBox1, matShopKrama, 0, 0.72, 0.06, 0.34, 0.065, 0.16, 0, 0, -0.12, false);
    } else if (role === "bakery") {
      // Classic puffy white chef toque hat
      addMesh(head, geoCyl1, matClothWhite, 0, 0.25, 0, 0.14, 0.14, 0.14, 0, 0, 0, false);
      addMesh(head, geoSphere1, matClothWhite, 0, 0.34, 0, 0.175, 0.11, 0.165, 0, 0, 0, false);
    } else if (role === "ramen") {
      // White hachimaki headband & knot
      addMesh(head, geoCyl1, matClothWhite, 0, 0.14, 0, 0.195, 0.055, 0.185, 0, 0, 0, false);
      addMesh(head, geoBox1, matVermilion, 0.17, 0.13, -0.05, 0.08, 0.04, 0.04, 0, 0, -0.35, false);
    } else if (role === "cafe") {
      // Stylish barista green cap
      addMesh(head, geoCyl1, matVendorGreen, 0, 0.18, 0, 0.175, 0.08, 0.17, 0, 0, 0, false);
      addMesh(head, geoBox1, matVendorGreen, 0, 0.15, 0.16, 0.2, 0.028, 0.14, 0.12, 0, 0, false);
    }

    return v;
  };

  /** Helper: shelf with colorful goods mounted on the back wall inside a shop */
  const addBackWallShelves = (parent: THREE.Object3D, z: number, kind: "cafe" | "bakery" | "ramen"): void => {
    addMesh(parent, geoBox1, matDarkWood, 0, 1.38, z, 1.65, 0.06, 0.22, 0, 0, 0, false);
    addMesh(parent, geoBox1, matDarkWood, 0, 1.0, z, 1.65, 0.06, 0.22, 0, 0, 0, false);
    const items =
      kind === "bakery"
        ? [matBread, matFruitOrange, matBread, matFlowerColors[0], matBread]
        : kind === "ramen"
          ? [matVermilion, matClothWhite, matGold, matVermilion, matMossStone]
          : [matClothWhite, matVendorGreen, matGold, matDarkWood, matClothWhite];
    for (let i = 0; i < 5; i += 1) {
      const ix = -0.62 + i * 0.31;
      addMesh(parent, geoCyl1, items[i], ix, 1.49, z + 0.02, 0.065, 0.16, 0.065, 0, 0, 0, false);
      if (i !== 2) {
        addMesh(parent, geoBox1, items[(i + 2) % 5], ix, 1.1, z + 0.02, 0.14, 0.14, 0.12, 0, 0, 0, false);
      }
    }
  };

  const buildShopKhmerStall = (): THREE.Group => {
    const g = new THREE.Group();
    // 4 timber posts
    for (const sx of [-0.98, 0.98]) {
      for (const sz of [-0.62, 0.56]) {
        addMesh(g, geoBox1, matDarkWood, sx, 0.92, sz, 0.1, 1.84, 0.1);
      }
    }
    // Slight wooden stall mat behind counter so vendor stands clean
    addMesh(g, geoBox1, matWood, 0, 0.03, -0.34, 1.98, 0.06, 0.68, 0, 0, 0, false);
    // Counter bench & woven krama-striped cloth skirt
    addMesh(g, geoBox1, matWood, 0, 0.64, -0.02, 2.02, 0.08, 0.52);
    addMesh(g, geoBox1, matAwningRed, 0, 0.32, 0.22, 1.96, 0.58, 0.06);
    // Slanted striped awning roof
    addMesh(g, geoBox1, matAwningRed, 0, 1.88, 0.06, 2.36, 0.07, 1.72, 0.16, 0, 0);
    // Fruit baskets on counter
    for (let i = 0; i < 3; i += 1) {
      const bx = -0.6 + i * 0.6;
      addMesh(g, geoCyl1, matSandstone, bx, 0.74, 0.0, 0.19, 0.12, 0.19);
      const fruitMat = i === 0 ? matFruitOrange : i === 1 ? matFruitRed : matBananaLeaf;
      addMesh(g, geoSphere1, fruitMat, bx, 0.83, 0.0, 0.15, 0.1, 0.15);
    }
    // Glowing hanging market lantern
    addMesh(g, geoCyl1, matLanternGlow, 0, 1.58, 0.44, 0.1, 0.22, 0.1, 0, 0, 0, false);
    // Khmer market vendor smiling behind the fruit counter!
    const vendor = buildShopVendor("khmer");
    vendor.position.set(0, 0.06, -0.44);
    g.add(vendor);

    // Flip-up wooden stall shutter / gate (lifts smoothly up under awning when open, drops down when closed!)
    const flipShutter = new THREE.Group();
    flipShutter.name = "shopDoorFlip";
    flipShutter.position.set(0, 1.66, 0.56);
    addMesh(flipShutter, geoBox1, matWood, 0, -0.48, 0, 1.88, 0.96, 0.055);
    addMesh(flipShutter, geoBox1, matDarkWood, 0, -0.94, 0.02, 1.92, 0.06, 0.07);
    addMesh(flipShutter, geoBox1, matDarkWood, -0.92, -0.48, 0.02, 0.06, 0.94, 0.07);
    addMesh(flipShutter, geoBox1, matDarkWood, 0.92, -0.48, 0.02, 0.06, 0.94, 0.07);
    flipShutter.rotation.x = -1.48; // starts open
    g.add(flipShutter);
    return g;
  };

  const buildShopCafe = (): THREE.Group => {
    const g = new THREE.Group();
    // Hollow walk-in tiled floor base (top at y = 0.16)
    addMesh(g, geoBox1, matCurb, 0, 0.08, 0.08, 2.52, 0.16, 2.02, 0, 0, 0, false);
    addMesh(g, geoBox1, matShopFloor, 0, 0.165, 0.04, 2.28, 0.02, 1.72, 0, 0, 0, false);
    // Back wall + Left wall + Right wall (hollow room!)
    addMesh(g, geoBox1, matBrick, 0, 1.07, -0.84, 2.42, 1.82, 0.14);
    addMesh(g, geoBox1, matBrick, -1.14, 1.07, 0.0, 0.16, 1.82, 1.76);
    addMesh(g, geoBox1, matBrick, 1.14, 1.07, 0.0, 0.16, 1.82, 1.76);
    // Interior cream ceiling + glowing pendant lamp
    addMesh(g, geoBox1, matShopCeiling, 0, 1.94, 0, 2.3, 0.06, 1.76, 0, 0, 0, false);
    addMesh(g, geoCyl1, matLanternGlow, 0.05, 1.66, 0.08, 0.12, 0.14, 0.12, 0, 0, 0, false);
    // Flat fascia roof
    addMesh(g, geoBox1, matIron, 0, 2.06, 0, 2.56, 0.2, 1.96);

    // Front right display window wall (x from +0.06 to +1.18 -> leaves doorway -0.98..+0.04 WIDE OPEN!)
    addMesh(g, geoBox1, matBrick, 0.62, 0.44, 0.8, 1.12, 0.56, 0.14);
    addMesh(g, geoBox1, matBrick, 0.62, 1.7, 0.8, 1.12, 0.56, 0.14);
    addMesh(g, geoBox1, matGlassDoor, 0.62, 1.07, 0.8, 1.02, 0.72, 0.04, 0, 0, 0, false);
    addMesh(g, geoBox1, matWood, 0.62, 0.72, 0.9, 1.14, 0.07, 0.22);
    // Doorway header + left narrow frame jamb
    addMesh(g, geoBox1, matBrick, -0.47, 1.7, 0.8, 1.1, 0.56, 0.14);
    addMesh(g, geoBox1, matDarkWood, -1.03, 0.79, 0.8, 0.12, 1.26, 0.16);
    // Green & cream striped café awning
    addMesh(g, geoBox1, matAwningGreen, 0.02, 1.62, 1.08, 2.38, 0.07, 0.72, 0.42, 0, 0);
    // Side chalk menu board
    addMesh(g, geoBox1, matIron, -1.16, 0.46, 1.06, 0.34, 0.56, 0.07, -0.15, 0.28, 0);

    // Interior barista counter + espresso machine + cups + back wall shelves
    addBackWallShelves(g, -0.68, "cafe");
    addMesh(g, geoBox1, matWood, 0.18, 0.48, -0.34, 1.68, 0.64, 0.38);
    addMesh(g, geoBox1, matDarkWood, 0.18, 0.82, -0.34, 1.74, 0.06, 0.44);
    addMesh(g, geoBox1, matIron, 0.68, 0.99, -0.36, 0.34, 0.28, 0.26, 0, 0, 0, false);
    addMesh(g, geoCyl1, matClothWhite, 0.1, 0.9, -0.32, 0.055, 0.1, 0.055, 0, 0, 0, false);
    addMesh(g, geoCyl1, matClothWhite, -0.1, 0.9, -0.32, 0.055, 0.1, 0.055, 0, 0, 0, false);

    // Friendly barista standing inside behind the counter!
    const vendor = buildShopVendor("cafe");
    vendor.position.set(0.18, 0.16, -0.62);
    g.add(vendor);

    // Hinged wood-and-glass café door swinging outward to the left
    const doorPivot = new THREE.Group();
    doorPivot.name = "shopDoorLeft";
    doorPivot.position.set(-0.96, 0.16, 0.82);
    addMesh(doorPivot, geoBox1, matDarkWood, 0.49, 0.62, 0, 0.96, 1.24, 0.06);
    addMesh(doorPivot, geoBox1, matGlassDoor, 0.49, 0.78, 0, 0.66, 0.62, 0.03, 0, 0, 0, false);
    addMesh(doorPivot, geoSphere1, matBrass, 0.84, 0.6, 0.05, 0.045, 0.045, 0.045, 0, 0, 0, false);
    doorPivot.rotation.y = -1.85; // starts open
    g.add(doorPivot);
    return g;
  };

  const buildShopBakery = (): THREE.Group => {
    const g = new THREE.Group();
    // Hollow walk-in floor base (top at y = 0.16)
    addMesh(g, geoBox1, matCurb, 0, 0.08, 0.08, 2.52, 0.16, 2.02, 0, 0, 0, false);
    addMesh(g, geoBox1, matShopFloor, 0, 0.165, 0.04, 2.28, 0.02, 1.72, 0, 0, 0, false);
    // Back wall + Left wall + Right wall
    addMesh(g, geoBox1, matBakeryWall, 0, 1.04, -0.84, 2.42, 1.76, 0.14);
    addMesh(g, geoBox1, matBakeryWall, -1.14, 1.04, 0.0, 0.16, 1.76, 1.76);
    addMesh(g, geoBox1, matBakeryWall, 1.14, 1.04, 0.0, 0.16, 1.76, 1.76);
    addMesh(g, geoBox1, matShopCeiling, 0, 1.9, 0, 2.3, 0.06, 1.76, 0, 0, 0, false);
    addMesh(g, geoCyl1, matLanternGlow, -0.05, 1.62, 0.08, 0.12, 0.14, 0.12, 0, 0, 0, false);
    // Terracotta pitched roof
    addMesh(g, geoCone4, matRoofTile, 0, 2.28, 0, 2.48, 0.78, 1.94, 0, Math.PI / 4, 0);

    // Front left pastry display window wall (leaves doorway -0.04..+0.98 WIDE OPEN!)
    addMesh(g, geoBox1, matBakeryWall, -0.62, 0.44, 0.8, 1.12, 0.56, 0.14);
    addMesh(g, geoBox1, matBakeryWall, -0.62, 1.68, 0.8, 1.12, 0.52, 0.14);
    addMesh(g, geoBox1, matGlassDoor, -0.62, 1.06, 0.8, 1.02, 0.7, 0.04, 0, 0, 0, false);
    // Doorway header + right narrow frame jamb
    addMesh(g, geoBox1, matBakeryWall, 0.47, 1.68, 0.8, 1.1, 0.52, 0.14);
    addMesh(g, geoBox1, matWood, 1.03, 0.79, 0.8, 0.12, 1.26, 0.16);
    // Pink scalloped awning + round bakery sign
    addMesh(g, geoBox1, matAwningPink, 0, 1.58, 1.06, 2.34, 0.07, 0.68, 0.4, 0, 0);
    addMesh(g, geoBox1, matIron, 1.26, 1.62, 0.42, 0.28, 0.05, 0.05);
    addMesh(g, geoCyl1, matGold, 1.38, 1.44, 0.42, 0.18, 0.06, 0.18, Math.PI / 2, 0, 0);

    // Interior bakery counter + bread loaves + cake stand + back wall shelves
    addBackWallShelves(g, -0.68, "bakery");
    addMesh(g, geoBox1, matWood, -0.18, 0.48, -0.34, 1.68, 0.64, 0.38);
    addMesh(g, geoBox1, matCreamWall, -0.18, 0.82, -0.34, 1.74, 0.06, 0.44);
    addMesh(g, geoSphere1, matBread, -0.66, 0.9, -0.32, 0.16, 0.075, 0.09, 0, 0.3, 0, false);
    addMesh(g, geoSphere1, matBread, -0.36, 0.9, -0.32, 0.14, 0.07, 0.09, 0, -0.2, 0, false);
    addMesh(g, geoCyl1, matFlowerColors[0], 0.18, 0.92, -0.34, 0.15, 0.12, 0.15, 0, 0, 0, false);

    // Smiling baker wearing white chef toque behind the counter!
    const vendor = buildShopVendor("bakery");
    vendor.position.set(-0.2, 0.16, -0.62);
    g.add(vendor);

    // Hinged timber bakery door swinging outward to the right
    const doorPivot = new THREE.Group();
    doorPivot.name = "shopDoorRight";
    doorPivot.position.set(0.96, 0.16, 0.82);
    addMesh(doorPivot, geoBox1, matWood, -0.49, 0.62, 0, 0.96, 1.24, 0.06);
    addMesh(doorPivot, geoBox1, matGlassDoor, -0.49, 0.78, 0, 0.64, 0.6, 0.03, 0, 0, 0, false);
    addMesh(doorPivot, geoSphere1, matBrass, -0.84, 0.6, 0.05, 0.045, 0.045, 0.045, 0, 0, 0, false);
    doorPivot.rotation.y = 1.85; // starts open
    g.add(doorPivot);
    return g;
  };

  const buildShopRamen = (): THREE.Group => {
    const g = new THREE.Group();
    // Hollow walk-in wooden deck floor (top at y = 0.16)
    addMesh(g, geoBox1, matCurb, 0, 0.08, 0.08, 2.52, 0.16, 1.98, 0, 0, 0, false);
    addMesh(g, geoBox1, matShopFloor, 0, 0.165, 0.04, 2.28, 0.02, 1.68, 0, 0, 0, false);
    // Back wall + Left wall + Right wall
    addMesh(g, geoBox1, matDarkWood, 0, 1.04, -0.82, 2.4, 1.76, 0.14);
    addMesh(g, geoBox1, matDarkWood, -1.14, 1.04, 0.0, 0.16, 1.76, 1.72);
    addMesh(g, geoBox1, matDarkWood, 1.14, 1.04, 0.0, 0.16, 1.76, 1.72);
    addMesh(g, geoBox1, matShopCeiling, 0, 1.88, 0, 2.3, 0.06, 1.72, 0, 0, 0, false);
    addMesh(g, geoCyl1, matLanternGlow, 0, 1.62, 0.06, 0.13, 0.15, 0.13, 0, 0, 0, false);
    // Front narrow door jambs (leaves wide center doorway -0.78..+0.78 open!)
    addMesh(g, geoBox1, matDarkWood, -0.96, 0.88, 0.78, 0.36, 1.44, 0.14);
    addMesh(g, geoBox1, matDarkWood, 0.96, 0.88, 0.78, 0.36, 1.44, 0.14);
    addMesh(g, geoBox1, matDarkWood, 0, 1.66, 0.78, 2.28, 0.36, 0.14);
    // Tiled overhanging roof
    addMesh(g, geoBox1, matDarkTile, 0, 1.98, 0.16, 2.66, 0.16, 2.12, 0.13, 0, 0);
    // Crimson noren curtains fluttering above doorway
    const norenGroup = new THREE.Group();
    norenGroup.name = "propSwayCrown";
    norenGroup.position.set(0, 1.48, 0.88);
    for (let i = -1.5; i <= 1.5; i += 1) {
      addMesh(norenGroup, geoBox1, matVermilion, i * 0.38, -0.15, 0, 0.32, 0.3, 0.03, 0, 0, 0, false);
    }
    g.add(norenGroup);
    // Twin glowing red paper lanterns
    addMesh(g, geoCyl1, matRedLantern, -1.04, 1.46, 0.98, 0.12, 0.28, 0.12);
    addMesh(g, geoCyl1, matRedLantern, 1.04, 1.46, 0.98, 0.12, 0.28, 0.12);

    // Interior ramen counter + bowls + back shelves
    addBackWallShelves(g, -0.66, "ramen");
    addMesh(g, geoBox1, matDarkWood, 0, 0.48, -0.34, 1.92, 0.64, 0.38);
    addMesh(g, geoBox1, matWood, 0, 0.82, -0.34, 1.98, 0.06, 0.44);
    for (const bx of [-0.48, 0, 0.48]) {
      addMesh(g, geoCyl1, matVermilion, bx, 0.9, -0.34, 0.11, 0.1, 0.11, 0, 0, 0, false);
      addMesh(g, geoCyl1, matWarmGlow, bx, 0.945, -0.34, 0.09, 0.02, 0.09, 0, 0, 0, false);
    }

    // Energetic ramen chef wearing white hachimaki headband behind counter!
    const vendor = buildShopVendor("ramen");
    vendor.position.set(0, 0.16, -0.6);
    g.add(vendor);

    // Twin sliding shoji wooden lattice doors gliding outward left & right!
    const slideL = new THREE.Group();
    slideL.name = "shopDoorSlideL";
    slideL.position.set(-0.92, 0.16, 0.78);
    addMesh(slideL, geoBox1, matDarkWood, 0, 0.64, 0, 0.76, 1.28, 0.05);
    addMesh(slideL, geoBox1, matGlassDoor, 0, 0.76, 0, 0.56, 0.72, 0.025, 0, 0, 0, false);
    g.add(slideL);

    const slideR = new THREE.Group();
    slideR.name = "shopDoorSlideR";
    slideR.position.set(0.92, 0.16, 0.78);
    addMesh(slideR, geoBox1, matDarkWood, 0, 0.64, 0, 0.76, 1.28, 0.05);
    addMesh(slideR, geoBox1, matGlassDoor, 0, 0.76, 0, 0.56, 0.72, 0.025, 0, 0, 0, false);
    g.add(slideR);

    // Two cozy stools flanking doorway outside
    for (const sx of [-0.96, 0.96]) {
      addMesh(g, geoCyl1, matDarkWood, sx, 0.24, 1.12, 0.055, 0.32, 0.055);
      addMesh(g, geoCyl1, matWood, sx, 0.4, 1.12, 0.14, 0.055, 0.14);
    }
    return g;
  };

  // Shared helper for crisp striped canvas awnings & auto-door sensor LEDs
  const makeStripedAwningMat = (colorA: string, colorB: string): THREE.MeshStandardMaterial => {
    const tex = trackTex(
      makeCanvasTexture(
        128,
        64,
        (ctx, w, h) => {
          const stripeW = 16;
          for (let x = 0; x < w; x += stripeW) {
            ctx.fillStyle = (x / stripeW) % 2 === 0 ? colorA : colorB;
            ctx.fillRect(x, 0, stripeW, h);
          }
        },
        { repeatX: 2, repeatY: 1, anisotropy: maxAnisotropy }
      )
    );
    return trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.72, metalness: 0.04 }));
  };

  const makeShopSolidMat = (hex: number, roughness = 0.65, metalness = 0.06, emissive = 0, emissiveIntensity = 0): THREE.MeshStandardMaterial =>
    trackMat(
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness,
        metalness,
        ...(emissive ? { emissive, emissiveIntensity } : {}),
      })
    );

  const matSensorOpen = makeShopSolidMat(0x22c55e, 0.25, 0.1, 0x22c55e, 1.35);
  const matSensorClosed = makeShopSolidMat(0xf59e0b, 0.35, 0.1, 0xf59e0b, 0.55);

  const attachAutoSensorBar = (parent: THREE.Object3D, x: number, y: number, z: number, width = 0.68): void => {
    // Dark metal housing above the automatic doorway
    addMesh(parent, geoBox1, matIron, x, y, z, width, 0.08, 0.1, 0, 0, 0, false);
    const led = addMesh(parent, geoBox1, matSensorClosed, x, y - 0.005, z + 0.052, width * 0.42, 0.024, 0.015, 0, 0, 0, false);
    led.name = "shopSensorLed";
  };

  const makeShopBadgeMat = (bg: string, fg: string, glyph: string): THREE.MeshStandardMaterial => {
    const tex = trackTex(
      makeCanvasTexture(
        256,
        96,
        (ctx, w, h) => {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
          ctx.strokeStyle = fg;
          ctx.lineWidth = 6;
          ctx.strokeRect(5, 5, w - 10, h - 10);
          ctx.fillStyle = fg;
          ctx.font = 'bold 42px "Kantumruy Pro", "Noto Sans Khmer", sans-serif';
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(glyph, w / 2, h / 2 + 2);
        },
        { anisotropy: maxAnisotropy }
      )
    );
    return trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42, metalness: 0.08 }));
  };

  interface ModernShopConfig {
    wallHex: number;
    trimHex: number;
    floorHex: number;
    awningA: string;
    awningB: string;
    signBg: string;
    signFg: string;
    signText: string;
    doorStyle: "slide" | "hinge_left" | "hinge_right";
    vendorRole: "khmer" | "cafe" | "bakery" | "ramen";
    shelfItems: THREE.Material[];
    counterAccent: (g: THREE.Group) => void;
    exteriorAccent?: (g: THREE.Group) => void;
    roofStyle?: "flat" | "pitched" | "stepped";
    roofHex?: number;
  }

  const buildModernWalkInShop = (cfg: ModernShopConfig): THREE.Group => {
    const g = new THREE.Group();
    const matWall = makeShopSolidMat(cfg.wallHex, 0.78, 0.04);
    const matTrim = makeShopSolidMat(cfg.trimHex, 0.42, 0.25);
    const matFloor = makeShopSolidMat(cfg.floorHex, 0.52, 0.08);
    const matAwning = makeStripedAwningMat(cfg.awningA, cfg.awningB);
    const matSign = makeShopBadgeMat(cfg.signBg, cfg.signFg, cfg.signText);
    const matRoof = makeShopSolidMat(cfg.roofHex ?? cfg.trimHex, 0.56, 0.18);

    // Grounded hollow walk-in floor slab (top at y = 0.16)
    addMesh(g, geoBox1, matCurb, 0, 0.08, 0.08, 2.58, 0.16, 2.02, 0, 0, 0, false);
    addMesh(g, geoBox1, matFloor, 0, 0.165, 0.04, 2.32, 0.02, 1.72, 0, 0, 0, false);
    // Back + Left + Right walls
    addMesh(g, geoBox1, matWall, 0, 1.07, -0.84, 2.48, 1.82, 0.14);
    addMesh(g, geoBox1, matWall, -1.16, 1.07, 0.0, 0.16, 1.82, 1.76);
    addMesh(g, geoBox1, matWall, 1.16, 1.07, 0.0, 0.16, 1.82, 1.76);
    // Ceiling + warm interior lamp
    addMesh(g, geoBox1, matShopCeiling, 0, 1.94, 0, 2.34, 0.06, 1.76, 0, 0, 0, false);
    addMesh(g, geoCyl1, matLanternGlow, 0, 1.68, 0.08, 0.14, 0.12, 0.14, 0, 0, 0, false);

    // Roof silhouette variety
    if (cfg.roofStyle === "pitched") {
      addMesh(g, geoCone4, matRoof, 0, 2.34, 0, 2.58, 0.82, 2.02, 0, Math.PI / 4, 0);
    } else if (cfg.roofStyle === "stepped") {
      addMesh(g, geoBox1, matRoof, 0, 2.08, 0, 2.62, 0.22, 1.98);
      addMesh(g, geoBox1, matTrim, 0, 2.26, 0.22, 2.3, 0.14, 1.3);
    } else {
      addMesh(g, geoBox1, matRoof, 0, 2.07, 0, 2.62, 0.22, 1.98);
    }

    // Back wall stocked display shelves
    addMesh(g, geoBox1, matDarkWood, 0, 1.38, -0.68, 1.72, 0.06, 0.22, 0, 0, 0, false);
    addMesh(g, geoBox1, matDarkWood, 0, 1.0, -0.68, 1.72, 0.06, 0.22, 0, 0, 0, false);
    for (let i = 0; i < 6; i += 1) {
      const ix = -0.68 + i * 0.27;
      const itemMat = cfg.shelfItems[i % cfg.shelfItems.length];
      const itemMatB = cfg.shelfItems[(i + 2) % cfg.shelfItems.length];
      addMesh(g, geoBox1, itemMat, ix, 1.5, -0.66, 0.15, 0.18, 0.12, 0, 0, 0, false);
      addMesh(g, geoCyl1, itemMatB, ix, 1.11, -0.66, 0.065, 0.17, 0.065, 0, 0, 0, false);
    }

    // Interior checkout counter
    addMesh(g, geoBox1, matTrim, 0, 0.48, -0.34, 1.76, 0.64, 0.38);
    addMesh(g, geoBox1, matCreamWall, 0, 0.82, -0.34, 1.82, 0.06, 0.44);
    cfg.counterAccent(g);

    // Friendly shopkeeper behind counter
    const vendor = buildShopVendor(cfg.vendorRole);
    vendor.position.set(0, 0.16, -0.6);
    g.add(vendor);

    // Front signboard
    addMesh(g, geoBox1, matTrim, 0, 2.02, 1.0, 2.1, 0.48, 0.1);
    addMesh(g, geoBox1, matSign, 0, 2.02, 1.055, 1.98, 0.38, 0.02, 0, 0, 0, false);

    // Striped storefront awning
    addMesh(g, geoBox1, matAwning, 0, 1.64, 1.12, 2.48, 0.07, 0.68, 0.38, 0, 0);

    // Doorway framing & automatic door mechanism matching SHOP_INTERIOR_SPECS
    if (cfg.doorStyle === "slide") {
      // Twin automatic sliding glass doors centered (-0.76..+0.76)
      addMesh(g, geoBox1, matWall, -1.0, 0.9, 0.8, 0.44, 1.48, 0.14);
      addMesh(g, geoBox1, matWall, 1.0, 0.9, 0.8, 0.44, 1.48, 0.14);
      addMesh(g, geoBox1, matWall, 0, 1.7, 0.8, 2.38, 0.34, 0.14);
      attachAutoSensorBar(g, 0, 1.54, 0.89, 0.72);

      const slideL = new THREE.Group();
      slideL.name = "shopDoorSlideL";
      slideL.userData.closedX = 0.37;
      slideL.userData.openShift = 0.66;
      slideL.position.set(-1.03, 0.16, 0.8);
      addMesh(slideL, geoBox1, matTrim, 0, 0.66, 0, 0.74, 1.32, 0.055);
      addMesh(slideL, geoBox1, matGlassDoor, 0, 0.68, 0, 0.58, 1.1, 0.025, 0, 0, 0, false);
      addMesh(slideL, geoBox1, matTrim, 0.27, 0.66, 0.036, 0.035, 0.36, 0.025, 0, 0, 0, false);
      g.add(slideL);

      const slideR = new THREE.Group();
      slideR.name = "shopDoorSlideR";
      slideR.userData.closedX = 0.37;
      slideR.userData.openShift = 0.66;
      slideR.position.set(1.03, 0.16, 0.8);
      addMesh(slideR, geoBox1, matTrim, 0, 0.66, 0, 0.74, 1.32, 0.055);
      addMesh(slideR, geoBox1, matGlassDoor, 0, 0.68, 0, 0.58, 1.1, 0.025, 0, 0, 0, false);
      addMesh(slideR, geoBox1, matTrim, -0.27, 0.66, 0.036, 0.035, 0.36, 0.025, 0, 0, 0, false);
      g.add(slideR);
    } else if (cfg.doorStyle === "hinge_left") {
      // Front right display window wall, doorway on left (-0.98..+0.04)
      addMesh(g, geoBox1, matWall, 0.62, 0.44, 0.8, 1.14, 0.56, 0.14);
      addMesh(g, geoBox1, matWall, 0.62, 1.7, 0.8, 1.14, 0.56, 0.14);
      addMesh(g, geoBox1, matGlassDoor, 0.62, 1.07, 0.8, 1.02, 0.72, 0.04, 0, 0, 0, false);
      addMesh(g, geoBox1, matWall, -0.47, 1.7, 0.8, 1.1, 0.56, 0.14);
      addMesh(g, geoBox1, matTrim, -1.04, 0.79, 0.8, 0.12, 1.26, 0.16);
      attachAutoSensorBar(g, -0.47, 1.48, 0.89, 0.54);

      const doorPivot = new THREE.Group();
      doorPivot.name = "shopDoorLeft";
      doorPivot.position.set(-0.96, 0.16, 0.82);
      addMesh(doorPivot, geoBox1, matTrim, 0.49, 0.62, 0, 0.96, 1.24, 0.06);
      addMesh(doorPivot, geoBox1, matGlassDoor, 0.49, 0.74, 0, 0.68, 0.72, 0.03, 0, 0, 0, false);
      addMesh(doorPivot, geoSphere1, matBrass, 0.84, 0.6, 0.05, 0.045, 0.045, 0.045, 0, 0, 0, false);
      doorPivot.rotation.y = -1.85;
      g.add(doorPivot);
    } else {
      // Front left display window wall, doorway on right (-0.04..+0.98)
      addMesh(g, geoBox1, matWall, -0.62, 0.44, 0.8, 1.14, 0.56, 0.14);
      addMesh(g, geoBox1, matWall, -0.62, 1.7, 0.8, 1.14, 0.56, 0.14);
      addMesh(g, geoBox1, matGlassDoor, -0.62, 1.07, 0.8, 1.02, 0.72, 0.04, 0, 0, 0, false);
      addMesh(g, geoBox1, matWall, 0.47, 1.7, 0.8, 1.1, 0.56, 0.14);
      addMesh(g, geoBox1, matTrim, 1.04, 0.79, 0.8, 0.12, 1.26, 0.16);
      attachAutoSensorBar(g, 0.47, 1.48, 0.89, 0.54);

      const doorPivot = new THREE.Group();
      doorPivot.name = "shopDoorRight";
      doorPivot.position.set(0.96, 0.16, 0.82);
      addMesh(doorPivot, geoBox1, matTrim, -0.49, 0.62, 0, 0.96, 1.24, 0.06);
      addMesh(doorPivot, geoBox1, matGlassDoor, -0.49, 0.74, 0, 0.68, 0.72, 0.03, 0, 0, 0, false);
      addMesh(doorPivot, geoSphere1, matBrass, -0.84, 0.6, 0.05, 0.045, 0.045, 0.045, 0, 0, 0, false);
      doorPivot.rotation.y = 1.85;
      g.add(doorPivot);
    }

    if (cfg.exteriorAccent) cfg.exteriorAccent(g);
    return g;
  };

  interface KioskShopConfig {
    awningA: string;
    awningB: string;
    counterHex: number;
    shutterHex: number;
    signBg: string;
    signFg: string;
    signText: string;
    vendorRole: "khmer" | "cafe" | "bakery" | "ramen";
    displayBuilder: (g: THREE.Group) => void;
    raisedDeck?: boolean;
  }

  const buildMarketKioskShop = (cfg: KioskShopConfig): THREE.Group => {
    const g = new THREE.Group();
    const matAwning = makeStripedAwningMat(cfg.awningA, cfg.awningB);
    const matCounter = makeShopSolidMat(cfg.counterHex, 0.68, 0.08);
    const matShutter = makeShopSolidMat(cfg.shutterHex, 0.48, 0.4);
    const matSign = makeShopBadgeMat(cfg.signBg, cfg.signFg, cfg.signText);

    if (cfg.raisedDeck) {
      addMesh(g, geoBox1, matCurb, 0, 0.06, 0.02, 2.38, 0.12, 1.66, 0, 0, 0, false);
    } else {
      addMesh(g, geoBox1, matWood, 0, 0.03, -0.34, 2.08, 0.06, 0.68, 0, 0, 0, false);
    }
    for (const sx of [-1.02, 1.02]) {
      for (const sz of [-0.62, 0.56]) {
        addMesh(g, geoBox1, matDarkWood, sx, 0.94, sz, 0.1, 1.88, 0.1);
      }
    }
    // Counter bench & vibrant front apron
    addMesh(g, geoBox1, matWood, 0, 0.66, -0.02, 2.1, 0.08, 0.56);
    addMesh(g, geoBox1, matCounter, 0, 0.34, 0.24, 2.04, 0.6, 0.08);
    // Striped slanted roof awning + front sign
    addMesh(g, geoBox1, matAwning, 0, 1.92, 0.08, 2.48, 0.08, 1.82, 0.15, 0, 0);
    addMesh(g, geoBox1, matSign, 0, 2.02, 0.88, 1.66, 0.32, 0.06, 0, 0, 0, false);
    addMesh(g, geoCyl1, matLanternGlow, 0, 1.6, 0.44, 0.09, 0.18, 0.09, 0, 0, 0, false);

    cfg.displayBuilder(g);

    const vendor = buildShopVendor(cfg.vendorRole);
    vendor.position.set(0, cfg.raisedDeck ? 0.12 : 0.06, -0.44);
    g.add(vendor);

    // Flip-up shutter door (lifts automatically under awning when customers approach!)
    attachAutoSensorBar(g, 0, 1.72, 0.6, 0.6);
    const flipShutter = new THREE.Group();
    flipShutter.name = "shopDoorFlip";
    flipShutter.position.set(0, 1.66, 0.56);
    addMesh(flipShutter, geoBox1, matShutter, 0, -0.48, 0, 1.96, 0.96, 0.055);
    addMesh(flipShutter, geoBox1, matDarkWood, 0, -0.94, 0.02, 2.0, 0.06, 0.07);
    addMesh(flipShutter, geoBox1, matDarkWood, -0.96, -0.48, 0.02, 0.06, 0.94, 0.07);
    addMesh(flipShutter, geoBox1, matDarkWood, 0.96, -0.48, 0.02, 0.06, 0.94, 0.07);
    flipShutter.rotation.x = -1.48;
    g.add(flipShutter);
    return g;
  };

  const buildShopGrocery = (): THREE.Group => {
    const g1 = makeShopSolidMat(0x16a34a, 0.55);
    const g2 = makeShopSolidMat(0xf59e0b, 0.55);
    const g3 = makeShopSolidMat(0xef4444, 0.55);
    const g4 = makeShopSolidMat(0x38bdf8, 0.55);
    return buildModernWalkInShop({
      wallHex: 0xf1f5f9,
      trimHex: 0x15803d,
      floorHex: 0xe2e8f0,
      awningA: "#16a34a",
      awningB: "#f8fafc",
      signBg: "#15803d",
      signFg: "#fef08a",
      signText: "MART 24h",
      doorStyle: "slide",
      vendorRole: "cafe",
      roofStyle: "stepped",
      roofHex: 0x0f766e,
      shelfItems: [g1, g2, g3, g4, matClothWhite],
      counterAccent: (g) => {
        // Cash register + snack basket
        addMesh(g, geoBox1, matIron, 0.52, 0.94, -0.34, 0.28, 0.18, 0.24, 0, 0, 0, false);
        addMesh(g, geoBox1, g2, -0.42, 0.92, -0.34, 0.26, 0.14, 0.2, 0, 0, 0, false);
        addMesh(g, geoCyl1, g3, -0.1, 0.93, -0.32, 0.07, 0.16, 0.07, 0, 0, 0, false);
      },
      exteriorAccent: (g) => {
        // Glowing green mini cooler stand outside
        addMesh(g, geoBox1, matClothWhite, -1.04, 0.54, 1.02, 0.26, 0.72, 0.24);
        addMesh(g, geoBox1, g4, -1.04, 0.58, 1.15, 0.2, 0.54, 0.02, 0, 0, 0, false);
      },
    });
  };

  const buildShopClothing = (): THREE.Group => {
    const p1 = makeShopSolidMat(0xf472b6, 0.75);
    const p2 = makeShopSolidMat(0xa78bfa, 0.75);
    const p3 = makeShopSolidMat(0xfef08a, 0.75);
    const p4 = makeShopSolidMat(0x38bdf8, 0.75);
    return buildModernWalkInShop({
      wallHex: 0xfdf2f8,
      trimHex: 0xbe185d,
      floorHex: 0xf3e8ff,
      awningA: "#ec4899",
      awningB: "#fdf2f8",
      signBg: "#9d174d",
      signFg: "#fce7f3",
      signText: "FASHION",
      doorStyle: "slide",
      vendorRole: "khmer",
      roofStyle: "flat",
      roofHex: 0x831843,
      shelfItems: [p1, p2, p3, p4],
      counterAccent: (g) => {
        // Folded clothes stacks + mirror stand
        addMesh(g, geoBox1, p1, -0.5, 0.9, -0.34, 0.28, 0.1, 0.22, 0, 0, 0, false);
        addMesh(g, geoBox1, p3, -0.5, 1.0, -0.34, 0.24, 0.08, 0.2, 0, 0, 0, false);
        addMesh(g, geoBox1, p4, 0.48, 0.9, -0.34, 0.28, 0.12, 0.22, 0, 0, 0, false);
      },
      exteriorAccent: (g) => {
        // Stylized mannequin torso outside display window
        addMesh(g, geoCyl1, matGold, 0.98, 0.34, 1.06, 0.08, 0.36, 0.08);
        addMesh(g, geoCyl1, p1, 0.98, 0.74, 1.06, 0.14, 0.42, 0.1);
        addMesh(g, geoSphere1, matCreamWall, 0.98, 1.04, 1.06, 0.09, 0.09, 0.09);
      },
    });
  };

  const buildShopPharmacy = (): THREE.Group => {
    const mGreen = makeShopSolidMat(0x10b981, 0.35, 0.08, 0x10b981, 0.95);
    const mBlue = makeShopSolidMat(0x38bdf8, 0.5);
    return buildModernWalkInShop({
      wallHex: 0xf8fafc,
      trimHex: 0x059669,
      floorHex: 0xecfdf5,
      awningA: "#10b981",
      awningB: "#ffffff",
      signBg: "#047857",
      signFg: "#ffffff",
      signText: "+ PHARMACY",
      doorStyle: "slide",
      vendorRole: "bakery",
      roofStyle: "stepped",
      roofHex: 0x047857,
      shelfItems: [matClothWhite, mGreen, mBlue, matClothWhite],
      counterAccent: (g) => {
        addMesh(g, geoBox1, matClothWhite, -0.45, 0.92, -0.34, 0.22, 0.16, 0.18, 0, 0, 0, false);
        addMesh(g, geoBox1, mGreen, -0.45, 0.93, -0.24, 0.1, 0.04, 0.02, 0, 0, 0, false);
        addMesh(g, geoBox1, mGreen, -0.45, 0.93, -0.24, 0.04, 0.1, 0.02, 0, 0, 0, false);
        addMesh(g, geoCyl1, mBlue, 0.48, 0.92, -0.34, 0.07, 0.16, 0.07, 0, 0, 0, false);
      },
      exteriorAccent: (g) => {
        // Projecting glowing green pharmacy cross sign
        addMesh(g, geoBox1, matIron, 1.28, 1.66, 0.52, 0.22, 0.05, 0.05);
        addMesh(g, geoBox1, mGreen, 1.44, 1.66, 0.52, 0.12, 0.34, 0.08, 0, 0, 0, false);
        addMesh(g, geoBox1, mGreen, 1.44, 1.66, 0.52, 0.34, 0.12, 0.08, 0, 0, 0, false);
      },
    });
  };

  const buildShopFlower = (): THREE.Group => {
    const fRed = makeShopSolidMat(0xf43f5e, 0.68);
    const fYel = makeShopSolidMat(0xfacc15, 0.68);
    const fPur = makeShopSolidMat(0xc084fc, 0.68);
    const fLeaf = makeShopSolidMat(0x22c55e, 0.72);
    return buildModernWalkInShop({
      wallHex: 0xfefce8,
      trimHex: 0x15803d,
      floorHex: 0xf7fee7,
      awningA: "#22c55e",
      awningB: "#fef9c3",
      signBg: "#166534",
      signFg: "#fde68a",
      signText: "FLOWERS",
      doorStyle: "hinge_left",
      vendorRole: "khmer",
      roofStyle: "pitched",
      roofHex: 0x166534,
      shelfItems: [fRed, fYel, fPur, fLeaf],
      counterAccent: (g) => {
        for (const [bx, fm] of [[-0.45, fRed], [0.0, fYel], [0.45, fPur]] as Array<[number, THREE.Material]>) {
          addMesh(g, geoCyl1, matSandstone, bx, 0.94, -0.34, 0.085, 0.18, 0.085, 0, 0, 0, false);
          addMesh(g, geoSphere1, fm, bx, 1.07, -0.34, 0.11, 0.1, 0.11, 0, 0, 0, false);
        }
      },
      exteriorAccent: (g) => {
        // Outdoor flower buckets beneath the display window
        for (const [bx, fm] of [[0.32, fRed], [0.64, fYel], [0.94, fPur]] as Array<[number, THREE.Material]>) {
          addMesh(g, geoCyl1, matWood, bx, 0.24, 1.08, 0.11, 0.26, 0.11);
          addMesh(g, geoSphere1, fLeaf, bx, 0.4, 1.08, 0.13, 0.08, 0.13);
          addMesh(g, geoSphere1, fm, bx, 0.47, 1.08, 0.1, 0.08, 0.1);
        }
      },
    });
  };

  const buildShopBookstore = (): THREE.Group => {
    const b1 = makeShopSolidMat(0x2563eb, 0.72);
    const b2 = makeShopSolidMat(0xdc2626, 0.72);
    const b3 = makeShopSolidMat(0xca8a04, 0.72);
    const b4 = makeShopSolidMat(0x0d9488, 0.72);
    return buildModernWalkInShop({
      wallHex: 0xfef3c7,
      trimHex: 0x78350f,
      floorHex: 0xd6a979,
      awningA: "#1d4ed8",
      awningB: "#fef3c7",
      signBg: "#1e3a8a",
      signFg: "#fde68a",
      signText: "BOOKS",
      doorStyle: "hinge_right",
      vendorRole: "cafe",
      roofStyle: "pitched",
      roofHex: 0x7c2d12,
      shelfItems: [b1, b2, b3, b4],
      counterAccent: (g) => {
        addMesh(g, geoBox1, b1, -0.45, 0.9, -0.34, 0.22, 0.08, 0.16, 0, 0.2, 0, false);
        addMesh(g, geoBox1, b2, -0.45, 0.98, -0.34, 0.2, 0.07, 0.15, 0, -0.1, 0, false);
        addMesh(g, geoBox1, b3, 0.42, 0.9, -0.34, 0.24, 0.09, 0.18, 0, 0.1, 0, false);
      },
    });
  };

  const buildShopFruitMarket = (): THREE.Group =>
    buildMarketKioskShop({
      awningA: "#f97316",
      awningB: "#fef9c3",
      counterHex: 0xc2410c,
      shutterHex: 0xb45309,
      signBg: "#ea580c",
      signFg: "#fef9c3",
      signText: "FRUITS",
      vendorRole: "khmer",
      displayBuilder: (g) => {
        const fruitMats = [
          makeShopSolidMat(0xfacc15, 0.45),
          makeShopSolidMat(0x22c55e, 0.45),
          makeShopSolidMat(0xef4444, 0.4),
          makeShopSolidMat(0xf97316, 0.48),
        ];
        for (let i = 0; i < 4; i += 1) {
          const bx = -0.68 + i * 0.45;
          addMesh(g, geoBox1, matWood, bx, 0.76, 0.0, 0.36, 0.12, 0.32);
          for (let f = 0; f < 3; f += 1) {
            addMesh(g, geoSphere1, fruitMats[i], bx + (f - 1) * 0.09, 0.85, (f % 2 - 0.5) * 0.08, 0.085, 0.08, 0.085, 0, 0, 0, false);
          }
        }
      },
    });

  const buildShopJuiceBoba = (): THREE.Group =>
    buildMarketKioskShop({
      awningA: "#a855f7",
      awningB: "#fef08a",
      counterHex: 0x7e22ce,
      shutterHex: 0x6b21a8,
      signBg: "#9333ea",
      signFg: "#fef08a",
      signText: "BOBA JUICE",
      vendorRole: "bakery",
      displayBuilder: (g) => {
        const cupMats = [
          makeShopSolidMat(0xf472b6, 0.35),
          makeShopSolidMat(0xfbbf24, 0.35),
          makeShopSolidMat(0x4ade80, 0.35),
          makeShopSolidMat(0xc084fc, 0.35),
        ];
        for (let i = 0; i < 4; i += 1) {
          const cx = -0.62 + i * 0.4;
          addMesh(g, geoCyl1, cupMats[i], cx, 0.82, 0.02, 0.075, 0.22, 0.075, 0, 0, 0, false);
          addMesh(g, geoCyl1, matClothWhite, cx, 0.94, 0.02, 0.08, 0.03, 0.08, 0, 0, 0, false);
          addMesh(g, geoCyl1, matGold, cx + 0.015, 1.0, 0.02, 0.012, 0.14, 0.012, 0, 0, 0.14, false);
        }
      },
    });

  const buildShopElectronics = (): THREE.Group => {
    const cyanLed = makeShopSolidMat(0x06b6d4, 0.25, 0.25, 0x06b6d4, 0.85);
    const slate = makeShopSolidMat(0x1e293b, 0.32, 0.65);
    const silver = makeShopSolidMat(0x94a3b8, 0.25, 0.78);
    return buildModernWalkInShop({
      wallHex: 0xe2e8f0,
      trimHex: 0x0f172a,
      floorHex: 0xcbd5e1,
      awningA: "#0284c7",
      awningB: "#0f172a",
      signBg: "#0f172a",
      signFg: "#38bdf8",
      signText: "PHONE TECH",
      doorStyle: "slide",
      vendorRole: "ramen",
      roofStyle: "stepped",
      roofHex: 0x0f172a,
      shelfItems: [slate, cyanLed, silver, slate],
      counterAccent: (g) => {
        for (const px of [-0.52, -0.18, 0.22, 0.56]) {
          addMesh(g, geoBox1, slate, px, 0.92, -0.34, 0.11, 0.18, 0.025, -0.25, 0, 0, false);
          addMesh(g, geoBox1, cyanLed, px, 0.925, -0.325, 0.088, 0.14, 0.01, -0.25, 0, 0, false);
        }
      },
      exteriorAccent: (g) => {
        // Glowing neon blue accent trim bar under roof
        addMesh(g, geoBox1, cyanLed, 0, 1.78, 1.01, 2.38, 0.04, 0.04, 0, 0, 0, false);
      },
    });
  };

  const buildShopHardware = (): THREE.Group =>
    buildMarketKioskShop({
      awningA: "#ea580c",
      awningB: "#1e293b",
      counterHex: 0x334155,
      shutterHex: 0x64748b,
      signBg: "#c2410c",
      signFg: "#f8fafc",
      signText: "TOOLS",
      vendorRole: "ramen",
      raisedDeck: true,
      displayBuilder: (g) => {
        const toolRed = makeShopSolidMat(0xdc2626, 0.45, 0.35);
        const toolYel = makeShopSolidMat(0xeab308, 0.45, 0.3);
        const steel = makeShopSolidMat(0x94a3b8, 0.3, 0.85);
        addMesh(g, geoBox1, toolRed, -0.58, 0.82, 0.0, 0.32, 0.2, 0.2, 0, 0, 0, false);
        addMesh(g, geoCyl1, toolYel, -0.05, 0.82, 0.0, 0.12, 0.22, 0.12, 0, 0, 0, false);
        addMesh(g, geoBox1, steel, 0.52, 0.78, 0.0, 0.38, 0.12, 0.18, 0, 0, 0, false);
        addMesh(g, geoCyl1, steel, 0.52, 0.9, 0.0, 0.04, 0.28, 0.04, 0, 0, Math.PI / 2, false);
      },
    });

  const buildShopJewelry = (): THREE.Group => {
    const emerald = makeShopSolidMat(0x064e3b, 0.42, 0.28);
    const goldShine = makeShopSolidMat(0xfbbf24, 0.18, 0.9, 0xd97706, 0.35);
    const diamond = makeShopSolidMat(0xe0f2fe, 0.1, 0.4, 0xbae6fd, 0.55);
    return buildModernWalkInShop({
      wallHex: 0x065f46,
      trimHex: 0xd97706,
      floorHex: 0xfef9c3,
      awningA: "#064e3b",
      awningB: "#f59e0b",
      signBg: "#022c22",
      signFg: "#fbbf24",
      signText: "GOLD JEWEL",
      doorStyle: "slide",
      vendorRole: "khmer",
      roofStyle: "stepped",
      roofHex: 0x022c22,
      shelfItems: [goldShine, emerald, diamond, goldShine],
      counterAccent: (g) => {
        // Glass velvet display box with shining rings/necklaces
        addMesh(g, geoBox1, matGlassDoor, 0, 0.96, -0.34, 1.24, 0.22, 0.3, 0, 0, 0, false);
        for (const jx of [-0.42, -0.14, 0.14, 0.42]) {
          addMesh(g, geoCyl1, goldShine, jx, 0.92, -0.34, 0.055, 0.08, 0.055, 0, 0, 0, false);
          addMesh(g, geoSphere1, diamond, jx, 0.98, -0.34, 0.036, 0.036, 0.036, 0, 0, 0, false);
        }
      },
    });
  };

  const buildShopPet = (): THREE.Group => {
    const teal = makeShopSolidMat(0x0d9488, 0.55);
    const orange = makeShopSolidMat(0xfb923c, 0.6);
    const cream = makeShopSolidMat(0xfde68a, 0.68);
    return buildModernWalkInShop({
      wallHex: 0xf0fdfa,
      trimHex: 0x0f766e,
      floorHex: 0xccfbf1,
      awningA: "#14b8a6",
      awningB: "#fef08a",
      signBg: "#0f766e",
      signFg: "#fef08a",
      signText: "PET SHOP",
      doorStyle: "hinge_left",
      vendorRole: "cafe",
      roofStyle: "pitched",
      roofHex: 0x0f766e,
      shelfItems: [orange, teal, cream, orange],
      counterAccent: (g) => {
        addMesh(g, geoBox1, orange, -0.45, 0.94, -0.34, 0.24, 0.2, 0.18, 0, 0, 0, false);
        addMesh(g, geoCyl1, teal, 0.44, 0.89, -0.34, 0.12, 0.08, 0.12, 0, 0, 0, false);
      },
      exteriorAccent: (g) => {
        // Cozy pet house display outside
        addMesh(g, geoBox1, matWood, 0.64, 0.26, 1.08, 0.44, 0.36, 0.36);
        addMesh(g, geoCone4, orange, 0.64, 0.54, 1.08, 0.44, 0.24, 0.38, 0, Math.PI / 4, 0);
      },
    });
  };

  const buildShopToy = (): THREE.Group => {
    const tRed = makeShopSolidMat(0xf43f5e, 0.48);
    const tYel = makeShopSolidMat(0xeab308, 0.45);
    const tBlue = makeShopSolidMat(0x3b82f6, 0.48);
    const tGreen = makeShopSolidMat(0x22c55e, 0.48);
    return buildModernWalkInShop({
      wallHex: 0xfef9c3,
      trimHex: 0xe11d48,
      floorHex: 0xe0f2fe,
      awningA: "#f43f5e",
      awningB: "#facc15",
      signBg: "#e11d48",
      signFg: "#fef08a",
      signText: "TOY STORE",
      doorStyle: "slide",
      vendorRole: "bakery",
      roofStyle: "stepped",
      roofHex: 0x2563eb,
      shelfItems: [tRed, tYel, tBlue, tGreen],
      counterAccent: (g) => {
        addMesh(g, geoBox1, tBlue, -0.46, 0.92, -0.34, 0.22, 0.18, 0.18, 0, 0.25, 0, false);
        addMesh(g, geoSphere1, tRed, 0.0, 0.94, -0.34, 0.1, 0.1, 0.1, 0, 0, 0, false);
        addMesh(g, geoBox1, tYel, 0.48, 0.93, -0.34, 0.22, 0.2, 0.18, 0, -0.15, 0, false);
      },
    });
  };

  const shopBagPalette: Record<string, [number, number]> = {
    shop_khmer_stall: [0xd97706, 0xfef08a],
    shop_cafe: [0x78350f, 0xf5f5f4],
    shop_bakery: [0xf472b6, 0xfef3c7],
    shop_ramen: [0xdc2626, 0xfef08a],
    shop_grocery: [0x16a34a, 0xfef9c3],
    shop_clothing: [0xec4899, 0xfdf2f8],
    shop_pharmacy: [0x10b981, 0xffffff],
    shop_flower: [0xf43f5e, 0x86efac],
    shop_bookstore: [0x2563eb, 0xfde68a],
    shop_fruit_market: [0xf97316, 0xfef08a],
    shop_juice_boba: [0xa855f7, 0xfde047],
    shop_electronics: [0x0284c7, 0xe0f2fe],
    shop_hardware: [0xea580c, 0xd6d3d1],
    shop_jewelry: [0x065f46, 0xfbbf24],
    shop_pet: [0x0d9488, 0xfef08a],
    shop_toy: [0xeab308, 0xf43f5e],
  };
  const bagMatCache = new Map<string, [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial]>();
  const getBagMats = (propType: string): [THREE.MeshStandardMaterial, THREE.MeshStandardMaterial] => {
    let pair = bagMatCache.get(propType);
    if (!pair) {
      const [cA, cB] = shopBagPalette[propType] ?? [0xd97706, 0xfef08a];
      pair = [makeShopSolidMat(cA, 0.52, 0.08), makeShopSolidMat(cB, 0.45, 0.12)];
      bagMatCache.set(propType, pair);
    }
    return pair;
  };

  /** Creates a compact 3D shopping bag / cup / gift box carried in a character's hand after buying. */
  const createHeldShopItem = (propType: Story3DScenePropType): THREE.Group => {
    const g = new THREE.Group();
    g.name = "heldShopItem";
    const [mBody, mAccent] = getBagMats(propType);
    if (propType === "shop_cafe" || propType === "shop_juice_boba") {
      // Takeaway cup with lid + straw
      addMesh(g, geoCyl1, mBody, 0, -0.02, 0, 0.068, 0.15, 0.068, 0, 0, 0, false);
      addMesh(g, geoCyl1, mAccent, 0, 0.06, 0, 0.074, 0.024, 0.074, 0, 0, 0, false);
      addMesh(g, geoCyl1, matGold, 0.015, 0.12, 0, 0.01, 0.1, 0.01, 0, 0, 0.15, false);
    } else if (propType === "shop_flower") {
      // Mini wrapped flower bouquet
      addMesh(g, geoCone7, mAccent, 0, -0.04, 0, 0.08, 0.16, 0.08, Math.PI, 0, 0, false);
      addMesh(g, geoSphere1, mBody, 0, 0.055, 0, 0.085, 0.07, 0.085, 0, 0, 0, false);
      addMesh(g, geoSphere1, matGold, 0.035, 0.08, 0.025, 0.04, 0.04, 0.04, 0, 0, 0, false);
    } else if (propType === "shop_jewelry" || propType === "shop_toy" || propType === "shop_electronics") {
      // Crisp ribboned gift / product box
      addMesh(g, geoBox1, mBody, 0, -0.02, 0, 0.15, 0.14, 0.12, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, 0, -0.02, 0, 0.16, 0.032, 0.13, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, 0, 0.06, 0, 0.04, 0.04, 0.04, 0, 0.4, 0, false);
    } else {
      // Classic boutique shopping bag with handle
      addMesh(g, geoBox1, mBody, 0, -0.04, 0, 0.15, 0.18, 0.085, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, 0, 0.035, 0, 0.156, 0.032, 0.09, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, -0.04, 0.075, 0, 0.014, 0.07, 0.014, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, 0.04, 0.075, 0, 0.014, 0.07, 0.014, 0, 0, 0, false);
      addMesh(g, geoBox1, mAccent, 0, 0.105, 0, 0.092, 0.014, 0.014, 0, 0, 0, false);
    }
    return g;
  };

  const buildTreePalm = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0, 0);
    g.add(sway);

    // Tall curved sugar palm trunk
    for (let i = 0; i < 6; i += 1) {
      const y = 0.35 + i * 0.56;
      const r = 0.16 - i * 0.015;
      addMesh(sway, geoCyl1, matBark, i * 0.03, y, 0, r, 0.62, r, 0, 0, -0.05);
    }
    // Crown fronds radiating
    const crownY = 3.62;
    const crownX = 0.16;
    for (let i = 0; i < 9; i += 1) {
      const a = (i / 9) * Math.PI * 2;
      const fGroup = new THREE.Group();
      fGroup.position.set(crownX, crownY, 0);
      fGroup.rotation.y = a;
      fGroup.rotation.z = 0.38 + (i % 2) * 0.22;
      addMesh(fGroup, geoBox1, matPalmLeaf, 0.58, 0.08, 0, 1.2, 0.04, 0.26, 0, 0, -0.18);
      addMesh(fGroup, geoCone4, matPalmLeaf, 1.18, -0.08, 0, 0.24, 0.42, 0.1, 0, 0, -Math.PI / 2 - 0.38);
      sway.add(fGroup);
    }
    // Palm fruit cluster
    addMesh(sway, geoSphere1, matFruitOrange, crownX + 0.12, crownY - 0.22, 0.08, 0.14, 0.14, 0.14);
    addMesh(sway, geoSphere1, matFruitOrange, crownX - 0.08, crownY - 0.26, -0.08, 0.12, 0.12, 0.12);
    return g;
  };

  const buildTreeSakura = (): THREE.Group => {
    const g = new THREE.Group();
    // Rooted trunk
    addMesh(g, geoCyl1, matDarkBark, 0, 0.85, 0, 0.2, 1.72, 0.22, 0, 0, 0.04);
    addMesh(g, geoCyl1, matDarkBark, 0.36, 1.56, 0.08, 0.09, 0.9, 0.09, 0.1, 0, -0.66);
    addMesh(g, geoCyl1, matDarkBark, -0.34, 1.62, -0.1, 0.085, 0.86, 0.085, -0.1, 0, 0.62);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.85, 0);
    g.add(sway);
    const puffs: Array<[number, number, number, number, THREE.Material]> = [
      [0, 0.48, 0, 0.86, matSakuraA],
      [-0.68, 0.18, 0.22, 0.64, matSakuraB],
      [0.72, 0.2, -0.16, 0.66, matSakuraA],
      [0.12, 0.28, 0.56, 0.56, matSakuraB],
      [-0.18, 0.25, -0.52, 0.58, matSakuraA],
      [0.24, 0.78, 0.1, 0.5, matSakuraB],
    ];
    for (const [x, y, z, r, mat] of puffs) {
      addMesh(sway, geoDodeca1, mat, x, y, z, r * 1.15, r * 0.82, r * 1.05);
    }
    return g;
  };

  const buildTreePine = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matBark, 0, 0.55, 0, 0.16, 1.12, 0.16);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.9, 0);
    g.add(sway);
    addMesh(sway, geoCone7, matPineLeaf, 0, 0.62, 0, 0.96, 1.28, 0.96);
    addMesh(sway, geoCone7, matLeafDark, 0, 1.32, 0, 0.78, 1.18, 0.78);
    addMesh(sway, geoCone7, matPineLeaf, 0, 1.96, 0, 0.56, 1.02, 0.56);
    return g;
  };

  const buildTreeBroadleaf = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matBark, 0, 0.82, 0, 0.22, 1.66, 0.24);
    addMesh(g, geoCyl1, matBark, 0.28, 1.5, 0, 0.09, 0.68, 0.09, 0, 0, -0.55);
    addMesh(g, geoCyl1, matBark, -0.28, 1.46, 0.1, 0.09, 0.66, 0.09, 0.12, 0, 0.55);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.82, 0);
    g.add(sway);
    addMesh(sway, geoDodeca1, matLeafDark, 0, 0.45, 0, 0.92, 0.78, 0.88);
    addMesh(sway, geoDodeca1, matLeafMid, -0.58, 0.18, 0.2, 0.62, 0.52, 0.6);
    addMesh(sway, geoDodeca1, matLeafLight, 0.62, 0.22, -0.15, 0.6, 0.52, 0.58);
    addMesh(sway, geoDodeca1, matLeafLight, 0.12, 0.82, 0.16, 0.55, 0.46, 0.52);
    return g;
  };

  const buildTreeBanana = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0, 0);
    g.add(sway);
    addMesh(sway, geoCyl1, matBamboo, 0, 0.82, 0, 0.12, 1.64, 0.12);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      const leafG = new THREE.Group();
      leafG.position.set(0, 1.48, 0);
      leafG.rotation.y = a;
      leafG.rotation.z = 0.28 + (i % 2) * 0.22;
      addMesh(leafG, geoBox1, matBananaLeaf, 0.52, 0.14, 0, 1.05, 0.035, 0.34, 0, 0, -0.2);
      sway.add(leafG);
    }
    // Yellow-green banana bunch
    addMesh(sway, geoCyl1, matFruitOrange, 0.18, 1.18, 0.06, 0.09, 0.28, 0.09);
    return g;
  };

  const buildTreeBamboo = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0, 0);
    g.add(sway);
    const stalks: Array<[number, number, number, number]> = [
      [0, 0, 2.75, 0.04],
      [-0.22, 0.14, 2.35, -0.06],
      [0.24, -0.1, 2.55, 0.05],
      [0.08, 0.26, 2.05, -0.04],
      [-0.18, -0.2, 2.2, 0.07],
    ];
    for (const [sx, sz, h, tilt] of stalks) {
      addMesh(sway, geoCyl1, matBamboo, sx, h * 0.5, sz, 0.055, h, 0.055, 0, 0, tilt);
      // Leaf sprays near top
      addMesh(sway, geoBox1, matBambooLeaf, sx + 0.2, h * 0.82, sz, 0.48, 0.03, 0.12, 0, 0.4, -0.28);
      addMesh(sway, geoBox1, matBambooLeaf, sx - 0.18, h * 0.94, sz + 0.08, 0.44, 0.03, 0.12, 0.15, -0.5, 0.25);
    }
    return g;
  };

  const buildTreeBodhi = (): THREE.Group => {
    const g = new THREE.Group();
    // Wide buttressed sacred trunk & spreading limbs
    addMesh(g, geoCyl1, matBark, 0, 0.88, 0, 0.3, 1.78, 0.34);
    for (let i = 0; i < 4; i += 1) {
      const a = (i / 4) * Math.PI * 2 + 0.35;
      addMesh(g, geoCone4, matBark, Math.cos(a) * 0.32, 0.42, Math.sin(a) * 0.32, 0.2, 0.88, 0.16, 0, -a, 0.45);
    }
    addMesh(g, geoCyl1, matDarkBark, 0.45, 1.62, 0.08, 0.12, 0.96, 0.12, 0.1, 0, -0.68);
    addMesh(g, geoCyl1, matDarkBark, -0.46, 1.58, -0.1, 0.12, 0.92, 0.12, -0.08, 0, 0.65);
    // Hanging aerial banyan roots
    for (const [rx, rz] of [[-0.68, 0.24], [0.72, -0.18], [0.16, 0.62], [-0.22, -0.58]]) {
      addMesh(g, geoCyl1, matDarkBark, rx, 1.02, rz, 0.025, 1.58, 0.025);
    }
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.9, 0);
    g.add(sway);
    addMesh(sway, geoDodeca1, matLeafDark, 0, 0.56, 0, 1.24, 0.82, 1.18);
    addMesh(sway, geoDodeca1, matLeafMid, -0.82, 0.22, 0.22, 0.82, 0.6, 0.78);
    addMesh(sway, geoDodeca1, matLeafMid, 0.84, 0.24, -0.18, 0.84, 0.62, 0.8);
    addMesh(sway, geoDodeca1, matLeafLight, 0.18, 0.98, 0.16, 0.72, 0.52, 0.68);
    addMesh(sway, geoDodeca1, matLeafLight, -0.24, 0.46, -0.7, 0.64, 0.48, 0.6);
    return g;
  };

  const buildTreeChampa = (): THREE.Group => {
    const g = new THREE.Group();
    // Smooth branching sculptural frangipani trunk
    addMesh(g, geoCyl1, matDarkBark, 0, 0.7, 0, 0.15, 1.42, 0.17, 0, 0, 0.06);
    addMesh(g, geoCyl1, matDarkBark, 0.34, 1.38, 0.06, 0.085, 0.86, 0.085, 0.12, 0, -0.62);
    addMesh(g, geoCyl1, matDarkBark, -0.32, 1.42, -0.08, 0.08, 0.82, 0.08, -0.1, 0, 0.58);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.68, 0);
    g.add(sway);
    const puffs: Array<[number, number, number, number]> = [
      [0, 0.42, 0, 0.72],
      [-0.58, 0.18, 0.16, 0.54],
      [0.6, 0.2, -0.14, 0.56],
      [0.12, 0.22, 0.48, 0.48],
    ];
    for (const [px, py, pz, r] of puffs) {
      addMesh(sway, geoDodeca1, matLeafMid, px, py, pz, r * 1.12, r * 0.74, r * 1.04);
      // Creamy ivory Champa blossoms with warm gold centers
      addMesh(sway, geoSphere1, matChampaCream, px + r * 0.42, py + r * 0.28, pz + 0.12, 0.09, 0.075, 0.09, 0, 0, 0, false);
      addMesh(sway, geoSphere1, matGold, px + r * 0.42, py + r * 0.31, pz + 0.12, 0.036, 0.036, 0.036, 0, 0, 0, false);
      addMesh(sway, geoSphere1, matChampaCream, px - r * 0.35, py + r * 0.22, pz - 0.16, 0.085, 0.07, 0.085, 0, 0, 0, false);
    }
    return g;
  };

  const buildTreeFlamboyant = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matBark, 0, 0.88, 0, 0.21, 1.76, 0.24, 0, 0, -0.04);
    addMesh(g, geoCyl1, matBark, 0.44, 1.62, 0.06, 0.1, 0.94, 0.1, 0.06, 0, -0.78);
    addMesh(g, geoCyl1, matBark, -0.46, 1.64, -0.06, 0.1, 0.92, 0.1, -0.08, 0, 0.76);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.9, 0);
    g.add(sway);
    // Wide umbrella-shaped crimson & fiery orange flame canopy
    addMesh(sway, geoDodeca1, matFlameRed, 0, 0.44, 0, 1.18, 0.56, 1.08);
    addMesh(sway, geoDodeca1, matFlamboyantOrange, -0.78, 0.24, 0.18, 0.76, 0.42, 0.72);
    addMesh(sway, geoDodeca1, matFlameRed, 0.8, 0.26, -0.14, 0.78, 0.44, 0.74);
    addMesh(sway, geoDodeca1, matFlamboyantOrange, 0.16, 0.68, 0.18, 0.64, 0.36, 0.58);
    addMesh(sway, geoDodeca1, matLeafDark, -0.14, 0.12, -0.32, 0.66, 0.28, 0.62);
    return g;
  };

  const buildTreeWillow = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matBark, 0, 0.9, 0, 0.22, 1.82, 0.25, 0, 0, 0.06);
    addMesh(g, geoCyl1, matDarkBark, 0.32, 1.68, 0.04, 0.1, 0.86, 0.1, 0, 0, -0.58);
    addMesh(g, geoCyl1, matDarkBark, -0.3, 1.64, -0.06, 0.1, 0.82, 0.1, 0, 0, 0.56);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.92, 0);
    g.add(sway);
    addMesh(sway, geoDodeca1, matWillowLeaf, 0, 0.48, 0, 1.02, 0.68, 0.98);
    addMesh(sway, geoDodeca1, matLeafMid, -0.58, 0.28, 0.2, 0.64, 0.54, 0.64);
    addMesh(sway, geoDodeca1, matLeafMid, 0.6, 0.3, -0.16, 0.66, 0.52, 0.62);
    // Cascading weeping willow frond curtains
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const fx = Math.cos(a) * 0.78;
      const fz = Math.sin(a) * 0.78;
      const curtainH = 1.25 + (i % 2) * 0.28;
      addMesh(sway, geoBox1, i % 2 === 0 ? matWillowLeaf : matLeafLight, fx, 0.15 - curtainH * 0.46, fz, 0.2, curtainH, 0.07, 0, -a, 0.08, false);
    }
    return g;
  };

  // --- Shared PBR Fruit Materials (glossy ripe skins contrasting with matte foliage & bark) ---
  const matMango = trackMat(new THREE.MeshStandardMaterial({ color: 0xf7b731, roughness: 0.34, metalness: 0.04 }));
  const matMangoBlush = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.36, metalness: 0.04 }));
  const matCoconutGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x6ea632, roughness: 0.48, metalness: 0.02 }));
  const matCoconutGold = trackMat(new THREE.MeshStandardMaterial({ color: 0xd99b26, roughness: 0.46, metalness: 0.03 }));
  const matBananaYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.44, metalness: 0.02 }));
  const matBananaHeart = trackMat(new THREE.MeshStandardMaterial({ color: 0x7e2246, roughness: 0.56 }));
  const matDurian = trackMat(new THREE.MeshStandardMaterial({ color: 0xa3a637, roughness: 0.86, metalness: 0.02 }));
  const matRambutan = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.52 }));
  const matRambutanHair = trackMat(new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.72 }));
  const matMangosteen = trackMat(new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.28, metalness: 0.06 }));
  const matLongan = trackMat(new THREE.MeshStandardMaterial({ color: 0xc28b42, roughness: 0.62 }));
  const matAppleRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9303e, roughness: 0.26, metalness: 0.05 }));
  const matOrangeCitrus = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.46 }));
  const matGuava = trackMat(new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.44 }));
  const matPapaya = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 }));
  const matJackfruit = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ca32e, roughness: 0.82 }));
  const matDragonPink = trackMat(new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.42 }));
  const matDragonFin = trackMat(new THREE.MeshStandardMaterial({ color: 0x84cc16, roughness: 0.68 }));
  const matCactusGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x3f7d36, roughness: 0.76 }));
  const matStrawberry = trackMat(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.36 }));
  const matWatermelonRind = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.38 }));
  const matWatermelonStripe = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.52 }));
  const matCantaloupe = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ab36b, roughness: 0.68 }));
  const matPineapple = trackMat(new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.62 }));
  const matTomato = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.24, metalness: 0.04 }));
  const matChiliGloss = trackMat(new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.26, metalness: 0.05 }));
  const matChiliYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.28, metalness: 0.04 }));
  const matEggplant = trackMat(new THREE.MeshStandardMaterial({ color: 0x4c1d95, roughness: 0.22, metalness: 0.06 }));
  const matCucumber = trackMat(new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.42 }));
  const matPumpkin = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.58 }));
  const matGrape = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b21a8, roughness: 0.28, metalness: 0.05 }));
  const matPassionfruit = trackMat(new THREE.MeshStandardMaterial({ color: 0x701a75, roughness: 0.24, metalness: 0.06 }));
  const matBlueberry = trackMat(new THREE.MeshStandardMaterial({ color: 0x3730a3, roughness: 0.34 }));
  const matCornCob = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.44 }));
  const matCornHusk = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.72 }));
  const matBellRed = trackMat(new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.22, metalness: 0.05 }));
  const matBellYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.24, metalness: 0.05 }));
  const matBellGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.26, metalness: 0.04 }));
  const matWinterMelon = trackMat(new THREE.MeshStandardMaterial({ color: 0x9ae6b4, roughness: 0.78 }));
  const matBlossomYellow = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.62 }));
  const matBlossomPurple = trackMat(new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.58 }));
  const matBlossomWhite = trackMat(new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.7 }));
  // Vegetable materials (varied roughness between glossy leaves/pods and matte soil/roots)
  const matCabbageOuter = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 }));
  const matCabbageCore = trackMat(new THREE.MeshStandardMaterial({ color: 0xbbf7d0, roughness: 0.54 }));
  const matBokChoyStem = trackMat(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.34 }));
  const matBokChoyLeaf = trackMat(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.28, metalness: 0.04 }));
  const matMorningGlory = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.46 }));
  const matMorningFlower = trackMat(new THREE.MeshStandardMaterial({ color: 0xe9d5ff, roughness: 0.62 }));
  const matLettuceOuter = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.66 }));
  const matLettuceHeart = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9f99d, roughness: 0.52 }));
  const matBroccoliStem = trackMat(new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.6 }));
  const matBroccoliHead = trackMat(new THREE.MeshStandardMaterial({ color: 0x14532d, roughness: 0.88 }));
  const matCauliCurd = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef9c3, roughness: 0.78 }));
  const matCarrot = trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.52 }));
  const matRadish = trackMat(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 }));
  const matOnionBulb = trackMat(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48 }));
  const matScallionGreen = trackMat(new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 }));
  const matBeanPod = trackMat(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.42 }));
  const matBitterMelon = trackMat(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.66 }));
  const matSpongeGourd = trackMat(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.54 }));
  const matOkra = trackMat(new THREE.MeshStandardMaterial({ color: 0x65a30d, roughness: 0.48 }));
  const matOkraBloom = trackMat(new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.62 }));
  const matTaroRoot = trackMat(new THREE.MeshStandardMaterial({ color: 0x583f55, roughness: 0.88 }));
  const matTaroStem = trackMat(new THREE.MeshStandardMaterial({ color: 0x3f7d36, roughness: 0.56 }));
  const matPaleBark = trackMat(new THREE.MeshStandardMaterial({ color: 0x8f7a62, roughness: 0.88 }));

  const registerHangingFruit = (
    parent: THREE.Object3D,
    fruitObj: THREE.Object3D,
    index: number,
    baseScale = 1
  ): THREE.Object3D => {
    fruitObj.name = `hangingFruit${index}`;
    fruitObj.userData.fruitIndex = index;
    fruitObj.userData.baseScale = baseScale;
    fruitObj.scale.setScalar(baseScale);
    parent.add(fruitObj);
    return fruitObj;
  };

  const makeFruitClusterMesh = (
    propType: Story3DScenePropType,
    scale = 1
  ): THREE.Group => {
    const fg = new THREE.Group();
    switch (propType) {
      case "fruit_mango": {
        addMesh(fg, geoSphere1, matMango, 0, -0.04, 0, 0.095, 0.125, 0.088, 0.18, 0, 0.12);
        addMesh(fg, geoSphere1, matMangoBlush, 0.02, -0.06, 0.015, 0.068, 0.088, 0.062, 0.18, 0, 0.12, false);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.085, 0, 0.012, 0.07, 0.012, 0, 0, 0, false);
        break;
      }
      case "fruit_coconut": {
        addMesh(fg, geoSphere1, matCoconutGreen, 0, -0.02, 0, 0.135, 0.145, 0.135);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.11, 0, 0.025, 0.05, 0.025, 0, 0, 0, false);
        break;
      }
      case "fruit_banana": {
        for (let b = 0; b < 3; b += 1) {
          const ang = (b - 1) * 0.42;
          addMesh(fg, geoTorusHalf, matBananaYellow, Math.sin(ang) * 0.04, -0.04, Math.cos(ang) * 0.03, 0.095, 0.095, 0.045, 0.2, ang, Math.PI * 0.65);
        }
        break;
      }
      case "fruit_durian": {
        addMesh(fg, geoDodeca1, matDurian, 0, -0.05, 0, 0.155, 0.185, 0.155);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.14, 0, 0.022, 0.09, 0.022, 0, 0, 0, false);
        for (let sp = 0; sp < 6; sp += 1) {
          const sa = (sp / 6) * Math.PI * 2;
          addMesh(fg, geoCone4, matDurian, Math.cos(sa) * 0.14, -0.05, Math.sin(sa) * 0.14, 0.04, 0.07, 0.04, 0, sa, -Math.PI / 2, false);
        }
        break;
      }
      case "fruit_rambutan": {
        addMesh(fg, geoSphere1, matRambutan, -0.04, -0.03, 0, 0.068, 0.074, 0.068);
        addMesh(fg, geoSphere1, matRambutan, 0.05, -0.06, 0.03, 0.064, 0.07, 0.064);
        addMesh(fg, geoCone4, matRambutanHair, -0.04, 0.045, 0, 0.02, 0.04, 0.02, 0, 0, 0.35, false);
        addMesh(fg, geoCone4, matRambutanHair, 0.05, 0.015, 0.03, 0.02, 0.04, 0.02, 0, 0, -0.35, false);
        break;
      }
      case "fruit_mangosteen": {
        addMesh(fg, geoSphere1, matMangosteen, 0, -0.02, 0, 0.088, 0.082, 0.088);
        addMesh(fg, geoCyl1, matRambutanHair, 0, 0.06, 0, 0.045, 0.022, 0.045, 0, 0, 0, false);
        break;
      }
      case "fruit_longan": {
        addMesh(fg, geoSphere1, matLongan, -0.042, -0.02, 0, 0.052, 0.052, 0.052);
        addMesh(fg, geoSphere1, matLongan, 0.045, -0.05, 0.025, 0.05, 0.05, 0.05);
        addMesh(fg, geoSphere1, matLongan, 0.0, -0.095, -0.025, 0.048, 0.048, 0.048);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.045, 0, 0.012, 0.065, 0.012, 0, 0, 0, false);
        break;
      }
      case "fruit_apple": {
        addMesh(fg, geoSphere1, matAppleRed, 0, -0.02, 0, 0.095, 0.088, 0.095);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.075, 0, 0.012, 0.055, 0.012, 0, 0, 0.2, false);
        addMesh(fg, geoBox1, matLeafLight, 0.035, 0.085, 0, 0.055, 0.012, 0.03, 0, 0.3, 0.45, false);
        break;
      }
      case "fruit_orange": {
        addMesh(fg, geoSphere1, matOrangeCitrus, 0, -0.02, 0, 0.098, 0.094, 0.098);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.076, 0, 0.022, 0.022, 0.022, 0, 0, 0, false);
        break;
      }
      case "fruit_guava": {
        addMesh(fg, geoSphere1, matGuava, 0, -0.02, 0, 0.092, 0.105, 0.092);
        addMesh(fg, geoSphere1, matBlossomWhite, 0, -0.115, 0, 0.022, 0.016, 0.022, 0, 0, 0, false);
        break;
      }
      case "fruit_papaya": {
        addMesh(fg, geoSphere1, matPapaya, 0, -0.06, 0, 0.105, 0.165, 0.105, 0.12, 0, 0);
        addMesh(fg, geoCyl1, matGuava, 0, 0.1, 0, 0.024, 0.06, 0.024, 0, 0, 0, false);
        break;
      }
      case "fruit_jackfruit": {
        addMesh(fg, geoDodeca1, matJackfruit, 0, -0.08, 0, 0.175, 0.24, 0.165);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.15, 0, 0.032, 0.08, 0.032, 0, 0, 0, false);
        break;
      }
      case "fruit_dragonfruit": {
        addMesh(fg, geoSphere1, matDragonPink, 0, -0.03, 0, 0.088, 0.115, 0.088, 0.18, 0, 0.1);
        addMesh(fg, geoCone4, matDragonFin, 0.075, -0.01, 0, 0.025, 0.06, 0.025, 0, 0, -0.8, false);
        addMesh(fg, geoCone4, matDragonFin, -0.075, -0.03, 0, 0.025, 0.06, 0.025, 0, 0, 0.8, false);
        addMesh(fg, geoCone4, matDragonFin, 0, -0.14, 0, 0.028, 0.055, 0.028, Math.PI, 0, 0, false);
        break;
      }
      case "fruit_strawberry": {
        addMesh(fg, geoCone7, matStrawberry, 0, -0.03, 0, 0.062, 0.095, 0.062, Math.PI, 0, 0);
        addMesh(fg, geoCyl1, matLeafLight, 0, 0.02, 0, 0.048, 0.018, 0.048, 0, 0, 0, false);
        break;
      }
      case "plant_watermelon": {
        addMesh(fg, geoSphere1, matWatermelonRind, 0, 0, 0, 0.175, 0.138, 0.138);
        addMesh(fg, geoTorusHalf, matWatermelonStripe, 0, 0, 0, 0.142, 0.125, 0.022, 0, 0, 0, false);
        addMesh(fg, geoTorusHalf, matWatermelonStripe, 0, 0, 0, 0.142, 0.125, 0.022, 0, Math.PI * 0.5, 0, false);
        addMesh(fg, geoCyl1, matLeafDark, 0.14, 0.07, 0, 0.014, 0.06, 0.014, 0, 0, -0.7, false);
        break;
      }
      case "plant_cantaloupe": {
        addMesh(fg, geoSphere1, matCantaloupe, 0, 0, 0, 0.132, 0.124, 0.132);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.12, 0, 0.018, 0.048, 0.018, 0, 0, 0.2, false);
        break;
      }
      case "plant_pineapple": {
        addMesh(fg, geoDodeca1, matPineapple, 0, 0, 0, 0.098, 0.132, 0.098);
        for (let cl = 0; cl < 5; cl += 1) {
          const ca = (cl / 5) * Math.PI * 2;
          addMesh(fg, geoCone4, matLeafDark, Math.cos(ca) * 0.032, 0.165, Math.sin(ca) * 0.032, 0.028, 0.115, 0.022, Math.sin(ca) * 0.38, ca, -Math.cos(ca) * 0.38, false);
        }
        break;
      }
      case "plant_tomato": {
        addMesh(fg, geoSphere1, matTomato, 0, 0, 0, 0.076, 0.066, 0.076);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.062, 0, 0.026, 0.016, 0.026, 0, 0, 0, false);
        break;
      }
      case "plant_chili": {
        addMesh(fg, geoCone7, matChiliGloss, 0, -0.045, 0, 0.026, 0.115, 0.026, Math.PI, 0, 0.18);
        addMesh(fg, geoCyl1, matLeafDark, -0.01, 0.022, 0, 0.01, 0.042, 0.01, 0, 0, 0.2, false);
        break;
      }
      case "plant_eggplant": {
        addMesh(fg, geoSphere1, matEggplant, 0, -0.04, 0, 0.064, 0.112, 0.064, 0.12, 0, 0);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.068, 0, 0.036, 0.03, 0.036, 0, 0, 0, false);
        break;
      }
      case "plant_cucumber": {
        addMesh(fg, geoCyl1, matCucumber, 0, -0.06, 0, 0.034, 0.19, 0.034, 0.14, 0, 0.08);
        addMesh(fg, geoSphere1, matCucumber, 0, -0.155, 0.01, 0.033, 0.028, 0.033, 0, 0, 0, false);
        addMesh(fg, geoCyl1, matLeafDark, -0.008, 0.045, -0.01, 0.01, 0.035, 0.01, 0, 0, 0, false);
        break;
      }
      case "plant_pumpkin": {
        addMesh(fg, geoSphere1, matPumpkin, 0, 0, 0, 0.155, 0.115, 0.155);
        addMesh(fg, geoSphere1, matPumpkin, 0.045, 0, 0, 0.125, 0.112, 0.142, 0, 0.4, 0, false);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.12, 0, 0.026, 0.065, 0.026, 0, 0, 0.25, false);
        break;
      }
      case "plant_grape": {
        const gPts: Array<[number, number, number]> = [
          [-0.038, 0, 0.02], [0.038, 0, 0.02], [0, -0.01, -0.03],
          [-0.03, -0.055, 0], [0.03, -0.055, 0.015], [0, -0.095, 0], [0, -0.135, 0],
        ];
        for (const [gx, gy, gz] of gPts) {
          addMesh(fg, geoSphere1, matGrape, gx, gy, gz, 0.036, 0.036, 0.036, 0, 0, 0, false);
        }
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.055, 0, 0.012, 0.06, 0.012, 0, 0, 0, false);
        break;
      }
      case "plant_passionfruit": {
        addMesh(fg, geoSphere1, matPassionfruit, 0, -0.02, 0, 0.072, 0.076, 0.072);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.058, 0, 0.014, 0.04, 0.014, 0, 0, 0.2, false);
        break;
      }
      case "plant_blueberry": {
        const bPts: Array<[number, number, number]> = [
          [-0.03, 0, 0.02], [0.03, 0.01, 0.01], [0, -0.03, -0.02], [0.02, -0.04, 0.025],
        ];
        for (const [bx, by, bz] of bPts) {
          addMesh(fg, geoSphere1, matBlueberry, bx, by, bz, 0.034, 0.032, 0.034, 0, 0, 0, false);
        }
        break;
      }
      case "plant_corn": {
        addMesh(fg, geoCyl1, matCornCob, 0, 0.02, 0, 0.044, 0.175, 0.044, 0.08, 0, 0.12);
        addMesh(fg, geoCone4, matCornHusk, 0.028, -0.04, 0.018, 0.036, 0.135, 0.026, 0.1, 0, -0.25, false);
        addMesh(fg, geoCone4, matCornHusk, -0.028, -0.04, -0.012, 0.034, 0.13, 0.024, -0.1, 0, 0.28, false);
        break;
      }
      case "plant_bell_pepper": {
        addMesh(fg, geoSphere1, matBellYellow, -0.018, -0.01, 0, 0.058, 0.072, 0.064);
        addMesh(fg, geoSphere1, matBellYellow, 0.018, -0.01, 0, 0.058, 0.072, 0.064, 0, 0, 0, false);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.068, 0, 0.014, 0.04, 0.014, 0, 0, 0.25, false);
        break;
      }
      case "plant_winter_melon": {
        addMesh(fg, geoSphere1, matWinterMelon, 0, -0.04, 0, 0.105, 0.185, 0.105);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.15, 0, 0.018, 0.055, 0.018, 0, 0, 0, false);
        break;
      }
      case "veg_cabbage": {
        addMesh(fg, geoSphere1, matCabbageCore, 0, 0.02, 0, 0.115, 0.095, 0.115);
        for (let cl = 0; cl < 5; cl += 1) {
          const ca = (cl / 5) * Math.PI * 2;
          addMesh(fg, geoDodeca1, matCabbageOuter, Math.cos(ca) * 0.095, 0.005, Math.sin(ca) * 0.095, 0.078, 0.048, 0.068, Math.sin(ca) * 0.45, ca, -Math.cos(ca) * 0.45, false);
        }
        break;
      }
      case "veg_bok_choy": {
        addMesh(fg, geoCyl1, matBokChoyStem, 0, 0.03, 0, 0.048, 0.085, 0.048);
        for (let bl = 0; bl < 4; bl += 1) {
          const ba = (bl / 4) * Math.PI * 2 + 0.3;
          addMesh(fg, geoBox1, matBokChoyStem, Math.cos(ba) * 0.035, 0.09, Math.sin(ba) * 0.035, 0.026, 0.095, 0.042, Math.sin(ba) * 0.4, ba, -Math.cos(ba) * 0.4, false);
          addMesh(fg, geoSphere1, matBokChoyLeaf, Math.cos(ba) * 0.075, 0.145, Math.sin(ba) * 0.075, 0.062, 0.024, 0.052, Math.sin(ba) * 0.45, ba, -Math.cos(ba) * 0.45, false);
        }
        break;
      }
      case "veg_morning_glory": {
        for (let ms = 0; ms < 4; ms += 1) {
          const ma = (ms / 4) * Math.PI * 2;
          addMesh(fg, geoCyl1, matMorningGlory, Math.cos(ma) * 0.022, 0.08, Math.sin(ma) * 0.022, 0.012, 0.18, 0.012, Math.sin(ma) * 0.35, ma, -Math.cos(ma) * 0.35, false);
          addMesh(fg, geoCone4, matMorningGlory, Math.cos(ma) * 0.065, 0.155, Math.sin(ma) * 0.065, 0.042, 0.11, 0.016, Math.sin(ma) * 1.1, ma, -Math.cos(ma) * 1.1, false);
        }
        addMesh(fg, geoCone7, matMorningFlower, 0.05, 0.175, 0.04, 0.028, 0.036, 0.028, 0.3, 0, -0.3, false);
        break;
      }
      case "veg_lettuce": {
        addMesh(fg, geoDodeca1, matLettuceHeart, 0, 0.035, 0, 0.088, 0.076, 0.088);
        for (let ll = 0; ll < 6; ll += 1) {
          const la = (ll / 6) * Math.PI * 2;
          addMesh(fg, geoDodeca1, matLettuceOuter, Math.cos(la) * 0.088, 0.015, Math.sin(la) * 0.088, 0.068, 0.038, 0.062, Math.sin(la) * 0.4, la, -Math.cos(la) * 0.4, false);
        }
        break;
      }
      case "veg_broccoli": {
        addMesh(fg, geoCyl1, matBroccoliStem, 0, 0.05, 0, 0.036, 0.12, 0.036);
        addMesh(fg, geoDodeca1, matBroccoliHead, 0, 0.13, 0, 0.095, 0.072, 0.095);
        addMesh(fg, geoDodeca1, matBroccoliHead, -0.052, 0.115, 0.028, 0.052, 0.046, 0.052, 0, 0, 0, false);
        addMesh(fg, geoDodeca1, matBroccoliHead, 0.052, 0.115, -0.022, 0.052, 0.046, 0.052, 0, 0, 0, false);
        break;
      }
      case "veg_cauliflower": {
        addMesh(fg, geoDodeca1, matCauliCurd, 0, 0.055, 0, 0.096, 0.076, 0.096);
        addMesh(fg, geoDodeca1, matCauliCurd, 0.038, 0.042, 0.032, 0.056, 0.048, 0.056, 0, 0, 0, false);
        for (let cf = 0; cf < 5; cf += 1) {
          const ca = (cf / 5) * Math.PI * 2;
          addMesh(fg, geoBox1, matCabbageOuter, Math.cos(ca) * 0.092, 0.025, Math.sin(ca) * 0.092, 0.032, 0.078, 0.088, Math.sin(ca) * 0.55, ca, -Math.cos(ca) * 0.55, false);
        }
        break;
      }
      case "veg_carrot": {
        addMesh(fg, geoCone7, matCarrot, 0, 0.02, 0, 0.044, 0.165, 0.044, Math.PI, 0, 0);
        for (let ct = 0; ct < 4; ct += 1) {
          const ta = (ct / 4) * Math.PI * 2;
          addMesh(fg, geoCone4, matScallionGreen, Math.cos(ta) * 0.018, 0.155, Math.sin(ta) * 0.018, 0.018, 0.12, 0.018, Math.sin(ta) * 0.45, ta, -Math.cos(ta) * 0.45, false);
        }
        break;
      }
      case "veg_radish": {
        addMesh(fg, geoCyl1, matRadish, 0, 0.045, 0, 0.042, 0.145, 0.042);
        addMesh(fg, geoCone7, matRadish, 0, -0.055, 0, 0.042, 0.065, 0.042, Math.PI, 0, 0, false);
        for (let rl = 0; rl < 4; rl += 1) {
          const ra = (rl / 4) * Math.PI * 2;
          addMesh(fg, geoBox1, matLeafLight, Math.cos(ra) * 0.032, 0.16, Math.sin(ra) * 0.032, 0.028, 0.11, 0.016, Math.sin(ra) * 0.55, ra, -Math.cos(ra) * 0.55, false);
        }
        break;
      }
      case "veg_onion": {
        addMesh(fg, geoSphere1, matOnionBulb, 0, 0.01, 0, 0.036, 0.046, 0.036);
        for (let os = 0; os < 3; os += 1) {
          const oa = (os - 1) * 0.22;
          addMesh(fg, geoCyl1, matScallionGreen, Math.sin(oa) * 0.028, 0.155, Math.cos(oa) * 0.01, 0.011, 0.28, 0.011, 0.04, 0, -oa, false);
        }
        break;
      }
      case "veg_yardlong_bean": {
        addMesh(fg, geoCyl1, matBeanPod, -0.02, -0.1, 0, 0.011, 0.28, 0.011, 0.05, 0, 0.08);
        addMesh(fg, geoCyl1, matBeanPod, 0.022, -0.11, 0.01, 0.01, 0.3, 0.01, -0.04, 0, -0.06, false);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.045, 0, 0.01, 0.035, 0.01, 0, 0, 0, false);
        break;
      }
      case "veg_bitter_melon": {
        addMesh(fg, geoCyl1, matBitterMelon, 0, -0.06, 0, 0.038, 0.165, 0.038, 0.08, 0, 0.06);
        addMesh(fg, geoDodeca1, matBitterMelon, 0, -0.05, 0, 0.046, 0.095, 0.046, 0, 0.5, 0, false);
        addMesh(fg, geoCone7, matBitterMelon, 0, -0.16, 0, 0.036, 0.052, 0.036, Math.PI, 0, 0, false);
        addMesh(fg, geoCyl1, matDarkBark, 0, 0.04, 0, 0.01, 0.04, 0.01, 0, 0, 0, false);
        break;
      }
      case "veg_sponge_gourd": {
        addMesh(fg, geoCyl1, matSpongeGourd, 0, -0.08, 0, 0.036, 0.22, 0.036, 0.08, 0, 0.05);
        addMesh(fg, geoSphere1, matSpongeGourd, 0, -0.19, 0.01, 0.038, 0.032, 0.038, 0, 0, 0, false);
        addMesh(fg, geoCyl1, matLeafDark, 0, 0.042, 0, 0.012, 0.04, 0.012, 0, 0, 0, false);
        break;
      }
      case "veg_okra": {
        addMesh(fg, geoCyl1, matOkra, 0, 0.02, 0, 0.018, 0.12, 0.018, 0.08, 0, 0.12);
        addMesh(fg, geoCone7, matOkra, 0.008, 0.095, 0.006, 0.018, 0.055, 0.018, 0.08, 0, 0.12, false);
        addMesh(fg, geoCyl1, matLeafDark, -0.006, -0.045, 0, 0.01, 0.03, 0.01, 0, 0, 0, false);
        break;
      }
      case "veg_taro": {
        addMesh(fg, geoSphere1, matTaroRoot, 0, 0.01, 0, 0.068, 0.086, 0.062, 0.15, 0, 0);
        addMesh(fg, geoCyl1, matTaroStem, 0, 0.11, 0, 0.018, 0.09, 0.018, 0, 0, 0.12, false);
        break;
      }
      default: {
        addMesh(fg, geoSphere1, matFruitOrange, 0, 0, 0, 0.085, 0.085, 0.085);
      }
    }
    fg.scale.setScalar(scale);
    return fg;
  };

  const buildStandardFruitTree = (
    propType: Story3DScenePropType,
    opts: {
      trunkH: number;
      trunkR: number;
      trunkMat: THREE.Material;
      crownMatA: THREE.Material;
      crownMatB: THREE.Material;
      crownY: number;
      crownSpread: number;
      fruitOffsets: Array<[number, number, number]>;
      fruitScale?: number;
      trunkFruits?: boolean;
    }
  ): THREE.Group => {
    const g = new THREE.Group();
    // Root flare at ground contact (bottom-center pivot flush with y=0)
    addMesh(g, geoCone7, opts.trunkMat, 0, 0.14, 0, opts.trunkR * 1.65, 0.28, opts.trunkR * 1.65);
    addMesh(g, geoCyl1, opts.trunkMat, 0, opts.trunkH * 0.5, 0, opts.trunkR, opts.trunkH, opts.trunkR);
    // Secondary forked limbs
    addMesh(g, geoCyl1, opts.trunkMat, 0.26, opts.trunkH * 0.88, 0.06, opts.trunkR * 0.44, 0.72, opts.trunkR * 0.44, 0.15, 0, -0.58);
    addMesh(g, geoCyl1, opts.trunkMat, -0.25, opts.trunkH * 0.85, -0.06, opts.trunkR * 0.42, 0.68, opts.trunkR * 0.42, -0.14, 0, 0.56);

    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, opts.crownY, 0);
    g.add(sway);

    const sp = opts.crownSpread;
    addMesh(sway, geoDodeca1, opts.crownMatA, 0, 0.48, 0, 0.94 * sp, 0.76 * sp, 0.92 * sp);
    addMesh(sway, geoDodeca1, opts.crownMatB, -0.58 * sp, 0.18, 0.22 * sp, 0.64 * sp, 0.52 * sp, 0.62 * sp);
    addMesh(sway, geoDodeca1, opts.crownMatB, 0.6 * sp, 0.22, -0.18 * sp, 0.62 * sp, 0.5 * sp, 0.6 * sp);
    addMesh(sway, geoDodeca1, opts.crownMatA, 0.12 * sp, 0.18, 0.58 * sp, 0.58 * sp, 0.46 * sp, 0.54 * sp);
    addMesh(sway, geoDodeca1, opts.crownMatB, -0.1 * sp, 0.22, -0.56 * sp, 0.58 * sp, 0.48 * sp, 0.56 * sp);
    addMesh(sway, geoDodeca1, opts.crownMatB, 0.08 * sp, 0.9 * sp, 0.1 * sp, 0.58 * sp, 0.46 * sp, 0.54 * sp);

    const fruitParent = opts.trunkFruits ? g : sway;
    opts.fruitOffsets.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh(propType, opts.fruitScale ?? 1);
      fm.position.set(fx, fy, fz);
      registerHangingFruit(fruitParent, fm, idx, opts.fruitScale ?? 1);
    });
    return g;
  };

  const buildFruitCoconut = (): THREE.Group => {
    const g = new THREE.Group();
    // Gently curved segmented coconut palm trunk
    const segs = 7;
    let cx = 0;
    let cy = 0;
    for (let i = 0; i < segs; i += 1) {
      const t = i / (segs - 1);
      const nx = Math.sin(t * 1.15) * 0.22;
      const ny = cy + 0.36;
      const r = 0.18 - t * 0.06;
      addMesh(g, geoCyl1, i % 2 === 0 ? matBark : matPaleBark, (cx + nx) * 0.5, cy + 0.18, 0, r, 0.4, r, 0, 0, -0.1 * (1 - t * 0.3));
      cx = nx;
      cy = ny;
    }
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(cx, cy - 0.06, 0);
    g.add(sway);
    // 7 arching palm fronds
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const fg = new THREE.Group();
      fg.rotation.y = a;
      fg.rotation.z = 0.18 + (i % 2) * 0.16;
      addMesh(fg, geoBox1, matPalmLeaf, 0.68, 0.14, 0, 1.38, 0.04, 0.34, 0, 0, -0.26);
      addMesh(fg, geoBox1, matLeafLight, 1.38, -0.14, 0, 0.62, 0.03, 0.22, 0, 0, -0.62);
      sway.add(fg);
    }
    // 6 hanging coconuts clustered directly beneath fronds
    for (let idx = 0; idx < 6; idx += 1) {
      const ang = (idx / 6) * Math.PI * 2;
      const fm = makeFruitClusterMesh("fruit_coconut", 1);
      fm.position.set(Math.cos(ang) * 0.22, -0.18 - (idx % 2) * 0.09, Math.sin(ang) * 0.22);
      // Mix green and golden coconuts
      if (idx % 3 === 0 && fm.children[0] instanceof THREE.Mesh) {
        fm.children[0].material = matCoconutGold;
      }
      registerHangingFruit(sway, fm, idx, 1);
    }
    return g;
  };

  const buildFruitBanana = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    g.add(sway);
    // Pseudostem + young side shoot
    addMesh(sway, geoCyl1, matBamboo, 0, 0.85, 0, 0.13, 1.7, 0.13);
    addMesh(sway, geoCyl1, matBamboo, -0.22, 0.48, 0.14, 0.075, 0.96, 0.075, 0.08, 0, 0.16);
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const leafG = new THREE.Group();
      leafG.position.set(0, 1.56, 0);
      leafG.rotation.y = a;
      leafG.rotation.z = 0.26 + (i % 2) * 0.18;
      addMesh(leafG, geoBox1, matBananaLeaf, 0.54, 0.12, 0, 1.12, 0.036, 0.36, 0, 0, -0.24);
      sway.add(leafG);
    }
    // Purple banana blossom heart at bottom of hanging stalk
    addMesh(sway, geoCyl1, matDarkWood, 0.22, 1.24, 0.04, 0.03, 0.52, 0.03, 0, 0, -0.15);
    addMesh(sway, geoCone7, matBananaHeart, 0.26, 0.84, 0.04, 0.068, 0.18, 0.068, Math.PI, 0, 0);
    // 6 bright yellow pickable banana hands around the stalk
    for (let idx = 0; idx < 6; idx += 1) {
      const a = (idx / 6) * Math.PI * 2;
      const fm = makeFruitClusterMesh("fruit_banana", 1);
      fm.position.set(0.24 + Math.cos(a) * 0.14, 1.26 - Math.floor(idx / 3) * 0.22, 0.04 + Math.sin(a) * 0.14);
      fm.rotation.y = -a;
      registerHangingFruit(sway, fm, idx, 1);
    }
    return g;
  };

  const buildFruitPapaya = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    g.add(sway);
    // Slender ringed papaya trunk
    addMesh(sway, geoCyl1, matPaleBark, 0, 0.98, 0, 0.085, 1.96, 0.085);
    for (let r = 0; r < 6; r += 1) {
      addMesh(sway, geoTorus1, matBark, 0, 0.35 + r * 0.26, 0, 0.088, 0.088, 0.06, Math.PI / 2, 0, 0);
    }
    // Umbrella of palmate green leaves at crown
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const lg = new THREE.Group();
      lg.position.set(0, 1.92, 0);
      lg.rotation.y = a;
      addMesh(lg, geoCyl1, matLeafMid, 0.26, 0.08, 0, 0.02, 0.56, 0.02, 0, 0, -1.28);
      addMesh(lg, geoDodeca1, matBananaLeaf, 0.58, 0.16, 0, 0.34, 0.08, 0.28, 0, 0, -0.15);
      sway.add(lg);
    }
    // 6 yellow-orange papayas ringed closely around upper trunk
    for (let idx = 0; idx < 6; idx += 1) {
      const a = (idx / 6) * Math.PI * 2;
      const fm = makeFruitClusterMesh("fruit_papaya", 0.92);
      fm.position.set(Math.cos(a) * 0.17, 1.48 - (idx % 2) * 0.22, Math.sin(a) * 0.17);
      registerHangingFruit(sway, fm, idx, 0.92);
    }
    return g;
  };

  const buildFruitDragonfruit = (): THREE.Group => {
    const g = new THREE.Group();
    // Timber support post + wheel-frame crossbar (classic Cambodian orchard trellis)
    addMesh(g, geoBox1, matSandstone, 0, 0.08, 0, 0.52, 0.16, 0.52);
    addMesh(g, geoBox1, matDarkWood, 0, 0.72, 0, 0.18, 1.28, 0.18);
    addMesh(g, geoTorus1, matDarkWood, 0, 1.32, 0, 0.36, 0.36, 0.22, Math.PI / 2, 0, 0);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 1.32, 0);
    g.add(sway);
    // Arching ribbed cactus stems drooping around the post
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const cg = new THREE.Group();
      cg.rotation.y = a;
      addMesh(cg, geoBox1, matCactusGreen, 0.3, 0.1, 0, 0.42, 0.09, 0.09, 0, 0, -0.35);
      addMesh(cg, geoBox1, matCactusGreen, 0.54, -0.22, 0, 0.09, 0.58, 0.09, 0, 0, 0.22);
      sway.add(cg);
    }
    // 7 vibrant magenta dragon fruits clinging to drooping tips
    for (let idx = 0; idx < 7; idx += 1) {
      const a = (idx / 7) * Math.PI * 2;
      const fm = makeFruitClusterMesh("fruit_dragonfruit", 0.96);
      fm.position.set(Math.cos(a) * 0.58, -0.24 - (idx % 2) * 0.16, Math.sin(a) * 0.58);
      registerHangingFruit(sway, fm, idx, 0.96);
    }
    return g;
  };

  const buildFruitStrawberry = (): THREE.Group => {
    const g = new THREE.Group();
    // Low raised garden soil bed + dark wood edge border
    addMesh(g, geoBox1, matDarkWood, 0, 0.06, 0, 1.18, 0.12, 0.92);
    addMesh(g, geoBox1, matSoil, 0, 0.1, 0, 1.06, 0.08, 0.8, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.14, 0);
    g.add(sway);
    // Lush mounded strawberry bushes + white blossoms
    const mounds: Array<[number, number, number]> = [
      [-0.28, 0.14, -0.14],
      [0.28, 0.14, -0.12],
      [0, 0.16, 0.1],
      [-0.24, 0.13, 0.2],
      [0.26, 0.13, 0.18],
    ];
    mounds.forEach(([mx, my, mz], i) => {
      addMesh(sway, geoDodeca1, i % 2 === 0 ? matLeafMid : matLeafLight, mx, my, mz, 0.24, 0.18, 0.22);
      addMesh(sway, geoSphere1, matBlossomWhite, mx + 0.06, my + 0.17, mz + 0.02, 0.042, 0.024, 0.042, 0, 0, 0, false);
    });
    // 10 plump red pickable strawberries tucked around the bushes
    const spots: Array<[number, number, number]> = [
      [-0.36, 0.28, 0.02], [-0.18, 0.3, -0.22], [0.06, 0.33, -0.02], [0.34, 0.29, -0.2],
      [0.4, 0.26, 0.12], [-0.34, 0.25, 0.28], [-0.08, 0.28, 0.26], [0.18, 0.28, 0.28],
      [-0.08, 0.31, -0.04], [0.22, 0.31, 0.06],
    ];
    spots.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh("fruit_strawberry", 1.0);
      fm.position.set(fx, fy, fz);
      registerHangingFruit(sway, fm, idx, 1.0);
    });
    return g;
  };

  // --- Edible Fruit-Bearing Plants (ground melons, bushes, trellises, stalks) ---
  const buildGroundMelonPatch = (
    propType: Story3DScenePropType,
    _tint: number,
    bedW: number,
    bedD: number,
    spots: Array<[number, number, number]>,
    fruitScale: number
  ): THREE.Group => {
    const g = new THREE.Group();
    // Raised timber garden border + dark soil mound
    addMesh(g, geoBox1, matDarkWood, 0, 0.05, 0, bedW, 0.1, bedD);
    addMesh(g, geoBox1, matSoil, 0, 0.09, 0, bedW - 0.1, 0.08, bedD - 0.1, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.12, 0);
    g.add(sway);
    // Winding vine stems & broad garden leaves + yellow blossoms
    addMesh(sway, geoTorusHalf, matLeafDark, 0, 0.04, 0, 0.36, 0.24, 0.03, Math.PI / 2, 0, 0, false);
    addMesh(sway, geoTorusHalf, matLeafMid, -0.1, 0.04, 0.06, 0.28, 0.2, 0.028, Math.PI / 2, 0.8, 0, false);
    const leafSpots: Array<[number, number, number]> = [
      [-0.38, 0.09, -0.24], [0.36, 0.09, -0.22], [0.02, 0.1, 0.02],
      [-0.18, 0.08, 0.26], [0.22, 0.08, 0.24], [0.16, 0.09, -0.24],
    ];
    leafSpots.forEach(([lx, ly, lz], i) => {
      addMesh(sway, geoDodeca1, i % 2 === 0 ? matLeafMid : matLeafLight, lx, ly, lz, 0.19, 0.08, 0.17, 0.1, i * 0.6, 0, false);
      if (i % 2 === 0) {
        addMesh(sway, geoSphere1, matBlossomYellow, lx + 0.06, ly + 0.07, lz + 0.04, 0.038, 0.024, 0.038, 0, 0, 0, false);
      }
    });
    spots.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh(propType, fruitScale);
      fm.position.set(fx, fy, fz);
      fm.rotation.y = idx * 0.9;
      registerHangingFruit(sway, fm, idx, fruitScale);
    });
    return g;
  };

  const buildPlantPineapple = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matSoil, 0, 0.06, 0, 0.56, 0.12, 0.56, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.12, 0);
    g.add(sway);
    const spots: Array<[number, number, number]> = [
      [0, 0.22, 0],
      [-0.28, 0.2, -0.14],
      [0.28, 0.2, -0.12],
      [-0.24, 0.19, 0.22],
      [0.24, 0.19, 0.22],
      [0.02, 0.2, -0.28],
    ];
    spots.forEach(([px, py, pz], idx) => {
      // Spiky radiating sword leaves around each pineapple mound
      for (let lf = 0; lf < 6; lf += 1) {
        const la = (lf / 6) * Math.PI * 2 + idx * 0.4;
        addMesh(
          sway,
          geoCone4,
          lf % 2 === 0 ? matLeafDark : matLeafMid,
          px + Math.cos(la) * 0.14,
          0.14,
          pz + Math.sin(la) * 0.14,
          0.036,
          0.34,
          0.022,
          Math.sin(la) * 0.95,
          la,
          -Math.cos(la) * 0.95,
          false
        );
      }
      const fm = makeFruitClusterMesh("plant_pineapple", 0.92);
      fm.position.set(px, py, pz);
      registerHangingFruit(sway, fm, idx, 0.92);
    });
    return g;
  };

  const buildStakedFruitBush = (
    propType: Story3DScenePropType,
    leafMatA: THREE.Material,
    leafMatB: THREE.Material,
    blossomMat: THREE.Material,
    spots: Array<[number, number, number]>,
    fruitScale: number,
    altFruitMatA?: THREE.Material,
    altFruitMatB?: THREE.Material
  ): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matSoil, 0, 0.055, 0, 0.44, 0.11, 0.44, 0, 0, 0, false);
    // Bamboo stake support frame
    addMesh(g, geoCyl1, matBamboo, 0, 0.48, 0, 0.022, 0.94, 0.022);
    addMesh(g, geoCyl1, matBamboo, -0.18, 0.42, -0.06, 0.016, 0.78, 0.016, 0.12, 0, -0.14, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.14, 0);
    g.add(sway);
    // Layered garden bush canopy
    const puffs: Array<[number, number, number, number, number, number]> = [
      [0, 0.34, 0, 0.3, 0.28, 0.28],
      [-0.18, 0.24, 0.12, 0.22, 0.2, 0.22],
      [0.2, 0.28, -0.08, 0.22, 0.22, 0.2],
      [0.08, 0.5, 0.06, 0.2, 0.2, 0.2],
      [-0.12, 0.46, -0.12, 0.19, 0.19, 0.19],
    ];
    puffs.forEach(([px, py, pz, sx, sy, sz], i) => {
      addMesh(sway, geoDodeca1, i % 2 === 0 ? leafMatA : leafMatB, px, py, pz, sx, sy, sz);
      if (i < 3) {
        addMesh(sway, geoSphere1, blossomMat, px + 0.08, py + 0.16, pz + 0.1, 0.032, 0.024, 0.032, 0, 0, 0, false);
      }
    });
    spots.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh(propType, fruitScale);
      if (propType === "plant_chili" && altFruitMatA && idx % 3 === 1) {
        fm.children[0] && ((fm.children[0] as THREE.Mesh).material = altFruitMatA);
      } else if (propType === "plant_bell_pepper" && altFruitMatA && altFruitMatB) {
        const chosenMat = idx % 3 === 0 ? altFruitMatA : idx % 3 === 1 ? matBellYellow : altFruitMatB;
        if (fm.children[0]) (fm.children[0] as THREE.Mesh).material = chosenMat;
        if (fm.children[1]) (fm.children[1] as THREE.Mesh).material = chosenMat;
      }
      fm.position.set(fx, fy - 0.1, fz);
      registerHangingFruit(sway, fm, idx, fruitScale);
    });
    return g;
  };

  const buildPlantBlueberry = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matSoil, 0, 0.055, 0, 0.46, 0.11, 0.46, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.14, 0);
    g.add(sway);
    addMesh(sway, geoDodeca1, matLeafDark, 0, 0.32, 0, 0.36, 0.28, 0.34);
    addMesh(sway, geoDodeca1, matLeafMid, -0.22, 0.24, 0.14, 0.24, 0.22, 0.22);
    addMesh(sway, geoDodeca1, matLeafLight, 0.22, 0.26, -0.1, 0.24, 0.22, 0.22);
    const spots: Array<[number, number, number]> = [
      [-0.28, 0.34, 0.22], [0.24, 0.4, 0.2], [0.02, 0.54, 0.22], [0.3, 0.28, -0.06],
      [-0.26, 0.42, -0.14], [0.1, 0.46, -0.26], [-0.08, 0.32, 0.32], [0.16, 0.26, 0.28],
      [-0.14, 0.5, 0.02], [0.2, 0.36, -0.2], [-0.3, 0.22, 0.04], [0.04, 0.34, -0.3],
    ];
    spots.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh("plant_blueberry", 1.0);
      fm.position.set(fx, fy, fz);
      registerHangingFruit(sway, fm, idx, 1.0);
    });
    return g;
  };

  const buildTrellisVinePlant = (
    propType: Story3DScenePropType,
    width: number,
    height: number,
    postMat: THREE.Material,
    blossomMat: THREE.Material,
    spots: Array<[number, number, number]>,
    fruitScale: number,
    overheadCanopy = false
  ): THREE.Group => {
    const g = new THREE.Group();
    const halfW = width * 0.45;
    // Raised dirt strip beneath trellis
    addMesh(g, geoBox1, matSoil, 0, 0.05, 0, width, 0.1, 0.62, 0, 0, 0, false);
    // Corner posts
    addMesh(g, geoCyl1, postMat, -halfW, height * 0.5, -0.22, 0.036, height, 0.036);
    addMesh(g, geoCyl1, postMat, halfW, height * 0.5, -0.22, 0.036, height, 0.036);
    addMesh(g, geoCyl1, postMat, -halfW, height * 0.5, 0.22, 0.036, height, 0.036);
    addMesh(g, geoCyl1, postMat, halfW, height * 0.5, 0.22, 0.036, height, 0.036);
    // Top crossbeams & lattice bars
    addMesh(g, geoBox1, postMat, 0, height - 0.04, -0.22, width + 0.12, 0.05, 0.05);
    addMesh(g, geoBox1, postMat, 0, height - 0.04, 0.22, width + 0.12, 0.05, 0.05);
    for (let sx = -halfW; sx <= halfW + 0.01; sx += 0.28) {
      addMesh(g, geoBox1, postMat, sx, height + 0.01, 0, 0.038, 0.036, 0.64, 0, 0, 0, false);
    }
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0, 0);
    g.add(sway);
    // Climbing foliage drape
    if (overheadCanopy) {
      addMesh(sway, geoDodeca1, matLeafDark, -0.28, height + 0.1, 0, 0.44, 0.22, 0.4);
      addMesh(sway, geoDodeca1, matLeafMid, 0.26, height + 0.12, 0, 0.44, 0.22, 0.4);
      addMesh(sway, geoDodeca1, matLeafLight, 0, height + 0.18, 0, 0.36, 0.2, 0.34);
    } else {
      addMesh(sway, geoDodeca1, matLeafDark, -0.26, height * 0.72, 0.04, 0.34, 0.42, 0.26);
      addMesh(sway, geoDodeca1, matLeafMid, 0.26, height * 0.74, -0.02, 0.34, 0.4, 0.26);
      addMesh(sway, geoDodeca1, matLeafLight, 0, height * 0.92, 0, 0.38, 0.26, 0.28);
    }
    addMesh(sway, geoSphere1, blossomMat, -0.32, height * 0.85, 0.28, 0.036, 0.026, 0.036, 0, 0, 0, false);
    addMesh(sway, geoSphere1, blossomMat, 0.28, height * 0.9, 0.28, 0.036, 0.026, 0.036, 0, 0, 0, false);
    spots.forEach(([fx, fy, fz], idx) => {
      const fm = makeFruitClusterMesh(propType, fruitScale);
      fm.position.set(fx, fy, fz);
      registerHangingFruit(sway, fm, idx, fruitScale);
    });
    return g;
  };

  const buildPlantCorn = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matSoil, 0, 0.055, 0, 0.98, 0.11, 0.74, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.1, 0);
    g.add(sway);
    const stalks: Array<[number, number, number]> = [
      [-0.32, -0.18, 1.48], [0.02, -0.2, 1.62], [0.34, -0.16, 1.52],
      [-0.22, 0.18, 1.56], [0.16, 0.2, 1.44],
    ];
    stalks.forEach(([sx, sz, h], i) => {
      addMesh(sway, geoCyl1, matCornHusk, sx, h * 0.5, sz, 0.028, h, 0.028);
      // Golden tassel plume at stalk top
      addMesh(sway, geoCone4, matCornCob, sx, h + 0.08, sz, 0.048, 0.18, 0.048, 0, i * 0.5, 0.1, false);
      // Arching blade leaves
      for (let lf = 0; lf < 3; lf += 1) {
        const la = lf * 2.1 + i * 0.7;
        addMesh(sway, geoBox1, matLeafMid, sx + Math.cos(la) * 0.15, h * (0.4 + lf * 0.18), sz + Math.sin(la) * 0.15, 0.28, 0.016, 0.06, 0, la, 0.42, false);
      }
    });
    const cobSpots: Array<[number, number, number, number]> = [
      [-0.26, 0.78, -0.12, 0.35], [-0.36, 0.94, -0.24, -0.35], [0.08, 0.88, -0.14, 0.4],
      [0.36, 0.82, -0.08, 0.32], [-0.16, 0.84, 0.24, -0.3], [0.22, 0.76, 0.26, 0.38],
      [-0.04, 1.02, -0.26, -0.4], [0.12, 0.98, 0.18, 0.3],
    ];
    cobSpots.forEach(([fx, fy, fz, tilt], idx) => {
      const fm = makeFruitClusterMesh("plant_corn", 1.05);
      fm.position.set(fx, fy, fz);
      fm.rotation.z = tilt;
      registerHangingFruit(sway, fm, idx, 1.05);
    });
    return g;
  };

  // --- Edible Vegetable Plants (raised beds, root crops, pods, stalks, trellises) ---
  const buildRaisedVegBed = (
    propType: Story3DScenePropType,
    bedW: number,
    bedD: number,
    spots: Array<[number, number, number]>,
    vegScale: number,
    withAccentBlossom = false
  ): THREE.Group => {
    const g = new THREE.Group();
    // Timber raised planter border flush with y = 0 + rich dark soil bed
    addMesh(g, geoBox1, matDarkWood, 0, 0.055, 0, bedW, 0.11, bedD);
    addMesh(g, geoBox1, matSoil, 0, 0.095, 0, bedW - 0.1, 0.075, bedD - 0.1, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.13, 0);
    g.add(sway);
    if (withAccentBlossom) {
      addMesh(sway, geoSphere1, matMorningFlower, -0.34, 0.22, 0.16, 0.036, 0.026, 0.036, 0, 0, 0, false);
      addMesh(sway, geoSphere1, matMorningFlower, 0.3, 0.24, -0.14, 0.034, 0.026, 0.034, 0, 0, 0, false);
    }
    spots.forEach(([vx, vy, vz], idx) => {
      const vm = makeFruitClusterMesh(propType, vegScale);
      vm.position.set(vx, vy, vz);
      vm.rotation.y = idx * 0.85;
      registerHangingFruit(sway, vm, idx, vegScale);
    });
    return g;
  };

  const buildVegOkra = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matSoil, 0, 0.055, 0, 0.44, 0.11, 0.44, 0, 0, 0, false);
    addMesh(g, geoCyl1, matBamboo, 0, 0.56, 0, 0.022, 1.1, 0.022);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.12, 0);
    g.add(sway);
    const stalks: Array<[number, number, number]> = [
      [0, 0, 1.02], [-0.18, 0.12, 0.92], [0.18, -0.1, 0.88],
    ];
    stalks.forEach(([sx, sz, h], i) => {
      addMesh(sway, geoCyl1, matLeafDark, sx, h * 0.5, sz, 0.022, h, 0.022);
      for (let lf = 0; lf < 3; lf += 1) {
        const la = lf * 2.1 + i * 0.8;
        addMesh(sway, geoDodeca1, matLeafMid, sx + Math.cos(la) * 0.14, h * (0.38 + lf * 0.22), sz + Math.sin(la) * 0.14, 0.14, 0.032, 0.12, 0.15, la, 0.25, false);
      }
      addMesh(sway, geoSphere1, matOkraBloom, sx + 0.08, h * 0.82, sz + 0.08, 0.038, 0.026, 0.038, 0, 0, 0, false);
    });
    const pods: Array<[number, number, number, number]> = [
      [-0.2, 0.42, 0.2, 0.2], [0.2, 0.48, 0.16, -0.22], [0.02, 0.68, 0.18, 0.15],
      [0.22, 0.64, -0.14, -0.18], [-0.18, 0.62, -0.14, 0.25], [0.06, 0.46, -0.2, -0.15],
      [-0.08, 0.78, -0.06, 0.18], [0.12, 0.74, 0.08, -0.2], [-0.12, 0.34, 0.18, 0.24],
    ];
    pods.forEach(([px, py, pz, tilt], idx) => {
      const pm = makeFruitClusterMesh("veg_okra", 1.0);
      pm.position.set(px, py, pz);
      pm.rotation.z = tilt;
      registerHangingFruit(sway, pm, idx, 1.0);
    });
    return g;
  };

  const buildPlantTaro = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matDarkWood, 0, 0.055, 0, 1.02, 0.11, 0.76);
    addMesh(g, geoBox1, matSoil, 0, 0.095, 0, 0.92, 0.075, 0.66, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.13, 0);
    g.add(sway);
    // Dramatic heart-shaped elephant-ear taro leaves on thick stems
    const clumps: Array<[number, number, number]> = [
      [-0.28, -0.14, 0.62], [0.28, -0.12, 0.56], [0, 0.14, 0.68],
      [-0.26, 0.18, 0.48], [0.28, 0.16, 0.52], [0.02, -0.2, 0.58],
    ];
    clumps.forEach(([tx, tz, h], idx) => {
      addMesh(sway, geoCyl1, matTaroStem, tx, h * 0.45, tz, 0.024, h, 0.024, 0.12 * (idx % 2 === 0 ? 1 : -1), 0, 0.12);
      addMesh(sway, geoDodeca1, idx % 2 === 0 ? matLeafDark : matLeafMid, tx + 0.05, h * 0.9, tz + 0.04, 0.22, 0.036, 0.18, 0.28, idx * 0.9, -0.15, false);
      const tm = makeFruitClusterMesh("veg_taro", 0.96);
      tm.position.set(tx, 0.04, tz);
      tm.rotation.y = idx * 0.7;
      registerHangingFruit(sway, tm, idx, 0.96);
    });
    return g;
  };

  const createFruitTree = (propType: Story3DScenePropType): THREE.Group => {
    switch (propType) {
      case "fruit_mango":
        return buildStandardFruitTree(propType, {
          trunkH: 1.56,
          trunkR: 0.2,
          trunkMat: matBark,
          crownMatA: matLeafDark,
          crownMatB: matLeafMid,
          crownY: 1.72,
          crownSpread: 1.06,
          fruitOffsets: [
            [-0.7, 0.05, 0.42], [0.72, 0.12, 0.34], [-0.25, -0.02, 0.78], [0.28, 0.26, 0.72],
            [-0.68, 0.22, -0.45], [0.64, 0.06, -0.48], [0.18, -0.04, -0.76], [-0.08, 0.72, 0.5],
          ],
        });
      case "fruit_coconut":
        return buildFruitCoconut();
      case "fruit_banana":
        return buildFruitBanana();
      case "fruit_durian":
        return buildStandardFruitTree(propType, {
          trunkH: 1.85,
          trunkR: 0.24,
          trunkMat: matDarkBark,
          crownMatA: matPineLeaf,
          crownMatB: matLeafDark,
          crownY: 2.02,
          crownSpread: 1.12,
          fruitOffsets: [
            [-0.58, -0.18, 0.38], [0.62, -0.12, 0.28], [0.02, -0.22, 0.62],
            [-0.5, -0.14, -0.44], [0.48, -0.18, -0.42],
          ],
        });
      case "fruit_rambutan":
        return buildStandardFruitTree(propType, {
          trunkH: 1.48,
          trunkR: 0.19,
          trunkMat: matBark,
          crownMatA: matLeafDark,
          crownMatB: matLeafLight,
          crownY: 1.62,
          crownSpread: 1.0,
          fruitOffsets: [
            [-0.66, 0.16, 0.42], [0.64, 0.1, 0.46], [-0.12, 0.04, 0.78], [0.32, 0.45, 0.64],
            [-0.54, 0.52, -0.26], [0.66, 0.2, -0.36], [-0.26, 0.14, -0.68], [0.18, 0.85, 0.24],
            [-0.4, 0.22, 0.68],
          ],
        });
      case "fruit_mangosteen":
        return buildStandardFruitTree(propType, {
          trunkH: 1.5,
          trunkR: 0.18,
          trunkMat: matDarkBark,
          crownMatA: matPineLeaf,
          crownMatB: matLeafMid,
          crownY: 1.64,
          crownSpread: 0.96,
          fruitOffsets: [
            [-0.62, 0.1, 0.38], [0.6, 0.08, 0.42], [0.04, 0.04, 0.72], [-0.3, 0.42, 0.62],
            [0.34, 0.4, -0.58], [-0.58, 0.16, -0.4], [0.56, 0.18, -0.36], [0.0, 0.82, 0.22],
          ],
        });
      case "fruit_longan":
        return buildStandardFruitTree(propType, {
          trunkH: 1.48,
          trunkR: 0.19,
          trunkMat: matBark,
          crownMatA: matLeafMid,
          crownMatB: matLeafLight,
          crownY: 1.62,
          crownSpread: 1.02,
          fruitOffsets: [
            [-0.68, 0.14, 0.34], [0.68, 0.12, 0.38], [-0.18, 0.02, 0.74], [0.28, 0.14, 0.7],
            [-0.52, 0.48, 0.46], [0.5, 0.46, -0.4], [-0.62, 0.12, -0.42], [0.62, 0.14, -0.44],
            [0.05, 0.08, -0.74], [0.16, 0.84, 0.3],
          ],
        });
      case "fruit_apple":
        return buildStandardFruitTree(propType, {
          trunkH: 1.42,
          trunkR: 0.18,
          trunkMat: matBark,
          crownMatA: matLeafMid,
          crownMatB: matLeafLight,
          crownY: 1.56,
          crownSpread: 0.96,
          fruitOffsets: [
            [-0.62, 0.18, 0.44], [0.62, 0.16, 0.4], [-0.08, 0.08, 0.74], [0.34, 0.48, 0.56],
            [-0.46, 0.52, 0.28], [0.66, 0.24, -0.34], [-0.6, 0.2, -0.38], [0.1, 0.18, -0.68],
            [0.04, 0.88, 0.18],
          ],
        });
      case "fruit_orange":
        return buildStandardFruitTree(propType, {
          trunkH: 1.38,
          trunkR: 0.17,
          trunkMat: matBark,
          crownMatA: matLeafDark,
          crownMatB: matLeafLight,
          crownY: 1.5,
          crownSpread: 0.92,
          fruitOffsets: [
            [-0.58, 0.16, 0.4], [0.56, 0.18, 0.42], [0.06, 0.08, 0.7], [-0.34, 0.46, 0.52],
            [0.36, 0.44, 0.46], [0.58, 0.2, -0.36], [-0.56, 0.16, -0.38], [0.04, 0.18, -0.66],
            [-0.08, 0.84, 0.16],
          ],
        });
      case "fruit_guava":
        return buildStandardFruitTree(propType, {
          trunkH: 1.36,
          trunkR: 0.16,
          trunkMat: matPaleBark,
          crownMatA: matLeafMid,
          crownMatB: matBambooLeaf,
          crownY: 1.48,
          crownSpread: 0.9,
          fruitOffsets: [
            [-0.56, 0.14, 0.38], [0.54, 0.16, 0.36], [0.08, 0.08, 0.68], [-0.3, 0.44, 0.5],
            [0.38, 0.4, -0.4], [-0.52, 0.18, -0.36], [0.1, 0.14, -0.64], [0.02, 0.8, 0.2],
          ],
        });
      case "fruit_papaya":
        return buildFruitPapaya();
      case "fruit_jackfruit":
        return buildStandardFruitTree(propType, {
          trunkH: 1.66,
          trunkR: 0.24,
          trunkMat: matBark,
          crownMatA: matLeafDark,
          crownMatB: matLeafMid,
          crownY: 1.84,
          crownSpread: 1.06,
          trunkFruits: true,
          fruitOffsets: [
            [0.24, 1.08, 0.22], [-0.26, 0.96, 0.2], [0.18, 1.34, -0.22],
            [-0.22, 1.24, -0.2], [0.02, 0.84, -0.28],
          ],
        });
      case "fruit_dragonfruit":
        return buildFruitDragonfruit();
      case "fruit_strawberry":
        return buildFruitStrawberry();
      case "plant_watermelon":
        return buildGroundMelonPatch("plant_watermelon", 0x166534, 1.06, 0.84, [
          [-0.3, 0.14, -0.14], [0.28, 0.14, -0.12], [-0.04, 0.15, 0.18],
          [0.34, 0.13, 0.2], [-0.34, 0.13, 0.18], [0.02, 0.14, -0.22],
        ], 0.92);
      case "plant_cantaloupe":
        return buildGroundMelonPatch("plant_cantaloupe", 0x9ab36b, 1.02, 0.8, [
          [-0.28, 0.12, -0.12], [0.26, 0.12, -0.14], [0.02, 0.13, 0.18],
          [0.32, 0.12, 0.16], [-0.3, 0.12, 0.18], [0.0, 0.12, -0.2],
        ], 0.88);
      case "plant_pumpkin":
        return buildGroundMelonPatch("plant_pumpkin", 0xea580c, 1.1, 0.84, [
          [-0.32, 0.13, -0.14], [0.3, 0.13, -0.12], [-0.02, 0.14, 0.18],
          [0.34, 0.12, 0.2], [-0.32, 0.12, 0.2], [0.04, 0.13, -0.22],
        ], 0.94);
      case "plant_pineapple":
        return buildPlantPineapple();
      case "plant_tomato":
        return buildStakedFruitBush("plant_tomato", matLeafMid, matLeafLight, matBlossomYellow, [
          [-0.24, 0.44, 0.22], [0.24, 0.56, 0.2], [-0.04, 0.68, 0.24], [0.28, 0.36, -0.12],
          [-0.26, 0.6, -0.16], [0.08, 0.48, -0.26], [0.16, 0.72, -0.02], [-0.14, 0.36, 0.2],
          [-0.08, 0.58, -0.22], [0.2, 0.42, 0.14],
        ], 1.0);
      case "plant_chili":
        return buildStakedFruitBush("plant_chili", matLeafDark, matLeafMid, matBlossomWhite, [
          [-0.22, 0.44, 0.2], [0.22, 0.52, 0.18], [0.02, 0.64, 0.22], [0.26, 0.36, -0.1],
          [-0.24, 0.56, -0.14], [0.06, 0.46, -0.24], [0.16, 0.68, -0.04], [-0.12, 0.36, 0.18],
          [-0.06, 0.54, -0.2], [0.18, 0.4, 0.14],
        ], 0.96, matChiliYellow);
      case "plant_eggplant":
        return buildStakedFruitBush("plant_eggplant", matLeafDark, matLeafMid, matBlossomPurple, [
          [-0.24, 0.42, 0.2], [0.24, 0.5, 0.18], [0.02, 0.58, 0.24], [0.26, 0.38, -0.14],
          [-0.24, 0.52, -0.16], [0.08, 0.44, -0.24], [-0.12, 0.34, 0.2], [0.18, 0.56, -0.02],
        ], 0.95);
      case "plant_bell_pepper":
        return buildStakedFruitBush("plant_bell_pepper", matLeafMid, matLeafLight, matBlossomWhite, [
          [-0.22, 0.44, 0.2], [0.22, 0.52, 0.18], [0.0, 0.62, 0.22], [0.26, 0.38, -0.12],
          [-0.24, 0.56, -0.14], [0.08, 0.46, -0.24], [0.16, 0.66, -0.02], [-0.12, 0.36, 0.18],
          [0.02, 0.5, -0.2],
        ], 0.96, matBellRed, matBellGreen);
      case "plant_blueberry":
        return buildPlantBlueberry();
      case "plant_cucumber":
        return buildTrellisVinePlant("plant_cucumber", 1.04, 1.38, matBamboo, matBlossomYellow, [
          [-0.34, 1.08, 0.22], [0.0, 1.18, 0.24], [0.34, 1.02, 0.2], [-0.18, 0.82, 0.24],
          [0.2, 0.78, 0.22], [-0.3, 1.06, -0.22], [0.08, 1.12, -0.22], [0.32, 0.86, -0.22],
        ], 0.96);
      case "plant_grape":
        return buildTrellisVinePlant("plant_grape", 1.12, 1.62, matDarkWood, matLeafLight, [
          [-0.38, 1.28, 0.24], [-0.12, 1.34, 0.26], [0.16, 1.3, 0.24], [0.38, 1.24, 0.2],
          [-0.34, 1.26, -0.24], [-0.08, 1.32, -0.24], [0.18, 1.28, -0.24], [0.36, 1.22, -0.2],
        ], 1.04, true);
      case "plant_passionfruit":
        return buildTrellisVinePlant("plant_passionfruit", 1.08, 1.54, matBamboo, matBlossomPurple, [
          [-0.36, 1.22, 0.22], [-0.08, 1.3, 0.24], [0.2, 1.26, 0.22], [0.38, 1.16, 0.18],
          [-0.32, 1.18, -0.22], [-0.06, 1.26, -0.22], [0.18, 1.22, -0.22], [0.36, 1.14, -0.2],
        ], 1.0, true);
      case "plant_winter_melon":
        return buildTrellisVinePlant("plant_winter_melon", 1.04, 1.42, matBamboo, matBlossomYellow, [
          [-0.32, 1.04, 0.22], [0.04, 1.14, 0.22], [0.34, 1.0, 0.2],
          [-0.28, 0.98, -0.22], [0.06, 1.08, -0.22], [0.32, 0.96, -0.2],
        ], 0.94);
      case "plant_corn":
        return buildPlantCorn();
      case "veg_cabbage":
        return buildRaisedVegBed("veg_cabbage", 0.98, 0.72, [
          [-0.28, 0.05, -0.14], [0, 0.06, -0.14], [0.28, 0.05, -0.14],
          [-0.28, 0.05, 0.14], [0, 0.06, 0.14], [0.28, 0.05, 0.14],
        ], 0.96);
      case "veg_bok_choy":
        return buildRaisedVegBed("veg_bok_choy", 0.98, 0.72, [
          [-0.32, 0.03, -0.16], [-0.1, 0.03, -0.16], [0.12, 0.03, -0.16], [0.34, 0.03, -0.16],
          [-0.32, 0.03, 0.14], [-0.1, 0.03, 0.14], [0.12, 0.03, 0.14], [0.34, 0.03, 0.14],
        ], 0.96);
      case "veg_morning_glory":
        return buildRaisedVegBed("veg_morning_glory", 0.98, 0.72, [
          [-0.32, 0.02, -0.15], [0, 0.02, -0.16], [0.32, 0.02, -0.15],
          [-0.22, 0.02, 0.0], [0.06, 0.02, 0.02], [0.3, 0.02, 0.02],
          [-0.3, 0.02, 0.17], [0, 0.02, 0.18], [0.3, 0.02, 0.16],
        ], 1.0, true);
      case "veg_lettuce":
        return buildRaisedVegBed("veg_lettuce", 0.98, 0.72, [
          [-0.28, 0.03, -0.14], [0, 0.04, -0.14], [0.28, 0.03, -0.14],
          [-0.28, 0.03, 0.14], [0, 0.04, 0.14], [0.28, 0.03, 0.14],
        ], 1.02);
      case "veg_broccoli":
        return buildRaisedVegBed("veg_broccoli", 0.98, 0.72, [
          [-0.28, 0.04, -0.14], [0, 0.05, -0.14], [0.28, 0.04, -0.14],
          [-0.28, 0.04, 0.14], [0, 0.05, 0.14], [0.28, 0.04, 0.14],
        ], 1.04);
      case "veg_cauliflower":
        return buildRaisedVegBed("veg_cauliflower", 0.98, 0.72, [
          [-0.28, 0.04, -0.14], [0, 0.05, -0.14], [0.28, 0.04, -0.14],
          [-0.28, 0.04, 0.14], [0, 0.05, 0.14], [0.28, 0.04, 0.14],
        ], 1.02);
      case "veg_carrot":
        return buildRaisedVegBed("veg_carrot", 0.98, 0.72, [
          [-0.32, 0.01, -0.15], [-0.1, 0.01, -0.15], [0.12, 0.01, -0.15], [0.34, 0.01, -0.15],
          [-0.32, 0.01, 0.15], [-0.1, 0.01, 0.15], [0.12, 0.01, 0.15], [0.34, 0.01, 0.15],
        ], 1.02);
      case "veg_radish":
        return buildRaisedVegBed("veg_radish", 0.98, 0.72, [
          [-0.32, 0.02, -0.15], [-0.1, 0.02, -0.15], [0.12, 0.02, -0.15], [0.34, 0.02, -0.15],
          [-0.32, 0.02, 0.15], [-0.1, 0.02, 0.15], [0.12, 0.02, 0.15], [0.34, 0.02, 0.15],
        ], 1.02);
      case "veg_onion":
        return buildRaisedVegBed("veg_onion", 0.94, 0.68, [
          [-0.34, 0.03, -0.14], [-0.17, 0.03, -0.14], [0, 0.03, -0.14], [0.17, 0.03, -0.14], [0.34, 0.03, -0.14],
          [-0.34, 0.03, 0.14], [-0.17, 0.03, 0.14], [0, 0.03, 0.14], [0.17, 0.03, 0.14], [0.34, 0.03, 0.14],
        ], 1.02);
      case "veg_yardlong_bean":
        return buildTrellisVinePlant("veg_yardlong_bean", 1.04, 1.46, matBamboo, matBlossomWhite, [
          [-0.36, 1.18, 0.22], [-0.12, 1.24, 0.24], [0.14, 1.2, 0.22], [0.36, 1.14, 0.2],
          [-0.28, 1.04, -0.22], [0.02, 1.14, -0.22], [0.3, 1.08, -0.22],
          [-0.18, 0.92, 0.24], [0.22, 0.94, 0.22],
        ], 1.04);
      case "veg_bitter_melon":
        return buildTrellisVinePlant("veg_bitter_melon", 1.04, 1.48, matBamboo, matBlossomYellow, [
          [-0.34, 1.12, 0.22], [0.0, 1.22, 0.24], [0.34, 1.08, 0.22], [-0.18, 0.92, 0.22],
          [0.2, 0.9, -0.22], [-0.26, 1.08, -0.22], [0.12, 1.16, -0.22],
        ], 1.02, true);
      case "veg_sponge_gourd":
        return buildTrellisVinePlant("veg_sponge_gourd", 1.04, 1.5, matBamboo, matBlossomYellow, [
          [-0.34, 1.14, 0.22], [0.02, 1.22, 0.24], [0.34, 1.1, 0.2], [-0.2, 0.92, 0.22],
          [0.22, 0.96, -0.22], [-0.28, 1.08, -0.22], [0.08, 1.16, -0.22],
        ], 1.02, true);
      case "veg_okra":
        return buildVegOkra();
      case "veg_taro":
        return buildPlantTaro();
      default:
        return buildStandardFruitTree("fruit_mango", {
          trunkH: 1.5,
          trunkR: 0.19,
          trunkMat: matBark,
          crownMatA: matLeafDark,
          crownMatB: matLeafMid,
          crownY: 1.65,
          crownSpread: 1,
          fruitOffsets: [[-0.6, 0.1, 0.4], [0.6, 0.1, 0.4]],
        });
    }
  };

  const createHeldFruit = (propType: Story3DScenePropType): THREE.Group => {
    const fg = makeFruitClusterMesh(propType, 1.15);
    fg.traverse((obj) => {
      if (obj instanceof THREE.Mesh) obj.castShadow = true;
    });
    return fg;
  };

  const buildPlantBush = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoDodeca1, matLeafDark, 0, 0.34, 0, 0.52, 0.38, 0.48);
    addMesh(g, geoDodeca1, matLeafMid, -0.32, 0.26, 0.18, 0.34, 0.28, 0.32);
    addMesh(g, geoDodeca1, matLeafLight, 0.32, 0.28, -0.12, 0.32, 0.26, 0.32);
    // Scattered blossoms
    const spots: Array<[number, number, number]> = [
      [-0.22, 0.54, 0.18],
      [0.2, 0.52, 0.2],
      [0.05, 0.62, -0.12],
      [0.36, 0.4, 0.06],
      [-0.38, 0.38, -0.05],
    ];
    spots.forEach(([x, y, z], i) => {
      addMesh(g, geoSphere1, matFlowerColors[i % matFlowerColors.length], x, y, z, 0.075, 0.075, 0.075, 0, 0, 0, false);
    });
    return g;
  };

  const buildPlantFlowerBed = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matSandstone, 0, 0.12, 0, 1.56, 0.24, 0.86);
    addMesh(g, geoBox1, matSoil, 0, 0.2, 0, 1.38, 0.12, 0.68, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.25, 0);
    g.add(sway);
    for (let r = -1; r <= 1; r += 2) {
      for (let c = -2; c <= 2; c += 1) {
        const x = c * 0.25;
        const z = r * 0.16;
        addMesh(sway, geoCyl1, matLeafMid, x, 0.14, z, 0.025, 0.28, 0.025, 0, 0, 0, false);
        addMesh(
          sway,
          geoSphere1,
          matFlowerColors[(c + 2 + (r > 0 ? 2 : 0)) % matFlowerColors.length],
          x,
          0.3,
          z,
          0.09,
          0.08,
          0.09,
          0,
          0,
          0,
          false
        );
      }
    }
    return g;
  };

  const buildPlantRicePatch = (): THREE.Group => {
    const g = new THREE.Group();
    // Low raised dirt bund + water pool
    addMesh(g, geoBox1, matSoil, 0, 0.04, 0, 2.52, 0.08, 1.66, 0, 0, 0, false);
    addMesh(g, geoBox1, matWater, 0, 0.085, 0, 2.28, 0.02, 1.42, 0, 0, 0, false);
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    sway.position.set(0, 0.09, 0);
    g.add(sway);
    for (let r = -2; r <= 2; r += 1) {
      for (let c = -4; c <= 4; c += 1) {
        const x = c * 0.24 + (r % 2 === 0 ? 0.04 : -0.04);
        const z = r * 0.24;
        const stalkMat = (r + c) % 2 === 0 ? matRiceGold : matLeafLight;
        addMesh(sway, geoBox1, stalkMat, x, 0.22, z, 0.05, 0.44, 0.05, 0.08, c * 0.5, 0.1, false);
      }
    }
    return g;
  };

  const buildPlantFern = (): THREE.Group => {
    const g = new THREE.Group();
    const sway = new THREE.Group();
    sway.name = "propSwayCrown";
    g.add(sway);
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      const blade = new THREE.Group();
      blade.rotation.y = a;
      blade.rotation.z = 0.45 + (i % 2) * 0.18;
      addMesh(blade, geoBox1, i % 2 === 0 ? matLeafLight : matBambooLeaf, 0.22, 0.26, 0, 0.08, 0.56, 0.16, 0, 0, -0.35, false);
      sway.add(blade);
    }
    return g;
  };

  const buildPlantLotus = (): THREE.Group => {
    const g = new THREE.Group();
    // Shallow lily pad water rim
    addMesh(g, geoCyl1, matWater, 0, 0.02, 0, 0.68, 0.03, 0.68, 0, 0, 0, false);
    const pads: Array<[number, number, number]> = [
      [-0.24, -0.1, 0.24],
      [0.24, 0.12, 0.22],
      [0.02, 0.26, 0.18],
      [0.14, -0.24, 0.19],
    ];
    pads.forEach(([x, z, r]) => {
      addMesh(g, geoCyl1, matPalmLeaf, x, 0.045, z, r, 0.025, r, 0, 0, 0, false);
    });
    // Two pink lotus blossoms
    const flowers: Array<[number, number, number]> = [
      [-0.14, 0.08, -0.02],
      [0.18, 0.075, 0.12],
    ];
    flowers.forEach(([x, y, z]) => {
      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * Math.PI * 2;
        addMesh(
          g,
          geoSphere1,
          matLotusPink,
          x + Math.cos(a) * 0.07,
          y + 0.04,
          z + Math.sin(a) * 0.07,
          0.055,
          0.085,
          0.038,
          0.45,
          a,
          0,
          false
        );
      }
      addMesh(g, geoSphere1, matFlowerColors[1], x, y + 0.05, z, 0.045, 0.04, 0.045, 0, 0, 0, false);
    });
    return g;
  };

  const buildPlantRocks = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoDodeca1, matMossStone, -0.12, 0.26, 0, 0.42, 0.3, 0.36, 0.1, 0.4, 0.2);
    addMesh(g, geoDodeca1, matSandstone, 0.3, 0.18, 0.16, 0.26, 0.2, 0.24, 0.2, -0.6, 0.1);
    addMesh(g, geoDodeca1, matCurb, 0.12, 0.12, -0.26, 0.22, 0.14, 0.2, 0, 1.1, 0.15);
    return g;
  };

  const buildPlantLantern = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matIron, 0, 0.08, 0, 0.2, 0.16, 0.2);
    addMesh(g, geoCyl1, matIron, 0, 1.1, 0, 0.055, 2.0, 0.055);
    addMesh(g, geoBox1, matIron, 0, 2.08, 0, 0.28, 0.06, 0.28);
    addMesh(g, geoBox1, matLanternGlow, 0, 2.26, 0, 0.22, 0.3, 0.22);
    addMesh(g, geoCone4, matIron, 0, 2.52, 0, 0.28, 0.24, 0.28, 0, Math.PI / 4, 0);
    return g;
  };

  // --- Kitchen Builders (12 detailed items) ---
  const attachSteamPuffs = (parent: THREE.Group, x: number, baseY: number, z: number, scale = 1): void => {
    for (let i = 0; i < 3; i += 1) {
      const puff = addMesh(parent, geoSphere1, matSteam, x, baseY + i * 0.16, z, 0.08 * scale, 0.08 * scale, 0.08 * scale, 0, 0, 0, false);
      puff.name = `kitchenSteam${i}`;
      puff.userData.steamBaseX = x;
      puff.userData.steamBaseY = baseY;
      puff.userData.steamBaseZ = z;
      puff.userData.steamScale = scale;
    }
  };

  const buildKitchenStove = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden cabinet base with twin doors & handles
    addMesh(g, geoBox1, matDarkWood, 0, 0.4, 0, 1.12, 0.78, 0.72);
    addMesh(g, geoBox1, matCreamWall, -0.27, 0.41, 0.365, 0.48, 0.62, 0.02);
    addMesh(g, geoBox1, matCreamWall, 0.27, 0.41, 0.365, 0.48, 0.62, 0.02);
    addMesh(g, geoBox1, matBrass, -0.09, 0.44, 0.39, 0.03, 0.14, 0.03);
    addMesh(g, geoBox1, matBrass, 0.09, 0.44, 0.39, 0.03, 0.14, 0.03);
    // Stainless steel gas stove body & backsplash lip
    addMesh(g, geoBox1, matSteel, 0, 0.85, 0, 1.16, 0.14, 0.76);
    addMesh(g, geoBox1, matSteel, 0, 0.96, -0.35, 1.16, 0.12, 0.06);
    // Front control knobs
    for (const kx of [-0.34, -0.14, 0.14, 0.34]) {
      addMesh(g, geoCyl1, matCastIron, kx, 0.85, 0.39, 0.04, 0.035, 0.04, Math.PI / 2, 0, 0);
    }
    // Left & right burners + grates + glowing blue flames
    const burnerXs = [-0.29, 0.29];
    burnerXs.forEach((bx, idx) => {
      addMesh(g, geoCyl1, matCastIron, bx, 0.93, 0, 0.16, 0.03, 0.16);
      addMesh(g, geoTorus1, matCastIron, bx, 0.95, 0, 0.18, 0.18, 0.16, Math.PI / 2, 0, 0);
      addMesh(g, geoBox1, matCastIron, bx, 0.955, 0, 0.38, 0.025, 0.03);
      addMesh(g, geoBox1, matCastIron, bx, 0.955, 0, 0.03, 0.025, 0.38);
      const flame = addMesh(g, geoCone7, matFlameBlue, bx, 0.985, 0, 0.11, 0.09, 0.11, 0, 0, 0, false);
      flame.name = idx === 0 ? "kitchenFlameA" : "kitchenFlameB";
      flame.userData.baseScaleY = 0.09;
      flame.userData.baseY = 0.985;
    });
    return g;
  };

  const buildKitchenClayStove = (): THREE.Group => {
    const g = new THREE.Group();
    // Traditional Cambodian terracotta charcoal brazier stove (ចង្ក្រានដី)
    addMesh(g, geoCyl1, matClayStove, 0, 0.19, 0, 0.29, 0.38, 0.29);
    // Rim & ash air-vent opening
    addMesh(g, geoTorus1, matClayStove, 0, 0.38, 0, 0.28, 0.28, 0.24, Math.PI / 2, 0, 0);
    addMesh(g, geoBox1, matCastIron, 0, 0.11, 0.26, 0.16, 0.14, 0.08);
    // 3 pot support lugs around rim
    for (let i = 0; i < 3; i += 1) {
      const a = (i * Math.PI * 2) / 3 + 0.3;
      addMesh(g, geoBox1, matClayStove, Math.cos(a) * 0.22, 0.43, Math.sin(a) * 0.22, 0.08, 0.09, 0.08, 0, -a, 0);
    }
    // Glowing charcoal ember bed + flickering flame
    addMesh(g, geoCyl1, matEmberGlow, 0, 0.34, 0, 0.21, 0.07, 0.21, 0, 0, 0, false);
    const flame = addMesh(g, geoCone7, matFlameOrange, 0, 0.46, 0, 0.12, 0.18, 0.12, 0, 0, 0, false);
    flame.name = "kitchenFlameA";
    flame.userData.baseScaleY = 0.18;
    flame.userData.baseY = 0.46;
    attachSteamPuffs(g, 0, 0.56, 0, 0.9);
    return g;
  };

  const buildKitchenPotSteam = (): THREE.Group => {
    const g = new THREE.Group();
    // Simmering soup pot with golden broth & twin copper handles
    addMesh(g, geoCyl1, matSteel, 0, 0.16, 0, 0.25, 0.32, 0.25);
    addMesh(g, geoCyl1, matBrothGold, 0, 0.305, 0, 0.23, 0.025, 0.23, 0, 0, 0, false);
    // Twin side handles
    addMesh(g, geoTorusHalf, matCopper, -0.25, 0.24, 0, 0.07, 0.07, 0.07, 0, -Math.PI / 2, Math.PI / 2);
    addMesh(g, geoTorusHalf, matCopper, 0.25, 0.24, 0, 0.07, 0.07, 0.07, 0, Math.PI / 2, -Math.PI / 2);
    // Tilted lid resting slightly ajar so steam escapes
    const lid = new THREE.Group();
    lid.position.set(0.05, 0.345, -0.02);
    lid.rotation.z = -0.18;
    addMesh(lid, geoCyl1, matSteel, 0, 0.015, 0, 0.255, 0.03, 0.255);
    addMesh(lid, geoSphere1, matCopper, 0, 0.06, 0, 0.05, 0.04, 0.05);
    g.add(lid);
    attachSteamPuffs(g, -0.04, 0.38, 0.02, 1.05);
    return g;
  };

  const buildKitchenRiceCooker = (): THREE.Group => {
    const g = new THREE.Group();
    // Glossy white electric rice cooker with chrome rim & warm LED lamp
    addMesh(g, geoCyl1, matCeramicWhite, 0, 0.16, 0, 0.22, 0.3, 0.22);
    addMesh(g, geoTorus1, matSteel, 0, 0.31, 0, 0.215, 0.215, 0.14, Math.PI / 2, 0, 0);
    // Hinged domed lid
    addMesh(g, geoSphere1, matSteel, 0, 0.31, 0, 0.22, 0.11, 0.22);
    addMesh(g, geoBox1, matCastIron, 0, 0.42, 0, 0.16, 0.04, 0.06);
    // Front switch panel & glowing warm indicator
    addMesh(g, geoBox1, matSteel, 0, 0.15, 0.21, 0.14, 0.11, 0.04);
    addMesh(g, geoSphere1, matCookerLed, 0, 0.165, 0.235, 0.02, 0.02, 0.02, 0, 0, 0, false);
    // Steam vent + gentle rising wisps
    addMesh(g, geoCyl1, matCastIron, 0.06, 0.4, -0.07, 0.035, 0.03, 0.035);
    attachSteamPuffs(g, 0.06, 0.45, -0.07, 0.72);
    return g;
  };

  const buildKitchenPanWok = (): THREE.Group => {
    const g = new THREE.Group();
    // Seasoned cast-iron wok dish
    addMesh(g, geoWokLathe, matCastIron, 0, 0, 0, 1, 1, 1);
    // Wooden handle angled cleanly out
    addMesh(g, geoCyl1, matWood, 0.48, 0.22, 0, 0.032, 0.38, 0.032, 0, 0, Math.PI / 2 - 0.32);
    // Sizzling colorful stir-fry veggies inside wok
    addMesh(g, geoSphere1, matLimeGreen, -0.08, 0.09, 0.05, 0.075, 0.045, 0.07);
    addMesh(g, geoSphere1, matCarrotOrange, 0.08, 0.09, -0.06, 0.065, 0.04, 0.065);
    addMesh(g, geoSphere1, matChiliRed, 0.02, 0.1, 0.09, 0.05, 0.03, 0.03);
    addMesh(g, geoSphere1, matGarlicWhite, -0.09, 0.09, -0.08, 0.05, 0.035, 0.05);
    attachSteamPuffs(g, 0, 0.22, 0, 0.85);
    return g;
  };

  const buildKitchenTable = (): THREE.Group => {
    const g = new THREE.Group();
    // Butcher-block wooden tabletop (0.82m tall for realistic character prep height)
    addMesh(g, geoBox1, matCounterTop, 0, 0.8, 0, 1.62, 0.08, 0.88);
    // 4 solid legs
    for (const lx of [-0.7, 0.7]) {
      for (const lz of [-0.34, 0.34]) {
        addMesh(g, geoBox1, matDarkWood, lx, 0.39, lz, 0.09, 0.78, 0.09);
      }
    }
    // Lower storage shelf + ceramic spice jars
    addMesh(g, geoBox1, matWood, 0, 0.24, 0, 1.44, 0.045, 0.68);
    addMesh(g, geoCyl1, matCeramicCream, -0.52, 0.91, -0.24, 0.055, 0.14, 0.055);
    addMesh(g, geoCyl1, matClayStove, -0.37, 0.9, -0.26, 0.05, 0.12, 0.05);
    addMesh(g, geoCyl1, matFridgeMint, -0.22, 0.91, -0.24, 0.055, 0.14, 0.055);
    return g;
  };

  const buildKitchenChoppingBoard = (): THREE.Group => {
    const g = new THREE.Group();
    // Thick wooden cutting board + side handle hole
    addMesh(g, geoBox1, matWood, 0, 0.025, 0, 0.56, 0.05, 0.38);
    // Chef's knife blade & wooden handle
    addMesh(g, geoBox1, matSteel, 0.1, 0.06, 0.06, 0.24, 0.012, 0.055, 0, 0.28, 0);
    addMesh(g, geoBox1, matDarkWood, 0.26, 0.065, 0.105, 0.12, 0.026, 0.032, 0, 0.28, 0);
    // Sliced tomatoes, carrots & garlic
    addMesh(g, geoSphere1, matChiliRed, -0.14, 0.085, -0.05, 0.06, 0.045, 0.06);
    addMesh(g, geoCyl1, matCarrotOrange, -0.02, 0.072, -0.08, 0.035, 0.025, 0.035);
    addMesh(g, geoCyl1, matCarrotOrange, 0.04, 0.072, -0.06, 0.032, 0.025, 0.032);
    addMesh(g, geoSphere1, matLimeGreen, -0.18, 0.078, 0.09, 0.045, 0.04, 0.045);
    return g;
  };

  const buildKitchenFridge = (): THREE.Group => {
    const g = new THREE.Group();
    // Retro pastel mint double-door refrigerator (~1.72m tall)
    addMesh(g, geoBox1, matFridgeMint, 0, 0.86, 0, 0.9, 1.66, 0.8);
    // Rubber feet
    for (const fx of [-0.36, 0.36]) {
      for (const fz of [-0.32, 0.32]) {
        addMesh(g, geoCyl1, matCastIron, fx, 0.02, fz, 0.05, 0.04, 0.05);
      }
    }
    // Freezer / main door divider seam
    addMesh(g, geoBox1, matSteel, 0, 1.18, 0.405, 0.91, 0.025, 0.02);
    // Chrome curved vertical handles
    addMesh(g, geoBox1, matSteel, -0.34, 1.38, 0.44, 0.04, 0.24, 0.045);
    addMesh(g, geoBox1, matSteel, -0.34, 0.88, 0.44, 0.04, 0.36, 0.045);
    // Cute colorful fridge magnets/notes
    addMesh(g, geoBox1, matCeramicCream, 0.14, 1.42, 0.41, 0.12, 0.14, 0.01);
    addMesh(g, geoSphere1, matChiliRed, 0.14, 1.48, 0.418, 0.022, 0.022, 0.015);
    addMesh(g, geoBox1, matFruitOrange, 0.18, 0.94, 0.41, 0.09, 0.09, 0.01);
    return g;
  };

  const buildKitchenSink = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden sink cabinet base
    addMesh(g, geoBox1, matWood, 0, 0.4, 0, 1.2, 0.78, 0.72);
    addMesh(g, geoBox1, matCreamWall, -0.28, 0.41, 0.365, 0.52, 0.62, 0.02);
    addMesh(g, geoBox1, matCreamWall, 0.28, 0.41, 0.365, 0.52, 0.62, 0.02);
    addMesh(g, geoBox1, matBrass, -0.09, 0.44, 0.39, 0.03, 0.14, 0.03);
    addMesh(g, geoBox1, matBrass, 0.09, 0.44, 0.39, 0.03, 0.14, 0.03);
    // Countertop surround + recessed stainless basin + shimmering water
    addMesh(g, geoBox1, matCounterTop, 0, 0.82, 0, 1.24, 0.07, 0.76);
    addMesh(g, geoBox1, matSteel, -0.1, 0.84, 0.02, 0.68, 0.06, 0.52);
    addMesh(g, geoBox1, matKitchenWater, -0.1, 0.865, 0.02, 0.58, 0.02, 0.42, 0, 0, 0, false);
    // Curved chrome gooseneck faucet
    addMesh(g, geoCyl1, matSteel, -0.1, 0.99, -0.27, 0.026, 0.28, 0.026);
    addMesh(g, geoTorusHalf, matSteel, -0.1, 1.13, -0.15, 0.12, 0.12, 0.12, 0, Math.PI / 2, 0);
    // Animated falling water stream/drop inside sink
    const drop = addMesh(g, geoSphere1, matKitchenWater, -0.1, 1.0, -0.03, 0.022, 0.045, 0.022, 0, 0, 0, false);
    drop.name = "kitchenWaterDrop";
    // Dish soap bottle & sponge on right drainboard
    addMesh(g, geoCyl1, matSoapBlue, 0.42, 0.94, -0.14, 0.055, 0.16, 0.055);
    addMesh(g, geoBox1, matFruitOrange, 0.41, 0.88, 0.14, 0.12, 0.05, 0.09);
    return g;
  };

  const buildKitchenDishRack = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden dish drying rack frame
    addMesh(g, geoBox1, matWood, 0, 0.04, 0, 0.8, 0.05, 0.48);
    addMesh(g, geoBox1, matDarkWood, -0.37, 0.22, 0, 0.04, 0.36, 0.46);
    addMesh(g, geoBox1, matDarkWood, 0.37, 0.22, 0, 0.04, 0.36, 0.46);
    addMesh(g, geoBox1, matDarkWood, 0, 0.32, -0.21, 0.76, 0.04, 0.04);
    addMesh(g, geoBox1, matDarkWood, 0, 0.32, 0.21, 0.76, 0.04, 0.04);
    // Neatly stacked vertical ceramic plates
    for (let i = 0; i < 4; i += 1) {
      addMesh(g, geoCyl1, i % 2 === 0 ? matCeramicWhite : matCeramicCream, -0.24 + i * 0.095, 0.22, -0.02, 0.16, 0.024, 0.16, 0, 0, Math.PI / 2 - 0.16);
    }
    // Stacked soup bowls & mugs on right side
    addMesh(g, geoBowlLathe, matCeramicWhite, 0.2, 0.06, -0.06, 0.82, 0.82, 0.82);
    addMesh(g, geoBowlLathe, matFridgeMint, 0.2, 0.15, -0.06, 0.78, 0.78, 0.78);
    addMesh(g, geoCyl1, matCeramicCream, 0.2, 0.12, 0.13, 0.06, 0.11, 0.06);
    return g;
  };

  const buildKitchenWaterJar = (): THREE.Group => {
    const g = new THREE.Group();
    // Classic glazed brown Cambodian terracotta water jar (ពាងទឹក)
    addMesh(g, geoWaterJarLathe, matGlazedJar, 0, 0, 0, 1.05, 1.05, 1.05);
    // Wooden round cover slightly resting off-center + coconut-shell ladle (ត្រឡោក)
    addMesh(g, geoCyl1, matWood, 0.02, 0.855, 0, 0.27, 0.035, 0.27);
    addMesh(g, geoBowlLathe, matDarkWood, 0.06, 0.87, 0.02, 0.56, 0.42, 0.56);
    addMesh(g, geoCyl1, matWood, 0.22, 0.94, 0.06, 0.018, 0.34, 0.018, 0, 0, -Math.PI / 2 + 0.32);
    return g;
  };

  const buildKitchenSpiceBasket = (): THREE.Group => {
    const g = new THREE.Group();
    // Woven bamboo basket base & rim
    addMesh(g, geoCyl1, matBasket, 0, 0.14, 0, 0.32, 0.26, 0.32);
    addMesh(g, geoTorus1, matBasket, 0, 0.27, 0, 0.32, 0.32, 0.18, Math.PI / 2, 0, 0);
    // Fresh Khmer cooking ingredients overflowing neatly
    addMesh(g, geoSphere1, matLimeGreen, -0.1, 0.29, 0.08, 0.1, 0.09, 0.1);
    addMesh(g, geoSphere1, matChiliRed, 0.08, 0.3, 0.1, 0.075, 0.035, 0.035, 0, 0.4, 0.2);
    addMesh(g, geoSphere1, matChiliRed, 0.02, 0.31, 0.13, 0.07, 0.032, 0.032, 0, -0.5, -0.15);
    addMesh(g, geoSphere1, matGarlicWhite, -0.14, 0.3, -0.09, 0.075, 0.06, 0.075);
    addMesh(g, geoCyl1, matCarrotOrange, 0.12, 0.33, -0.08, 0.035, 0.2, 0.035, 0.35, 0, -0.35);
    // Cooking oil / fish sauce glass bottle tucked cleanly inside
    addMesh(g, geoCyl1, matBrothGold, 0.02, 0.37, -0.06, 0.06, 0.24, 0.06);
    addMesh(g, geoCyl1, matChiliRed, 0.02, 0.52, -0.06, 0.03, 0.08, 0.03);
    return g;
  };

  // --- Dining & Utensil Builders (10 additional items) ---
  const buildChairGeometry = (parent: THREE.Object3D, x: number, y: number, z: number, rotY: number): void => {
    const ch = new THREE.Group();
    ch.position.set(x, y, z);
    ch.rotation.y = rotY;
    // Wooden seat & 4 legs
    addMesh(ch, geoBox1, matWood, 0, 0.44, 0, 0.42, 0.045, 0.42);
    for (const lx of [-0.17, 0.17]) {
      for (const lz of [-0.17, 0.17]) {
        addMesh(ch, geoBox1, matDarkWood, lx, 0.22, lz, 0.045, 0.44, 0.045);
      }
    }
    // Slatted backrest
    addMesh(ch, geoBox1, matDarkWood, -0.17, 0.68, -0.17, 0.042, 0.44, 0.042);
    addMesh(ch, geoBox1, matDarkWood, 0.17, 0.68, -0.17, 0.042, 0.44, 0.042);
    addMesh(ch, geoBox1, matWood, 0, 0.87, -0.17, 0.38, 0.06, 0.035);
    addMesh(ch, geoBox1, matWood, 0, 0.69, -0.17, 0.34, 0.045, 0.03);
    parent.add(ch);
  };

  const buildKitchenDiningTable = (): THREE.Group => {
    const g = new THREE.Group();
    // Spacious warm family dining table (0.76m tall)
    addMesh(g, geoBox1, matWood, 0, 0.74, 0, 1.72, 0.075, 1.04);
    for (const lx of [-0.74, 0.74]) {
      for (const lz of [-0.4, 0.4]) {
        addMesh(g, geoBox1, matDarkWood, lx, 0.36, lz, 0.085, 0.72, 0.085);
      }
    }
    // Decorative cloth runner down the center + centerpiece soup bowl & 2 plates
    addMesh(g, geoBox1, matAwningRed, 0, 0.782, 0, 1.56, 0.012, 0.34, 0, 0, 0, false);
    addMesh(g, geoBowlLathe, matCeramicWhite, 0, 0.785, 0, 0.9, 0.9, 0.9);
    addMesh(g, geoCyl1, matBrothGold, 0, 0.895, 0, 0.135, 0.016, 0.135, 0, 0, 0, false);
    addMesh(g, geoCyl1, matCeramicCream, -0.52, 0.79, 0.24, 0.13, 0.018, 0.13);
    addMesh(g, geoCyl1, matCeramicCream, 0.52, 0.79, -0.24, 0.13, 0.018, 0.13);
    // 4 matching chairs tucked neatly along both sides
    buildChairGeometry(g, -0.44, 0, 0.66, Math.PI);
    buildChairGeometry(g, 0.44, 0, 0.66, Math.PI);
    buildChairGeometry(g, -0.44, 0, -0.66, 0);
    buildChairGeometry(g, 0.44, 0, -0.66, 0);
    return g;
  };

  const buildKitchenDiningChair = (): THREE.Group => {
    const g = new THREE.Group();
    buildChairGeometry(g, 0, 0, 0, 0);
    return g;
  };

  const buildKitchenPlateSet = (): THREE.Group => {
    const g = new THREE.Group();
    // Stack of ceramic dinner plates with subtle golden rim accent
    for (let i = 0; i < 4; i += 1) {
      addMesh(g, geoCyl1, i % 2 === 0 ? matCeramicWhite : matCeramicCream, -0.06, 0.02 + i * 0.026, 0, 0.19 - i * 0.008, 0.022, 0.19 - i * 0.008);
    }
    addMesh(g, geoTorus1, matGold, -0.06, 0.115, 0, 0.16, 0.16, 0.08, Math.PI / 2, 0, 0);
    // Matching soup bowls beside the plate stack
    addMesh(g, geoBowlLathe, matCeramicWhite, 0.18, 0, 0.04, 0.7, 0.7, 0.7);
    addMesh(g, geoBowlLathe, matFridgeMint, 0.18, 0.075, 0.04, 0.66, 0.66, 0.66);
    return g;
  };

  const buildKitchenSpoonFork = (): THREE.Group => {
    const g = new THREE.Group();
    // Ceramic utensil holder cup
    addMesh(g, geoCyl1, matCeramicCream, 0, 0.1, 0, 0.095, 0.2, 0.095);
    addMesh(g, geoTorus1, matWood, 0, 0.2, 0, 0.092, 0.092, 0.12, Math.PI / 2, 0, 0);
    // Stainless steel spoon
    addMesh(g, geoCyl1, matSteel, -0.03, 0.22, 0.01, 0.012, 0.24, 0.012, 0.1, 0, 0.18);
    addMesh(g, geoSphere1, matSteel, -0.05, 0.34, 0.025, 0.032, 0.048, 0.012, 0.1, 0, 0.18);
    // Stainless steel fork with tines
    addMesh(g, geoCyl1, matSteel, 0.03, 0.22, -0.01, 0.012, 0.24, 0.012, -0.08, 0, -0.16);
    addMesh(g, geoBox1, matSteel, 0.048, 0.34, -0.02, 0.044, 0.055, 0.01, -0.08, 0, -0.16);
    // Pair of bamboo chopsticks tucked at an angle
    addMesh(g, geoCyl1, matWood, 0.01, 0.25, 0.03, 0.008, 0.3, 0.008, 0.2, 0, -0.08);
    addMesh(g, geoCyl1, matWood, -0.01, 0.25, -0.03, 0.008, 0.3, 0.008, -0.18, 0, 0.06);
    return g;
  };

  const buildKitchenWaterCup = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden serving tray
    addMesh(g, geoBox1, matWood, 0, 0.018, 0, 0.54, 0.036, 0.38);
    // Clear glass water pitcher filled with chilled water
    addMesh(g, geoCyl1, matGlass, -0.1, 0.19, 0, 0.09, 0.31, 0.09, 0, 0, 0, false);
    addMesh(g, geoCyl1, matKitchenWater, -0.1, 0.15, 0, 0.078, 0.22, 0.078, 0, 0, 0, false);
    addMesh(g, geoTorusHalf, matGlass, -0.19, 0.2, 0, 0.065, 0.065, 0.065, 0, -Math.PI / 2, Math.PI / 2);
    // 2 clear drinking glasses with water
    for (const [gx, gz] of [
      [0.12, -0.08],
      [0.16, 0.09],
    ] as const) {
      addMesh(g, geoCyl1, matGlass, gx, 0.105, gz, 0.052, 0.145, 0.052, 0, 0, 0, false);
      addMesh(g, geoCyl1, matKitchenWater, gx, 0.09, gz, 0.044, 0.1, 0.044, 0, 0, 0, false);
    }
    return g;
  };

  const buildKitchenRiceBowl = (): THREE.Group => {
    const g = new THREE.Group();
    // Ceramic rice bowl mounded with steaming jasmine rice
    addMesh(g, geoBowlLathe, matCeramicWhite, 0, 0, 0, 0.92, 0.92, 0.92);
    addMesh(g, geoTorus1, matGold, 0, 0.15, 0, 0.16, 0.16, 0.08, Math.PI / 2, 0, 0);
    addMesh(g, geoSphere1, matCeramicWhite, 0, 0.155, 0, 0.145, 0.085, 0.145);
    // Resting bamboo chopsticks on rim
    addMesh(g, geoCyl1, matWood, 0.02, 0.2, 0.05, 0.009, 0.34, 0.009, 0, 0.3, Math.PI / 2 - 0.12);
    addMesh(g, geoCyl1, matWood, 0.02, 0.205, 0.01, 0.009, 0.34, 0.009, 0, 0.22, Math.PI / 2 - 0.12);
    attachSteamPuffs(g, 0, 0.26, 0, 0.65);
    return g;
  };

  const buildKitchenTeapotSet = (): THREE.Group => {
    const g = new THREE.Group();
    // Bamboo tea tray
    addMesh(g, geoBox1, matBasket, 0, 0.018, 0, 0.56, 0.036, 0.38);
    // Ceramic teapot with spout, lid & arched handle
    addMesh(g, geoSphere1, matFridgeMint, -0.09, 0.14, 0, 0.125, 0.11, 0.125);
    addMesh(g, geoSphere1, matCeramicWhite, -0.09, 0.24, 0, 0.04, 0.03, 0.04);
    addMesh(g, geoCyl1, matFridgeMint, 0.04, 0.17, 0, 0.026, 0.12, 0.026, 0, 0, -0.95);
    addMesh(g, geoTorusHalf, matDarkWood, -0.21, 0.14, 0, 0.068, 0.068, 0.068, 0, -Math.PI / 2, Math.PI / 2);
    // 2 matching small teacups
    for (const [cx, cz] of [
      [0.14, -0.08],
      [0.15, 0.09],
    ] as const) {
      addMesh(g, geoCyl1, matCeramicCream, cx, 0.065, cz, 0.048, 0.072, 0.048);
      addMesh(g, geoCyl1, matBrothGold, cx, 0.095, cz, 0.038, 0.015, 0.038, 0, 0, 0, false);
    }
    attachSteamPuffs(g, 0.08, 0.24, 0, 0.55);
    return g;
  };

  const buildKitchenKettle = (): THREE.Group => {
    const g = new THREE.Group();
    // Classic stainless whistling kettle
    addMesh(g, geoCyl1, matSteel, 0, 0.12, 0, 0.19, 0.22, 0.19);
    addMesh(g, geoSphere1, matSteel, 0, 0.22, 0, 0.185, 0.08, 0.185);
    addMesh(g, geoSphere1, matCastIron, 0, 0.305, 0, 0.04, 0.035, 0.04);
    // Curved spout + dark wooden top grip handle
    addMesh(g, geoCyl1, matSteel, 0.19, 0.18, 0, 0.032, 0.16, 0.032, 0, 0, -0.78);
    addMesh(g, geoTorusHalf, matDarkWood, 0, 0.27, 0, 0.15, 0.13, 0.12, 0, 0, 0);
    attachSteamPuffs(g, 0.25, 0.27, 0, 0.72);
    return g;
  };

  const buildKitchenLadleSpatula = (): THREE.Group => {
    const g = new THREE.Group();
    // Compact stand with hanging bar & 3 cooking tools
    addMesh(g, geoBox1, matDarkWood, 0, 0.02, 0, 0.36, 0.04, 0.2);
    addMesh(g, geoCyl1, matDarkWood, -0.14, 0.26, 0, 0.018, 0.48, 0.018);
    addMesh(g, geoCyl1, matDarkWood, 0.14, 0.26, 0, 0.018, 0.48, 0.018);
    addMesh(g, geoCyl1, matSteel, 0, 0.48, 0, 0.015, 0.32, 0.015, 0, 0, Math.PI / 2);
    // Soup ladle (left)
    addMesh(g, geoCyl1, matSteel, -0.08, 0.32, 0.01, 0.01, 0.28, 0.01);
    addMesh(g, geoBowlLathe, matSteel, -0.08, 0.15, 0.01, 0.24, 0.2, 0.24);
    // Wooden wok spatula (center)
    addMesh(g, geoCyl1, matWood, 0, 0.32, 0.01, 0.01, 0.26, 0.01);
    addMesh(g, geoBox1, matWood, 0, 0.17, 0.01, 0.065, 0.08, 0.014);
    // Slotted turner (right)
    addMesh(g, geoCyl1, matSteel, 0.08, 0.32, 0.01, 0.01, 0.26, 0.01);
    addMesh(g, geoBox1, matCastIron, 0.08, 0.17, 0.01, 0.06, 0.08, 0.012);
    return g;
  };

  const buildKitchenFoodTray = (): THREE.Group => {
    const g = new THREE.Group();
    // Traditional round Cambodian brass meal tray (ថាសម្ហូបខ្មែរ)
    addMesh(g, geoCyl1, matBrass, 0, 0.025, 0, 0.42, 0.04, 0.42);
    addMesh(g, geoTorus1, matGold, 0, 0.05, 0, 0.41, 0.41, 0.08, Math.PI / 2, 0, 0);
    // Center steaming soup bowl
    addMesh(g, geoBowlLathe, matCeramicWhite, -0.04, 0.045, -0.06, 0.78, 0.78, 0.78);
    addMesh(g, geoCyl1, matBrothGold, -0.04, 0.145, -0.06, 0.115, 0.016, 0.115, 0, 0, 0, false);
    // Rice bowl & savory fish/veggie plate
    addMesh(g, geoBowlLathe, matCeramicCream, 0.2, 0.045, 0.08, 0.56, 0.56, 0.56);
    addMesh(g, geoSphere1, matCeramicWhite, 0.2, 0.13, 0.08, 0.088, 0.05, 0.088);
    addMesh(g, geoCyl1, matCeramicWhite, -0.18, 0.055, 0.17, 0.135, 0.02, 0.135);
    addMesh(g, geoSphere1, matCarrotOrange, -0.18, 0.08, 0.17, 0.08, 0.032, 0.048);
    addMesh(g, geoSphere1, matLimeGreen, -0.14, 0.085, 0.21, 0.038, 0.028, 0.038);
    // Small dipping sauce dish (ទឹកត្រី)
    addMesh(g, geoCyl1, matCeramicCream, 0.14, 0.055, -0.19, 0.065, 0.022, 0.065);
    addMesh(g, geoCyl1, matChiliRed, 0.14, 0.068, -0.19, 0.045, 0.012, 0.045, 0, 0, 0, false);
    attachSteamPuffs(g, -0.04, 0.22, -0.06, 0.65);
    return g;
  };

  // --- Outdoor Charcoal BBQ Grill Station (ចង្ក្រានអាំងសាច់ BBQ) ---
  const buildKitchenBbqGrill = (): THREE.Group => {
    const g = new THREE.Group();
    // 4 sturdy angled steel legs + bottom wood shelf
    for (const lx of [-0.46, 0.46]) {
      for (const lz of [-0.24, 0.24]) {
        addMesh(g, geoCyl1, matIron, lx, 0.36, lz, 0.032, 0.72, 0.032);
      }
    }
    // Twin wheels on the left side
    for (const lz of [-0.28, 0.28]) {
      addMesh(g, geoCyl1, matCastIron, -0.49, 0.1, lz, 0.1, 0.05, 0.1, Math.PI / 2, 0, 0);
      addMesh(g, geoCyl1, matSteel, -0.49, 0.1, lz, 0.04, 0.056, 0.04, Math.PI / 2, 0, 0);
    }
    // Lower storage shelf
    addMesh(g, geoBox1, matWood, 0, 0.26, 0, 0.88, 0.04, 0.46);
    // Main cast-iron charcoal firebox trough
    addMesh(g, geoBox1, matCastIron, 0, 0.72, 0, 1.02, 0.24, 0.56);
    // Side wooden prep shelf + seasoning bottles
    addMesh(g, geoBox1, matCounterTop, 0.68, 0.78, 0, 0.34, 0.05, 0.52);
    addMesh(g, geoCyl1, matChiliRed, 0.64, 0.88, -0.14, 0.035, 0.14, 0.035);
    addMesh(g, geoCyl1, matBrothGold, 0.74, 0.87, -0.1, 0.032, 0.12, 0.032);
    // Open hinged lid tilted behind grill
    const lid = new THREE.Group();
    lid.position.set(0, 0.84, -0.28);
    lid.rotation.x = -1.18;
    addMesh(lid, geoBox1, matCastIron, 0, 0.12, 0.24, 1.04, 0.16, 0.56);
    addMesh(lid, geoBox1, matWood, 0, 0.21, 0.46, 0.34, 0.04, 0.05);
    g.add(lid);
    // Glowing charcoal ember bed
    addMesh(g, geoBox1, matEmberGlow, 0, 0.79, 0, 0.92, 0.06, 0.46, 0, 0, 0, false);
    // Steel grill grate bars
    for (let i = -4; i <= 4; i += 1) {
      addMesh(g, geoCyl1, matSteel, i * 0.105, 0.85, 0, 0.008, 0.48, 0.008, Math.PI / 2, 0, 0);
    }
    for (let j = -1; j <= 1; j += 1) {
      addMesh(g, geoCyl1, matSteel, 0, 0.855, j * 0.16, 0.008, 0.94, 0.008, 0, 0, Math.PI / 2);
    }
    // Flickering warm flames
    const flameA = addMesh(g, geoCone7, matFlameOrange, -0.22, 0.9, 0.02, 0.12, 0.15, 0.1, 0, 0, 0, false);
    flameA.name = "kitchenFlameA";
    flameA.userData.baseScaleY = 0.15;
    flameA.userData.baseY = 0.9;
    const flameB = addMesh(g, geoCone7, matFlameOrange, 0.2, 0.91, -0.04, 0.11, 0.14, 0.1, 0, 0, 0, false);
    flameB.name = "kitchenFlameB";
    flameB.userData.baseScaleY = 0.14;
    flameB.userData.baseY = 0.91;
    // Two sizzling skewers on the grates
    for (const sx of [-0.14, 0.12]) {
      addMesh(g, geoCyl1, matBasket, sx, 0.89, 0.02, 0.008, 0.44, 0.008, Math.PI / 2, 0, 0);
      addMesh(g, geoBox1, matClayStove, sx, 0.895, -0.08, 0.055, 0.045, 0.055);
      addMesh(g, geoBox1, matDarkWood, sx, 0.895, 0.0, 0.055, 0.045, 0.055);
      addMesh(g, geoBox1, matClayStove, sx, 0.895, 0.08, 0.055, 0.045, 0.055);
    }
    attachSteamPuffs(g, 0, 1.0, 0, 1.12);
    return g;
  };

  // --- Shared Meat & Seafood PBR Materials ---
  const matBeefRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xb92b27, roughness: 0.42, metalness: 0.04 }));
  const matBeefCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x6b321a, roughness: 0.34, metalness: 0.08 }));
  const matPorkRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xe27c7c, roughness: 0.44, metalness: 0.03 }));
  const matPorkCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a4818, roughness: 0.3, metalness: 0.1 }));
  const matRibsRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xcf5652, roughness: 0.46, metalness: 0.04 }));
  const matRibsCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.24, metalness: 0.12 }));
  const matChickenRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xf4c4b0, roughness: 0.42, metalness: 0.02 }));
  const matChickenCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xc86d24, roughness: 0.28, metalness: 0.08 }));
  const matDuckRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xe6b49c, roughness: 0.45, metalness: 0.03 }));
  const matDuckCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.22, metalness: 0.14 }));
  const matLambRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xa83232, roughness: 0.46, metalness: 0.03 }));
  const matLambCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x5c2c18, roughness: 0.36, metalness: 0.06 }));
  const matFishRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.22, metalness: 0.38 }));
  const matFishCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xc27a34, roughness: 0.48, metalness: 0.05 }));
  const matSalmonRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xfa8072, roughness: 0.3, metalness: 0.05 }));
  const matSalmonCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9734e, roughness: 0.42, metalness: 0.05 }));
  const matShrimpRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0x7a8a99, roughness: 0.28, metalness: 0.18 }));
  const matShrimpCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.3, metalness: 0.08 }));
  const matCrabRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0x3b6e8c, roughness: 0.36, metalness: 0.14 }));
  const matCrabCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.1 }));
  const matSquidRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xe8dff0, roughness: 0.25, metalness: 0.08 }));
  const matSquidCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0xc26e42, roughness: 0.38, metalness: 0.06 }));
  const matSausageRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xc84b4b, roughness: 0.4, metalness: 0.04 }));
  const matSausageCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x8b261d, roughness: 0.26, metalness: 0.1 }));
  const matMeatballRaw = trackMat(new THREE.MeshStandardMaterial({ color: 0xb06b65, roughness: 0.56, metalness: 0.02 }));
  const matMeatballCooked = trackMat(new THREE.MeshStandardMaterial({ color: 0x7a4229, roughness: 0.34, metalness: 0.08 }));
  const matFatCream = trackMat(new THREE.MeshStandardMaterial({ color: 0xfbeee6, roughness: 0.42, metalness: 0.02 }));
  const matBone = trackMat(new THREE.MeshStandardMaterial({ color: 0xf5f0e6, roughness: 0.62, metalness: 0.02 }));
  const matEggBrown = trackMat(new THREE.MeshStandardMaterial({ color: 0xd9a773, roughness: 0.55, metalness: 0.02 }));
  const matEggYolk = trackMat(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.18, metalness: 0.06 }));
  const matIce = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.12,
      metalness: 0.06,
      transparent: true,
      opacity: 0.78,
    })
  );

  const buildMeatPiece = (propType: Story3DScenePropType, cooked: boolean): THREE.Group => {
    const p = new THREE.Group();
    switch (propType) {
      case "meat_beef": {
        const m = cooked ? matBeefCooked : matBeefRaw;
        addMesh(p, geoBox1, m, 0, 0.04, 0, 0.24, 0.075, 0.17, 0, 0.1, 0);
        // Marbling fat streaks or grill char marks
        const stripe = cooked ? matCastIron : matFatCream;
        for (const sx of [-0.065, 0, 0.065]) {
          addMesh(p, geoBox1, stripe, sx, 0.081, 0, 0.018, 0.01, 0.15, 0, 0.28, 0, false);
        }
        addMesh(p, geoSphere1, matLimeGreen, 0.08, 0.085, 0.05, 0.032, 0.018, 0.032, 0, 0, 0, false);
        break;
      }
      case "meat_pork": {
        const m = cooked ? matPorkCooked : matPorkRaw;
        // Layered pork belly slab (meat / fat / skin)
        addMesh(p, geoBox1, m, 0, 0.025, 0, 0.24, 0.045, 0.14);
        addMesh(p, geoBox1, matFatCream, 0, 0.056, 0, 0.238, 0.022, 0.138);
        addMesh(p, geoBox1, m, 0, 0.078, 0, 0.236, 0.028, 0.136);
        if (cooked) {
          addMesh(p, geoBox1, matGold, 0, 0.095, 0, 0.234, 0.015, 0.134);
        }
        break;
      }
      case "meat_pork_ribs": {
        const m = cooked ? matRibsCooked : matRibsRaw;
        addMesh(p, geoBox1, m, 0, 0.048, 0, 0.28, 0.07, 0.16);
        for (let i = -2; i <= 2; i += 1) {
          addMesh(p, geoCyl1, matBone, i * 0.054, 0.048, 0.095, 0.016, 0.08, 0.016, Math.PI / 2, 0, 0);
        }
        if (cooked) {
          addMesh(p, geoBox1, matBrothGold, 0, 0.086, -0.01, 0.25, 0.01, 0.12, 0, 0, 0, false);
        }
        break;
      }
      case "meat_chicken": {
        const m = cooked ? matChickenCooked : matChickenRaw;
        addMesh(p, geoSphere1, m, 0, 0.09, 0, 0.14, 0.095, 0.11);
        // Drumsticks on left & right
        addMesh(p, geoSphere1, m, -0.1, 0.06, 0.07, 0.055, 0.045, 0.075, 0, 0.4, 0);
        addMesh(p, geoCyl1, matBone, -0.14, 0.055, 0.13, 0.016, 0.06, 0.016, Math.PI / 2, 0.4, 0);
        addMesh(p, geoSphere1, m, 0.1, 0.06, 0.07, 0.055, 0.045, 0.075, 0, -0.4, 0);
        addMesh(p, geoCyl1, matBone, 0.14, 0.055, 0.13, 0.016, 0.06, 0.016, Math.PI / 2, -0.4, 0);
        break;
      }
      case "meat_chicken_wing": {
        const m = cooked ? matChickenCooked : matChickenRaw;
        addMesh(p, geoSphere1, m, -0.05, 0.045, 0.01, 0.075, 0.036, 0.042, 0, 0.3, 0);
        addMesh(p, geoSphere1, m, 0.04, 0.045, -0.02, 0.07, 0.032, 0.036, 0, -0.45, 0);
        addMesh(p, geoSphere1, m, 0.01, 0.075, 0.02, 0.068, 0.032, 0.036, 0, 0.1, 0.1);
        break;
      }
      case "meat_duck": {
        const m = cooked ? matDuckCooked : matDuckRaw;
        addMesh(p, geoSphere1, m, 0, 0.095, -0.01, 0.135, 0.09, 0.16);
        addMesh(p, geoSphere1, m, -0.11, 0.06, 0.05, 0.05, 0.045, 0.07);
        addMesh(p, geoSphere1, m, 0.11, 0.06, 0.05, 0.05, 0.045, 0.07);
        addMesh(p, geoCyl1, matBone, 0, 0.1, -0.18, 0.022, 0.09, 0.022, Math.PI / 2, 0, 0);
        break;
      }
      case "meat_lamb": {
        const m = cooked ? matLambCooked : matLambRaw;
        addMesh(p, geoSphere1, m, -0.03, 0.042, 0, 0.095, 0.04, 0.08);
        addMesh(p, geoCyl1, matBone, 0.08, 0.044, -0.02, 0.015, 0.15, 0.015, 0, 0, Math.PI / 2 - 0.1);
        addMesh(p, geoSphere1, matFatCream, -0.08, 0.05, 0.02, 0.036, 0.025, 0.032, 0, 0, 0, false);
        break;
      }
      case "meat_fish": {
        const m = cooked ? matFishCooked : matFishRaw;
        // Streamlined river fish body + tail fin + dorsal fin + eye
        addMesh(p, geoSphere1, m, 0, 0.05, 0, 0.17, 0.045, 0.082);
        addMesh(p, geoCone4, cooked ? matDarkWood : matSteel, -0.19, 0.05, 0, 0.02, 0.09, 0.075, 0, 0, -Math.PI / 2);
        addMesh(p, geoBox1, cooked ? matDarkWood : matSteel, 0.01, 0.095, 0, 0.11, 0.02, 0.015, 0, 0, -0.18);
        addMesh(p, geoSphere1, matEyeInk, 0.11, 0.068, 0.05, 0.014, 0.014, 0.012, 0, 0, 0, false);
        break;
      }
      case "meat_salmon": {
        const m = cooked ? matSalmonCooked : matSalmonRaw;
        addMesh(p, geoBox1, m, 0, 0.045, 0, 0.24, 0.065, 0.14, 0, 0.15, 0);
        // Salmon white fat stripes
        for (const sx of [-0.07, -0.01, 0.05]) {
          addMesh(p, geoBox1, matFatCream, sx, 0.078, 0, 0.012, 0.008, 0.135, 0, 0.35, 0, false);
        }
        addMesh(p, geoCyl1, matEggYolk, 0.09, 0.084, 0.03, 0.038, 0.014, 0.038, 0, 0, 0, false);
        break;
      }
      case "meat_shrimp": {
        const m = cooked ? matShrimpCooked : matShrimpRaw;
        // Curved prawn arch + tail fan
        addMesh(p, geoTorusHalf, m, 0, 0.05, 0, 0.095, 0.095, 0.14, Math.PI / 2, 0, 0);
        addMesh(p, geoCone4, cooked ? matChiliRed : matFishRaw, -0.105, 0.045, -0.02, 0.022, 0.06, 0.045, 0, 0.4, Math.PI / 2);
        addMesh(p, geoSphere1, matEyeInk, 0.085, 0.062, -0.025, 0.011, 0.011, 0.011, 0, 0, 0, false);
        break;
      }
      case "meat_crab": {
        const m = cooked ? matCrabCooked : matCrabRaw;
        // Carapace shell + twin claws + legs
        addMesh(p, geoSphere1, m, 0, 0.06, 0, 0.125, 0.052, 0.095);
        addMesh(p, geoSphere1, m, -0.13, 0.065, 0.075, 0.055, 0.035, 0.042, 0, 0.4, 0);
        addMesh(p, geoSphere1, m, 0.13, 0.065, 0.075, 0.055, 0.035, 0.042, 0, -0.4, 0);
        for (const side of [-1, 1] as const) {
          for (const lz of [-0.04, 0.0, 0.035]) {
            addMesh(p, geoCyl1, m, side * 0.135, 0.04, lz, 0.012, 0.08, 0.012, 0, 0, side * 1.15);
          }
        }
        break;
      }
      case "meat_squid": {
        const m = cooked ? matSquidCooked : matSquidRaw;
        // Mantle cone + side fins + trailing tentacles
        addMesh(p, geoCone7, m, 0.04, 0.055, 0, 0.075, 0.24, 0.06, 0, 0, -Math.PI / 2);
        addMesh(p, geoCone4, m, 0.13, 0.055, 0, 0.018, 0.09, 0.095, 0, 0, -Math.PI / 2);
        for (let t = -2; t <= 2; t += 1) {
          addMesh(p, geoCyl1, m, -0.11, 0.04, t * 0.022, 0.01, 0.11, 0.01, 0, t * 0.14, Math.PI / 2);
        }
        break;
      }
      case "meat_sausage": {
        const m = cooked ? matSausageCooked : matSausageRaw;
        // Linked plump sausages
        for (let i = -1; i <= 1; i += 1) {
          addMesh(p, geoCyl1, m, i * 0.085, 0.048, 0, 0.035, 0.14, 0.035, 0, 0, Math.PI / 2);
          addMesh(p, geoSphere1, m, i * 0.085 - 0.07, 0.048, 0, 0.035, 0.035, 0.035);
          addMesh(p, geoSphere1, m, i * 0.085 + 0.07, 0.048, 0, 0.035, 0.035, 0.035);
        }
        break;
      }
      case "meat_meatball": {
        const m = cooked ? matMeatballCooked : matMeatballRaw;
        // Bamboo skewer loaded with 3 juicy meatballs
        addMesh(p, geoCyl1, matBasket, 0, 0.05, 0, 0.008, 0.28, 0.008, 0, 0, Math.PI / 2);
        for (const bx of [-0.075, 0, 0.075]) {
          addMesh(p, geoSphere1, m, bx, 0.055, 0, 0.042, 0.04, 0.042);
        }
        break;
      }
      case "meat_skewer": {
        const m = cooked ? matBeefCooked : matBeefRaw;
        addMesh(p, geoCyl1, matBasket, 0, 0.05, 0, 0.008, 0.3, 0.008, 0, 0, Math.PI / 2);
        addMesh(p, geoBox1, m, -0.085, 0.055, 0, 0.05, 0.045, 0.048);
        addMesh(p, geoBox1, matLimeGreen, -0.03, 0.055, 0, 0.035, 0.042, 0.045);
        addMesh(p, geoBox1, m, 0.025, 0.055, 0, 0.05, 0.045, 0.048);
        addMesh(p, geoBox1, matChiliRed, 0.078, 0.055, 0, 0.035, 0.042, 0.045);
        break;
      }
      case "meat_egg": {
        if (cooked) {
          // Sunny-side up golden fried egg
          addMesh(p, geoCyl1, matCeramicWhite, 0, 0.03, 0, 0.125, 0.018, 0.105);
          addMesh(p, geoSphere1, matEggYolk, 0.01, 0.052, 0, 0.052, 0.034, 0.052);
        } else {
          // Raw chicken & duck egg pair
          addMesh(p, geoSphere1, matEggBrown, -0.045, 0.055, 0, 0.044, 0.056, 0.044);
          addMesh(p, geoSphere1, matGarlicWhite, 0.045, 0.055, 0.01, 0.044, 0.056, 0.044);
        }
        break;
      }
      default:
        addMesh(p, geoBox1, matBeefRaw, 0, 0.04, 0, 0.2, 0.07, 0.14);
        break;
    }
    return p;
  };

  const buildMeatPlatter = (propType: Story3DScenePropType): THREE.Group => {
    const g = new THREE.Group();
    const isSeafood =
      propType === "meat_fish" ||
      propType === "meat_salmon" ||
      propType === "meat_shrimp" ||
      propType === "meat_crab" ||
      propType === "meat_squid";

    // Grounded low display table / bamboo crate base so meats sit clearly visible on stage
    addMesh(g, geoBox1, matDarkWood, 0, 0.18, 0, 0.68, 0.36, 0.48);
    addMesh(g, geoBox1, matWood, 0, 0.37, 0, 0.76, 0.05, 0.56);
    // Serving platter (banana leaf & ice for seafood, wooden butcher tray for meats, basket for eggs)
    if (propType === "meat_egg") {
      addMesh(g, geoCyl1, matBasket, 0, 0.42, 0, 0.27, 0.08, 0.24);
      addMesh(g, geoTorus1, matBasket, 0, 0.46, 0, 0.26, 0.23, 0.11, Math.PI / 2, 0, 0);
    } else if (isSeafood) {
      addMesh(g, geoBox1, matCeramicWhite, 0, 0.415, 0, 0.66, 0.04, 0.44);
      addMesh(g, geoBox1, matIce, 0, 0.442, 0, 0.58, 0.025, 0.36, 0, 0, 0, false);
      addMesh(g, geoBox1, matBananaLeaf, 0, 0.456, 0, 0.5, 0.01, 0.32, 0, 0.06, 0, false);
    } else {
      addMesh(g, geoBox1, matCounterTop, 0, 0.418, 0, 0.68, 0.048, 0.46);
      // Small herb & chili garnish corners
      addMesh(g, geoSphere1, matChiliRed, -0.26, 0.455, -0.15, 0.032, 0.022, 0.055, 0, 0.5, 0, false);
      addMesh(g, geoSphere1, matLimeGreen, 0.26, 0.46, -0.14, 0.04, 0.032, 0.04, 0, 0, 0, false);
    }

    // Multiple visible raw meat/seafood portions that hide cleanly as characters pick them up!
    const offsets: Array<[number, number, number]> = [
      [-0.14, 0.445, -0.05],
      [0.14, 0.445, -0.05],
      [-0.08, 0.445, 0.09],
      [0.12, 0.445, 0.09],
      [0.0, 0.49, 0.01],
    ];
    offsets.forEach(([ox, oy, oz], idx) => {
      const piece = buildMeatPiece(propType, false);
      piece.name = `meatPortion${idx}`;
      piece.position.set(ox, oy, oz);
      piece.rotation.y = (idx - 2) * 0.28;
      piece.scale.setScalar(0.84);
      piece.userData.meatPortionIndex = idx;
      g.add(piece);
    });
    return g;
  };

  const createHeldMeat = (propType: Story3DScenePropType, cooked: boolean): THREE.Group => {
    const g = new THREE.Group();
    // Small ceramic serving plate underneath when cooked!
    if (cooked) {
      addMesh(g, geoCyl1, matCeramicWhite, 0, 0.015, 0, 0.16, 0.022, 0.16, 0, 0, 0, false);
      addMesh(g, geoTorus1, matGold, 0, 0.026, 0, 0.155, 0.155, 0.05, Math.PI / 2, 0, 0, false);
    }
    const piece = buildMeatPiece(propType, cooked);
    piece.position.set(0, cooked ? 0.025 : 0, 0);
    piece.scale.setScalar(0.92);
    g.add(piece);
    if (cooked) {
      attachSteamPuffs(g, 0, 0.12, 0, 0.46);
    }
    return g;
  };

  const updateMeatPlatter = (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    takenCount: number,
    bounceIntensity: number
  ): void => {
    if (bounceIntensity > 0.01) {
      const lift = Math.sin(timeSec * 28 + phaseOffset) * 0.028 * bounceIntensity;
      root.rotation.z = Math.sin(timeSec * 24 + phaseOffset) * 0.04 * bounceIntensity;
      root.position.y = root.userData.baseGroundY !== undefined ? (root.userData.baseGroundY as number) + Math.max(0, lift) : root.position.y;
    } else {
      root.rotation.z = 0;
    }
    for (let i = 0; i < 5; i += 1) {
      const piece = root.getObjectByName(`meatPortion${i}`);
      if (piece) {
        // Keep at least 1 subtle sliver or hide taken portions (cycling if > 5)
        piece.visible = i >= Math.min(4, takenCount);
      }
    }
  };

  // --- Dining Tables, Chairs, Rice/Noodle Dishes, Khmer Soups & Drinks ---
  const makeMat = (params: THREE.MeshStandardMaterialParameters) =>
    trackMat(new THREE.MeshStandardMaterial(params));
  const matDiningTableCloth = makeMat({ color: 0xfff8eb, roughness: 0.78 });
  const matDiningCushionRed = makeMat({ color: 0xb91c1c, roughness: 0.72 });
  const matDiningCushionGold = makeMat({ color: 0xd97706, roughness: 0.72 });
  const matDiningCushionGreen = makeMat({ color: 0x15803d, roughness: 0.75 });
  const matDiningMatReed = makeMat({ color: 0xd4a373, roughness: 0.88 });
  const matDiningRice = makeMat({ color: 0xfefdf7, roughness: 0.65 });
  const matDiningFriedRice = makeMat({ color: 0xe6a63f, roughness: 0.68 });
  const matDiningBroth = makeMat({ color: 0xeab308, roughness: 0.25, metalness: 0.05 });
  const matDiningAmok = makeMat({ color: 0xea580c, roughness: 0.58 });
  const matDiningKorkor = makeMat({ color: 0xa16207, roughness: 0.42 });
  const matDiningCurry = makeMat({ color: 0xc2410c, roughness: 0.36 });
  const matDiningBeefLok = makeMat({ color: 0x6b2714, roughness: 0.48 });
  const matDiningWater = makeMat({ color: 0x7dd3fc, roughness: 0.14, metalness: 0.08, transparent: true, opacity: 0.78 });
  const matDiningCoffee = makeMat({ color: 0x5c3014, roughness: 0.28 });
  const matDiningCoffeeMilk = makeMat({ color: 0xede0c8, roughness: 0.34 });
  const matDiningOrange = makeMat({ color: 0xf97316, roughness: 0.25 });
  const matDiningTea = makeMat({ color: 0xb45309, roughness: 0.24 });
  const matDiningSmoothie = makeMat({ color: 0xec4899, roughness: 0.35 });
  const matDiningCoconut = makeMat({ color: 0x4d7c0f, roughness: 0.62 });
  const matDiningLeaf = makeMat({ color: 0x15803d, roughness: 0.58 });
  const matDiningGlass = makeMat({ color: 0xe0f2fe, roughness: 0.12, metalness: 0.1, transparent: true, opacity: 0.52 });
  const matDiningChili = makeMat({ color: 0xdc2626, roughness: 0.45 });
  const matDiningTomato = makeMat({ color: 0xef4444, roughness: 0.38 });
  const matDiningCucumber = makeMat({ color: 0x86efac, roughness: 0.5 });
  const matDiningStoolBlue = makeMat({ color: 0x2563eb, roughness: 0.45, metalness: 0.25 });
  const matDiningStraw = makeMat({ color: 0xf43f5e, roughness: 0.45 });

  const addDiningChairMesh = (g: THREE.Group, x: number, z: number, rotY: number, seatMat = matDiningCushionGold): void => {
    const c = new THREE.Group();
    c.position.set(x, 0, z);
    c.rotation.y = rotY;
    // 4 legs
    for (const [lx, lz] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]] as const) {
      addMesh(c, geoBox1, matDarkWood, lx, 0.2, lz, 0.045, 0.4, 0.045);
    }
    // Seat frame + cushion
    addMesh(c, geoBox1, matWood, 0, 0.4, 0, 0.4, 0.05, 0.4);
    addMesh(c, geoBox1, seatMat, 0, 0.44, 0, 0.36, 0.04, 0.36);
    // Backrest (faces +Z inward toward table when placed at -Z)
    addMesh(c, geoBox1, matDarkWood, -0.17, 0.68, -0.17, 0.045, 0.54, 0.045);
    addMesh(c, geoBox1, matDarkWood, 0.17, 0.68, -0.17, 0.045, 0.54, 0.045);
    addMesh(c, geoBox1, matWood, 0, 0.86, -0.17, 0.38, 0.07, 0.04);
    addMesh(c, geoBox1, matWood, 0, 0.69, -0.17, 0.34, 0.05, 0.035);
    g.add(c);
  };

  const addSmallWaterGlass = (g: THREE.Group, x: number, y: number, z: number, liquidMat = matDiningWater): void => {
    addMesh(g, geoCyl1, matDiningGlass, x, y + 0.055, z, 0.036, 0.11, 0.036, 0, 0, 0, false);
    addMesh(g, geoCyl1, liquidMat, x, y + 0.042, z, 0.03, 0.075, 0.03, 0, 0, 0, false);
  };

  const addRiceBowlMini = (g: THREE.Group, x: number, y: number, z: number, scale = 1): void => {
    const b = new THREE.Group();
    b.position.set(x, y, z);
    b.scale.setScalar(scale);
    addMesh(b, geoCyl1, matCeramicWhite, 0, 0.035, 0, 0.088, 0.06, 0.088, 0, 0, 0, false);
    addMesh(b, geoSphere1, matDiningRice, 0, 0.065, 0, 0.082, 0.048, 0.082, 0, 0, 0, false);
    addMesh(b, geoBox1, matDarkWood, 0.03, 0.095, 0.01, 0.16, 0.009, 0.009, 0, 0.3, 0.38, false);
    addMesh(b, geoBox1, matDarkWood, 0.03, 0.099, -0.01, 0.16, 0.009, 0.009, 0, 0.15, 0.36, false);
    g.add(b);
  };

  const buildDiningDishItem = (propType: Story3DScenePropType, scale = 1): THREE.Group => {
    const d = new THREE.Group();
    d.scale.setScalar(scale);
    switch (propType) {
      case "meal_steamed_rice":
      case "kitchen_rice_bowl":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.042, 0, 0.125, 0.075, 0.125, 0, 0, 0, false);
        addMesh(d, geoTorus1, matGold, 0, 0.078, 0, 0.12, 0.12, 0.04, Math.PI / 2, 0, 0, false);
        addMesh(d, geoSphere1, matDiningRice, 0, 0.08, 0, 0.115, 0.068, 0.115, 0, 0, 0, false);
        addMesh(d, geoBox1, matDarkWood, 0.04, 0.125, 0.015, 0.22, 0.012, 0.012, 0, 0.25, 0.34, false);
        addMesh(d, geoBox1, matDarkWood, 0.04, 0.13, -0.015, 0.22, 0.012, 0.012, 0, 0.12, 0.32, false);
        break;
      case "meal_fried_rice":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.018, 0, 0.16, 0.025, 0.16, 0, 0, 0, false);
        addMesh(d, geoSphere1, matDiningFriedRice, 0, 0.045, 0, 0.125, 0.06, 0.125, 0, 0, 0, false);
        // Fried egg on top
        addMesh(d, geoCyl1, matCeramicWhite, 0.01, 0.088, 0, 0.062, 0.012, 0.056, 0, 0.3, 0, false);
        addMesh(d, geoSphere1, matDiningBroth, 0.01, 0.098, 0, 0.028, 0.018, 0.028, 0, 0, 0, false);
        // Cucumber slices
        for (const cx of [-0.11, -0.09]) {
          addMesh(d, geoCyl1, matDiningCucumber, cx, 0.036, 0.06, 0.028, 0.009, 0.028, 0, 0, 0, false);
        }
        break;
      case "meal_lok_lak":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.018, 0, 0.175, 0.026, 0.175, 0, 0, 0, false);
        // Rice dome
        addMesh(d, geoSphere1, matDiningRice, -0.055, 0.058, -0.01, 0.072, 0.062, 0.072, 0, 0, 0, false);
        // Beef cubes
        for (const [bx, bz] of [[0.05, 0.02], [0.09, -0.03], [0.03, -0.06], [0.07, 0.06], [0.01, 0.05]] as const) {
          addMesh(d, geoBox1, matDiningBeefLok, bx, 0.045, bz, 0.042, 0.028, 0.036, 0.1, bx * 4, 0, false);
        }
        // Tomato & cucumber slices
        addMesh(d, geoCyl1, matDiningTomato, -0.02, 0.036, 0.1, 0.034, 0.01, 0.034, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningCucumber, 0.05, 0.036, 0.11, 0.032, 0.01, 0.032, 0, 0, 0, false);
        // Small pepper-lime dipping cup
        addMesh(d, geoCyl1, matCeramicWhite, -0.09, 0.042, 0.08, 0.032, 0.03, 0.032, 0, 0, 0, false);
        break;
      case "meal_kuy_teav":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.05, 0, 0.155, 0.092, 0.155, 0, 0, 0, false);
        addMesh(d, geoTorus1, matDiningCushionRed, 0, 0.092, 0, 0.148, 0.148, 0.03, Math.PI / 2, 0, 0, false);
        addMesh(d, geoCyl1, matDiningBroth, 0, 0.085, 0, 0.138, 0.014, 0.138, 0, 0, 0, false);
        // Noodles & beef balls & green herbs
        addMesh(d, geoTorus1, matDiningTableCloth, -0.01, 0.094, 0, 0.068, 0.052, 0.05, Math.PI / 2, 0, 0, false);
        for (const [mx, mz] of [[0.04, 0.03], [-0.04, -0.03], [0.02, -0.05]] as const) {
          addMesh(d, geoSphere1, matDiningBeefLok, mx, 0.098, mz, 0.024, 0.022, 0.024, 0, 0, 0, false);
        }
        addMesh(d, geoSphere1, matDiningLeaf, -0.02, 0.1, 0.04, 0.028, 0.012, 0.02, 0, 0, 0, false);
        addMesh(d, geoBox1, matDarkWood, 0.06, 0.13, 0.01, 0.24, 0.011, 0.011, 0, 0.2, 0.42, false);
        break;
      case "meal_amok_fish":
        // Banana leaf cup
        addMesh(d, geoCyl1, matDiningLeaf, 0, 0.045, 0, 0.14, 0.075, 0.14, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningAmok, 0, 0.078, 0, 0.118, 0.022, 0.118, 0, 0, 0, false);
        // Coconut cream swirl & red chili
        addMesh(d, geoTorus1, matCeramicWhite, 0, 0.092, 0, 0.045, 0.045, 0.04, Math.PI / 2, 0, 0, false);
        addMesh(d, geoBox1, matDiningChili, 0, 0.096, 0, 0.055, 0.008, 0.01, 0, 0.4, 0, false);
        addMesh(d, geoSphere1, matDiningLeaf, 0.035, 0.096, -0.02, 0.025, 0.008, 0.015, 0, 0, 0, false);
        break;
      case "meal_somlor_korkor":
        // Earthen clay pot
        addMesh(d, geoSphere1, matBrick, 0, 0.065, 0, 0.145, 0.095, 0.145, 0, 0, 0, false);
        addMesh(d, geoCyl1, matBrick, 0, 0.115, 0, 0.115, 0.03, 0.115, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningKorkor, 0, 0.125, 0, 0.105, 0.014, 0.105, 0, 0, 0, false);
        // Pumpkin & green veggies
        addMesh(d, geoBox1, matDiningOrange, -0.03, 0.135, 0.02, 0.038, 0.02, 0.032, 0, 0.4, 0, false);
        addMesh(d, geoSphere1, matDiningLeaf, 0.035, 0.135, -0.02, 0.035, 0.018, 0.028, 0, 0, 0, false);
        break;
      case "meal_curry_soup":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.048, 0, 0.145, 0.082, 0.145, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningCurry, 0, 0.084, 0, 0.128, 0.016, 0.128, 0, 0, 0, false);
        addMesh(d, geoSphere1, matDiningOrange, -0.035, 0.092, -0.02, 0.028, 0.02, 0.024, 0, 0, 0, false);
        addMesh(d, geoSphere1, matDiningTableCloth, 0.04, 0.092, 0.025, 0.026, 0.02, 0.026, 0, 0, 0, false);
        // Baguette slice on rim
        addMesh(d, geoBox1, matDiningFriedRice, 0.095, 0.098, -0.04, 0.09, 0.034, 0.05, 0.1, 0.3, -0.45, false);
        break;
      case "meal_stirfry_veggie":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.02, 0, 0.17, 0.028, 0.145, 0, 0, 0, false);
        for (const [vx, vz] of [[-0.05, 0.02], [0.02, -0.03], [0.06, 0.04], [-0.02, -0.05]] as const) {
          addMesh(d, geoSphere1, matDiningLeaf, vx, 0.052, vz, 0.036, 0.03, 0.034, 0, 0, 0, false);
        }
        addMesh(d, geoCyl1, matDiningOrange, 0.01, 0.054, 0.02, 0.028, 0.012, 0.028, 0.2, 0, 0.1, false);
        addMesh(d, geoBox1, matDiningChili, -0.03, 0.058, -0.02, 0.042, 0.012, 0.02, 0, 0.6, 0, false);
        break;
      case "drink_pure_water":
      case "kitchen_water_cup":
        addMesh(d, geoCyl1, matDiningGlass, 0, 0.095, 0, 0.056, 0.18, 0.056, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningWater, 0, 0.075, 0, 0.048, 0.13, 0.048, 0, 0, 0, false);
        addMesh(d, geoBox1, matCeramicWhite, 0.01, 0.132, 0.01, 0.022, 0.022, 0.022, 0.4, 0.5, 0.2, false);
        break;
      case "drink_coconut":
        addMesh(d, geoSphere1, matDiningCoconut, 0, 0.095, 0, 0.105, 0.115, 0.105, 0, 0, 0, false);
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.18, 0, 0.064, 0.02, 0.064, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningWater, 0, 0.19, 0, 0.054, 0.008, 0.054, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningStraw, 0.018, 0.23, 0, 0.009, 0.15, 0.009, 0, 0, -0.22, false);
        break;
      case "drink_iced_coffee":
        addMesh(d, geoCyl1, matDiningGlass, 0, 0.1, 0, 0.054, 0.19, 0.054, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningCoffeeMilk, 0, 0.038, 0, 0.047, 0.052, 0.047, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningCoffee, 0, 0.11, 0, 0.047, 0.096, 0.047, 0, 0, 0, false);
        addMesh(d, geoBox1, matCeramicWhite, -0.012, 0.155, 0.01, 0.024, 0.022, 0.024, 0.3, 0.4, 0.2, false);
        addMesh(d, geoCyl1, matDiningStraw, 0.016, 0.22, 0, 0.008, 0.16, 0.008, 0, 0, -0.18, false);
        break;
      case "drink_orange_juice":
        addMesh(d, geoCyl1, matDiningGlass, 0, 0.095, 0, 0.054, 0.18, 0.054, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningOrange, 0, 0.08, 0, 0.048, 0.135, 0.048, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningBroth, 0.048, 0.175, 0, 0.04, 0.012, 0.04, 0, 0, Math.PI / 2.6, false);
        addMesh(d, geoCyl1, matDiningStraw, -0.015, 0.21, 0, 0.008, 0.15, 0.008, 0, 0, 0.18, false);
        break;
      case "drink_hot_tea":
      case "kitchen_teapot_set":
        addMesh(d, geoCyl1, matCeramicWhite, 0, 0.045, 0, 0.068, 0.078, 0.068, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningTea, 0, 0.076, 0, 0.058, 0.014, 0.058, 0, 0, 0, false);
        addMesh(d, geoTorus1, matCeramicWhite, 0.068, 0.048, 0, 0.025, 0.025, 0.018, 0, 0, 0, false);
        break;
      case "drink_smoothie":
        addMesh(d, geoCyl1, matDiningGlass, 0, 0.095, 0, 0.056, 0.18, 0.056, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningSmoothie, 0, 0.082, 0, 0.05, 0.145, 0.05, 0, 0, 0, false);
        addMesh(d, geoSphere1, matCeramicWhite, 0, 0.182, 0, 0.052, 0.045, 0.052, 0, 0, 0, false);
        addMesh(d, geoCyl1, matDiningStraw, 0.015, 0.23, 0, 0.009, 0.15, 0.009, 0, 0, -0.18, false);
        break;
      default:
        addRiceBowlMini(d, 0, 0, 0, 1.3);
        break;
    }
    return d;
  };

  const buildDiningSetWoodKhmer = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden rectangular table (1.76m x 0.96m, height 0.72m)
    for (const [lx, lz] of [[-0.78, -0.38], [0.78, -0.38], [-0.78, 0.38], [0.78, 0.38]] as const) {
      addMesh(g, geoBox1, matDarkWood, lx, 0.34, lz, 0.085, 0.68, 0.085);
    }
    addMesh(g, geoBox1, matWood, 0, 0.69, 0, 1.78, 0.075, 0.98);
    addMesh(g, geoBox1, matDiningTableCloth, 0, 0.731, 0, 1.56, 0.012, 0.34, 0, 0, 0, false);
    // 4 matching chairs around the table
    addDiningChairMesh(g, -0.44, 0.76, Math.PI, matDiningCushionGold);
    addDiningChairMesh(g, 0.44, 0.76, Math.PI, matDiningCushionGold);
    addDiningChairMesh(g, -0.44, -0.76, 0, matDiningCushionGold);
    addDiningChairMesh(g, 0.44, -0.76, 0, matDiningCushionGold);
    // Center feast dishes: somlor korkor, grilled fish, steamed rice pot, water pitcher + 4 glasses
    const pot = buildDiningDishItem("meal_somlor_korkor", 1.15);
    pot.position.set(0, 0.73, 0);
    pot.name = "diningPortion0";
    g.add(pot);
    const rice = buildDiningDishItem("meal_steamed_rice", 1.1);
    rice.position.set(-0.42, 0.73, -0.04);
    rice.name = "diningPortion1";
    g.add(rice);
    const amok = buildDiningDishItem("meal_amok_fish", 1.05);
    amok.position.set(0.42, 0.73, 0.02);
    amok.name = "diningPortion2";
    g.add(amok);
    const pitcher = buildDiningDishItem("drink_pure_water", 1.1);
    pitcher.position.set(0.18, 0.73, -0.26);
    pitcher.name = "diningPortion3";
    g.add(pitcher);
    const lok = buildDiningDishItem("meal_lok_lak", 0.95);
    lok.position.set(-0.22, 0.73, 0.25);
    lok.name = "diningPortion4";
    g.add(lok);
    // 4 place glasses + small rice bowls
    for (const [gx, gz] of [[-0.64, 0.3], [0.64, 0.3], [-0.64, -0.3], [0.64, -0.3]] as const) {
      addSmallWaterGlass(g, gx, 0.73, gz);
    }
    attachSteamPuffs(g, 0, 0.9, 0, 0.65);
    return g;
  };

  const buildDiningSetRoundFeast = (): THREE.Group => {
    const g = new THREE.Group();
    // Round pedestal banquet table
    addMesh(g, geoCyl1, matDarkWood, 0, 0.04, 0, 0.48, 0.08, 0.48);
    addMesh(g, geoCyl1, matDarkWood, 0, 0.36, 0, 0.14, 0.62, 0.14);
    addMesh(g, geoCyl1, matDiningTableCloth, 0, 0.68, 0, 0.76, 0.1, 0.76);
    addMesh(g, geoTorus1, matGold, 0, 0.63, 0, 0.76, 0.76, 0.03, Math.PI / 2, 0, 0, false);
    // Lazy Susan turntable
    addMesh(g, geoCyl1, matWood, 0, 0.745, 0, 0.42, 0.035, 0.42, 0, 0, 0, false);
    // 4 cushioned chairs facing center
    addDiningChairMesh(g, 0, 0.96, Math.PI, matDiningCushionRed);
    addDiningChairMesh(g, 0.96, 0, -Math.PI / 2, matDiningCushionRed);
    addDiningChairMesh(g, 0, -0.96, 0, matDiningCushionRed);
    addDiningChairMesh(g, -0.96, 0, Math.PI / 2, matDiningCushionRed);
    // Feast dishes around turntable
    const dishes: Array<{ t: Story3DScenePropType; x: number; z: number; s: number }> = [
      { t: "meal_kuy_teav", x: 0, z: 0, s: 1.05 },
      { t: "meal_lok_lak", x: -0.24, z: 0.14, s: 0.95 },
      { t: "meal_curry_soup", x: 0.24, z: 0.12, s: 0.95 },
      { t: "meal_stirfry_veggie", x: 0.14, z: -0.24, s: 0.92 },
      { t: "drink_orange_juice", x: -0.18, z: -0.22, s: 0.95 },
    ];
    dishes.forEach((item, idx) => {
      const m = buildDiningDishItem(item.t, item.s);
      m.position.set(item.x, 0.76, item.z);
      m.name = `diningPortion${idx}`;
      g.add(m);
    });
    for (const [bx, bz] of [[0, 0.56], [0.56, 0], [0, -0.56], [-0.56, 0]] as const) {
      addRiceBowlMini(g, bx, 0.73, bz, 0.9);
      addSmallWaterGlass(g, bx + 0.14, 0.73, bz, matDiningOrange);
    }
    attachSteamPuffs(g, 0, 0.95, 0, 0.65);
    return g;
  };

  const buildDiningSetCafeBistro = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoCyl1, matIron, 0, 0.03, 0, 0.34, 0.06, 0.34);
    addMesh(g, geoCyl1, matIron, 0, 0.35, 0, 0.075, 0.62, 0.075);
    addMesh(g, geoCyl1, matWood, 0, 0.68, 0, 0.48, 0.06, 0.48);
    addMesh(g, geoTorus1, matGold, 0, 0.68, 0, 0.48, 0.48, 0.02, Math.PI / 2, 0, 0, false);
    addDiningChairMesh(g, -0.74, 0, Math.PI / 2, matDiningCushionGreen);
    addDiningChairMesh(g, 0.74, 0, -Math.PI / 2, matDiningCushionGreen);
    const items: Array<{ t: Story3DScenePropType; x: number; z: number; s: number }> = [
      { t: "drink_iced_coffee", x: -0.18, z: 0.12, s: 1.0 },
      { t: "drink_smoothie", x: 0.2, z: -0.12, s: 1.0 },
      { t: "drink_hot_tea", x: -0.14, z: -0.16, s: 1.0 },
      { t: "meal_fried_rice", x: 0.16, z: 0.16, s: 0.85 },
      { t: "drink_pure_water", x: 0, z: 0, s: 0.85 },
    ];
    items.forEach((item, idx) => {
      const m = buildDiningDishItem(item.t, item.s);
      m.position.set(item.x, 0.71, item.z);
      m.name = `diningPortion${idx}`;
      g.add(m);
    });
    attachSteamPuffs(g, -0.14, 0.86, -0.16, 0.42);
    return g;
  };

  const buildDiningSetLowMat = (): THREE.Group => {
    const g = new THREE.Group();
    // Woven Khmer reed mat flat on floor
    addMesh(g, geoBox1, matDiningMatReed, 0, 0.014, 0, 2.35, 0.028, 2.05, 0, 0, 0, false);
    addMesh(g, geoBox1, matDiningCushionRed, 0, 0.016, 0.96, 2.35, 0.03, 0.12, 0, 0, 0, false);
    addMesh(g, geoBox1, matDiningCushionRed, 0, 0.016, -0.96, 2.35, 0.03, 0.12, 0, 0, 0, false);
    // Low wooden food tray table (height 0.34m)
    for (const [lx, lz] of [[-0.6, -0.38], [0.6, -0.38], [-0.6, 0.38], [0.6, 0.38]] as const) {
      addMesh(g, geoBox1, matDarkWood, lx, 0.16, lz, 0.07, 0.32, 0.07);
    }
    addMesh(g, geoBox1, matWood, 0, 0.33, 0, 1.38, 0.055, 0.92);
    // 4 silk floor cushions
    for (const [cx, cz] of [[-0.38, 0.74], [0.38, 0.74], [-0.38, -0.74], [0.38, -0.74]] as const) {
      addMesh(g, geoBox1, matDiningCushionGreen, cx, 0.055, cz, 0.38, 0.065, 0.38, 0, 0, 0, false);
      addMesh(g, geoBox1, matGold, cx, 0.09, cz, 0.16, 0.015, 0.16, 0, 0, 0, false);
    }
    // Traditional Khmer dishes + kettle + water cups
    const items: Array<{ t: Story3DScenePropType; x: number; z: number; s: number }> = [
      { t: "meal_somlor_korkor", x: 0, z: 0, s: 1.05 },
      { t: "meal_lok_lak", x: -0.38, z: -0.1, s: 1.0 },
      { t: "meal_amok_fish", x: 0.38, z: 0.08, s: 1.0 },
      { t: "meal_steamed_rice", x: -0.26, z: 0.24, s: 0.95 },
      { t: "drink_coconut", x: 0.34, z: -0.26, s: 0.95 },
    ];
    items.forEach((item, idx) => {
      const m = buildDiningDishItem(item.t, item.s);
      m.position.set(item.x, 0.355, item.z);
      m.name = `diningPortion${idx}`;
      g.add(m);
    });
    for (const [gx, gz] of [[-0.56, 0.26], [0.56, 0.26], [-0.56, -0.26]] as const) {
      addSmallWaterGlass(g, gx, 0.355, gz);
    }
    attachSteamPuffs(g, 0, 0.56, 0, 0.58);
    return g;
  };

  const buildDiningChairWood = (): THREE.Group => {
    const g = new THREE.Group();
    addDiningChairMesh(g, 0, 0, 0, matDiningCushionGold);
    return g;
  };

  const buildDiningStoolRound = (): THREE.Group => {
    const g = new THREE.Group();
    for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]] as const) {
      addMesh(g, geoCyl1, matDiningStoolBlue, lx, 0.19, lz, 0.025, 0.38, 0.025);
    }
    addMesh(g, geoTorus1, matDiningStoolBlue, 0, 0.14, 0, 0.16, 0.16, 0.02, Math.PI / 2, 0, 0, false);
    addMesh(g, geoCyl1, matWood, 0, 0.39, 0, 0.21, 0.045, 0.21);
    return g;
  };

  const buildDiningStand = (propType: Story3DScenePropType): THREE.Group => {
    const g = new THREE.Group();
    const isDrink = propType.startsWith("drink_");
    // Sturdy grounded wooden serving table/crate
    for (const [lx, lz] of [[-0.28, -0.22], [0.28, -0.22], [-0.28, 0.22], [0.28, 0.22]] as const) {
      addMesh(g, geoBox1, matDarkWood, lx, 0.28, lz, 0.055, 0.56, 0.055);
    }
    addMesh(g, geoBox1, matWood, 0, 0.57, 0, 0.68, 0.05, 0.54);
    addMesh(g, geoBox1, isDrink ? matDiningGlass : matDiningTableCloth, 0, 0.6, 0, 0.6, 0.014, 0.46, 0, 0, 0, false);
    // 5 arranged servings (`diningPortion0..4`) so portions visibly diminish when eaten/drunk
    const slots: readonly [number, number][] = [
      [0, 0],
      [-0.19, 0.12],
      [0.19, 0.12],
      [-0.19, -0.12],
      [0.19, -0.12],
    ];
    slots.forEach(([sx, sz], idx) => {
      const item = buildDiningDishItem(propType, idx === 0 ? 1.05 : 0.78);
      item.position.set(sx, 0.608, sz);
      item.name = `diningPortion${idx}`;
      g.add(item);
    });
    if (
      propType === "meal_steamed_rice" ||
      propType === "meal_kuy_teav" ||
      propType === "meal_somlor_korkor" ||
      propType === "meal_curry_soup" ||
      propType === "meal_amok_fish" ||
      propType === "drink_hot_tea"
    ) {
      attachSteamPuffs(g, 0, 0.78, 0, 0.52);
    }
    return g;
  };

  const createHeldDiningItem = (propType: Story3DScenePropType): THREE.Group => {
    const g = new THREE.Group();
    const item = buildDiningDishItem(propType, 0.92);
    g.add(item);
    if (
      propType.startsWith("meal_") ||
      propType === "dining_set_wood_khmer" ||
      propType === "dining_set_round_feast" ||
      propType === "dining_set_low_mat" ||
      propType === "drink_hot_tea"
    ) {
      attachSteamPuffs(g, 0, 0.16, 0, 0.36);
    }
    return g;
  };

  const updateDiningProp = (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    takenCount: number,
    bounceIntensity: number
  ): void => {
    if (bounceIntensity > 0.01) {
      const lift = Math.sin(timeSec * 28 + phaseOffset) * 0.024 * bounceIntensity;
      root.rotation.z = Math.sin(timeSec * 22 + phaseOffset) * 0.03 * bounceIntensity;
      root.position.y =
        root.userData.baseGroundY !== undefined
          ? (root.userData.baseGroundY as number) + Math.max(0, lift)
          : root.position.y;
    } else {
      root.rotation.z = 0;
    }
    for (let i = 0; i < 5; i += 1) {
      const piece = root.getObjectByName(`diningPortion${i}`);
      if (piece) {
        // Keep central centerpiece visible on large tables/stands when not completely empty
        piece.visible = i >= Math.min(4, takenCount);
      }
    }
  };

  // --- House Decorating Fences & Entrance Gates / Archways ---
  const buildFenceKhmerWood = (): THREE.Group => {
    const g = new THREE.Group();
    // Twin end posts resting on sandstone plinth bases
    for (const sx of [-1.06, 1.06]) {
      addMesh(g, geoBox1, matSandstone, sx, 0.08, 0, 0.26, 0.16, 0.26);
      addMesh(g, geoBox1, matDarkWood, sx, 0.66, 0, 0.14, 1.08, 0.14);
      addMesh(g, geoBox1, matWood, sx, 1.21, 0, 0.18, 0.06, 0.18);
      addMesh(g, geoCone4, matGold, sx, 1.32, 0, 0.11, 0.16, 0.11, 0, Math.PI / 4, 0);
    }
    // Horizontal timber rails
    addMesh(g, geoBox1, matDarkWood, 0, 0.3, 0, 2.04, 0.07, 0.07);
    addMesh(g, geoBox1, matDarkWood, 0, 0.88, 0, 2.04, 0.07, 0.07);
    // Subtle diagonal courtyard braces
    addMesh(g, geoBox1, matDarkWood, -0.5, 0.59, -0.02, 0.055, 0.96, 0.05, 0, 0, 0.92);
    addMesh(g, geoBox1, matDarkWood, 0.5, 0.59, -0.02, 0.055, 0.96, 0.05, 0, 0, -0.92);
    // 7 pointed wooden pickets
    for (let i = 0; i < 7; i += 1) {
      const px = -0.82 + i * 0.273;
      addMesh(g, geoBox1, matWood, px, 0.56, 0.03, 0.12, 0.92, 0.045);
      addMesh(g, geoCone4, matWood, px, 1.09, 0.03, 0.082, 0.14, 0.04, 0, Math.PI / 4, 0);
    }
    return g;
  };

  const buildFenceBamboo = (): THREE.Group => {
    const g = new THREE.Group();
    // Thick corner bamboo anchor posts with dark lashed rings
    for (const sx of [-1.06, 1.06]) {
      addMesh(g, geoCyl1, matMossStone, sx, 0.06, 0, 0.12, 0.12, 0.12);
      addMesh(g, geoCyl1, matBamboo, sx, 0.62, 0, 0.068, 1.12, 0.068);
      for (const ry of [0.28, 0.64, 0.98]) {
        addMesh(g, geoCyl1, matDarkWood, sx, ry, 0, 0.078, 0.045, 0.078);
      }
    }
    // 3 horizontal split-bamboo crossbars
    for (const ry of [0.28, 0.64, 0.98]) {
      addMesh(g, geoCyl1, matBamboo, 0, ry, 0.04, 0.038, 2.08, 0.038, 0, 0, Math.PI / 2);
      addMesh(g, geoCyl1, matDarkBark, 0, ry, -0.02, 0.032, 2.08, 0.032, 0, 0, Math.PI / 2);
    }
    // 9 vertical bamboo culms with gentle rustic height variation
    for (let i = 0; i < 9; i += 1) {
      const px = -0.84 + i * 0.21;
      const h = 1.04 + ((i * 7) % 3) * 0.06;
      addMesh(g, geoCyl1, matBamboo, px, h * 0.5, 0.01, 0.044, h, 0.044);
      addMesh(g, geoCyl1, matDarkWood, px, 0.64, 0.02, 0.052, 0.028, 0.052);
    }
    // Small base bamboo leaf tufts
    addMesh(g, geoDodeca1, matBambooLeaf, -0.72, 0.16, 0.09, 0.18, 0.12, 0.11);
    addMesh(g, geoDodeca1, matBambooLeaf, 0.66, 0.15, 0.09, 0.16, 0.11, 0.1);
    return g;
  };

  const buildFenceBrickWall = (): THREE.Group => {
    const g = new THREE.Group();
    // Mossy stone plinth & warm brick lower wall
    addMesh(g, geoBox1, matMossStone, 0, 0.09, 0, 2.38, 0.18, 0.28);
    addMesh(g, geoBox1, matBrick, 0, 0.44, 0, 2.16, 0.52, 0.22);
    // Cream stucco coping sill
    addMesh(g, geoBox1, matCreamWall, 0, 0.73, 0, 2.22, 0.08, 0.28);
    // Twin brick corner piers with sandstone trim & terracotta caps
    for (const sx of [-1.12, 1.12]) {
      addMesh(g, geoBox1, matBrick, sx, 0.66, 0, 0.34, 1.28, 0.34);
      addMesh(g, geoBox1, matSandstone, sx, 1.32, 0, 0.4, 0.08, 0.4);
      addMesh(g, geoCone4, matRoofTile, sx, 1.48, 0, 0.3, 0.26, 0.3, 0, Math.PI / 4, 0);
    }
    // Upper matte iron railing & brass spear tips
    addMesh(g, geoBox1, matIron, 0, 1.12, 0, 1.98, 0.045, 0.055);
    addMesh(g, geoBox1, matIron, 0, 0.84, 0, 1.98, 0.038, 0.05);
    for (let i = 0; i < 9; i += 1) {
      const px = -0.84 + i * 0.21;
      addMesh(g, geoBox1, matIron, px, 0.99, 0, 0.034, 0.46, 0.034);
      addMesh(g, geoCone4, matBrass, px, 1.25, 0, 0.03, 0.085, 0.03, 0, Math.PI / 4, 0);
    }
    return g;
  };

  const buildFenceModernIron = (): THREE.Group => {
    const g = new THREE.Group();
    // Minimalist concrete plinth
    addMesh(g, geoBox1, matCurb, 0, 0.14, 0, 2.38, 0.28, 0.24);
    // Sleek concrete end pillars with warm recessed accent lights
    for (const sx of [-1.12, 1.12]) {
      addMesh(g, geoBox1, matModernWall, sx, 0.66, 0, 0.28, 1.32, 0.28);
      addMesh(g, geoBox1, matWarmGlow, sx, 1.24, 0, 0.29, 0.055, 0.29, 0, 0, 0, false);
      addMesh(g, geoBox1, matIron, sx, 1.34, 0, 0.32, 0.06, 0.32);
    }
    // Horizontal steel frame rails + warm timber accent slat
    addMesh(g, geoBox1, matCastIron, 0, 1.18, 0, 2.02, 0.05, 0.06);
    addMesh(g, geoBox1, matCastIron, 0, 0.34, 0, 2.02, 0.05, 0.06);
    addMesh(g, geoBox1, matWood, 0, 0.78, 0.035, 1.98, 0.09, 0.035);
    // 11 dark matte iron vertical slats
    for (let i = 0; i < 11; i += 1) {
      const px = -0.88 + i * 0.176;
      addMesh(g, geoBox1, matIron, px, 0.76, 0, 0.042, 0.86, 0.042);
    }
    return g;
  };

  const buildGateKhmerArch = (): THREE.Group => {
    const g = new THREE.Group();
    // Wide center opening x: -0.78..+0.78, clear height ~1.88m
    for (const sx of [-1.06, 1.06]) {
      addMesh(g, geoBox1, matMossStone, sx, 0.12, 0, 0.56, 0.24, 0.56);
      addMesh(g, geoBox1, matSandstone, sx, 1.02, 0, 0.44, 1.62, 0.44);
      addMesh(g, geoBox1, matDarkWood, sx, 1.02, 0.23, 0.26, 1.38, 0.05);
      addMesh(g, geoBox1, matGold, sx, 1.82, 0, 0.52, 0.11, 0.52);
      // Warm hanging courtyard lantern beside each pillar
      addMesh(g, geoBox1, matDarkWood, sx * 0.82, 1.62, 0.24, 0.05, 0.22, 0.05, 0, 0, 0, false);
      addMesh(g, geoCyl1, matLanternGlow, sx * 0.82, 1.44, 0.24, 0.095, 0.18, 0.095, 0, 0, 0, false);
      addMesh(g, geoCone4, matGold, sx * 0.82, 1.56, 0.24, 0.13, 0.07, 0.13, 0, Math.PI / 4, 0, false);
    }
    // Ornamental timber lintel beam + Khmer tiled gable archway roof
    addMesh(g, geoBox1, matDarkWood, 0, 1.94, 0, 2.78, 0.16, 0.52);
    addMesh(g, geoBox1, matGold, 0, 1.86, 0.27, 1.68, 0.08, 0.04);
    addMesh(g, geoCone4, matRoofTile, 0, 2.48, 0, 2.86, 0.96, 1.38, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 2.95, 0, 1.84, 0.1, 0.14);
    // Upturned Khmer chofah finials & central spire
    addMesh(g, geoCone4, matGold, 0, 3.16, 0, 0.12, 0.42, 0.12, 0, Math.PI / 4, 0);
    addMesh(g, geoCone4, matGold, -1.04, 3.06, 0, 0.09, 0.36, 0.09, 0, 0, 0.34);
    addMesh(g, geoCone4, matGold, 1.04, 3.06, 0, 0.09, 0.36, 0.09, 0, 0, -0.34);

    // Hinged double wooden gates (auto-open smoothly when characters walk through!)
    const doorLeft = new THREE.Group();
    doorLeft.name = "shopDoorLeft";
    doorLeft.position.set(-0.78, 0, 0.08);
    addMesh(doorLeft, geoBox1, matDarkWood, 0.385, 0.72, 0, 0.75, 1.36, 0.06);
    addMesh(doorLeft, geoBox1, matWood, 0.385, 0.72, 0.012, 0.56, 1.1, 0.05);
    addMesh(doorLeft, geoBox1, matGold, 0.385, 0.72, 0.04, 0.14, 0.14, 0.025, 0, 0, Math.PI / 4, false);
    addMesh(doorLeft, geoSphere1, matBrass, 0.65, 0.7, 0.055, 0.042, 0.042, 0.042, 0, 0, 0, false);
    doorLeft.rotation.y = -1.85; // starts open
    g.add(doorLeft);

    const doorRight = new THREE.Group();
    doorRight.name = "shopDoorRight";
    doorRight.position.set(0.78, 0, 0.08);
    addMesh(doorRight, geoBox1, matDarkWood, -0.385, 0.72, 0, 0.75, 1.36, 0.06);
    addMesh(doorRight, geoBox1, matWood, -0.385, 0.72, 0.012, 0.56, 1.1, 0.05);
    addMesh(doorRight, geoBox1, matGold, -0.385, 0.72, 0.04, 0.14, 0.14, 0.025, 0, 0, Math.PI / 4, false);
    addMesh(doorRight, geoSphere1, matBrass, -0.65, 0.7, 0.055, 0.042, 0.042, 0.042, 0, 0, 0, false);
    doorRight.rotation.y = 1.85; // starts open
    g.add(doorRight);
    return g;
  };

  const buildGateIronPillar = (): THREE.Group => {
    const g = new THREE.Group();
    // Classic villa stone/brick gate pillars with glowing globe lamps
    for (const sx of [-1.04, 1.04]) {
      addMesh(g, geoBox1, matMossStone, sx, 0.1, 0, 0.54, 0.2, 0.54);
      addMesh(g, geoBox1, matBrick, sx, 0.94, 0, 0.44, 1.48, 0.44);
      addMesh(g, geoBox1, matCreamWall, sx, 1.72, 0, 0.52, 0.12, 0.52);
      addMesh(g, geoCyl1, matBrass, sx, 1.82, 0, 0.09, 0.1, 0.09);
      addMesh(g, geoSphere1, matLanternGlow, sx, 2.0, 0, 0.16, 0.16, 0.16, 0, 0, 0, false);
    }

    // Twin hinged ornate wrought-iron gate leaves
    const doorLeft = new THREE.Group();
    doorLeft.name = "shopDoorLeft";
    doorLeft.position.set(-0.78, 0, 0.04);
    addMesh(doorLeft, geoBox1, matIron, 0.385, 0.18, 0, 0.76, 0.06, 0.055);
    addMesh(doorLeft, geoBox1, matIron, 0.385, 0.72, 0, 0.76, 0.05, 0.05);
    addMesh(doorLeft, geoBox1, matIron, 0.385, 1.24, 0, 0.76, 0.055, 0.055);
    addMesh(doorLeft, geoBox1, matIron, 0.04, 0.72, 0, 0.055, 1.22, 0.055);
    addMesh(doorLeft, geoBox1, matIron, 0.73, 0.72, 0, 0.055, 1.22, 0.055);
    for (let i = 1; i <= 4; i += 1) {
      const lx = i * 0.145;
      const barH = 1.08 + i * 0.055;
      addMesh(doorLeft, geoBox1, matIron, lx, 0.18 + barH * 0.5, 0, 0.032, barH, 0.032);
      addMesh(doorLeft, geoCone4, matBrass, lx, 0.22 + barH, 0, 0.028, 0.09, 0.028, 0, Math.PI / 4, 0, false);
    }
    addMesh(doorLeft, geoSphere1, matGold, 0.68, 0.72, 0.05, 0.036, 0.036, 0.036, 0, 0, 0, false);
    doorLeft.rotation.y = -1.85;
    g.add(doorLeft);

    const doorRight = new THREE.Group();
    doorRight.name = "shopDoorRight";
    doorRight.position.set(0.78, 0, 0.04);
    addMesh(doorRight, geoBox1, matIron, -0.385, 0.18, 0, 0.76, 0.06, 0.055);
    addMesh(doorRight, geoBox1, matIron, -0.385, 0.72, 0, 0.76, 0.05, 0.05);
    addMesh(doorRight, geoBox1, matIron, -0.385, 1.24, 0, 0.76, 0.055, 0.055);
    addMesh(doorRight, geoBox1, matIron, -0.04, 0.72, 0, 0.055, 1.22, 0.055);
    addMesh(doorRight, geoBox1, matIron, -0.73, 0.72, 0, 0.055, 1.22, 0.055);
    for (let i = 1; i <= 4; i += 1) {
      const lx = -i * 0.145;
      const barH = 1.08 + i * 0.055;
      addMesh(doorRight, geoBox1, matIron, lx, 0.18 + barH * 0.5, 0, 0.032, barH, 0.032);
      addMesh(doorRight, geoCone4, matBrass, lx, 0.22 + barH, 0, 0.028, 0.09, 0.028, 0, Math.PI / 4, 0, false);
    }
    addMesh(doorRight, geoSphere1, matGold, -0.68, 0.72, 0.05, 0.036, 0.036, 0.036, 0, 0, 0, false);
    doorRight.rotation.y = 1.85;
    g.add(doorRight);
    return g;
  };

  const buildGateGardenArch = (): THREE.Group => {
    const g = new THREE.Group();
    // Wooden trellis side frames on stone footings (open walk-through center!)
    for (const sx of [-0.96, 0.96]) {
      addMesh(g, geoBox1, matMossStone, sx, 0.06, 0, 0.32, 0.12, 0.58);
      for (const sz of [-0.22, 0.22]) {
        addMesh(g, geoBox1, matDarkWood, sx, 0.96, sz, 0.08, 1.82, 0.08);
      }
      for (let i = 0; i < 4; i += 1) {
        const ly = 0.38 + i * 0.38;
        addMesh(g, geoBox1, matWood, sx, ly, 0, 0.045, 0.045, 0.46);
      }
    }
    // Twin curved wooden archways + pergola cross slats
    addMesh(g, geoTorusHalf, matDarkWood, 0, 1.84, -0.22, 0.96, 0.92, 0.32);
    addMesh(g, geoTorusHalf, matDarkWood, 0, 1.84, 0.22, 0.96, 0.92, 0.32);
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 6) * Math.PI;
      const ax = Math.cos(a) * 0.96;
      const ay = 1.84 + Math.sin(a) * 0.92;
      addMesh(g, geoBox1, matWood, ax, ay, 0, 0.065, 0.065, 0.58, 0, 0, a - Math.PI / 2);
    }
    // Draped climbing foliage & vibrant blossoms across the arch
    const vinePts: Array<[number, number, number, number]> = [
      [-1.02, 0.85, 0.08, 0.22],
      [-0.98, 1.48, -0.04, 0.25],
      [-0.82, 2.28, 0.06, 0.26],
      [-0.36, 2.68, 0, 0.28],
      [0.12, 2.74, -0.05, 0.27],
      [0.64, 2.48, 0.05, 0.26],
      [0.98, 1.72, 0.02, 0.24],
      [1.02, 1.04, -0.05, 0.22],
    ];
    vinePts.forEach(([vx, vy, vz, vr], idx) => {
      const leafMat = idx % 3 === 0 ? matLeafLight : idx % 3 === 1 ? matLeafMid : matLeafDark;
      addMesh(g, geoDodeca1, leafMat, vx, vy, vz, vr * 1.15, vr * 0.85, vr * 1.05, 0, 0, 0, false);
      const flMat = matFlowerColors[idx % matFlowerColors.length];
      addMesh(g, geoSphere1, flMat, vx + (idx % 2 === 0 ? 0.1 : -0.1), vy + 0.06, vz + 0.16, 0.075, 0.075, 0.075, 0, 0, 0, false);
      addMesh(g, geoSphere1, matFlowerColors[(idx + 1) % matFlowerColors.length], vx - 0.08, vy - 0.04, vz - 0.15, 0.065, 0.065, 0.065, 0, 0, 0, false);
    });
    return g;
  };

  const buildGateJapaneseTorii = (): THREE.Group => {
    const g = new THREE.Group();
    // Twin vermilion pillars anchored in dark mossy stone bases (open center x: -0.82..+0.82)
    for (const sx of [-1.04, 1.04]) {
      addMesh(g, geoCyl1, matMossStone, sx, 0.16, 0, 0.2, 0.32, 0.2);
      addMesh(g, geoCyl1, matVermilion, sx, 1.32, 0, 0.12, 2.08, 0.12);
      addMesh(g, geoCyl1, matIron, sx, 0.36, 0, 0.135, 0.12, 0.135);
    }
    // Lower tie beam (nuki) with iron wedges
    addMesh(g, geoBox1, matVermilion, 0, 1.88, 0, 2.66, 0.12, 0.14);
    // Central nameplate plaque (gakuzuka) with gold border
    addMesh(g, geoBox1, matIron, 0, 2.13, 0, 0.28, 0.42, 0.08);
    addMesh(g, geoBox1, matGold, 0, 2.13, 0.045, 0.2, 0.32, 0.025, 0, 0, 0, false);
    // Upper lintel (kasagi) + dark clay tile coping with upturned tips
    addMesh(g, geoBox1, matVermilion, 0, 2.38, 0, 2.98, 0.14, 0.22);
    addMesh(g, geoBox1, matDarkTile, 0, 2.49, 0, 3.16, 0.1, 0.28);
    addMesh(g, geoBox1, matDarkTile, -1.62, 2.55, 0, 0.24, 0.09, 0.28, 0, 0, -0.32);
    addMesh(g, geoBox1, matDarkTile, 1.62, 2.55, 0, 0.24, 0.09, 0.28, 0, 0, 0.32);
    return g;
  };

  const buildFenceHedge = (): THREE.Group => {
    const g = new THREE.Group();
    // Low mossy stone border plinth
    addMesh(g, geoBox1, matMossStone, 0, 0.11, 0, 2.34, 0.22, 0.58);
    // Trimmed lush green hedge wall with subtle organic top puffs
    addMesh(g, geoBox1, matHedgeGreen, 0, 0.56, 0, 2.22, 0.72, 0.48);
    addMesh(g, geoDodeca1, matLeafDark, -0.78, 0.9, 0, 0.42, 0.24, 0.3, 0, 0, 0, false);
    addMesh(g, geoDodeca1, matLeafMid, 0, 0.92, 0, 0.46, 0.26, 0.32, 0, 0, 0, false);
    addMesh(g, geoDodeca1, matLeafDark, 0.78, 0.9, 0, 0.42, 0.24, 0.3, 0, 0, 0, false);
    // Accent blossoms tucked along the hedge face
    for (let i = 0; i < 6; i += 1) {
      const bx = -0.88 + i * 0.35;
      const flMat = matFlowerColors[i % matFlowerColors.length];
      addMesh(g, geoSphere1, flMat, bx, 0.64 + (i % 2) * 0.14, 0.25, 0.065, 0.065, 0.065, 0, 0, 0, false);
    }
    return g;
  };

  const buildFenceWhitePicket = (): THREE.Group => {
    const g = new THREE.Group();
    for (const sx of [-1.06, 1.06]) {
      addMesh(g, geoBox1, matWhitePicket, sx, 0.56, 0, 0.14, 1.12, 0.14);
      addMesh(g, geoBox1, matWhitePicket, sx, 1.14, 0, 0.19, 0.06, 0.19);
      addMesh(g, geoCone4, matWhitePicket, sx, 1.24, 0, 0.12, 0.14, 0.12, 0, Math.PI / 4, 0);
    }
    addMesh(g, geoBox1, matWhitePicket, 0, 0.28, -0.02, 2.04, 0.06, 0.05);
    addMesh(g, geoBox1, matWhitePicket, 0, 0.78, -0.02, 2.04, 0.06, 0.05);
    for (let i = 0; i < 8; i += 1) {
      const px = -0.84 + i * 0.24;
      addMesh(g, geoBox1, matWhitePicket, px, 0.52, 0.025, 0.1, 0.88, 0.04);
      addMesh(g, geoCone4, matWhitePicket, px, 1.02, 0.025, 0.072, 0.12, 0.036, 0, Math.PI / 4, 0);
    }
    return g;
  };

  const buildGateBamboo = (): THREE.Group => {
    const g = new THREE.Group();
    // Twin bamboo pillar bundles on mossy stone footings (open center x:-0.78..+0.78)
    for (const sx of [-1.02, 1.02]) {
      addMesh(g, geoCyl1, matMossStone, sx, 0.12, 0, 0.24, 0.24, 0.24);
      addMesh(g, geoCyl1, matBamboo, sx - 0.06, 1.06, 0, 0.08, 1.88, 0.08);
      addMesh(g, geoCyl1, matBamboo, sx + 0.06, 1.06, 0, 0.08, 1.88, 0.08);
      addMesh(g, geoCyl1, matDarkWood, sx, 1.62, 0, 0.18, 0.07, 0.18);
      addMesh(g, geoCyl1, matDarkWood, sx, 0.72, 0, 0.18, 0.07, 0.18);
    }
    // Cross-beam & rustic pitched thatched archway roof
    addMesh(g, geoCyl1, matBamboo, 0, 1.98, 0, 0.075, 2.54, 0.075, 0, 0, Math.PI / 2);
    addMesh(g, geoCone4, matThatch, 0, 2.38, 0, 2.74, 0.72, 1.24, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matBamboo, 0, 2.73, 0, 1.68, 0.08, 0.12);

    // Hinged double bamboo gate leaves (auto-open smoothly!)
    const doorLeft = new THREE.Group();
    doorLeft.name = "shopDoorLeft";
    doorLeft.position.set(-0.78, 0, 0.06);
    addMesh(doorLeft, geoBox1, matDarkWood, 0.38, 0.32, 0, 0.74, 0.055, 0.05);
    addMesh(doorLeft, geoBox1, matDarkWood, 0.38, 0.96, 0, 0.74, 0.055, 0.05);
    for (let i = 0; i < 4; i += 1) {
      addMesh(doorLeft, geoCyl1, matBamboo, 0.11 + i * 0.18, 0.64, 0, 0.042, 1.18, 0.042);
    }
    doorLeft.rotation.y = -1.85;
    g.add(doorLeft);

    const doorRight = new THREE.Group();
    doorRight.name = "shopDoorRight";
    doorRight.position.set(0.78, 0, 0.06);
    addMesh(doorRight, geoBox1, matDarkWood, -0.38, 0.32, 0, 0.74, 0.055, 0.05);
    addMesh(doorRight, geoBox1, matDarkWood, -0.38, 0.96, 0, 0.74, 0.055, 0.05);
    for (let i = 0; i < 4; i += 1) {
      addMesh(doorRight, geoCyl1, matBamboo, -0.11 - i * 0.18, 0.64, 0, 0.042, 1.18, 0.042);
    }
    doorRight.rotation.y = 1.85;
    g.add(doorRight);
    return g;
  };

  const buildGateModernSlide = (): THREE.Group => {
    const g = new THREE.Group();
    // Sleek concrete architectural pillars with recessed warm LED strips
    for (const sx of [-1.08, 1.08]) {
      addMesh(g, geoBox1, matCurb, sx, 0.1, 0, 0.52, 0.2, 0.44);
      addMesh(g, geoBox1, matModernWall, sx, 0.96, 0, 0.42, 1.68, 0.36);
      addMesh(g, geoBox1, matWarmGlow, sx, 1.56, 0, 0.44, 0.06, 0.38, 0, 0, 0, false);
      addMesh(g, geoBox1, matIron, sx, 1.82, 0, 0.46, 0.06, 0.4);
    }
    // Ground sliding steel track rail
    addMesh(g, geoBox1, matSteel, 0, 0.025, 0.04, 2.38, 0.05, 0.09, 0, 0, 0, false);

    // Twin sliding modern matte-iron & timber-slat gates
    const slideL = new THREE.Group();
    slideL.name = "shopDoorSlideL";
    slideL.userData.closedX = 0.4;
    slideL.userData.openShift = 0.62;
    slideL.position.set(-1.02, 0.78, 0.04);
    addMesh(slideL, geoBox1, matIron, 0, 0, 0, 0.78, 1.38, 0.06);
    for (let i = -2; i <= 2; i += 1) {
      addMesh(slideL, geoBox1, matWood, 0, i * 0.22, 0.036, 0.72, 0.12, 0.025);
    }
    g.add(slideL);

    const slideR = new THREE.Group();
    slideR.name = "shopDoorSlideR";
    slideR.userData.closedX = 0.4;
    slideR.userData.openShift = 0.62;
    slideR.position.set(1.02, 0.78, 0.04);
    addMesh(slideR, geoBox1, matIron, 0, 0, 0, 0.78, 1.38, 0.06);
    for (let i = -2; i <= 2; i += 1) {
      addMesh(slideR, geoBox1, matWood, 0, i * 0.22, 0.036, 0.72, 0.12, 0.025);
    }
    g.add(slideR);
    return g;
  };

  // --- Additional Traditional / Ancient & Modern House Builders (10 new -> 14 total) ---
  const addHouseStaircase = (
    parent: THREE.Object3D,
    centerX: number,
    halfW: number,
    bottomZ: number,
    topZ: number,
    topY: number,
    treadCount: number,
    stringerMat: THREE.Material,
    treadMat: THREE.Material,
    railMat: THREE.Material,
    addHandrails = true
  ): void => {
    const run = bottomZ - topZ;
    const len = Math.hypot(run, topY);
    const midZ = (bottomZ + topZ) * 0.5;
    const midY = topY * 0.5;
    const tiltX = -Math.atan2(run, topY);
    for (const side of [-1, 1] as const) {
      addMesh(parent, geoBox1, stringerMat, centerX + side * halfW, midY, midZ, 0.055, len, 0.08, tiltX, 0, 0);
    }
    const treadDepth = Math.max(0.14, run / treadCount + 0.05);
    for (let i = 0; i < treadCount; i += 1) {
      const t = (i + 0.5) / treadCount;
      addMesh(parent, geoBox1, treadMat, centerX, t * topY, bottomZ - t * run, halfW * 2 + 0.05, 0.048, treadDepth);
    }
    if (addHandrails) {
      for (const side of [-1, 1] as const) {
        const rx = centerX + side * (halfW + 0.018);
        addMesh(parent, geoBox1, railMat, rx, 0.24, bottomZ, 0.045, 0.48, 0.045);
        addMesh(parent, geoBox1, railMat, rx, topY + 0.18, topZ + 0.02, 0.045, 0.42, 0.045);
        addMesh(parent, geoBox1, treadMat, rx, midY + 0.4, midZ, 0.042, len, 0.048, tiltX, 0, 0);
      }
    }
  };

  const addHouseTwinHingedDoors = (
    parent: THREE.Object3D,
    centerX: number,
    floorY: number,
    z: number,
    totalWidth: number,
    height: number,
    panelMat: THREE.Material,
    handleMat: THREE.Material
  ): void => {
    const leafW = totalWidth * 0.5;
    const leftPivot = new THREE.Group();
    leftPivot.name = "shopDoorLeft";
    leftPivot.position.set(centerX - leafW, floorY + height * 0.5, z);
    addMesh(leftPivot, geoBox1, panelMat, leafW * 0.5, 0, 0, leafW - 0.01, height, 0.06);
    addMesh(leftPivot, geoSphere1, handleMat, leafW - 0.07, -0.02, 0.042, 0.032, 0.032, 0.032);
    parent.add(leftPivot);

    const rightPivot = new THREE.Group();
    rightPivot.name = "shopDoorRight";
    rightPivot.position.set(centerX + leafW, floorY + height * 0.5, z);
    addMesh(rightPivot, geoBox1, panelMat, -leafW * 0.5, 0, 0, leafW - 0.01, height, 0.06);
    addMesh(rightPivot, geoSphere1, handleMat, -leafW + 0.07, -0.02, 0.042, 0.032, 0.032, 0.032);
    parent.add(rightPivot);
  };

  const addHouseTwinSlideDoors = (
    parent: THREE.Object3D,
    centerX: number,
    floorY: number,
    z: number,
    totalWidth: number,
    height: number,
    frameMat: THREE.Material,
    insetMat: THREE.Material
  ): void => {
    const leafW = totalWidth * 0.5;
    const closedOffset = leafW * 0.5;

    const slideL = new THREE.Group();
    slideL.name = "shopDoorSlideL";
    slideL.position.set(centerX - closedOffset, floorY + height * 0.5, z);
    slideL.userData.closedX = closedOffset - centerX;
    slideL.userData.openShift = leafW * 0.96;
    addMesh(slideL, geoBox1, frameMat, 0, 0, 0, leafW, height, 0.055);
    addMesh(slideL, geoBox1, insetMat, 0, 0, 0.01, leafW - 0.1, height - 0.14, 0.04, 0, 0, 0, false);
    parent.add(slideL);

    const slideR = new THREE.Group();
    slideR.name = "shopDoorSlideR";
    slideR.position.set(centerX + closedOffset, floorY + height * 0.5, z);
    slideR.userData.closedX = closedOffset + centerX;
    slideR.userData.openShift = leafW * 0.96;
    addMesh(slideR, geoBox1, frameMat, 0, 0, 0, leafW, height, 0.055);
    addMesh(slideR, geoBox1, insetMat, 0, 0, 0.01, leafW - 0.1, height - 0.14, 0.04, 0, 0, 0, false);
    parent.add(slideR);
  };

  const matHouseTeak = makeShopSolidMat(0x7c4a24, 0.68, 0.05);
  const matHouseTealShutter = makeShopSolidMat(0x0f766e, 0.55, 0.08);
  const matHouseMarble = makeShopSolidMat(0xf1f5f9, 0.24, 0.08);
  const matHouseSlate = makeShopSolidMat(0x334155, 0.42, 0.35);
  const matHouseConcrete = makeShopSolidMat(0xcbd5e1, 0.78, 0.06);
  const matHouseCedar = makeShopSolidMat(0xb46936, 0.66, 0.04);
  const matHousePastelPeach = makeShopSolidMat(0xfde2d2, 0.72, 0.02);
  const matHouseGlassPane = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.46,
      roughness: 0.08,
      metalness: 0.25,
    })
  );

  // 1. Classic Khmer Roong Doeung stilt house (wide terracotta gable roof + Naga finials + central stairs)
  const buildHouseKhmerRoongDoeung = (): THREE.Group => {
    const g = new THREE.Group();
    for (const sx of [-1.18, -0.4, 0.4, 1.18]) {
      for (const sz of [-0.62, 0.52, 1.12]) {
        addMesh(g, geoBox1, matSandstone, sx, 0.06, sz, 0.16, 0.12, 0.16);
        addMesh(g, geoCyl1, matDarkWood, sx, 0.58, sz, 0.068, 1.0, 0.068);
      }
    }
    // Raised cabin floor & wide veranda
    addMesh(g, geoBox1, matHouseTeak, 0, 1.02, -0.04, 2.82, 0.12, 1.48);
    addMesh(g, geoBox1, matWood, 0, 1.04, 0.9, 2.84, 0.08, 0.64);
    // Veranda railings left/right of central stair
    for (const side of [-1, 1] as const) {
      addMesh(g, geoBox1, matDarkWood, side * 0.9, 1.4, 1.18, 1.0, 0.06, 0.06);
      for (const px of [0.46, 0.9, 1.32]) {
        addMesh(g, geoBox1, matDarkWood, side * px, 1.24, 1.18, 0.055, 0.32, 0.055);
      }
    }
    // Full central staircase (z=2.06, y=0 -> z=1.20, y=1.08)
    addHouseStaircase(g, 0, 0.32, 2.06, 1.2, 1.08, 7, matDarkWood, matWood, matDarkWood);
    // Hollow walls leaving center doorway x: -0.42..0.42 open
    addMesh(g, geoBox1, matHouseTeak, 0, 1.62, -0.62, 2.66, 1.12, 0.12);
    addMesh(g, geoBox1, matHouseTeak, -1.28, 1.62, 0, 0.12, 1.12, 1.32);
    addMesh(g, geoBox1, matHouseTeak, 1.28, 1.62, 0, 0.12, 1.12, 1.32);
    addMesh(g, geoBox1, matHouseTeak, -0.88, 1.62, 0.58, 0.92, 1.12, 0.12);
    addMesh(g, geoBox1, matHouseTeak, 0.88, 1.62, 0.58, 0.92, 1.12, 0.12);
    addMesh(g, geoBox1, matHouseTeak, 0, 2.08, 0.58, 0.88, 0.22, 0.12);
    addMesh(g, geoBox1, matWarmGlow, -0.88, 1.68, 0.65, 0.44, 0.38, 0.04);
    addMesh(g, geoBox1, matWarmGlow, 0.88, 1.68, 0.65, 0.44, 0.38, 0.04);
    addCozyHouseBed(g, -0.52, 1.08, -0.12, matAwningRed);
    addHouseTwinHingedDoors(g, 0, 1.08, 0.62, 0.84, 0.9, matDarkWood, matGold);
    attachAutoSensorBar(g, 0, 2.05, 0.66, 0.72);
    // Double-tiered terracotta roof with golden Naga finials
    addMesh(g, geoCone4, matRoofTile, 0, 2.52, 0.08, 2.84, 0.88, 1.98, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 2.94, 0.08, 1.92, 0.09, 0.14);
    addMesh(g, geoCone4, matGold, -0.98, 3.08, 0.08, 0.1, 0.42, 0.1, 0, 0, 0.34);
    addMesh(g, geoCone4, matGold, 0.98, 3.08, 0.08, 0.1, 0.42, 0.1, 0, 0, -0.34);
    return g;
  };

  // 2. Stately Khmer Kantaing wooden stilt house (teal shutters, grand offset stair, stepped roof)
  const buildHouseKhmerKantaing = (): THREE.Group => {
    const g = new THREE.Group();
    for (const sx of [-1.24, -0.42, 0.42, 1.24]) {
      for (const sz of [-0.66, 0.54, 1.18]) {
        addMesh(g, geoBox1, matSandstone, sx, 0.07, sz, 0.18, 0.14, 0.18);
        addMesh(g, geoCyl1, matHouseTeak, sx, 0.62, sz, 0.072, 1.02, 0.072);
      }
    }
    addMesh(g, geoBox1, matHouseTeak, 0, 1.06, -0.04, 2.9, 0.12, 1.5);
    addMesh(g, geoBox1, matWood, 0, 1.08, 0.92, 2.92, 0.08, 0.68);
    // Veranda balustrade leaving right-side stair open (x=0.56..1.16)
    addMesh(g, geoBox1, matDarkWood, -0.44, 1.44, 1.22, 1.98, 0.06, 0.06);
    for (const px of [-1.36, -0.82, -0.28, 0.24, 0.54]) {
      addMesh(g, geoBox1, matDarkWood, px, 1.28, 1.22, 0.055, 0.34, 0.055);
    }
    // Grand offset staircase (x=0.86, z=2.12, y=0 -> z=1.24, y=1.12)
    addHouseStaircase(g, 0.86, 0.28, 2.12, 1.24, 1.12, 7, matDarkWood, matWood, matGold);
    // Hollow cream/teak upper walls (doorway x=-0.44..0.44)
    addMesh(g, geoBox1, matCreamWall, 0, 1.66, -0.64, 2.74, 1.12, 0.12);
    addMesh(g, geoBox1, matCreamWall, -1.32, 1.66, 0, 0.12, 1.12, 1.32);
    addMesh(g, geoBox1, matCreamWall, 1.32, 1.66, 0, 0.12, 1.12, 1.32);
    addMesh(g, geoBox1, matCreamWall, -0.9, 1.66, 0.58, 0.92, 1.12, 0.12);
    addMesh(g, geoBox1, matCreamWall, 0.9, 1.66, 0.58, 0.92, 1.12, 0.12);
    addMesh(g, geoBox1, matCreamWall, 0, 2.12, 0.58, 0.92, 0.2, 0.12);
    // Teal Khmer louvered window shutters
    for (const wx of [-0.9, 0.9]) {
      addMesh(g, geoBox1, matWarmGlow, wx, 1.72, 0.65, 0.38, 0.42, 0.04);
      addMesh(g, geoBox1, matHouseTealShutter, wx - 0.24, 1.72, 0.67, 0.14, 0.44, 0.04);
      addMesh(g, geoBox1, matHouseTealShutter, wx + 0.24, 1.72, 0.67, 0.14, 0.44, 0.04);
    }
    addCozyHouseBed(g, 0.52, 1.12, -0.1, matHouseTealShutter);
    addHouseTwinHingedDoors(g, 0, 1.12, 0.62, 0.88, 0.92, matHouseTealShutter, matGold);
    attachAutoSensorBar(g, 0, 2.1, 0.66, 0.74);
    // Stepped Khmer Kantaing gable roof
    addMesh(g, geoCone4, matRoofTile, 0, 2.48, 0.04, 2.98, 0.62, 2.08, 0, Math.PI / 4, 0);
    addMesh(g, geoCone4, matDarkTile, 0, 2.86, 0.04, 2.38, 0.68, 1.56, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 3.2, 0.04, 1.38, 0.08, 0.12);
    return g;
  };

  // 3. Ancient Angkor sandstone pavilion residence
  const buildHouseAngkorStone = (): THREE.Group => {
    const g = new THREE.Group();
    // Stepped sandstone base + front steps (z=1.42 -> 0.82, y=0 -> 0.38)
    addMesh(g, geoBox1, matSandstone, 0, 0.19, 0, 2.52, 0.38, 1.88);
    addHouseStaircase(g, 0, 0.5, 1.42, 0.82, 0.38, 3, matSandstone, matSandstone, matMossStone, false);
    // Hollow carved walls (doorway x=-0.46..0.46)
    addMesh(g, geoBox1, matSandstone, 0, 1.06, -0.78, 2.36, 1.38, 0.18);
    addMesh(g, geoBox1, matSandstone, -1.12, 1.06, 0, 0.18, 1.38, 1.68);
    addMesh(g, geoBox1, matSandstone, 1.12, 1.06, 0, 0.18, 1.38, 1.68);
    addMesh(g, geoBox1, matSandstone, -0.84, 1.06, 0.78, 0.76, 1.38, 0.18);
    addMesh(g, geoBox1, matSandstone, 0.84, 1.06, 0.78, 0.76, 1.38, 0.18);
    addMesh(g, geoBox1, matSandstone, 0, 1.56, 0.78, 0.96, 0.38, 0.18);
    // Twin carved front pillars + warm oil lanterns
    for (const sx of [-0.56, 0.56]) {
      addMesh(g, geoCyl1, matMossStone, sx, 1.02, 0.96, 0.085, 1.26, 0.085);
      addMesh(g, geoSphere1, matLanternGlow, sx, 1.06, 1.06, 0.075, 0.095, 0.075, 0, 0, 0, false);
    }
    addCozyHouseBed(g, 0, 0.38, -0.18, matGold);
    addHouseTwinHingedDoors(g, 0, 0.38, 0.8, 0.92, 1.02, matDarkWood, matGold);
    attachAutoSensorBar(g, 0, 1.52, 0.89, 0.72);
    // 3-tier corbelled Angkor roof crown
    addMesh(g, geoBox1, matMossStone, 0, 1.82, 0, 2.66, 0.16, 2.08);
    addMesh(g, geoCone4, matSandstone, 0, 2.18, 0, 2.28, 0.58, 1.72, 0, Math.PI / 4, 0);
    addMesh(g, geoCone4, matMossStone, 0, 2.58, 0, 1.56, 0.52, 1.24, 0, Math.PI / 4, 0);
    addMesh(g, geoCone4, matGold, 0, 2.98, 0, 0.62, 0.44, 0.62, 0, Math.PI / 4, 0);
    return g;
  };

  // 4. Traditional Chinese Siheyuan courtyard house
  const buildHouseChineseCourtyard = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matMossStone, 0, 0.14, 0, 2.54, 0.28, 1.84);
    addHouseStaircase(g, 0, 0.52, 1.36, 0.82, 0.28, 2, matMossStone, matCurb, matVermilion, false);
    // Cream plaster walls with vermilion pillars
    addMesh(g, geoBox1, matCreamWall, 0, 0.96, -0.74, 2.38, 1.36, 0.14);
    addMesh(g, geoBox1, matCreamWall, -1.14, 0.96, 0, 0.14, 1.36, 1.62);
    addMesh(g, geoBox1, matCreamWall, 1.14, 0.96, 0, 0.14, 1.36, 1.62);
    addMesh(g, geoBox1, matCreamWall, -0.88, 0.96, 0.76, 0.76, 1.36, 0.14);
    addMesh(g, geoBox1, matCreamWall, 0.88, 0.96, 0.76, 0.76, 1.36, 0.14);
    addMesh(g, geoBox1, matCreamWall, 0, 1.48, 0.76, 1.04, 0.34, 0.14);
    for (const px of [-1.18, -0.52, 0.52, 1.18]) {
      addMesh(g, geoCyl1, matVermilion, px, 0.96, 0.85, 0.068, 1.36, 0.068);
    }
    // Round moon windows & red lanterns
    for (const wx of [-0.88, 0.88]) {
      addMesh(g, geoCyl1, matWarmGlow, wx, 1.02, 0.84, 0.24, 0.04, 0.24, Math.PI / 2, 0, 0);
      addMesh(g, geoSphere1, matRedLantern, wx * 0.68, 1.42, 0.98, 0.1, 0.13, 0.1, 0, 0, 0, false);
    }
    addCozyHouseBed(g, -0.34, 0.28, -0.16, matVermilion);
    addHouseTwinSlideDoors(g, 0, 0.28, 0.78, 1.0, 1.02, matVermilion, matWarmGlow);
    attachAutoSensorBar(g, 0, 1.42, 0.86, 0.74);
    // Sweeping dark tiled Chinese roof with upturned golden ridge
    addMesh(g, geoCone4, matDarkTile, 0, 2.04, 0, 2.86, 0.86, 2.16, 0, Math.PI / 4, 0);
    addMesh(g, geoBox1, matGold, 0, 2.46, 0, 1.72, 0.08, 0.14);
    addMesh(g, geoCone4, matVermilion, -0.96, 2.56, 0, 0.1, 0.26, 0.1, 0, 0, 0.45);
    addMesh(g, geoCone4, matVermilion, 0.96, 2.56, 0, 0.1, 0.26, 0.1, 0, 0, -0.45);
    return g;
  };

  // 5. Grand modern luxury white-marble villa
  const buildHouseLuxuryVilla = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matHouseMarble, 0, 0.18, 0.02, 2.94, 0.36, 2.02);
    addHouseStaircase(g, 0, 0.64, 1.52, 0.88, 0.36, 3, matHouseConcrete, matHouseMarble, matGold, false);
    // Hollow ground floor
    addMesh(g, geoBox1, matHouseMarble, 0, 1.04, -0.84, 2.74, 1.38, 0.14);
    addMesh(g, geoBox1, matHouseMarble, -1.32, 1.04, 0, 0.14, 1.38, 1.82);
    addMesh(g, geoBox1, matHouseMarble, 1.32, 1.04, 0, 0.14, 1.38, 1.82);
    addMesh(g, geoBox1, matHouseMarble, -1.0, 1.04, 0.82, 0.84, 1.38, 0.14);
    addMesh(g, geoBox1, matHouseMarble, 1.0, 1.04, 0.82, 0.84, 1.38, 0.14);
    addMesh(g, geoBox1, matHouseMarble, 0, 1.56, 0.82, 1.2, 0.32, 0.14);
    // Portico marble columns
    for (const cx of [-0.72, 0.72]) {
      addMesh(g, geoCyl1, matHouseMarble, cx, 1.04, 1.02, 0.09, 1.36, 0.09);
      addMesh(g, geoBox1, matGold, cx, 1.72, 1.02, 0.22, 0.06, 0.22);
    }
    addMesh(g, geoBox1, matWarmGlow, -1.0, 1.06, 0.9, 0.56, 0.72, 0.04);
    addMesh(g, geoBox1, matWarmGlow, 1.0, 1.06, 0.9, 0.56, 0.72, 0.04);
    addCozyHouseBed(g, 0.44, 0.36, -0.18, matSoapBlue);
    addHouseTwinSlideDoors(g, 0, 0.36, 0.84, 1.16, 1.06, matIron, matHouseGlassPane);
    attachAutoSensorBar(g, 0, 1.54, 0.92, 0.88);
    // Upper cantilevered luxury suite + glass balcony
    addMesh(g, geoBox1, matHouseMarble, 0, 2.26, -0.02, 2.98, 1.08, 1.94);
    addMesh(g, geoBox1, matHouseSlate, 0, 2.86, 0.02, 3.16, 0.14, 2.18);
    addMesh(g, geoBox1, matWarmGlow, 0, 2.24, 0.96, 2.0, 0.68, 0.04);
    addMesh(g, geoBox1, matGlass, 0, 1.92, 1.08, 2.48, 0.34, 0.04, 0, 0, 0, false);
    addMesh(g, geoBox1, matGold, 0, 2.1, 1.08, 2.52, 0.04, 0.06);
    return g;
  };

  // 6. Contemporary 3-story urban townhouse
  const buildHouseTownhouse = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matHouseConcrete, 0, 0.12, 0, 2.12, 0.24, 1.84);
    addHouseStaircase(g, 0, 0.5, 1.3, 0.82, 0.24, 2, matHouseSlate, matHouseConcrete, matSteel, false);
    // Ground floor hollow room
    addMesh(g, geoBox1, matHousePastelPeach, 0, 0.88, -0.78, 1.98, 1.28, 0.14);
    addMesh(g, geoBox1, matHousePastelPeach, -0.94, 0.88, 0, 0.14, 1.28, 1.68);
    addMesh(g, geoBox1, matHousePastelPeach, 0.94, 0.88, 0, 0.14, 1.28, 1.68);
    addMesh(g, geoBox1, matHousePastelPeach, -0.76, 0.88, 0.78, 0.48, 1.28, 0.14);
    addMesh(g, geoBox1, matHousePastelPeach, 0.76, 0.88, 0.78, 0.48, 1.28, 0.14);
    addMesh(g, geoBox1, matHousePastelPeach, 0, 1.4, 0.78, 1.08, 0.24, 0.14);
    addCozyHouseBed(g, 0, 0.24, -0.18, matFridgeMint);
    addHouseTwinSlideDoors(g, 0, 0.24, 0.8, 1.04, 1.04, matIron, matHouseGlassPane);
    attachAutoSensorBar(g, 0, 1.38, 0.88, 0.82);
    // 2nd & 3rd floor contemporary townhouse stacked blocks + balconies
    addMesh(g, geoBox1, matHouseMarble, 0, 2.02, -0.02, 2.06, 0.98, 1.68);
    addMesh(g, geoBox1, matWarmGlow, 0, 2.02, 0.84, 1.28, 0.62, 0.04);
    addMesh(g, geoBox1, matGlass, 0, 1.72, 0.96, 1.88, 0.3, 0.04, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseSlate, 0, 1.88, 0.96, 1.9, 0.04, 0.06);
    addMesh(g, geoBox1, matHousePastelPeach, 0, 2.98, -0.04, 2.06, 0.94, 1.64);
    addMesh(g, geoBox1, matWarmGlow, 0, 2.98, 0.8, 1.28, 0.56, 0.04);
    addMesh(g, geoBox1, matHouseSlate, 0, 3.5, 0.02, 2.18, 0.12, 1.82);
    // Rooftop mini planter strip
    addMesh(g, geoBox1, matLeafMid, -0.45, 3.62, 0.56, 0.68, 0.14, 0.32, 0, 0, 0, false);
    addMesh(g, geoBox1, matLeafLight, 0.45, 3.62, 0.56, 0.68, 0.14, 0.32, 0, 0, 0, false);
    return g;
  };

  // 7. Sleek modern glass & steel cube villa
  const buildHouseGlassVilla = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matHouseCedar, 0, 0.11, 0.04, 2.66, 0.22, 1.96);
    addHouseStaircase(g, 0, 0.54, 1.32, 0.82, 0.22, 2, matHouseSlate, matHouseCedar, matSteel, false);
    // Hollow steel/glass walls
    addMesh(g, geoBox1, matHouseSlate, 0, 0.94, -0.78, 2.46, 1.44, 0.14);
    addMesh(g, geoBox1, matHouseCedar, 0, 0.94, -0.7, 2.16, 1.28, 0.06, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseGlassPane, -1.16, 0.94, 0, 0.08, 1.42, 1.62, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseGlassPane, 1.16, 0.94, 0, 0.08, 1.42, 1.62, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseGlassPane, -0.88, 0.94, 0.78, 0.6, 1.42, 0.08, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseGlassPane, 0.88, 0.94, 0.78, 0.6, 1.42, 0.08, 0, 0, 0, false);
    // Brushed steel structural mullions
    for (const px of [-1.2, -0.56, 0.56, 1.2]) {
      addMesh(g, geoBox1, matSteel, px, 0.94, 0.8, 0.08, 1.46, 0.09);
    }
    addCozyHouseBed(g, 0.34, 0.22, -0.16, matClothWhite);
    addHouseTwinSlideDoors(g, 0, 0.22, 0.8, 1.12, 1.12, matSteel, matHouseGlassPane);
    attachAutoSensorBar(g, 0, 1.42, 0.88, 0.88);
    // Cantilevered flat dark fascia roof + warm perimeter soffit
    addMesh(g, geoBox1, matHouseSlate, 0, 1.72, 0.06, 2.86, 0.16, 2.18);
    addMesh(g, geoBox1, matWarmGlow, 0, 1.64, 1.02, 2.4, 0.03, 0.08, 0, 0, 0, false);
    // Sleek rooftop sky-box lounge
    addMesh(g, geoBox1, matHouseGlassPane, -0.3, 2.2, -0.1, 1.65, 0.78, 1.25, 0, 0, 0, false);
    addMesh(g, geoBox1, matHouseSlate, -0.3, 2.64, -0.1, 1.84, 0.1, 1.42);
    return g;
  };

  // 8. Elevated tropical modern resort villa (stone piers + full timber staircase + cantilevered wood roof)
  const buildHouseTropicalModern = (): THREE.Group => {
    const g = new THREE.Group();
    for (const sx of [-1.18, 0, 1.18]) {
      for (const sz of [-0.62, 0.54, 1.12]) {
        addMesh(g, geoBox1, matSandstone, sx, 0.44, sz, 0.22, 0.88, 0.22);
      }
    }
    // Wide timber resort deck & veranda
    addMesh(g, geoBox1, matHouseCedar, 0, 0.88, -0.04, 2.84, 0.1, 1.48);
    addMesh(g, geoBox1, matHouseCedar, 0, 0.88, 0.9, 2.86, 0.08, 0.64);
    for (const side of [-1, 1] as const) {
      addMesh(g, geoBox1, matGlass, side * 0.92, 1.12, 1.18, 0.96, 0.34, 0.04, 0, 0, 0, false);
      addMesh(g, geoBox1, matHouseSlate, side * 0.92, 1.3, 1.18, 0.98, 0.04, 0.06);
    }
    // Full central timber staircase (z=2.04, y=0 -> z=1.20, y=0.92)
    addHouseStaircase(g, 0, 0.38, 2.04, 1.2, 0.92, 6, matHouseSlate, matHouseCedar, matHouseSlate);
    // Hollow white & cedar suite
    addMesh(g, geoBox1, matHouseMarble, 0, 1.54, -0.62, 2.66, 1.22, 0.12);
    addMesh(g, geoBox1, matHouseCedar, -1.28, 1.54, 0, 0.12, 1.22, 1.32);
    addMesh(g, geoBox1, matHouseCedar, 1.28, 1.54, 0, 0.12, 1.22, 1.32);
    addMesh(g, geoBox1, matHouseMarble, -0.94, 1.54, 0.58, 0.76, 1.22, 0.12);
    addMesh(g, geoBox1, matHouseMarble, 0.94, 1.54, 0.58, 0.76, 1.22, 0.12);
    addMesh(g, geoBox1, matHouseMarble, 0, 2.06, 0.58, 1.16, 0.18, 0.12);
    addMesh(g, geoBox1, matWarmGlow, -0.94, 1.58, 0.65, 0.44, 0.66, 0.04);
    addMesh(g, geoBox1, matWarmGlow, 0.94, 1.58, 0.65, 0.44, 0.66, 0.04);
    addCozyHouseBed(g, -0.44, 0.92, -0.14, matHouseTealShutter);
    addHouseTwinSlideDoors(g, 0, 0.92, 0.62, 1.12, 1.04, matHouseSlate, matHouseGlassPane);
    attachAutoSensorBar(g, 0, 2.02, 0.68, 0.86);
    // Cantilevered tropical butterfly/low-slope cedar roof
    addMesh(g, geoBox1, matHouseSlate, 0, 2.26, 0.1, 3.16, 0.14, 2.38, -0.06, 0, 0);
    addMesh(g, geoBox1, matHouseCedar, 0, 2.18, 0.1, 3.04, 0.05, 2.24, -0.06, 0, 0, false);
    return g;
  };

  // 9. Modern elevated duplex loft (exterior steel-and-oak staircase on left)
  const buildHouseDuplexLoft = (): THREE.Group => {
    const g = new THREE.Group();
    // Industrial steel stilts + lower storage core
    for (const sx of [-1.18, 0, 1.18]) {
      for (const sz of [-0.62, 0.56, 1.16]) {
        addMesh(g, geoBox1, matIron, sx, 0.46, sz, 0.11, 0.92, 0.11);
      }
    }
    addMesh(g, geoBox1, matHouseConcrete, 0.56, 0.46, -0.1, 1.16, 0.92, 1.12);
    // Loft deck & veranda
    addMesh(g, geoBox1, matHouseConcrete, 0, 0.92, -0.04, 2.78, 0.1, 1.48);
    addMesh(g, geoBox1, matHouseCedar, 0, 0.92, 0.9, 2.8, 0.08, 0.64);
    addMesh(g, geoBox1, matIron, 0.42, 1.28, 1.18, 1.92, 0.05, 0.05);
    for (const px of [-0.48, 0.18, 0.84, 1.32]) {
      addMesh(g, geoBox1, matIron, px, 1.12, 1.18, 0.05, 0.34, 0.05);
    }
    // Exterior steel-and-oak staircase on left side (x=-0.84, z=2.06 -> 1.20)
    addHouseStaircase(g, -0.84, 0.28, 2.06, 1.2, 0.96, 6, matIron, matHouseCedar, matIron);
    // Hollow concrete & cedar loft box
    addMesh(g, geoBox1, matHouseConcrete, 0, 1.56, -0.62, 2.62, 1.18, 0.12);
    addMesh(g, geoBox1, matHouseCedar, -1.24, 1.56, 0, 0.12, 1.18, 1.32);
    addMesh(g, geoBox1, matHouseConcrete, 1.24, 1.56, 0, 0.12, 1.18, 1.32);
    addMesh(g, geoBox1, matHouseConcrete, -0.92, 1.56, 0.58, 0.72, 1.18, 0.12);
    addMesh(g, geoBox1, matHouseConcrete, 0.92, 1.56, 0.58, 0.72, 1.18, 0.12);
    addMesh(g, geoBox1, matHouseConcrete, 0, 2.06, 0.58, 1.12, 0.18, 0.12);
    addCozyHouseBed(g, 0.42, 0.96, -0.14, matSoapBlue);
    addHouseTwinSlideDoors(g, 0, 0.96, 0.62, 1.08, 1.0, matIron, matHouseGlassPane);
    attachAutoSensorBar(g, 0, 2.02, 0.68, 0.84);
    // Flat loft roof with upper studio clerestory window
    addMesh(g, geoBox1, matHouseSlate, 0, 2.22, 0.04, 2.86, 0.14, 2.04);
    addMesh(g, geoBox1, matHouseCedar, 0.42, 2.66, -0.1, 1.56, 0.74, 1.26);
    addMesh(g, geoBox1, matWarmGlow, 0.42, 2.66, 0.55, 1.12, 0.42, 0.04);
    return g;
  };

  // 10. Modern Nordic A-frame cabin
  const buildHouseAframeCabin = (): THREE.Group => {
    const g = new THREE.Group();
    addMesh(g, geoBox1, matHouseCedar, 0, 0.17, 0.04, 2.28, 0.34, 1.88);
    addHouseStaircase(g, 0, 0.46, 1.34, 0.8, 0.34, 3, matHouseSlate, matHouseCedar, matHouseSlate, false);
    // Hollow back & low side walls inside steep A-frame triangle
    addMesh(g, geoBox1, matHouseCedar, 0, 1.04, -0.78, 2.16, 1.38, 0.12);
    addMesh(g, geoBox1, matHouseCedar, -1.0, 0.82, 0, 0.12, 0.94, 1.66);
    addMesh(g, geoBox1, matHouseCedar, 1.0, 0.82, 0, 0.12, 0.94, 1.66);
    addMesh(g, geoBox1, matHouseCedar, -0.74, 0.86, 0.74, 0.6, 1.04, 0.12);
    addMesh(g, geoBox1, matHouseCedar, 0.74, 0.86, 0.74, 0.6, 1.04, 0.12);
    addMesh(g, geoBox1, matWarmGlow, 0, 1.84, 0.75, 0.98, 0.84, 0.04);
    // Steep dark-metal A-frame roof slabs meeting cleanly at peak
    addMesh(g, geoBox1, matHouseSlate, -0.68, 1.48, 0, 0.14, 2.74, 2.18, 0, 0, -0.49);
    addMesh(g, geoBox1, matHouseSlate, 0.68, 1.48, 0, 0.14, 2.74, 2.18, 0, 0, 0.49);
    addMesh(g, geoBox1, matHouseSlate, 0, 2.74, 0, 0.18, 0.16, 2.22);
    addCozyHouseBed(g, 0, 0.34, -0.22, matVermilion);
    addHouseTwinHingedDoors(g, 0, 0.34, 0.78, 0.88, 0.98, matHouseCedar, matBrass);
    attachAutoSensorBar(g, 0, 1.38, 0.84, 0.72);
    return g;
  };

  const create = (propType: Story3DScenePropType): THREE.Group => {
    const builtElectronics = electronicsBuilder.createElectronicsProp(propType);
    if (builtElectronics) return builtElectronics;
    switch (propType) {
      case "road_asphalt":
        return buildRoad("asphalt");
      case "road_cobble":
        return buildRoad("cobble");
      case "road_dirt":
        return buildRoad("dirt");
      case "road_crosswalk":
        return buildRoad("crosswalk");
      case "road_boardwalk":
        return buildRoad("boardwalk");
      case "road_brick_path":
        return buildRoad("brick_path");
      case "road_stepping_stone":
        return buildRoad("stepping_stone");
      case "road_sidewalk":
        return buildRoad("sidewalk");
      case "bridge_wood":
        return buildBridge("wood");
      case "bridge_stone":
        return buildBridge("stone");
      case "bridge_red_jp":
        return buildBridge("red_jp");
      case "bridge_bamboo":
        return buildBridge("bamboo");
      case "bridge_concrete":
        return buildBridge("concrete");
      case "bridge_stepping_stone":
        return buildBridge("stepping_stone");
      case "house_khmer_stilt":
        return buildHouseKhmerStilt();
      case "house_khmer_roong_doeung":
        return buildHouseKhmerRoongDoeung();
      case "house_khmer_kantaing":
        return buildHouseKhmerKantaing();
      case "house_angkor_stone":
        return buildHouseAngkorStone();
      case "house_cottage":
        return buildHouseCottage();
      case "house_japanese":
        return buildHouseJapanese();
      case "house_chinese_courtyard":
        return buildHouseChineseCourtyard();
      case "house_modern":
        return buildHouseModern();
      case "house_luxury_villa":
        return buildHouseLuxuryVilla();
      case "house_townhouse":
        return buildHouseTownhouse();
      case "house_glass_villa":
        return buildHouseGlassVilla();
      case "house_tropical_modern":
        return buildHouseTropicalModern();
      case "house_duplex_loft":
        return buildHouseDuplexLoft();
      case "house_aframe_cabin":
        return buildHouseAframeCabin();
      case "fence_khmer_wood":
        return buildFenceKhmerWood();
      case "fence_bamboo":
        return buildFenceBamboo();
      case "fence_brick_wall":
        return buildFenceBrickWall();
      case "fence_modern_iron":
        return buildFenceModernIron();
      case "fence_hedge":
        return buildFenceHedge();
      case "fence_white_picket":
        return buildFenceWhitePicket();
      case "gate_khmer_arch":
        return buildGateKhmerArch();
      case "gate_iron_pillar":
        return buildGateIronPillar();
      case "gate_garden_arch":
        return buildGateGardenArch();
      case "gate_japanese_torii":
        return buildGateJapaneseTorii();
      case "gate_bamboo":
        return buildGateBamboo();
      case "gate_modern_slide":
        return buildGateModernSlide();
      case "shop_khmer_stall":
        return buildShopKhmerStall();
      case "shop_cafe":
        return buildShopCafe();
      case "shop_bakery":
        return buildShopBakery();
      case "shop_ramen":
        return buildShopRamen();
      case "shop_grocery":
        return buildShopGrocery();
      case "shop_clothing":
        return buildShopClothing();
      case "shop_pharmacy":
        return buildShopPharmacy();
      case "shop_flower":
        return buildShopFlower();
      case "shop_bookstore":
        return buildShopBookstore();
      case "shop_fruit_market":
        return buildShopFruitMarket();
      case "shop_juice_boba":
        return buildShopJuiceBoba();
      case "shop_electronics":
        return buildShopElectronics();
      case "shop_hardware":
        return buildShopHardware();
      case "shop_jewelry":
        return buildShopJewelry();
      case "shop_pet":
        return buildShopPet();
      case "shop_toy":
        return buildShopToy();
      case "tree_palm":
        return buildTreePalm();
      case "tree_sakura":
        return buildTreeSakura();
      case "tree_pine":
        return buildTreePine();
      case "tree_broadleaf":
        return buildTreeBroadleaf();
      case "tree_banana":
        return buildTreeBanana();
      case "tree_bamboo":
        return buildTreeBamboo();
      case "tree_bodhi":
        return buildTreeBodhi();
      case "tree_champa":
        return buildTreeChampa();
      case "tree_flamboyant":
        return buildTreeFlamboyant();
      case "tree_willow":
        return buildTreeWillow();
      case "fruit_mango":
      case "fruit_coconut":
      case "fruit_banana":
      case "fruit_durian":
      case "fruit_rambutan":
      case "fruit_mangosteen":
      case "fruit_longan":
      case "fruit_apple":
      case "fruit_orange":
      case "fruit_guava":
      case "fruit_papaya":
      case "fruit_jackfruit":
      case "fruit_dragonfruit":
      case "fruit_strawberry":
        return createFruitTree(propType);
      case "plant_bush":
        return buildPlantBush();
      case "plant_flower_bed":
        return buildPlantFlowerBed();
      case "plant_rice_patch":
        return buildPlantRicePatch();
      case "plant_fern":
        return buildPlantFern();
      case "plant_lotus":
        return buildPlantLotus();
      case "plant_rocks":
        return buildPlantRocks();
      case "plant_lantern":
        return buildPlantLantern();
      case "plant_watermelon":
      case "plant_cantaloupe":
      case "plant_pineapple":
      case "plant_tomato":
      case "plant_chili":
      case "plant_eggplant":
      case "plant_cucumber":
      case "plant_pumpkin":
      case "plant_grape":
      case "plant_passionfruit":
      case "plant_blueberry":
      case "plant_corn":
      case "plant_bell_pepper":
      case "plant_winter_melon":
      case "veg_cabbage":
      case "veg_bok_choy":
      case "veg_morning_glory":
      case "veg_lettuce":
      case "veg_broccoli":
      case "veg_cauliflower":
      case "veg_carrot":
      case "veg_radish":
      case "veg_onion":
      case "veg_yardlong_bean":
      case "veg_bitter_melon":
      case "veg_sponge_gourd":
      case "veg_okra":
      case "veg_taro":
        return createFruitTree(propType);
      case "kitchen_stove":
        return buildKitchenStove();
      case "kitchen_clay_stove":
        return buildKitchenClayStove();
      case "kitchen_pot_steam":
        return buildKitchenPotSteam();
      case "kitchen_rice_cooker":
        return buildKitchenRiceCooker();
      case "kitchen_pan_wok":
        return buildKitchenPanWok();
      case "kitchen_table":
        return buildKitchenTable();
      case "kitchen_chopping_board":
        return buildKitchenChoppingBoard();
      case "kitchen_fridge":
        return buildKitchenFridge();
      case "kitchen_sink":
        return buildKitchenSink();
      case "kitchen_dish_rack":
        return buildKitchenDishRack();
      case "kitchen_water_jar":
        return buildKitchenWaterJar();
      case "kitchen_spice_basket":
        return buildKitchenSpiceBasket();
      case "kitchen_dining_table":
        return buildKitchenDiningTable();
      case "kitchen_dining_chair":
        return buildKitchenDiningChair();
      case "kitchen_plate_set":
        return buildKitchenPlateSet();
      case "kitchen_spoon_fork":
        return buildKitchenSpoonFork();
      case "kitchen_water_cup":
        return buildKitchenWaterCup();
      case "kitchen_rice_bowl":
        return buildKitchenRiceBowl();
      case "kitchen_teapot_set":
        return buildKitchenTeapotSet();
      case "kitchen_kettle":
        return buildKitchenKettle();
      case "kitchen_ladle_spatula":
        return buildKitchenLadleSpatula();
      case "kitchen_food_tray":
        return buildKitchenFoodTray();
      case "kitchen_bbq_grill":
        return buildKitchenBbqGrill();
      case "meat_beef":
      case "meat_pork":
      case "meat_pork_ribs":
      case "meat_chicken":
      case "meat_chicken_wing":
      case "meat_duck":
      case "meat_lamb":
      case "meat_fish":
      case "meat_salmon":
      case "meat_shrimp":
      case "meat_crab":
      case "meat_squid":
      case "meat_sausage":
      case "meat_meatball":
      case "meat_skewer":
      case "meat_egg":
        return buildMeatPlatter(propType);
      case "dining_set_wood_khmer":
        return buildDiningSetWoodKhmer();
      case "dining_set_round_feast":
        return buildDiningSetRoundFeast();
      case "dining_set_cafe_bistro":
        return buildDiningSetCafeBistro();
      case "dining_set_low_mat":
        return buildDiningSetLowMat();
      case "dining_chair_wood":
        return buildDiningChairWood();
      case "dining_stool_round":
        return buildDiningStoolRound();
      case "meal_steamed_rice":
      case "meal_fried_rice":
      case "meal_lok_lak":
      case "meal_kuy_teav":
      case "meal_amok_fish":
      case "meal_somlor_korkor":
      case "meal_curry_soup":
      case "meal_stirfry_veggie":
      case "drink_pure_water":
      case "drink_coconut":
      case "drink_iced_coffee":
      case "drink_orange_juice":
      case "drink_hot_tea":
      case "drink_smoothie":
        return buildDiningStand(propType);
      default: {
        const builtKhmerMusic = khmerMusicBuilder.createKhmerMusicProp(propType);
        if (builtKhmerMusic) return builtKhmerMusic;
        const builtPet = petBuilder.createPetProp(propType);
        if (builtPet) return builtPet;
        const builtConstruction = constructionBuilder.createConstructionProp(propType);
        if (builtConstruction) return builtConstruction;
        const builtFarm = farmBuilder.createFarmProp(propType);
        if (builtFarm) return builtFarm;
        const builtWater = waterBuilder.createWaterProp(propType);
        if (builtWater) return builtWater;
        const builtFire = fireBuilder.createFireProp(propType);
        if (builtFire) return builtFire;
        const builtWeapon = weaponBuilder.createWeaponProp(propType);
        if (builtWeapon) return builtWeapon;
        const fallback = electronicsBuilder.createElectronicsProp(propType);
        if (fallback) return fallback;
        return new THREE.Group();
      }
    }
  };

  const updateSway = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    if (typeof root.userData.khmerMusicType === "string") {
      khmerMusicBuilder.updateKhmerMusicProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.petType === "string") {
      petBuilder.updatePetProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.constructionType === "string") {
      constructionBuilder.updateConstructionProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.farmType === "string") {
      farmBuilder.updateFarmProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.waterType === "string") {
      waterBuilder.updateWaterProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.fireType === "string") {
      fireBuilder.updateFireProp(root, timeSec, phaseOffset);
    }
    if (typeof root.userData.weaponType === "string") {
      weaponBuilder.updateWeaponProp(root, timeSec, phaseOffset);
    }
    const crown = root.getObjectByName("propSwayCrown");
    if (crown) {
      crown.rotation.z = Math.sin(timeSec * 1.35 + phaseOffset) * 0.032;
      crown.rotation.x = Math.cos(timeSec * 1.05 + phaseOffset * 1.3) * 0.022;
    }

    // Animated kitchen flames (gas burner / clay charcoal fire)
    const flameA = root.getObjectByName("kitchenFlameA");
    if (flameA) {
      const baseH = (flameA.userData.baseScaleY as number) || 0.1;
      const baseY = (flameA.userData.baseY as number) || 0.5;
      const flicker = 0.85 + Math.sin(timeSec * 15 + phaseOffset) * 0.18 + Math.cos(timeSec * 9.5 + phaseOffset) * 0.1;
      flameA.scale.y = baseH * flicker;
      flameA.position.y = baseY + (flicker - 1) * baseH * 0.35;
    }
    const flameB = root.getObjectByName("kitchenFlameB");
    if (flameB) {
      const baseH = (flameB.userData.baseScaleY as number) || 0.1;
      const baseY = (flameB.userData.baseY as number) || 0.5;
      const flicker = 0.85 + Math.cos(timeSec * 13.5 + phaseOffset * 1.7) * 0.2;
      flameB.scale.y = baseH * flicker;
      flameB.position.y = baseY + (flicker - 1) * baseH * 0.35;
    }

    // Looping rising steam puffs (soup pot, rice cooker, sizzling wok, clay stove)
    for (let i = 0; i < 3; i += 1) {
      const puff = root.getObjectByName(`kitchenSteam${i}`);
      if (!puff) continue;
      const p = ((timeSec * 0.58 + phaseOffset * 0.17 + i * 0.333) % 1 + 1) % 1;
      const bx = (puff.userData.steamBaseX as number) || 0;
      const by = (puff.userData.steamBaseY as number) || 0.4;
      const bz = (puff.userData.steamBaseZ as number) || 0;
      const sc = (puff.userData.steamScale as number) || 1;
      puff.position.set(
        bx + Math.sin(p * Math.PI * 2 + i * 1.7) * 0.055 * sc,
        by + p * 0.52 * sc,
        bz + Math.cos(p * Math.PI * 1.5 + i) * 0.03 * sc
      );
      const radius = Math.sin(p * Math.PI) * (0.065 + p * 0.085) * sc;
      puff.scale.setScalar(Math.max(0.001, radius));
    }

    // Gentle falling water droplet inside kitchen sink
    const drop = root.getObjectByName("kitchenWaterDrop");
    if (drop) {
      const dp = ((timeSec * 1.9 + phaseOffset * 0.2) % 1 + 1) % 1;
      drop.position.y = 1.12 - dp * 0.26;
      drop.scale.set(0.02, 0.036 + dp * 0.022, 0.02);
    }
  };

  const updateShop = (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    doorOpen: boolean,
    dt: number
  ): void => {
    const target = doorOpen ? 1 : 0;
    const prev =
      typeof root.userData.shopDoorProgress === "number"
        ? root.userData.shopDoorProgress
        : target;
    const alpha = Math.min(1, Math.max(0.05, dt * 6.5));
    const p = prev + (target - prev) * alpha;
    const snapped = Math.abs(p - target) < 0.005 ? target : p;
    root.userData.shopDoorProgress = snapped;

    // Smoothly articulate whichever door style this shop uses
    const doorLeft = root.getObjectByName("shopDoorLeft");
    if (doorLeft) doorLeft.rotation.y = -1.85 * snapped;

    const doorRight = root.getObjectByName("shopDoorRight");
    if (doorRight) doorRight.rotation.y = 1.85 * snapped;

    const slideL = root.getObjectByName("shopDoorSlideL");
    const slideR = root.getObjectByName("shopDoorSlideR");
    if (slideL) {
      const closedX = typeof slideL.userData.closedX === "number" ? slideL.userData.closedX : 0.38;
      const openShift = typeof slideL.userData.openShift === "number" ? slideL.userData.openShift : 0.56;
      slideL.position.x = -closedX - openShift * snapped;
    }
    if (slideR) {
      const closedX = typeof slideR.userData.closedX === "number" ? slideR.userData.closedX : 0.38;
      const openShift = typeof slideR.userData.openShift === "number" ? slideR.userData.openShift : 0.56;
      slideR.position.x = closedX + openShift * snapped;
    }

    const flip = root.getObjectByName("shopDoorFlip");
    if (flip) flip.rotation.x = -1.48 * snapped;

    // Auto-door sensor LED glows green when open, warm amber when closed
    const sensorLed = root.getObjectByName("shopSensorLed") as THREE.Mesh | undefined;
    if (sensorLed && sensorLed.isMesh) {
      sensorLed.material = snapped > 0.35 ? matSensorOpen : matSensorClosed;
    }

    // Gentle fluttering on ramen noren curtains
    const noren = root.getObjectByName("propSwayCrown");
    if (noren) {
      noren.rotation.x = Math.sin(timeSec * 2.1 + phaseOffset) * 0.05;
    }

    // Lively animated shopkeeper inside (breathing bob, turning head, waving greeting arm!)
    const vendor = root.getObjectByName("shopVendor");
    if (vendor) {
      const body = vendor.getObjectByName("vendorBody");
      const head = vendor.getObjectByName("vendorHead");
      const waveArm = vendor.getObjectByName("vendorWaveArm");
      if (body) {
        body.position.y = Math.sin(timeSec * 2.4 + phaseOffset) * 0.018;
      }
      if (head) {
        head.rotation.y = Math.sin(timeSec * 1.15 + phaseOffset) * 0.24;
        head.rotation.z = Math.sin(timeSec * 1.9 + phaseOffset * 0.7) * 0.05;
      }
      if (waveArm) {
        const waveAmp = doorOpen ? 0.34 : 0.1;
        waveArm.rotation.z = -0.25 + Math.sin(timeSec * (doorOpen ? 5.2 : 2.1) + phaseOffset) * waveAmp;
      }
    }
  };

  const updateFruitTree = (
    root: THREE.Group,
    timeSec: number,
    phaseOffset: number,
    pickedIndices: ReadonlySet<number>,
    regrowProgressByIndex: ReadonlyMap<number, number>,
    shakeIntensity: number
  ): void => {
    const crown = root.getObjectByName("propSwayCrown");
    if (crown) {
      const shakeZ = shakeIntensity > 0.01 ? Math.sin(timeSec * 36 + phaseOffset) * 0.12 * shakeIntensity : 0;
      const shakeX = shakeIntensity > 0.01 ? Math.cos(timeSec * 31 + phaseOffset * 1.4) * 0.08 * shakeIntensity : 0;
      crown.rotation.z = Math.sin(timeSec * 1.35 + phaseOffset) * 0.032 + shakeZ;
      crown.rotation.x = Math.cos(timeSec * 1.05 + phaseOffset * 1.3) * 0.022 + shakeX;
    }
    root.traverse((obj) => {
      const idx = obj.userData?.fruitIndex;
      if (typeof idx !== "number") return;
      const baseScale = typeof obj.userData.baseScale === "number" ? obj.userData.baseScale : 1;
      if (pickedIndices.has(idx)) {
        const regrow = regrowProgressByIndex.get(idx) ?? 0;
        if (regrow <= 0.01) {
          obj.visible = false;
        } else {
          obj.visible = true;
          obj.scale.setScalar(baseScale * Math.min(1, regrow));
        }
      } else {
        obj.visible = true;
        obj.scale.setScalar(baseScale);
      }
    });
  };

  const dispose = (): void => {
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };

  return {
    create,
    updateSway,
    updateFruitTree,
    createHeldFruit,
    createHeldShopItem,
    createHeldMeat,
    updateMeatPlatter,
    createHeldDiningItem,
    updateDiningProp,
    updateShop,
    dispose,
  };
}
