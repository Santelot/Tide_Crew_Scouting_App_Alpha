import { Component, Input, OnInit, ElementRef, ViewChild, NgZone, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Importaciones para Three.js
import * as THREE from 'three';
import pointsData from '../../../assets/points.json';

// Interfaz (sin cambios)
export interface StudentDashboardData {
  nombre: string;
  monedas: number;
  gananciaSemanal: number;
  estiloAprendizaje: string | null;
  tipoJugador: string | null;
  rolId: number;
  misionHoy: {
    codigo: string;
    titulo: string;
  } | null;
}

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [ CommonModule, MatCardModule, MatButtonModule, MatProgressSpinnerModule ],
  templateUrl: './student-dashboard.html',
  styleUrls: ['./student-dashboard.css'],
})
export class StudentDashboard implements OnInit, OnDestroy {
  @Input() showNavbar: boolean = true;

  @ViewChild('globeViz') set globeVizEl(el: ElementRef<HTMLDivElement> | undefined) {
    if (el && !this.renderer) {
      this.initThreeScene(el.nativeElement);
    }
  }

  // Propiedades del Dashboard
  public loading = true;
  public dashboardData: StudentDashboardData | null = null;
  private readonly ROL_ESTUDIANTE_ID = 3;

  // Propiedades de Three.js
  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private globePoints!: THREE.Points;
  private frameId: number | null = null;

  constructor(private ngZone: NgZone) {}

  ngOnInit(): void {
    setTimeout(() => {
      this.dashboardData = this.getMockDashboardData();
      this.loading = false;
    }, 1500);
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onResize);
    if (this.frameId !== null) {
      cancelAnimationFrame(this.frameId);
    }
    if (this.renderer) {
      this.renderer.dispose();
      if (this.globePoints) {
        this.globePoints.geometry.dispose();
        (this.globePoints.material as THREE.Material).dispose();
      }
    }
  }

  // --- LÓGICA DE THREE.JS ---

  private initThreeScene(container: HTMLDivElement): void {
    this.ngZone.runOutsideAngular(() => {
      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 1, 1000);
      this.camera.position.z = 250;

      this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      this.renderer.setSize(container.clientWidth, container.clientHeight);
      this.renderer.setPixelRatio(window.devicePixelRatio);
      container.appendChild(this.renderer.domElement);

      this.createGlobe();
      this.animate();

      window.addEventListener('resize', this.onResize);
    });
  }

  private createGlobe(): void {
    const radius = 95;
    const vertices: number[] = [];
    
    // =======================================================================
    // === SOLUCIÓN FINAL: Iteramos sobre `pointsData.points` y usamos {x, y} ===
    // =======================================================================
    // Asumimos que 'x' es longitud (lon) y 'y' es latitud (lat)
    (pointsData.points as { x: number; y: number }[]).forEach(({ x: lon, y: lat }) => {
      const phi = (20 - lat) * (Math.PI / 70);
      const theta = (lon + 80) * (Math.PI / 180);
      const x = -(radius * Math.sin(phi) * Math.cos(theta));
      const z = (radius * Math.sin(phi) * Math.sin(theta));
      const y = (radius * Math.cos(phi));
      vertices.push(x, y, z);
    });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));

    const material = new THREE.PointsMaterial({
      color: '#00bfff',
      size: 1.5,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.1,
    });

    this.globePoints = new THREE.Points(geometry, material);
    this.scene.add(this.globePoints);
  }

  private animate = (): void => {
    this.frameId = requestAnimationFrame(this.animate);
    if (this.globePoints) {
      this.globePoints.rotation.y += 0.001;
    }
    this.renderer.render(this.scene, this.camera);
  }

  private onResize = (): void => {
    if (this.renderer) {
      const container = this.renderer.domElement.parentElement;
      if(container) {
        this.camera.aspect = container.clientWidth / container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(container.clientWidth, container.clientHeight);
      }
    }
  }

  // --- MÉTODOS DEL DASHBOARD ---

  public isProfileIncomplete(value: string | null | undefined): boolean {
    return this.dashboardData?.rolId === this.ROL_ESTUDIANTE_ID && !value;
  }
  public handleGoToMission(): void { console.log('Navegando a la misión...'); }
  public handleDiscoverProfile(): void { console.log('Navegando al perfil...'); }
  private getMockDashboardData(): StudentDashboardData {
    return {
      nombre: 'María Fernanda Echavarri',
      monedas: 0,
      gananciaSemanal: 0,
      estiloAprendizaje: null,
      tipoJugador: 'Achiever',
      rolId: 3,
      misionHoy: {
        codigo: 'ON - 01',
        titulo: 'MT - 01',
      },
    };
  }
}