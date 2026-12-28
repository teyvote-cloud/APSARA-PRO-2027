import * as THREE from "three";

export interface WeaponBuilderDeps {
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T;
  trackMat: <T extends THREE.Material>(m: T) => T;
}

export interface Story3DWeaponBuilder {
  createWeaponProp: (propType: string) => THREE.Group | null;
  updateWeaponProp: (root: THREE.Group, timeSec: number, phaseOffset: number) => void;
}

/**
 * Shared procedural PBR builder & live animator for all 12 interactive 3D weapon & armory props.
 * Every prop sits grounded on a clean display pedestal/tripod with an articulated `weaponPivot`
 * that supports continuous auto-demo animation, spinning barrels/cylinders, blade shimmer,
 * laser optics, and instant recoil + muzzle flash bursts on touch/click.
 */
export function createStory3DWeaponBuilder(deps: WeaponBuilderDeps): Story3DWeaponBuilder {
  const { trackGeo, trackMat } = deps;

  const matGunmetal = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.24, metalness: 0.88 })
  );
  const matDarkSteel = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.34, metalness: 0.82 })
  );
  const matPolymer = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.78, metalness: 0.12 })
  );
  const matOlive = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x4d5d2f, roughness: 0.62, metalness: 0.22 })
  );
  const matGold = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xeab308, roughness: 0.18, metalness: 0.92, clearcoat: 0.6 })
  );
  const matBronze = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.32, metalness: 0.78 })
  );
  const matChrome = trackMat(
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, roughness: 0.12, metalness: 0.96, clearcoat: 0.8 })
  );
  const matWood = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.72, metalness: 0.05 })
  );
  const matCrimson = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.38, metalness: 0.2 })
  );
  const matOrange = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xea580c, roughness: 0.32, metalness: 0.22 })
  );
  const matOpticCyan = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 1.5,
      roughness: 0.12,
    })
  );
  const matOpticGreen = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x34d399,
      emissive: 0x10b981,
      emissiveIntensity: 1.4,
      roughness: 0.12,
    })
  );
  const matLaserRed = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  const matStandRing = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xd97706,
      emissiveIntensity: 0.75,
      roughness: 0.28,
      metalness: 0.65,
    })
  );
  const matStandBase = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.48 })
  );

  // Shared helper creates a grounded circular armory display stand with glowing amber ring
  const createDisplayStand = (radius = 0.38, poleH = 0.68): { root: THREE.Group; pivot: THREE.Group } => {
    const root = new THREE.Group();
    const base = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(radius, radius * 1.12, 0.08, 20)),
      matStandBase
    );
    base.position.y = 0.04;
    base.castShadow = true;
    base.receiveShadow = true;
    root.add(base);

    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(radius * 0.92, 0.018, 8, 24)),
      matStandRing
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.085;
    ring.name = "weaponStandRing";
    root.add(ring);

    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.042, poleH, 10)),
      matDarkSteel
    );
    pole.position.y = 0.08 + poleH * 0.5;
    pole.castShadow = true;
    root.add(pole);

    const pivot = new THREE.Group();
    pivot.name = "weaponPivot";
    pivot.position.y = 0.08 + poleH;
    pivot.userData.baseY = pivot.position.y;
    root.add(pivot);

    return { root, pivot };
  };

  // Dedicated per-instance muzzle flash material so each weapon flashes independently
  const addMuzzleFlash = (parent: THREE.Object3D, z: number, y = 0, radius = 0.1, len = 0.36): void => {
    const flashMat = trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      })
    );
    const cone = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(radius, len, 10)), flashMat);
    cone.rotation.x = Math.PI / 2;
    cone.position.set(0, y, z + len * 0.5);
    cone.name = "weaponMuzzleFlash";
    parent.add(cone);
  };

  const addLaserBeam = (parent: THREE.Object3D, y: number, zStart: number, length = 1.45): void => {
    const beam = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.006, 0.006, length, 6)),
      matLaserRed
    );
    beam.rotation.x = Math.PI / 2;
    beam.position.set(0, y, zStart + length * 0.5);
    beam.name = "weaponLaserBeam";
    parent.add(beam);
  };

  const addBox = (
    parent: THREE.Object3D,
    w: number,
    h: number,
    l: number,
    mat: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ): THREE.Mesh => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, l)), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };

  const createWeaponProp = (propType: string): THREE.Group | null => {
    if (!propType.startsWith("weapon_")) return null;

    let built: { root: THREE.Group; pivot: THREE.Group };
    switch (propType) {
      case "weapon_pistol_9mm": {
        built = createDisplayStand(0.32, 0.72);
        const p = built.pivot;
        addBox(p, 0.075, 0.11, 0.44, matGunmetal, 0, 0.08, 0.06); // slide
        addBox(p, 0.068, 0.055, 0.4, matPolymer, 0, 0.02, 0.04); // frame
        const grip = addBox(p, 0.066, 0.22, 0.1, matPolymer, 0, -0.09, -0.09);
        grip.rotation.x = 0.24;
        addBox(p, 0.028, 0.028, 0.08, matDarkSteel, 0, -0.03, 0.22); // laser pod
        addBox(p, 0.02, 0.028, 0.03, matOpticGreen, 0, 0.14, 0.24); // front sight
        addLaserBeam(p, -0.03, 0.26, 1.15);
        addMuzzleFlash(p, 0.29, 0.085, 0.085, 0.28);
        break;
      }
      case "weapon_revolver_gold": {
        built = createDisplayStand(0.34, 0.72);
        const p = built.pivot;
        const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.36, 10)), matGold);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.09, 0.22);
        barrel.castShadow = true;
        p.add(barrel);
        addBox(p, 0.078, 0.12, 0.18, matGold, 0, 0.06, -0.04); // frame
        const cyl = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.058, 0.058, 0.13, 6)), matChrome);
        cyl.rotation.x = Math.PI / 2;
        cyl.position.set(0, 0.06, 0.0);
        cyl.name = "weaponSpinner";
        p.add(cyl);
        const grip = addBox(p, 0.064, 0.23, 0.1, matWood, 0, -0.08, -0.14);
        grip.rotation.x = 0.35;
        addMuzzleFlash(p, 0.42, 0.09, 0.1, 0.34);
        break;
      }
      case "weapon_assault_rifle": {
        built = createDisplayStand(0.42, 0.76);
        const p = built.pivot;
        addBox(p, 0.085, 0.13, 0.46, matDarkSteel, 0, 0.06, 0.0); // receiver
        addBox(p, 0.078, 0.095, 0.36, matOlive, 0, 0.07, 0.34); // handguard
        const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.022, 0.026, 0.34, 10)), matGunmetal);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.08, 0.64);
        p.add(barrel);
        addBox(p, 0.068, 0.12, 0.28, matPolymer, 0, 0.05, -0.34); // stock
        const mag = addBox(p, 0.048, 0.26, 0.09, matDarkSteel, 0, -0.12, 0.1); // curved mag
        mag.rotation.x = -0.22;
        const grip = addBox(p, 0.052, 0.19, 0.08, matPolymer, 0, -0.1, -0.12);
        grip.rotation.x = 0.28;
        addBox(p, 0.062, 0.072, 0.12, matGunmetal, 0, 0.16, 0.04); // red-dot optic
        addBox(p, 0.044, 0.044, 0.015, matLaserRed, 0, 0.16, 0.105);
        addLaserBeam(p, 0.04, 0.56, 1.35);
        addMuzzleFlash(p, 0.82, 0.08, 0.11, 0.4);
        break;
      }
      case "weapon_sniper_scope": {
        built = createDisplayStand(0.45, 0.78);
        const p = built.pivot;
        addBox(p, 0.08, 0.11, 0.54, matOlive, 0, 0.04, -0.02);
        const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.028, 0.78, 12)), matGunmetal);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.07, 0.58);
        barrel.castShadow = true;
        p.add(barrel);
        addBox(p, 0.055, 0.055, 0.12, matDarkSteel, 0, 0.07, 0.98); // muzzle brake
        addBox(p, 0.068, 0.13, 0.34, matOlive, 0, 0.03, -0.44); // stock
        const scope = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.042, 0.048, 0.38, 12)), matDarkSteel);
        scope.rotation.x = Math.PI / 2;
        scope.position.set(0, 0.18, 0.08);
        p.add(scope);
        const lens = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.038, 0.038, 0.02, 12)), matOpticGreen);
        lens.rotation.x = Math.PI / 2;
        lens.position.set(0, 0.18, 0.27);
        p.add(lens);
        // Bipod legs
        [-0.08, 0.08].forEach((x) => {
          const leg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 6)), matDarkSteel);
          leg.position.set(x, -0.09, 0.42);
          leg.rotation.z = x < 0 ? 0.32 : -0.32;
          p.add(leg);
        });
        addLaserBeam(p, 0.07, 1.02, 1.6);
        addMuzzleFlash(p, 1.06, 0.07, 0.14, 0.52);
        break;
      }
      case "weapon_shotgun_pump": {
        built = createDisplayStand(0.42, 0.74);
        const p = built.pivot;
        addBox(p, 0.088, 0.11, 0.42, matDarkSteel, 0, 0.05, 0.02);
        const topBarrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.026, 0.028, 0.64, 10)), matGunmetal);
        topBarrel.rotation.x = Math.PI / 2;
        topBarrel.position.set(0, 0.085, 0.46);
        p.add(topBarrel);
        const magTube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.56, 10)), matDarkSteel);
        magTube.rotation.x = Math.PI / 2;
        magTube.position.set(0, 0.025, 0.42);
        p.add(magTube);
        const pump = addBox(p, 0.095, 0.085, 0.2, matWood, 0, 0.02, 0.34);
        pump.name = "weaponPumpSlide";
        const stock = addBox(p, 0.072, 0.13, 0.36, matWood, 0, 0.0, -0.34);
        stock.rotation.x = 0.16;
        // Side red shell rack
        for (let i = 0; i < 4; i += 1) {
          const shell = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.014, 0.014, 0.075, 8)), matCrimson);
          shell.position.set(0.054, 0.05, -0.06 + i * 0.04);
          p.add(shell);
        }
        addMuzzleFlash(p, 0.8, 0.085, 0.18, 0.42);
        break;
      }
      case "weapon_smg_compact": {
        built = createDisplayStand(0.36, 0.74);
        const p = built.pivot;
        addBox(p, 0.085, 0.14, 0.36, matPolymer, 0, 0.06, 0.02);
        const barrel = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.22, 10)), matGunmetal);
        barrel.rotation.x = Math.PI / 2;
        barrel.position.set(0, 0.07, 0.28);
        p.add(barrel);
        // Drum magazine
        const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.095, 0.095, 0.085, 14)), matDarkSteel);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(0, -0.09, 0.06);
        p.add(drum);
        addBox(p, 0.062, 0.068, 0.1, matOpticCyan, 0, 0.16, 0.04); // reflex optic
        addBox(p, 0.055, 0.045, 0.22, matGunmetal, 0, 0.07, -0.26); // wire stock
        addMuzzleFlash(p, 0.42, 0.07, 0.1, 0.32);
        break;
      }
      case "weapon_rocket_rpg": {
        built = createDisplayStand(0.46, 0.8);
        const p = built.pivot;
        const tube = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.068, 0.074, 1.05, 14)), matOlive);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, 0.06, -0.04);
        tube.castShadow = true;
        p.add(tube);
        // Rocket warhead nose cone peeking out front
        const warhead = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.082, 0.082, 0.24, 12)), matOrange);
        warhead.rotation.x = Math.PI / 2;
        warhead.position.set(0, 0.06, 0.56);
        p.add(warhead);
        const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.082, 0.22, 12)), matOrange);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.06, 0.78);
        p.add(tip);
        addBox(p, 0.055, 0.18, 0.08, matWood, 0, -0.08, 0.14); // front grip
        addBox(p, 0.055, 0.18, 0.08, matWood, 0, -0.08, -0.08); // trigger grip
        addMuzzleFlash(p, -0.62, 0.06, 0.14, 0.42); // rear exhaust flare
        const backFlash = p.getObjectByName("weaponMuzzleFlash");
        if (backFlash) {
          backFlash.rotation.x = -Math.PI / 2;
          backFlash.position.z = -0.78;
        }
        break;
      }
      case "weapon_minigun_stand": {
        built = createDisplayStand(0.52, 0.72);
        const p = built.pivot;
        addBox(p, 0.24, 0.24, 0.36, matDarkSteel, 0, 0.06, -0.08); // housing
        const drum = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 14)), matGold);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(-0.22, 0.02, -0.06);
        p.add(drum);
        // Spinning 6-barrel cluster
        const spinner = new THREE.Group();
        spinner.name = "weaponSpinner";
        spinner.position.set(0, 0.06, 0.12);
        for (let i = 0; i < 6; i += 1) {
          const ang = (i / 6) * Math.PI * 2;
          const br = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.78, 8)), matGunmetal);
          br.rotation.x = Math.PI / 2;
          br.position.set(Math.cos(ang) * 0.065, Math.sin(ang) * 0.065, 0.38);
          br.castShadow = true;
          spinner.add(br);
        }
        const collar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.092, 0.092, 0.06, 14)), matChrome);
        collar.rotation.x = Math.PI / 2;
        collar.position.z = 0.62;
        spinner.add(collar);
        p.add(spinner);
        addMuzzleFlash(p, 0.88, 0.06, 0.18, 0.52);
        break;
      }
      case "weapon_bow_compound": {
        built = createDisplayStand(0.38, 0.74);
        const p = built.pivot;
        // Curved bow arch
        const bow = new THREE.Mesh(
          trackGeo(new THREE.TorusGeometry(0.42, 0.026, 10, 20, Math.PI)),
          matDarkSteel
        );
        bow.rotation.z = -Math.PI / 2;
        bow.position.set(0, 0.08, 0.05);
        bow.castShadow = true;
        p.add(bow);
        // Taut glowing bowstring
        const str = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.008, 0.008, 0.84, 6)), matChrome);
        str.position.set(0, 0.08, 0.05);
        p.add(str);
        // Dual gold cams
        [-0.34, 0.5].forEach((y) => {
          const cam = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 10)), matGold);
          cam.rotation.z = Math.PI / 2;
          cam.position.set(0, y, 0.05);
          p.add(cam);
        });
        // Glowing energy arrow loaded
        const shaft = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6)), matWood);
        shaft.rotation.x = Math.PI / 2;
        shaft.position.set(0, 0.08, 0.3);
        p.add(shaft);
        const tip = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.036, 0.14, 8)), matOpticCyan);
        tip.rotation.x = Math.PI / 2;
        tip.position.set(0, 0.08, 0.72);
        tip.name = "weaponBladeGlow";
        p.add(tip);
        break;
      }
      case "weapon_katana_sword": {
        built = createDisplayStand(0.4, 0.64);
        const p = built.pivot;
        // Curved glossy steel blade
        const blade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.022, 0.068, 0.92)), matChrome);
        blade.position.set(0, 0.16, 0.32);
        blade.rotation.x = -0.14;
        blade.name = "weaponBladeGlow";
        blade.castShadow = true;
        p.add(blade);
        // Gold tsuba guard
        const guard = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 0.028, 12)), matGold);
        guard.rotation.x = Math.PI / 2;
        guard.position.set(0, 0.1, -0.14);
        p.add(guard);
        // Crimson wrapped hilt
        const hilt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.03, 0.028, 0.34, 10)), matCrimson);
        hilt.rotation.x = Math.PI / 2 - 0.14;
        hilt.position.set(0, 0.07, -0.32);
        p.add(hilt);
        break;
      }
      case "weapon_khmer_sword_shield": {
        built = createDisplayStand(0.46, 0.7);
        const p = built.pivot;
        // Gilded Cambodian round warrior shield
        const shield = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.36, 0.38, 0.05, 20)),
          matBronze
        );
        shield.rotation.x = Math.PI / 2;
        shield.position.set(-0.08, 0.06, 0.06);
        shield.castShadow = true;
        p.add(shield);
        const boss = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), matGold);
        boss.position.set(-0.08, 0.06, 0.12);
        p.add(boss);
        const rim = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.36, 0.028, 8, 24)), matGold);
        rim.position.set(-0.08, 0.06, 0.08);
        p.add(rim);
        // Paired gleaming Khmer sword
        const sword = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.028, 0.075, 0.86)), matChrome);
        sword.position.set(0.24, 0.14, 0.08);
        sword.rotation.x = -0.78;
        sword.name = "weaponBladeGlow";
        sword.castShadow = true;
        p.add(sword);
        const hilt = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.24, 8)), matGold);
        hilt.position.set(0.24, -0.22, -0.26);
        hilt.rotation.x = -0.78;
        p.add(hilt);
        break;
      }
      case "weapon_grenade_plasma_rack": {
        built = createDisplayStand(0.4, 0.62);
        const p = built.pivot;
        addBox(p, 0.62, 0.1, 0.38, matOlive, 0, -0.02, 0); // tactical tray
        // Stylized flashbang, smoke canister, glowing signal flare
        const g1 = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.085, 12, 10)), matOlive);
        g1.position.set(-0.18, 0.1, 0);
        p.add(g1);
        const g2 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 12)), matGunmetal);
        g2.position.set(0, 0.14, 0);
        p.add(g2);
        const flare = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.2, 12)), matCrimson);
        flare.position.set(0.18, 0.13, 0);
        p.add(flare);
        const orbMat = trackMat(
          new THREE.MeshStandardMaterial({
            color: 0xfde047,
            emissive: 0xf59e0b,
            emissiveIntensity: 1.8,
            roughness: 0.12,
          })
        );
        const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.062, 12, 10)), orbMat);
        orb.position.set(0.18, 0.26, 0);
        orb.name = "weaponBeaconOrb";
        p.add(orb);
        break;
      }
      default:
        return null;
    }

    built.root.userData.weaponAutoActive = true;
    built.root.userData.weaponType = propType;
    return built.root;
  };

  const updateWeaponProp = (root: THREE.Group, timeSec: number, phaseOffset: number): void => {
    const pivot = root.getObjectByName("weaponPivot");
    if (!pivot) return;

    const autoActive = root.userData.weaponAutoActive !== false;
    const burstUntil = typeof root.userData.weaponFireBurstUntil === "number"
      ? root.userData.weaponFireBurstUntil
      : 0;
    const inBurst = burstUntil > timeSec;
    const active = autoActive || inBurst;
    const t = timeSec + phaseOffset;

    const baseY = typeof pivot.userData.baseY === "number" ? pivot.userData.baseY : 0.78;
    pivot.position.y = baseY + Math.sin(t * 2.1) * 0.035;
    pivot.rotation.y = active ? Math.sin(t * 0.85) * 0.35 : Math.sin(t * 0.4) * 0.12;

    // Periodic automatic demo pulse or instant burst on touch
    const cycle = (t * 1.4) % 1;
    const recoilAmt = inBurst
      ? Math.max(0, Math.sin((burstUntil - timeSec) * 28))
      : autoActive && cycle > 0.84
        ? (cycle - 0.84) / 0.16
        : 0;
    pivot.position.z = -recoilAmt * 0.075;
    pivot.rotation.x = -recoilAmt * 0.09;

    const flash = root.getObjectByName("weaponMuzzleFlash") as THREE.Mesh | undefined;
    if (flash && flash.isMesh) {
      const fMat = flash.material as THREE.MeshBasicMaterial;
      fMat.opacity = recoilAmt > 0.18 ? Math.min(1, recoilAmt * 1.35) : 0;
      const fs = 0.75 + recoilAmt * 0.55;
      flash.scale.set(fs, fs, fs);
    }

    const spinner = root.getObjectByName("weaponSpinner");
    if (spinner) {
      spinner.rotation.z = active ? t * (inBurst ? 24.0 : 12.0) : t * 0.8;
    }

    const pump = root.getObjectByName("weaponPumpSlide");
    if (pump) {
      pump.position.z = 0.34 - recoilAmt * 0.11;
    }

    const laser = root.getObjectByName("weaponLaserBeam");
    if (laser) {
      laser.visible = active;
    }

    const orb = root.getObjectByName("weaponBeaconOrb") as THREE.Mesh | undefined;
    if (orb && orb.isMesh) {
      const oMat = orb.material as THREE.MeshStandardMaterial;
      oMat.emissiveIntensity = active ? 1.2 + Math.abs(Math.sin(t * 9.0)) * 2.2 : 0.35;
    }
  };

  return { createWeaponProp, updateWeaponProp };
}
