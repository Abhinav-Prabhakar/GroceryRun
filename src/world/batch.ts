import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

type Group = {
  material: THREE.Material;
  geos: THREE.BufferGeometry[];
};

/**
 * Merges small static primitives by material into a few meshes. Each zone owns
 * a Batcher so the merged meshes keep useful bounding volumes for frustum
 * culling. Colours are stored as vertex colours where the material supports it.
 */
export class Batcher {
  private groups = new Map<string, Group>();
  private matIds = new Map<THREE.Material, string>();
  private nextId = 0;
  triangles = 0;

  private groupFor(material: THREE.Material): Group {
    let id = this.matIds.get(material);
    if (!id) {
      id = `m${this.nextId++}`;
      this.matIds.set(material, id);
    }
    let group = this.groups.get(id);
    if (!group) {
      // build() clears the group map; allow a batcher to be reused afterwards
      group = { material, geos: [] };
      this.groups.set(id, group);
    }
    return group;
  }

  add(geometry: THREE.BufferGeometry, material: THREE.Material, matrix?: THREE.Matrix4, color?: THREE.ColorRepresentation) {
    const g = geometry;
    if (matrix) g.applyMatrix4(matrix);
    if (material instanceof THREE.MeshStandardMaterial && material.vertexColors) {
      const count = g.attributes.position.count;
      const arr = new Float32Array(count * 3);
      const c = new THREE.Color(color ?? 0xffffff);
      // linear-space vertex colours are expected by three
      const srgb = c.clone().convertSRGBToLinear();
      for (let i = 0; i < count; i++) {
        arr[i * 3] = srgb.r;
        arr[i * 3 + 1] = srgb.g;
        arr[i * 3 + 2] = srgb.b;
      }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
    }
    const group = this.groupFor(material);
    group.geos.push(g);
    const indexCount = g.index ? g.index.count : g.attributes.position.count;
    this.triangles += indexCount / 3;
  }

  box(
    material: THREE.Material,
    x: number, y: number, z: number,
    sx: number, sy: number, sz: number,
    ry = 0,
    color?: THREE.ColorRepresentation,
  ) {
    const geo = new THREE.BoxGeometry(sx, sy, sz);
    const m = new THREE.Matrix4().makeRotationY(ry);
    m.setPosition(x, y, z);
    this.add(geo, material, m, color);
  }

  /** Vertical box facing the given y-rotation, anchored from the floor. */
  boxUp(
    material: THREE.Material,
    x: number, z: number, sx: number, sz: number, h: number,
    ry = 0, color?: THREE.ColorRepresentation,
  ) {
    this.box(material, x, h / 2, z, sx, h, sz, ry, color);
  }

  cylinder(
    material: THREE.Material,
    x: number, y: number, z: number,
    radiusTop: number, radiusBottom: number, h: number,
    segments = 12,
    color?: THREE.ColorRepresentation,
    ry = 0,
    openEnded = false,
  ) {
    const geo = new THREE.CylinderGeometry(radiusTop, radiusBottom, h, segments, 1, openEnded);
    const m = new THREE.Matrix4().makeRotationY(ry);
    m.setPosition(x, y, z);
    this.add(geo, material, m, color);
  }

  plane(
    material: THREE.Material,
    x: number, y: number, z: number,
    w: number, h: number,
    rx = 0, ry = 0, rz = 0,
    color?: THREE.ColorRepresentation,
    doubleSide = false,
  ) {
    const geo = new THREE.PlaneGeometry(w, h);
    const e = new THREE.Euler(rx, ry, rz);
    const m = new THREE.Matrix4().makeRotationFromEuler(e);
    m.setPosition(x, y, z);
    this.add(geo, material, m, color);
    if (doubleSide) {
      const geo2 = new THREE.PlaneGeometry(w, h);
      const m2 = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry + Math.PI, rz));
      m2.setPosition(x, y, z);
      this.add(geo2, material, m2, color);
    }
  }

  /** Build all merged meshes under parent. Returns the meshes. */
  build(parent: THREE.Object3D, name = 'batch'): THREE.Mesh[] {
    const meshes: THREE.Mesh[] = [];
    let i = 0;
    for (const group of this.groups.values()) {
      if (!group.geos.length) continue;
      const merged = mergeGeometries(group.geos, false);
      for (const g of group.geos) g.dispose();
      if (!merged) {
        console.warn('Batcher: failed to merge group', group.material.name);
        continue;
      }
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, group.material);
      mesh.name = `${name}-${i++}`;
      mesh.matrixAutoUpdate = false;
      mesh.frustumCulled = true;
      parent.add(mesh);
      meshes.push(mesh);
    }
    this.groups.clear();
    return meshes;
  }
}
