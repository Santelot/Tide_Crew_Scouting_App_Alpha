import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  Input,
  ViewChild,
  inject,
} from '@angular/core';
import * as THREE from 'three';

@Component({
  selector: 'app-globe',
  standalone: true,
  templateUrl: './globe.component.html',
  styleUrls: ['./globe.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobeComponent implements AfterViewInit {
  @ViewChild('canvasHost', { static: true }) canvasHost!: ElementRef<HTMLDivElement>;
  private destroyRef = inject(DestroyRef);

  // ---------- Defaults (tune here once; usage needs NO inputs) ----------
  @Input() landMaskUrl = 'assets/images/landmask-2048.png';   // equirectangular BW: white=land, black=ocean
  @Input() pointCount = 30_000;
  @Input() dotSize = 0.045;
  @Input() dotBrightness = 2;                        // multiplies each vertex color (0..2 is safe)
  @Input() brightnessThreshold = 100;                  // land threshold (0..255)
  @Input() colorLow = '#0aadff';                       // gradient start (south side)
  @Input() colorHigh = '#7cc1ff';                      // gradient end (north side)
  @Input() globalOpacity = 1.0;
  @Input() radius = 1.8;

  // Pose & motion
  @Input() tiltX = 0.05;
  @Input() tiltY = -0.95;
  @Input() tiltZ = 0.0;
  @Input() rotationSpeedY = 0.0035;                    // radians/frame
  @Input() wobbleAmp = 0.010;                          // radians (0 disables)
  @Input() wobbleHz  = 0.22;                           // Hz

  // South-pole rings
  @Input() ringsEnabled = false;
  @Input() ringColor = '#7cc1ff';
  @Input() ringCount = 12;

  // Internals
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private globe: THREE.Points | null = null;
  private ringsGroup: THREE.Group | null = null;
  private frameId: number | null = null;
  private resizeObs?: ResizeObserver;

  ngAfterViewInit() {
    this.initThree();
    if (this.ringsEnabled) this.addSouthPoleRings();
    this.loadLandMaskAndBuild().catch(() => this.buildFullSphere()).finally(() => this.animate());

    const host = this.canvasHost.nativeElement;
    this.resizeObs = new ResizeObserver(() => this.resize());
    this.resizeObs.observe(host);

    this.destroyRef.onDestroy(() => {
      if (this.frameId) cancelAnimationFrame(this.frameId);
      this.resizeObs?.disconnect();
      this.renderer?.dispose();
    });
  }

  // ---------- setup ----------
  private initThree() {
    const host = this.canvasHost.nativeElement;

    this.scene = new THREE.Scene();

    // Transparent renderer for holographic overlay
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(host.clientWidth, host.clientHeight);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(this.renderer.domElement);

    // camera with vertical FOV; we auto-fit distance to avoid cropping
    const fov = 45;
    this.camera = new THREE.PerspectiveCamera(
      fov,
      Math.max(1, host.clientWidth) / Math.max(1, host.clientHeight),
      0.1,
      1000
    );

    this.scene.add(new THREE.AmbientLight(0xffffff, 0.4)); // rings only

    this.fitCameraToSphere();
  }

  private resize() {
    const host = this.canvasHost.nativeElement;
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    this.fitCameraToSphere();
  }

  /** Ensure the whole sphere fits both vertically & horizontally (with a margin). */
  private fitCameraToSphere(margin = 1.08) {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * this.camera.aspect);
    const dByHeight = this.radius / Math.tan(vFov / 2);
    const dByWidth  = this.radius / Math.tan(hFov / 2);
    const d = Math.max(dByHeight, dByWidth) * margin;
    this.camera.position.set(0, 0, d + 0.5);
    this.camera.lookAt(0, 0, 0);
  }

  // ---------- land-mask build ----------
  private async loadLandMaskAndBuild(): Promise<void> {
    const img = await this.loadImage(this.landMaskUrl);
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;

    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    const thr = this.brightnessThreshold;
    const isLand = (u: number, v: number) => {
      u = (u % 1 + 1) % 1;                 // wrap u
      v = Math.min(1, Math.max(0, v));     // clamp v
      const x = Math.floor(u * (w - 1));
      const y = Math.floor((1 - v) * (h - 1));
      const i = (y * w + x) * 4;
      const lum = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
      return lum > thr;
    };

    this.buildLandOnlyGlobe(isLand);
  }

  private buildLandOnlyGlobe(isLand: (u: number, v: number) => boolean) {
    const positions: number[] = [];
    const colors: number[] = [];

    // IMPORTANT: convert input hex to LINEAR space before using
    const colorLow = new THREE.Color(this.colorLow).convertSRGBToLinear();
    const colorHigh = new THREE.Color(this.colorHigh).convertSRGBToLinear();

    const N = Math.max(10_000, this.pointCount);
    const phi = (1 + Math.sqrt(5)) / 2;
    const twoPi = Math.PI * 2;

    for (let i = 0; i < N; i++) {
      const k = i + 0.5;
      const y = 1 - (k / N) * 2; // [-1,1]
      const r = Math.sqrt(1 - y * y);
      const theta = twoPi * (i / phi);
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      const lon = Math.atan2(z, x);
      const lat = Math.asin(y);
      const u = (lon + Math.PI) / (2 * Math.PI);
      const v = (lat + Math.PI / 2) / Math.PI;

      if (!isLand(u, v)) continue;

      positions.push(this.radius * x, this.radius * y, this.radius * z);

      // vertical gradient + brightness multiplier (per-vertex)
      const t = (y + 1) / 2;
      const c = colorLow.clone().lerp(colorHigh, t * 0.9 + 0.05).multiplyScalar(this.dotBrightness);
      colors.push(c.r, c.g, c.b);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const sprite = this.makeDotSpriteTexture();
    const material = new THREE.PointsMaterial({
      size: this.dotSize,
      map: sprite,
      alphaMap: sprite,
      transparent: true,
      opacity: this.globalOpacity,
      depthWrite: false,
      vertexColors: true,
      sizeAttenuation: true,
      // DO NOT set material.color here; it can overpower vertex colors.
      // color stays at default white (multiplies by 1.0).
      toneMapped: false,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.set(this.tiltX, this.tiltY, this.tiltZ);

    if (this.globe) this.scene.remove(this.globe);
    this.globe = points;
    this.scene.add(points);
  }

  // fallback full-sphere (also fixed to respect gradient + brightness)
  private buildFullSphere() {
    const latSteps = 120, lonSteps = 240;
    const positions: number[] = [], colors: number[] = [];

    const near = new THREE.Color(this.colorHigh).convertSRGBToLinear();
    const far  = new THREE.Color(this.colorLow).convertSRGBToLinear();

    for (let i = 0; i <= latSteps; i++) {
      const v = i / latSteps;
      const lat = (v - 0.5) * Math.PI;
      const ringCount = Math.max(6, Math.round(lonSteps * Math.cos(lat) * 0.98));
      for (let j = 0; j < ringCount; j++) {
        const u = j / ringCount;
        const lon = u * Math.PI * 2;

        const x = this.radius * Math.cos(lat) * Math.cos(lon);
        const y = this.radius * Math.sin(lat);
        const z = this.radius * Math.cos(lat) * Math.sin(lon);
        positions.push(x, y, z);

        const t = (y / this.radius + 1) / 2;
        const c = near.clone().lerp(far, t).multiplyScalar(this.dotBrightness);
        colors.push(c.r, c.g, c.b);
      }
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

    const sprite = this.makeDotSpriteTexture();
    const mat = new THREE.PointsMaterial({
      size: this.dotSize,
      map: sprite,
      alphaMap: sprite,
      transparent: true,
      opacity: this.globalOpacity,
      depthWrite: false,
      vertexColors: true,
      sizeAttenuation: true,
      toneMapped: false,
    });

    const points = new THREE.Points(geom, mat);
    points.rotation.set(this.tiltX, this.tiltY, this.tiltZ);
    if (this.globe) this.scene.remove(this.globe);
    this.globe = points;
    this.scene.add(points);
  }

  // ---------- utils ----------
  private makeDotSpriteTexture(): THREE.Texture {
    const size = 64;
    const cv = document.createElement('canvas');
    cv.width = cv.height = size;
    const ctx = cv.getContext('2d')!;
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0.0, 'rgba(255,255,255,1)');
    g.addColorStop(0.6, 'rgba(255,255,255,0.9)');
    g.addColorStop(1.0, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
    ctx.fill();

    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    tx.generateMipmaps = true;
    return tx;
  }

  private addSouthPoleRings() {
    this.ringsGroup = new THREE.Group();
    for (let i = 0; i < this.ringCount; i++) {
      const r = 0.08 + i * 0.05;
      const geo = new THREE.RingGeometry(r, r + 0.002, 128);
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(this.ringColor).convertSRGBToLinear(),
        transparent: true,
        opacity: 0.35 - i * (0.25 / this.ringCount),
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(geo, mat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, -this.radius + 0.1, 0);
      this.ringsGroup.add(ring);
    }
    this.ringsGroup.rotation.set(this.tiltX, this.tiltY, this.tiltZ);
    this.scene.add(this.ringsGroup);
  }

  private animate = () => {
    const t = performance.now() / 1000;
    if (this.globe) {
      this.globe.rotation.y += this.rotationSpeedY;
      this.globe.rotation.x = this.tiltX + Math.sin(t * 2 * Math.PI * this.wobbleHz) * this.wobbleAmp;
      this.globe.rotation.z = this.tiltZ;
    }
    if (this.ringsGroup) {
      this.ringsGroup.rotation.y += this.rotationSpeedY * 0.6;
      this.ringsGroup.rotation.x =
        this.tiltX + Math.sin(t * 2 * Math.PI * this.wobbleHz) * (this.wobbleAmp * 0.6);
      this.ringsGroup.children.forEach((m, i) => {
        const mesh = m as THREE.Mesh;
        const s = 1 + Math.sin(t * 4 + i * 0.4) * 0.02;
        mesh.scale.setScalar(s);
        (mesh.material as THREE.MeshBasicMaterial).opacity =
          0.22 + Math.max(0, Math.sin(t * 3 + i * 0.5)) * 0.15;
        mesh.rotation.z += 0.002 - i * 0.00005;
      });
    }
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.animate);
  };

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }
}
