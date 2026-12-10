import * as THREE from 'three';
import { mulberry32, pick, RNG } from '../utils/seed';
import { asset } from '../utils/base';

export type ProductShape =
  | 'box' | 'bag' | 'can' | 'bottle' | 'tub' | 'jar' | 'carton' | 'pouch' | 'tray';

export type CatalogProduct = {
  id: string;
  name: string;
  variant?: string;
  brand: string;
  category: string;
  shape: ProductShape;
  dims: [number, number, number];
  atlas: number;
  cell: [number, number];
  sideColor: string;
  topColor: string;
  finish?: string;
  price: number;
  unitPrice?: string;
  weight?: string;
};

export type AtlasDef = {
  file: string;
  size: number;
  cols: number;
  rows: number;
  cell: number;
};

export type Catalog = {
  atlases: AtlasDef[];
  products: CatalogProduct[];
};

export type TagItem = {
  cell: [number, number];
  label: string;
  price: number | string;
  unitPrice?: string;
  kind?: string;
};

export type TagCatalog = {
  file: string;
  size: number;
  cols: number;
  rows: number;
  items: TagItem[];
};

export type ShelfFace = {
  spineX: number;
  z0: number;
  z1: number;
  side: 'west' | 'east';
  shelfYs: number[];
  depth: number;
  heightLimit: number;
  categories: string[];
  label?: string;
};

const CATEGORY_MAP: Record<string, string[]> = {
  Cereal: ['cereal', 'breakfast'],
  Breakfast: ['cereal', 'breakfast'],
  Snacks: ['snacks'],
  Candy: ['candy', 'snacks'],
  Frozen: ['frozen'],
  Dairy: ['dairy'],
  Beer: ['beverages'],
  Wine: ['beverages'],
  Pasta: ['pasta-rice'],
  Rice: ['pasta-rice'],
  Sauces: ['sauces-oils'],
  Canned: ['canned'],
  International: ['international'],
  Baking: ['baking'],
  Household: ['household'],
  Paper: ['paper-goods', 'household'],
  'Personal Care': ['personal-care'],
  Baby: ['baby'],
  Pet: ['pet'],
  Home: ['household'],
  Coffee: ['coffee-tea'],
  Tea: ['coffee-tea'],
  Deli: ['dairy', 'sauces-oils'],
  Meat: ['frozen'],
  Seafood: ['frozen'],
  Bakery: ['baking'],
};

export class ProductSystem {
  catalog: Catalog | null = null;
  tags: TagCatalog | null = null;
  loaded = false;
  usedFallback = false;

  private renderer: THREE.WebGLRenderer;
  private atlases: THREE.Texture[] = [];
  private tagTexture: THREE.Texture | null = null;
  private groups = new Map<string, InstanceGroup>();
  private tagGeoms: THREE.BufferGeometry[] = [];
  private rng: RNG = mulberry32(9191);
  private tagRng: RNG = mulberry32(4242);
  private productCount = 0;
  private tagCount = 0;
  private geoCache = new Map<ProductShape, THREE.BufferGeometry>();

  constructor(renderer: THREE.WebGLRenderer) {
    this.renderer = renderer;
  }

  async load(): Promise<void> {
    const catalog = await this.loadJson<Catalog>(asset('products/catalog.json')) ??
      await this.loadJson<Catalog>('/src/data/catalog.json');
    const tagDef = await this.loadJson<TagCatalog>(asset('products/tags.json')) ??
      await this.loadJson<TagCatalog>('/src/data/tags.json');

    if (catalog && catalog.atlases?.length && catalog.products?.length) {
      try {
        const textures = await Promise.all(catalog.atlases.map((a) => this.loadTexture(a.file)));
        this.catalog = catalog;
        this.atlases = textures;
      } catch (e) {
        console.warn('Product atlases unavailable, using procedural fallback', e);
      }
    }
    if (!this.catalog || !this.atlases.length) {
      await this.buildFallbackCatalog();
    }
    if (tagDef) {
      try {
        this.tags = tagDef;
        this.tagTexture = await this.loadTexture(tagDef.file);
      } catch {
        // fall through
      }
    }
    if (!this.tags || !this.tagTexture) await this.buildFallbackTags();

    this.loaded = true;
  }

  private async loadJson<T>(url: string): Promise<T | null> {
    try {
      const res = await fetch(url, { cache: 'no-cache' });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }

  private async loadTexture(path: string): Promise<THREE.Texture> {
    const tex = await new THREE.TextureLoader().loadAsync(asset(path));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    return tex;
  }

  // ------------------------------------------------------------------ place
  placeGondolaFace(face: ShelfFace): void {
    if (!this.catalog) return;
    const dir = face.side === 'west' ? -1 : 1;
    const frontEdge = face.spineX + dir * 0.58;
    const bayLen = 1.08;
    const nBays = Math.max(1, Math.round((face.z1 - face.z0) / bayLen));
    const actualBay = (face.z1 - face.z0) / nBays;

    for (let shelf = 0; shelf < face.shelfYs.length; shelf++) {
      const y = face.shelfYs[shelf];
      const nextY = shelf < face.shelfYs.length - 1 ? face.shelfYs[shelf + 1] : face.heightLimit;
      const clearance = Math.max(0.16, Math.min(nextY - y - 0.035, 0.48));
      for (let bay = 0; bay < nBays; bay++) {
        const zStart = face.z0 + bay * actualBay + 0.03;
        const zEnd = face.z0 + (bay + 1) * actualBay - 0.03;
        const cat = face.categories[(bay + shelf * 2) % face.categories.length];
        const pool = this.poolFor(cat);
        if (!pool.length) continue;
        const bayRng = mulberry32(1000 + Math.floor(face.spineX * 31) + bay * 77 + shelf * 991 + (face.side === 'west' ? 3 : 57));
        // shelves are mostly full but with the occasional hole
        const fillChance = shelf === face.shelfYs.length - 1 ? 0.72 : 0.94;
        if (bayRng() > fillChance) continue;

        const brands = new Map<string, CatalogProduct[]>();
        for (const p of pool) {
          if (p.dims[1] > clearance) continue;
          if (!brands.has(p.brand)) brands.set(p.brand, []);
          brands.get(p.brand)!.push(p);
        }
        let choices = [...brands.values()].filter((v) => v.length);
        if (!choices.length) continue;
        choices = choices.sort(() => bayRng() - 0.5).slice(0, 2 + Math.floor(bayRng() * 2));

        let z = zStart;
        let guard = 0;
        while (z < zEnd - 0.03 && guard++ < 60) {
          const brandPool = choices[Math.floor(bayRng() * choices.length)];
          const product = brandPool[Math.floor(bayRng() * brandPool.length)];
          const [w, h, d] = product.dims;
          if (w > zEnd - z) {
            if (zEnd - z > 0.06) {
              // a narrow product may still fit
              const small = pool.find((p) => p.dims[0] <= zEnd - z && p.dims[1] <= clearance);
              if (!small) break;
              this.addProduct(small, frontEdge, y, z + (zEnd - z) / 2, dir, bayRng);
              z = zEnd;
              break;
            }
            break;
          }
          this.addProduct(product, frontEdge, y, z + w / 2, dir, bayRng);
          z += w + 0.012 + bayRng() * 0.012;
        }
      }
    }
  }

  /** Explicit product placement, used by fridges, endcaps, displays. */
  addProductAt(product: CatalogProduct, x: number, y: number, z: number, rotationY: number, scale = 1, tint?: string) {    const geom = this.geometry(product.shape);
    const key = `${product.atlas}:${product.shape}`;
    let group = this.groups.get(key);
    if (!group) {
      group = {
        geometry: geom.clone(),
        atlas: product.atlas,
        matrices: [],
        cells: [],
        sides: [],
        tops: [],
      };
      this.groups.set(key, group);
    }
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotationY);
    m.compose(
      new THREE.Vector3(x, y, z),
      q,
      new THREE.Vector3(product.dims[0] * scale, product.dims[1] * scale, product.dims[2] * scale),
    );
    group.matrices.push(m);
    group.cells.push(this.cellOrigin(product));
    const side = new THREE.Color(product.sideColor || '#b7a98c').convertSRGBToLinear();
    const top = new THREE.Color(product.topColor || product.sideColor || '#d7cbb2').convertSRGBToLinear();
    if (tint) {
      const t = new THREE.Color(tint).convertSRGBToLinear();
      side.lerp(t, 0.5);
      top.lerp(t, 0.42);
    }
    group.sides.push([side.r, side.g, side.b]);
    group.tops.push([top.r, top.g, top.b]);
    this.productCount++;
  }

  /** Products that belong to a human-facing category name, e.g. "Cereal". */
  productsFor(category: string): CatalogProduct[] {
    return this.poolFor(category);
  }

  /** Add a shelf price tag at the shelf edge. */
  addTag(x: number, y: number, z: number, rotationY: number, cell?: [number, number], width = 0.24) {
    if (!this.tags) return;
    const cols = this.tags.cols;
    const rows = this.tags.rows;
    const c = cell ?? this.tags.items[Math.floor(this.tagRng() * this.tags.items.length)].cell;
    const h = width * 0.25;
    const geo = new THREE.PlaneGeometry(width, h);
    const uv = geo.attributes.uv;
    const px = 2 / this.tags.size;
    const py = 2 / this.tags.size;
    const u0 = (c[0] + 0.02) / cols + px;
    const v0 = (rows - 1 - c[1] + 0.02) / rows + py;
    const uw = 0.96 / cols - px * 2;
    const vh = 0.96 / rows - py * 2;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, u0 + uv.getX(i) * uw, v0 + uv.getY(i) * vh);
    }
    const m = new THREE.Matrix4().makeRotationY(rotationY);
    m.setPosition(x, y, z);
    geo.applyMatrix4(m);
    this.tagGeoms.push(geo);
    this.tagCount++;
  }

  finalize(scene: THREE.Scene): { products: number; tags: number; meshes: number } {
    let meshes = 0;
    for (const group of this.groups.values()) {
      const count = group.matrices.length;
      if (!count) continue;
      const geom = group.geometry;
      const cellAttr = new THREE.InstancedBufferAttribute(new Float32Array(group.cells.flat()), 2);
      const sideAttr = new THREE.InstancedBufferAttribute(new Float32Array(group.sides.flat()), 3);
      const topAttr = new THREE.InstancedBufferAttribute(new Float32Array(group.tops.flat()), 3);
      geom.setAttribute('aProdCell', cellAttr);
      geom.setAttribute('aProdSide', sideAttr);
      geom.setAttribute('aProdTop', topAttr);
      const mat = this.productMaterial(group.atlas);
      const mesh = new THREE.InstancedMesh(geom, mat, count);
      mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      group.matrices.forEach((m, i) => mesh.setMatrixAt(i, m));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.frustumCulled = true;
      mesh.computeBoundingSphere();
      mesh.name = `products-${group.atlas}-${(geom.userData.shape as string) ?? 'shape'}`;
      scene.add(mesh);
      meshes++;
    }

    if (this.tagGeoms.length && this.tags && this.tagTexture) {
      // group by y strips to keep merged meshes reasonably cullable
      const geos = this.tagGeoms;
      const merged = mergeSimple(geos);
      if (merged) {
        const mesh = new THREE.Mesh(merged, new THREE.MeshStandardMaterial({
          map: this.tagTexture,
          roughness: 0.58,
          metalness: 0.02,
          envMapIntensity: 0.25,
        }));
        mesh.name = 'shelf-tags';
        mesh.frustumCulled = true;
        scene.add(mesh);
        meshes++;
      }
    }

    return { products: this.productCount, tags: this.tagCount, meshes };
  }

  // ---------------------------------------------------------------- helpers
  private addProduct(
    p: CatalogProduct, frontEdge: number, shelfY: number, z: number, dir: number, rng: RNG,
  ) {
    const depth = p.dims[2];
    const x = frontEdge - dir * (depth / 2 + 0.015);
    const yaw = dir < 0 ? -Math.PI / 2 : Math.PI / 2;
    const jitter = (rng() - 0.5) * 0.025;
    this.addProductAt(p, x + (rng() - 0.5) * 0.008, shelfY + 0.002, z + jitter, yaw + (rng() - 0.5) * 0.035);
    // tags are sparse: one every few products, like a real shelf edge
    if (rng() < 0.46) {
      this.addTag(frontEdge + dir * 0.012, shelfY - 0.062, z, dir < 0 ? -Math.PI / 2 : Math.PI / 2);
    }
  }

  private poolFor(category: string): CatalogProduct[] {
    if (!this.catalog) return [];
    const wanted = CATEGORY_MAP[category] ?? [category.toLowerCase()];
    let pool = this.catalog.products.filter((p) => {
      const cat = p.category.toLowerCase().replace(/\s+/g, '-');
      return wanted.some((w) => cat.includes(w) || w.includes(cat.split('-')[0]));
    });
    if (!pool.length) {
      const norm = category.toLowerCase();
      pool = this.catalog.products.filter((p) => p.category.toLowerCase().includes(norm) || norm.includes(p.category.toLowerCase()));
    }
    return pool;
  }

  private cellOrigin(p: CatalogProduct) {
    const atlas = this.catalog!.atlases[p.atlas];
    return [p.cell[0] / atlas.cols, (atlas.rows - 1 - p.cell[1]) / atlas.rows];
  }

  private geometry(shape: ProductShape): THREE.BufferGeometry {
    const cached = this.geoCache.get(shape);
    if (cached) return cached;
    let geo: THREE.BufferGeometry;
    switch (shape) {
      case 'can':
        geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 16, 1, false);
        break;
      case 'tub':
        geo = new THREE.CylinderGeometry(0.45, 0.36, 1, 18, 1, false);
        break;
      case 'jar':
        geo = new THREE.CylinderGeometry(0.42, 0.42, 1, 16, 1, false);
        break;
      case 'bottle': {
        const pts: THREE.Vector2[] = [
          new THREE.Vector2(0.045, 0),
          new THREE.Vector2(0.48, 0.015),
          new THREE.Vector2(0.5, 0.06),
          new THREE.Vector2(0.5, 0.58),
          new THREE.Vector2(0.46, 0.7),
          new THREE.Vector2(0.22, 0.8),
          new THREE.Vector2(0.16, 0.87),
          new THREE.Vector2(0.16, 0.96),
          new THREE.Vector2(0.18, 0.98),
        ];
        geo = new THREE.LatheGeometry(pts, 18);
        // lathe starts at its own base; pull it back so the shared +0.5 shift
        // puts the punt on the shelf instead of floating half a bottle up
        geo.translate(0, -0.5, 0);
        break;
      }
      case 'bag':
      case 'pouch': {
        const b = new THREE.BoxGeometry(1, 1, 1, 6, 8, 1);
        const pos = b.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i);
          const y = pos.getY(i);
          const z = pos.getZ(i);
          const bulge = Math.cos(x * Math.PI) * Math.sin((y + 0.5) * Math.PI) * 0.055;
          pos.setZ(i, z + Math.sign(z) * bulge);
        }
        b.computeVertexNormals();
        geo = b;
        break;
      }
      case 'tray': {
        geo = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1);
        break;
      }
      default:
        geo = new THREE.BoxGeometry(1, 1, 1);
    }
    geo = geo.toNonIndexed();
    geo.translate(0, 0.5, 0);
    geo.computeVertexNormals();
    geo.userData.shape = shape;
    const normals = geo.attributes.normal;
    const masks = new Float32Array(normals.count);
    for (let i = 0; i < normals.count; i++) {
      const nx = normals.getX(i);
      const ny = normals.getY(i);
      const nz = normals.getZ(i);
      let mask = 0;
      if (shape === 'can' || shape === 'bottle' || shape === 'tub' || shape === 'jar') {
        mask = Math.abs(ny) < 0.6 ? 1 : 0;
      } else if (shape === 'tray') {
        mask = ny > 0.6 ? 1 : 0;
      } else {
        mask = Math.abs(nz) > 0.6 ? 1 : 0;
      }
      masks[i] = mask;
      // expose the local normal's up-facing component for lid colouring
    }
    geo.setAttribute('aProdFace', new THREE.BufferAttribute(masks, 1));
    this.geoCache.set(shape, geo);
    return geo;
  }

  private productMaterial(atlasIndex: number): THREE.MeshStandardMaterial {
    const atlas = this.catalog!.atlases[atlasIndex];
    const texture = this.atlases[atlasIndex];
    const cellSize = 1 / atlas.cols;
    const rows = atlas.rows;
    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.52,
      metalness: 0.03,
      envMapIntensity: 0.35,
    });
    mat.onBeforeCompile = (shader: any) => {
      shader.uniforms.uCellSize = { value: cellSize };
      shader.uniforms.uRows = { value: rows };
      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
          attribute vec2 aProdCell;
          attribute vec3 aProdSide;
          attribute vec3 aProdTop;
          attribute float aProdFace;
          uniform float uCellSize;
          varying vec2 vProdUv;
          varying vec3 vProdSide;
          varying vec3 vProdTop;
          varying float vProdFace;
          varying float vProdUp;`,
        )
        .replace(
          '#include <uv_vertex>',
          `#include <uv_vertex>
          vProdUv = aProdCell + uv * uCellSize + vec2(0.0012, 0.0012);
          vProdSide = aProdSide;
          vProdTop = aProdTop;
          vProdFace = aProdFace;
          vProdUp = smoothstep(0.55, 0.75, normal.y);`,
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          varying vec2 vProdUv;
          varying vec3 vProdSide;
          varying vec3 vProdTop;
          varying float vProdFace;
          varying float vProdUp;`,
        )
        .replace(
          '#include <map_fragment>',
          `#ifdef USE_MAP
            vec3 atlasSample = texture2D( map, vProdUv ).rgb;
            vec3 body = mix( vProdSide, vProdTop, vProdUp );
            diffuseColor.rgb *= mix( body, atlasSample, vProdFace );
          #endif`,
        );
    };
    mat.customProgramCacheKey = () => `product-atlas-${atlasIndex}-v2`;
    return mat;
  }

  private async buildFallbackCatalog() {
    await document.fonts.ready.catch(() => {});
    const size = 2048;
    const cols = 4;
    const rows = 4;
    const cell = size / cols;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;

    type P = { name: string; variant: string; brand: string; category: string; shape: ProductShape; color: string; ink: string; dims: [number, number, number]; bg: string };
    const defs: P[] = [
      { name: 'Harvest Oat', variant: 'Maple & Almond', brand: 'Field & Fold', category: 'cereal', shape: 'box', color: '#c79a45', ink: '#2c2418', dims: [0.2, 0.3, 0.075], bg: '#e8d9b4' },
      { name: 'Morning Loops', variant: 'Honey', brand: 'Grainwell', category: 'cereal', shape: 'box', color: '#d9a441', ink: '#3a2716', dims: [0.21, 0.28, 0.07], bg: '#f2e3c7' },
      { name: 'Sea Salt Crisps', variant: 'Kettle Cooked', brand: 'Coastline', category: 'snacks', shape: 'bag', color: '#2c6f83', ink: '#f6f1e4', dims: [0.23, 0.31, 0.09], bg: '#245e70' },
      { name: 'Cocoa Biscuits', variant: 'Dark Chocolate', brand: 'Marlow', category: 'snacks', shape: 'box', color: '#4b2c22', ink: '#f1dfc8', dims: [0.16, 0.24, 0.06], bg: '#43291f' },
      { name: 'Sparkling Water', variant: 'Lime', brand: 'Meridian', category: 'beverages', shape: 'bottle', color: '#4b8b60', ink: '#f7f3e8', dims: [0.085, 0.28, 0.085], bg: '#eef0e3' },
      { name: 'Cold Brew', variant: 'Black', brand: 'Northlight', category: 'coffee-tea', shape: 'bottle', color: '#201915', ink: '#e7dcc8', dims: [0.08, 0.26, 0.08], bg: '#241d18' },
      { name: 'Tomato Passata', variant: 'Rustic', brand: 'Casa Verde', category: 'canned', shape: 'jar', color: '#9e2f25', ink: '#f8ecd9', dims: [0.09, 0.16, 0.09], bg: '#8e2a21' },
      { name: 'Penne Rigate', variant: 'Bronze Cut', brand: 'Casa Verde', category: 'pasta-rice', shape: 'bag', color: '#c89a4c', ink: '#2d2114', dims: [0.14, 0.24, 0.07], bg: '#e7d4ac' },
      { name: 'Olive Oil', variant: 'First Harvest', brand: 'Casa Verde', category: 'sauces-oils', shape: 'bottle', color: '#5b6c2d', ink: '#f4edd9', dims: [0.075, 0.3, 0.075], bg: '#55652c' },
      { name: 'Plain Yoghurt', variant: 'Greek Style', brand: 'Meadowbank', category: 'dairy', shape: 'tub', color: '#e7eef0', ink: '#20505a', dims: [0.11, 0.12, 0.11], bg: '#f4f5ef' },
      { name: 'Whole Milk', variant: 'Grass Fed', brand: 'Meadowbank', category: 'dairy', shape: 'carton', color: '#dfe8e5', ink: '#174d59', dims: [0.095, 0.24, 0.095], bg: '#f2f4ee' },
      { name: 'Garden Peas', variant: 'Petite', brand: 'Green Acre', category: 'frozen', shape: 'bag', color: '#5e8b4e', ink: '#f5f0df', dims: [0.18, 0.24, 0.07], bg: '#5b8449' },
      { name: 'Dish Soap', variant: 'Lemon Verbena', brand: 'Hearth', category: 'household', shape: 'bottle', color: '#d7a234', ink: '#3a2b12', dims: [0.07, 0.22, 0.07], bg: '#e9c25f' },
      { name: 'Toothpaste', variant: 'Peppermint', brand: 'Fenwick', category: 'personal-care', shape: 'box', color: '#2f7d8a', ink: '#f5f3e8', dims: [0.075, 0.19, 0.04], bg: '#eef0e8' },
      { name: 'Chicken Dinner', variant: 'Grain Free', brand: 'Bramble', category: 'pet', shape: 'can', color: '#486d43', ink: '#f3ead8', dims: [0.085, 0.11, 0.085], bg: '#e7ddc8' },
      { name: 'Hazelnut Spread', variant: 'Classic', brand: 'Marlow', category: 'international', shape: 'jar', color: '#5c3a24', ink: '#f2e2c8', dims: [0.085, 0.13, 0.085], bg: '#55351f' },
    ];

    const cellW = 512;
    const cellH = 512;
    const shapes = defs.map((d) => d.shape);
    for (let i = 0; i < defs.length; i++) {
      const p = defs[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = col * cellW;
      const y = row * cellH;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, cellW, cellH);
      ctx.clip();
      ctx.fillStyle = p.bg;
      ctx.fillRect(x, y, cellW, cellH);

      // subtle paper grain
      for (let s = 0; s < 1100; s++) {
        ctx.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.035})`;
        ctx.fillRect(x + Math.random() * cellW, y + Math.random() * cellH, 1.5, 1.5);
      }

      // brand
      ctx.fillStyle = p.ink;
      ctx.font = '600 25px Inter';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.letterSpacing = '6px';
      ctx.fillText(p.brand.toUpperCase(), x + 44, y + 68);
      ctx.letterSpacing = '0px';
      ctx.strokeStyle = p.ink;
      ctx.globalAlpha = 0.4;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(x + 44, y + 90);
      ctx.lineTo(x + 468, y + 90);
      ctx.stroke();
      ctx.globalAlpha = 1;

      // big display name
      ctx.fillStyle = p.ink;
      const nameSize = p.name.length > 12 ? 56 : 66;
      ctx.font = `500 ${nameSize}px Fraunces`;
      ctx.textBaseline = 'top';
      wrapText(ctx, p.name, x + 42, y + 130, 428, nameSize * 0.92);
      ctx.font = '400 24px Fraunces';
      ctx.globalAlpha = 0.8;
      ctx.fillText(p.variant, x + 44, y + 278);
      ctx.globalAlpha = 1;

      // illustration zone
      const cx = x + 350;
      const cy = y + 355;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.globalAlpha = 0.92;
      if (p.category === 'cereal' || p.category === 'baking' || p.category === 'pasta-rice') {
        // wheat sheaf
        ctx.strokeStyle = p.ink;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, 90);
        ctx.quadraticCurveTo(-10, 0, 0, -80);
        ctx.stroke();
        for (let k = 0; k < 7; k++) {
          const yy = -70 + k * 20;
          ctx.beginPath();
          ctx.ellipse(-16, yy, 10, 18, -0.6, 0, Math.PI * 2);
          ctx.fillStyle = p.ink;
          ctx.fill();
          ctx.beginPath();
          ctx.ellipse(16, yy + 5, 10, 18, 0.6, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (p.category === 'beverages' || p.category === 'coffee-tea' || p.category === 'sauces-oils') {
        // sun / cup
        ctx.fillStyle = p.ink;
        ctx.beginPath();
        ctx.arc(0, -20, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.beginPath();
        ctx.arc(18, -38, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      } else if (p.category === 'dairy' || p.category === 'frozen') {
        // leaf/bowl
        ctx.fillStyle = p.ink;
        ctx.beginPath();
        ctx.ellipse(0, 0, 58, 38, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = p.bg;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-34, 0);
        ctx.lineTo(34, 0);
        ctx.stroke();
      } else {
        ctx.fillStyle = p.ink;
        ctx.beginPath();
        ctx.arc(0, 0, 62, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p.bg;
        ctx.font = 'italic 76px Fraunces';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.name.charAt(0), 0, 2);
      }
      ctx.restore();

      // weight & claims
      ctx.fillStyle = p.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = '500 22px Inter';
      ctx.fillText('NET WT 12 OZ (340g)', x + 44, y + 454);
      ctx.font = '600 14px Inter';
      ctx.globalAlpha = 0.8;
      ctx.fillText('ORGANIC · NON GMO · FAMILY OWNED', x + 44, y + 480);
      ctx.globalAlpha = 1;

      // barcode
      const bx = x + 378;
      const by = y + 424;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx - 10, by - 8, 104, 48);
      const brng = mulberry32(100 + i);
      let bxx = bx;
      for (let k = 0; k < 34; k++) {
        const w = 1 + Math.floor(brng() * 3);
        ctx.fillStyle = '#151515';
        ctx.fillRect(bxx, by, w, 30);
        bxx += w + 1 + Math.floor(brng() * 2);
        if (bxx > x + 470) break;
      }

      // bottom brand rules
      ctx.strokeStyle = p.ink;
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 44, y + 414);
      ctx.lineTo(x + 300, y + 414);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.restore();
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.atlases = [texture];
    this.catalog = {
      atlases: [{ file: 'fallback', size, cols, rows, cell }],
      products: defs.map((p, i) => ({
        id: `fallback-${i}`,
        name: p.name,
        variant: p.variant,
        brand: p.brand,
        category: p.category,
        shape: p.shape,
        dims: p.dims,
        atlas: 0,
        cell: [i % cols, Math.floor(i / cols)],
        sideColor: p.color,
        topColor: p.color,
        price: 3.49 + (i % 7) * 1.1,
        weight: 'NET WT 12 OZ (340g)',
        finish: 'matte',
      })),
    };
    this.usedFallback = true;
    void shapes;
  }

  private async buildFallbackTags() {
    const size = 2048;
    const cols = 8;
    const rows = 16;
    const cw = 256;
    const ch = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    await document.fonts.ready.catch(() => {});
    const names = ['Harvest Oat 18 oz', 'Sea Salt Crisps', 'Penne Rigate', 'Olive Oil 500ml', 'Whole Milk', 'Greek Yoghurt', 'Cold Brew', 'Dish Soap', 'Toothpaste', 'Chicken Dinner', 'Hazelnut Spread', 'Garden Peas', 'Tomato Passata', 'Sparkling Lime', 'Morning Loops', 'Cocoa Biscuits'];
    const items: TagItem[] = [];
    const rng = mulberry32(188);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw;
        const y = r * ch;
        const sale = rng() < 0.16;
        const member = !sale && rng() < 0.12;
        ctx.fillStyle = sale ? '#f4d269' : '#f8f5ec';
        ctx.fillRect(x, y, cw, ch);
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(x, y + ch - 3, cw, 3);
        ctx.strokeStyle = 'rgba(20,20,20,0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
        if (sale || member) {
          ctx.fillStyle = sale ? '#9e2d1f' : '#10382c';
          ctx.fillRect(x, y, 68, ch);
          ctx.fillStyle = '#f8f5ec';
          ctx.save();
          ctx.translate(x + 34, y + ch / 2);
          ctx.rotate(-Math.PI / 2);
          ctx.font = '700 17px Inter';
          ctx.textAlign = 'center';
          ctx.fillText(sale ? 'SALE' : 'MEMBER', 0, 6);
          ctx.restore();
        }
        const tx = x + (sale || member ? 78 : 14);
        ctx.fillStyle = '#171717';
        ctx.font = '600 12px Inter';
        ctx.textAlign = 'left';
        ctx.fillText(rng() < 0.5 ? 'MERIDIAN SELECT' : 'EVERYDAY', tx, y + 20);
        ctx.font = '500 12px Inter';
        ctx.globalAlpha = 0.75;
        ctx.fillText(names[Math.floor(rng() * names.length)], tx, y + 38);
        ctx.globalAlpha = 1;
        const price = (1.5 + Math.floor(rng() * 90) / 10).toFixed(2);
        ctx.font = '700 38px Inter';
        ctx.fillText(`$${price}`, tx, y + 78);
        ctx.font = '500 11px Inter';
        ctx.globalAlpha = 0.6;
        ctx.fillText(`$${(Number(price) / 12).toFixed(2)} / oz  ·  ${rng() < 0.5 ? '2 for $' + (Number(price) * 1.8).toFixed(2) : 'every day'}` , tx, y + 98);
        ctx.globalAlpha = 1;
        // tiny barcode
        let bx = x + cw - 62;
        const brng = mulberry32(r * 33 + c);
        for (let k = 0; k < 20; k++) {
          ctx.fillStyle = '#161616';
          const ww = 1 + Math.floor(brng() * 2);
          ctx.fillRect(bx, y + 88, ww, 22);
          bx += ww + 1;
        }
        items.push({ cell: [c, r], label: names[c % names.length], price: Number(price), kind: sale ? 'sale' : member ? 'member' : 'regular' });
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    this.tagTexture = tex;
    this.tags = { file: 'fallback', size, cols, rows, items };
  }
}

type InstanceGroup = {
  geometry: THREE.BufferGeometry;
  atlas: number;
  matrices: THREE.Matrix4[];
  cells: number[][];
  sides: number[][];
  tops: number[][];
};

function wrapText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lineHeight: number) {
  const words = text.split(' ');
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(line, x, y);
      line = word;
      y += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, y);
}

function mergeSimple(geos: THREE.BufferGeometry[]): THREE.BufferGeometry | null {
  // tags are tiny quads; concatenate position/normal/uv manually to avoid
  // pulling in extra dependencies and to keep attribute sets identical
  let vertexCount = 0;
  let indexCount = 0;
  for (const g of geos) {
    vertexCount += g.attributes.position.count;
    indexCount += g.index ? g.index.count : g.attributes.position.count;
  }
  const position = new Float32Array(vertexCount * 3);
  const normal = new Float32Array(vertexCount * 3);
  const uv = new Float32Array(vertexCount * 2);
  const index = new Uint32Array(indexCount);
  let vo = 0;
  let io = 0;
  for (const g of geos) {
    const p = g.attributes.position;
    const n = g.attributes.normal;
    const u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) {
      position[(vo + i) * 3] = p.getX(i);
      position[(vo + i) * 3 + 1] = p.getY(i);
      position[(vo + i) * 3 + 2] = p.getZ(i);
      normal[(vo + i) * 3] = n.getX(i);
      normal[(vo + i) * 3 + 1] = n.getY(i);
      normal[(vo + i) * 3 + 2] = n.getZ(i);
      uv[(vo + i) * 2] = u.getX(i);
      uv[(vo + i) * 2 + 1] = u.getY(i);
    }
    const gi = g.index!;
    for (let i = 0; i < gi.count; i++) index[io + i] = gi.getX(i) + vo;
    vo += p.count;
    io += gi.count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(position, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  merged.setIndex(new THREE.BufferAttribute(index, 1));
  merged.computeBoundingSphere();
  return merged;
}
