"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform float uPixel;
  attribute float aSeed;
  varying float vDepth;
  varying float vMix;

  void main() {
    vec3 p = position;
    float t = uTime * 0.35;
    float wave =
      sin(p.x * 2.6 + t * 1.3) * sin(p.y * 3.1 + t) * sin(p.z * 2.2 + t * 0.7) +
      0.45 * sin(p.x * 6.0 - t * 1.6) * sin(p.y * 5.2 + t * 1.1) * sin(p.z * 6.4 + t);
    p += normalize(position) * wave * 0.085;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vDepth = smoothstep(-4.6, -2.4, mv.z);
    vMix = 0.5 + 0.5 * sin(p.y * 1.8 + aSeed * 6.283 + t);
    gl_PointSize = uPixel * (1.4 + aSeed * 2.2) * (1.0 / -mv.z) * (0.55 + wave * 0.5 + 0.5);
  }
`;

const fragment = /* glsl */ `
  precision mediump float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  varying float vDepth;
  varying float vMix;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.05, d);
    vec3 color = mix(uColorA, uColorB, vMix);
    gl_FragColor = vec4(color, alpha * (0.18 + vDepth * 0.82));
  }
`;

function spherePoints(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = golden * i;
    positions[i * 3] = Math.cos(theta) * r * radius;
    positions[i * 3 + 1] = y * radius;
    positions[i * 3 + 2] = Math.sin(theta) * r * radius;
    seeds[i] = Math.random();
  }
  return { positions, seeds };
}

function ringPoints(count: number, radius: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const jitter = (Math.random() - 0.5) * 0.05;
    positions[i * 3] = Math.cos(a) * (radius + jitter);
    positions[i * 3 + 1] = (Math.random() - 0.5) * 0.03;
    positions[i * 3 + 2] = Math.sin(a) * (radius + jitter);
    seeds[i] = Math.random() * 0.5;
  }
  return { positions, seeds };
}

export function Orb({ className }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return; // No WebGL: the CSS glow behind the canvas stays as the fallback.
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio, 2);
    renderer.setPixelRatio(dpr);
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20);
    camera.position.z = 3.6;

    const uniforms = {
      uTime: { value: 0 },
      uPixel: { value: 4.6 * dpr },
      uColorA: { value: new THREE.Color("#7fdcc7") },
      uColorB: { value: new THREE.Color("#879bd8") },
    };
    const material = new THREE.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const group = new THREE.Group();
    scene.add(group);
    const geometries: THREE.BufferGeometry[] = [];

    const addPoints = (data: { positions: Float32Array; seeds: Float32Array }) => {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute("position", new THREE.BufferAttribute(data.positions, 3));
      geometry.setAttribute("aSeed", new THREE.BufferAttribute(data.seeds, 1));
      geometries.push(geometry);
      const points = new THREE.Points(geometry, material);
      group.add(points);
      return points;
    };

    const small = window.innerWidth < 768;
    addPoints(spherePoints(small ? 3600 : 7500, 1));
    const ringA = addPoints(ringPoints(700, 1.42));
    ringA.rotation.set(1.15, 0, 0.35);
    const ringB = addPoints(ringPoints(520, 1.68));
    ringB.rotation.set(-0.5, 0, -0.9);

    const pointer = { x: 0, y: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.x = e.clientX / window.innerWidth - 0.5;
      pointer.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = mount;
      if (!w || !h) return;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(mount);

    let frame = 0;
    let visible = true;
    const start = performance.now();

    const tick = () => {
      frame = requestAnimationFrame(tick);
      if (!visible) return;
      const t = (performance.now() - start) / 1000;
      uniforms.uTime.value = t;
      group.rotation.y += (pointer.x * 0.6 + t * 0.08 - group.rotation.y) * 0.04;
      group.rotation.x += (pointer.y * 0.4 - group.rotation.x) * 0.04;
      ringA.rotation.z = 0.35 + t * 0.12;
      ringB.rotation.z = -0.9 - t * 0.08;
      renderer.render(scene, camera);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    visibility.observe(mount);

    resize();
    if (!reduceMotion) tick();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointer);
      resizeObserver.disconnect();
      visibility.disconnect();
      geometries.forEach((g) => g.dispose());
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className={className} aria-hidden="true" />;
}
