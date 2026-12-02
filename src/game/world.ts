import * as THREE from 'three'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { Physics } from '../engine/physics'
import { RAPIER } from '../engine/physics'

export type MovingPlatform = { mesh: THREE.Mesh; body: RAPIER.RigidBody; from: THREE.Vector3; to: THREE.Vector3; period: number; phase: number; delta: THREE.Vector3; half: THREE.Vector3 }
export type DroneRoute = { center: THREE.Vector3; radius: number; phase: number; dir: 1 | -1 }
// Legacy level-planning fixture retained for the existing unit test; it is not rendered in-game.
export const ISLANDS = [{ x: 0, z: 0, top: 0, r: 7 }, { x: 15, z: 3, top: 1.5, r: 4 }, { x: 24, z: -8, top: 3.2, r: 3.5 }]

export const PALETTE = {
  skyTop: new THREE.Color('#647482'), horizon: new THREE.Color('#b5a88f'), grass: new THREE.Color('#697451'),
  grassDark: new THREE.Color('#434d39'), rock: new THREE.Color('#827763'), rockDark: new THREE.Color('#494943'),
  stone: new THREE.Color('#b6a582'), leaf: [new THREE.Color('#46523a'), new THREE.Color('#5d6241'), new THREE.Color('#77734b')],
  trunk: new THREE.Color('#524636'), crystal: new THREE.Color('#e6c568'),
}

export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
}

export function planStones(a: { x: number; z: number; top: number; r: number }, b: { x: number; z: number; top: number; r: number }): { x: number; z: number; top: number }[] {
  const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), gap = d - a.r - b.r, dy = b.top - a.top
  let n = 0; while ((gap - n * 1.8) / (n + 1) > 2.3 || Math.abs(dy) / (n + 1) > 1.05) n++
  const g = (gap - n * 1.8) / (n + 1), out: { x: number; z: number; top: number }[] = []
  for (let i = 1; i <= n; i++) { const along = a.r + g * i + 1.8 * (i - 0.5); out.push({ x: a.x + dx / d * along, z: a.z + dz / d * along, top: a.top + dy * i / (n + 1) }) }
  return out
}

export class World {
  readonly scene = new THREE.Scene()
  readonly sun: THREE.DirectionalLight
  readonly spawn = new THREE.Vector3(0, 1.2, 20)
  readonly coreSpots: THREE.Vector3[] = []
  readonly droneRoutes: DroneRoute[] = []
  readonly movers: MovingPlatform[] = []
  readonly aircraft = new THREE.Group()

  constructor(private readonly physics: Physics, shadowMapSize: number, p47Model?: GLTF) {
    this.scene.background = PALETTE.horizon.clone()
    this.scene.fog = new THREE.Fog(PALETTE.horizon, 45, 145)
    this.scene.add(this.makeSky(), new THREE.HemisphereLight('#d0d6d4', '#454237', 1.15))
    this.sun = new THREE.DirectionalLight('#f3e5c7', 2.1)
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(shadowMapSize, shadowMapSize)
    Object.assign(this.sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 160 })
    this.sun.shadow.bias = -0.0004; this.sun.shadow.normalBias = 0.03
    this.scene.add(this.sun, this.sun.target)

    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180, 32, 32), new THREE.MeshStandardMaterial({ color: '#77765e', roughness: 1, flatShading: true }))
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.5; ground.receiveShadow = true; this.scene.add(ground)
    this.physics.addStaticBox(new THREE.Vector3(0, -0.8, 0), new THREE.Vector3(90, 0.3, 90))
    this.makeTerrainDetails()
    this.makeRuins()
    this.makeObjectives()
    this.makeRoads()
    this.makeAircraft(p47Model)
    this.droneRoutes.push(
      { center: new THREE.Vector3(-17, 3.5, -14), radius: 6, phase: 0, dir: 1 },
      { center: new THREE.Vector3(18, 4, 4), radius: 7, phase: 2.2, dir: -1 },
      { center: new THREE.Vector3(2, 5, -28), radius: 8, phase: 1.1, dir: 1 },
    )
  }

  update(_dt: number, focus: THREE.Vector3): void { this.sun.position.set(focus.x + 18, focus.y + 34, focus.z + 12); this.sun.target.position.copy(focus) }
  stepMovers(_elapsed: number): void {}

  private makeAircraft(model?: GLTF): void {
    this.aircraft.position.set(4, 0.25, 21)
    this.aircraft.rotation.y = 0
    if (model) {
      const body = model.scene.clone(true)
      body.traverse(o => { if ((o as THREE.Mesh).isMesh) { (o as THREE.Mesh).castShadow = true; (o as THREE.Mesh).receiveShadow = true } })
      const bounds = new THREE.Box3().setFromObject(body)
      const size = bounds.getSize(new THREE.Vector3())
      const fit = 7 / Math.max(size.x, size.z)
      body.scale.setScalar(fit)
      body.position.set(-(bounds.min.x + bounds.max.x) * 0.5 * fit, -bounds.min.y * fit, -(bounds.min.z + bounds.max.z) * 0.5 * fit)
      this.aircraft.add(body)
    } else {
      const mat = new THREE.MeshStandardMaterial({ color: '#55614a', roughness: 0.72, flatShading: true })
      const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 3.8, 4, 8), mat)
      fuselage.rotation.x = Math.PI / 2
      const wing = new THREE.Mesh(new THREE.BoxGeometry(6, 0.18, 1.05), mat)
      const tail = new THREE.Mesh(new THREE.BoxGeometry(2, 0.13, 0.65), mat); tail.position.z = 2.2
      for (const m of [fuselage, wing, tail]) { m.castShadow = true; this.aircraft.add(m) }
    }
    this.scene.add(this.aircraft)
  }

  private makeObjectives(): void {
    const spots = [[-20, -15], [16, -19], [28, 12], [-30, 18], [0, -34], [4, 26]]
    const mat = new THREE.MeshStandardMaterial({ color: '#d1ad57', emissive: '#563f13', emissiveIntensity: 0.35, roughness: 0.76 })
    for (const [i, [x, z]] of spots.entries()) {
      this.coreSpots.push(new THREE.Vector3(x, 1.05, z))
      const crate = new THREE.Group()
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.62, 0.66), mat); box.position.y = 0.35; box.castShadow = true
      const lid = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.08, 0.7), new THREE.MeshStandardMaterial({ color: '#34392d', roughness: 0.85 })); lid.position.y = 0.69
      const cross = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 0.72), new THREE.MeshStandardMaterial({ color: '#e4d5aa' })); cross.position.y = 0.75
      crate.add(box, lid, cross); crate.position.set(x, 0, z); crate.rotation.y = i * 0.64; this.scene.add(crate)
    }
  }

  private makeRuins(): void {
    const stone = new THREE.MeshStandardMaterial({ color: '#777365', roughness: 1, flatShading: true })
    const plaster = new THREE.MeshStandardMaterial({ color: '#a79a7f', roughness: 0.95, flatShading: true })
    const timber = new THREE.MeshStandardMaterial({ color: '#473f32', roughness: 0.95 })
    const buildings = [
      { x: -12, z: -8, w: 9, d: 7, h: 5 }, { x: 15, z: -8, w: 8, d: 9, h: 5.6 },
      { x: 27, z: -23, w: 10, d: 8, h: 6 }, { x: -27, z: 9, w: 11, d: 9, h: 5.2 },
      { x: 5, z: 19, w: 8, d: 6, h: 4.8 }, { x: -4, z: -29, w: 10, d: 7, h: 5.5 },
    ]
    for (const [i, b] of buildings.entries()) {
      const group = new THREE.Group(); group.position.set(b.x, 0, b.z)
      const wall = (x: number, z: number, w: number, d: number, h: number, material = i % 2 ? stone : plaster) => {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material); mesh.position.set(x, h / 2, z); mesh.castShadow = true; mesh.receiveShadow = true; group.add(mesh)
        this.physics.addStaticBox(new THREE.Vector3(b.x + x, h / 2, b.z + z), new THREE.Vector3(w / 2, h / 2, d / 2))
      }
      // Broken perimeter walls create playable doorways and waist-high cover.
      wall(-b.w * .42, 0, b.w * .16, b.h, b.h); wall(b.w * .42, 0, b.w * .16, b.h, b.h)
      wall(0, -b.d * .42, b.w * .68, b.d * .16, b.h); wall(0, b.d * .42, b.w * .68, b.d * .16, b.h)
      wall(-b.w * .16, 0, b.w * .25, b.d * .22, 1.1, stone)
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(b.w * .5, .65, b.d * .4), timber); lintel.position.set(b.w * .05, b.h - .35, 0); lintel.rotation.z = (i % 2 ? 1 : -1) * .08; lintel.castShadow = true; group.add(lintel)
      this.scene.add(group)
    }
    // Sandbag emplacements and scattered timber cover.
    for (const [x, z, yaw] of [[-2, 7, 0], [23, 4, .5], [-20, 25, -.4], [7, -20, 1.2]] as number[][]) {
      const row = new THREE.Group(); row.position.set(x, 0, z); row.rotation.y = yaw
      for (let i = 0; i < 5; i++) { const bag = new THREE.Mesh(new THREE.BoxGeometry(1.05, .42, .5), new THREE.MeshStandardMaterial({ color: i % 2 ? '#99906f' : '#b0a580', roughness: 1 })); bag.position.set((i - 2) * .82, .22, 0); bag.rotation.y = (i % 2) * .04; bag.castShadow = true; row.add(bag) }
      this.scene.add(row)
    }
  }

  private makeRoads(): void {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 130), new THREE.MeshStandardMaterial({ color: '#59574b', roughness: 1 }))
    road.rotation.x = -Math.PI / 2; road.position.set(0, -.47, -3); this.scene.add(road)
    const stripeMat = new THREE.MeshStandardMaterial({ color: '#c2ad76', roughness: 1 })
    for (let z = -60; z < 58; z += 8) { const dash = new THREE.Mesh(new THREE.BoxGeometry(.12, .02, 3), stripeMat); dash.position.set(0, -.44, z); this.scene.add(dash) }
    const runway = new THREE.Mesh(new THREE.PlaneGeometry(18, 48), new THREE.MeshStandardMaterial({ color: '#55574e', roughness: 1 })); runway.rotation.x = -Math.PI / 2; runway.position.set(48, -.46, -31); this.scene.add(runway)
  }

  private makeTerrainDetails(): void {
    const random = rng(1942)
    const trunk = new THREE.MeshStandardMaterial({ color: PALETTE.trunk, roughness: 1 })
    const leaves = PALETTE.leaf.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }))
    for (let i = 0; i < 110; i++) {
      const x = random() * 150 - 75, z = random() * 150 - 75
      if (Math.hypot(x, z - 2) < 13 || (Math.abs(x) < 10 && z < 5 && z > -55)) continue
      const tree = new THREE.Group(); tree.position.set(x, 0, z); const s = .7 + random() * .8; tree.scale.setScalar(s)
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(.12, .24, 2.1, 6), trunk); stem.position.y = 1.05; stem.castShadow = true; tree.add(stem)
      for (let n = 0; n < 3; n++) { const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(.85 - n * .12, 0), leaves[Math.floor(random() * leaves.length)]); crown.position.set((random() - .5) * .3, 2 + n * .45, (random() - .5) * .3); crown.castShadow = true; tree.add(crown) }
      this.scene.add(tree)
    }
  }

  private makeSky(): THREE.Mesh {
    const mat = new THREE.MeshBasicMaterial({ color: '#85909a', side: THREE.BackSide, fog: false })
    const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), mat); sky.renderOrder = -1; return sky
  }
}
