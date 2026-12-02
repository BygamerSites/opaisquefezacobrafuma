import * as THREE from 'three'
import { RAPIER, type Physics } from '../engine/physics'
import { CONFIG } from './config'
import type { DroneRoute } from './world'

type Aircraft = { root: THREE.Group; body: RAPIER.RigidBody; route: DroneRoute; angle: number; hp: number; dead: boolean; prop: THREE.Object3D }

/** Low-poly hostile aircraft patrol the valley; they can be hit by the player's aimed shots. */
export class Drones {
  readonly group = new THREE.Group()
  private aircraft: Aircraft[] = []

  constructor(physics: Physics, routes: DroneRoute[]) {
    const olive = new THREE.MeshStandardMaterial({ color: '#59614b', roughness: .8, flatShading: true })
    const dark = new THREE.MeshStandardMaterial({ color: '#343a34', roughness: .75, flatShading: true })
    const glass = new THREE.MeshStandardMaterial({ color: '#9bafaa', metalness: .25, roughness: .35 })
    for (const route of routes) {
      const root = new THREE.Group()
      const fuselage = new THREE.Mesh(new THREE.CylinderGeometry(.25, .32, 2.3, 7), olive)
      fuselage.rotation.x = Math.PI / 2
      const nose = new THREE.Mesh(new THREE.ConeGeometry(.25, .7, 7), dark); nose.rotation.x = -Math.PI / 2; nose.position.z = -1.42
      const wing = new THREE.Mesh(new THREE.BoxGeometry(3.6, .12, .72), olive); wing.position.z = .05
      const rearWing = new THREE.Mesh(new THREE.BoxGeometry(1.35, .1, .4), olive); rearWing.position.z = 1.04; rearWing.position.y = .3
      const tail = new THREE.Mesh(new THREE.BoxGeometry(.12, .55, .42), olive); tail.position.set(0, .4, 1.02)
      const cockpit = new THREE.Mesh(new THREE.SphereGeometry(.26, 8, 6), glass); cockpit.position.set(0, .3, -.3); cockpit.scale.set(.8, .55, 1.35)
      const prop = new THREE.Group(); prop.position.z = -1.78
      for (let i = 0; i < 3; i++) { const blade = new THREE.Mesh(new THREE.BoxGeometry(.11, .9, .06), dark); blade.rotation.z = i * Math.PI / 3; prop.add(blade) }
      root.add(fuselage, nose, wing, rearWing, tail, cockpit, prop)
      for (const mesh of root.children) (mesh as THREE.Mesh).castShadow = true
      root.position.copy(this.pointOn(route, route.phase)); this.group.add(root)
      const rb = physics.addKinematic(root, RAPIER.ColliderDesc.ball(CONFIG.drones.radius * .8))
      this.aircraft.push({ root, body: rb, route, angle: route.phase, hp: 2, dead: false, prop })
    }
  }

  private pointOn(route: DroneRoute, angle: number): THREE.Vector3 {
    return new THREE.Vector3(route.center.x + Math.cos(angle) * route.radius, route.center.y + Math.sin(angle * 2) * .35, route.center.z + Math.sin(angle) * route.radius)
  }

  step(dt: number, rage: boolean): void {
    const speed = rage ? CONFIG.drones.rageSpeed : CONFIG.drones.speed
    for (const p of this.aircraft) {
      if (p.dead) continue
      p.angle += speed / p.route.radius * dt * p.route.dir
      p.body.setNextKinematicTranslation(this.pointOn(p.route, p.angle))
    }
  }

  /** Hit the nearest aircraft within a generous low-poly target radius. */
  shoot(origin: THREE.Vector3, direction: THREE.Vector3): boolean {
    let selected: Aircraft | undefined, nearest = 85
    for (const p of this.aircraft) {
      if (p.dead) continue
      const target = p.root.position.clone().add(new THREE.Vector3(0, .1, 0))
      const delta = target.clone().sub(origin)
      const along = delta.dot(direction)
      if (along < 0 || along > nearest) continue
      const miss = origin.clone().addScaledVector(direction, along).distanceTo(target)
      if (miss < 2.2) { nearest = along; selected = p }
    }
    if (!selected) return false
    selected.hp -= 1
    if (selected.hp <= 0) { selected.dead = true; selected.root.visible = false }
    return true
  }

  hits(player: THREE.Vector3, playerRadius: number): THREE.Vector3[] {
    const reach = CONFIG.drones.radius + playerRadius + .05, out: THREE.Vector3[] = []
    for (const p of this.aircraft) {
      if (p.dead) continue
      const t = p.body.translation(), point = new THREE.Vector3(t.x, t.y, t.z)
      const dy = THREE.MathUtils.clamp(point.y, player.y - CONFIG.player.halfHeight, player.y + CONFIG.player.halfHeight)
      if (point.distanceTo(new THREE.Vector3(player.x, dy, player.z)) < reach) out.push(point)
    }
    return out
  }

  animate(frameSeconds: number, _rage: boolean): void {
    for (const p of this.aircraft) {
      if (p.dead) continue
      p.prop.rotation.z += frameSeconds * 35
      const next = this.pointOn(p.route, p.angle + p.route.dir * .02)
      p.root.rotation.set(Math.atan2(next.y - p.root.position.y, Math.hypot(next.x - p.root.position.x, next.z - p.root.position.z)), Math.atan2(-(next.x - p.root.position.x), -(next.z - p.root.position.z)), 0)
    }
  }
}
