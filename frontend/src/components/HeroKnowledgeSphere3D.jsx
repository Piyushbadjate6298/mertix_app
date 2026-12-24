import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import {
  ArrowRight,
  Cpu,
  Move3d,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Trophy,
} from "lucide-react";
import "./HeroKnowledgeSphere3D.css";

function createParticleTexture() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    0,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(255, 255, 255, 1)");
  grad.addColorStop(0.35, "rgba(37, 217, 255, 0.85)");
  grad.addColorStop(1, "rgba(37, 217, 255, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.needsUpdate = true;
  return tex;
}

function LightweightFallbackOrb() {
  return (
    <div className="mx-orb-fallback" aria-hidden="true">
      <div className="mx-orb-glow" />
      <div className="mx-orb-ring ring-a" />
      <div className="mx-orb-ring ring-b" />
      <div className="mx-orb-ring ring-c" />
      <div className="mx-orb-poly-shell" />
      <div className="mx-orb-core">
        <Cpu size={32} />
      </div>
    </div>
  );
}

export default function HeroKnowledgeSphere3D({
  featuredExam,
  isActive = true,
  reducedMotion = false,
}) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglReady, setWebglReady] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    userRotX: 0.16,
    userRotY: -0.35,
    hoverX: 0,
    hoverY: 0,
  });

  const activeRef = useRef(isActive);
  const reducedMotionRef = useRef(reducedMotion);
  activeRef.current = isActive;
  reducedMotionRef.current = reducedMotion;

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = stageRef.current;
    if (!canvas || !host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "default",
        failIfMajorPerformanceCaveat: false,
      });
    } catch {
      setWebglReady(false);
      return undefined;
    }

    if (!renderer || !renderer.getContext()) {
      setWebglReady(false);
      return undefined;
    }

    setWebglReady(true);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    camera.position.set(0, 0.15, 7.1);

    const updateSize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(280, Math.floor(rect.width));
      const height = Math.max(280, Math.floor(rect.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    updateSize();

    let resizeObserver = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(host);
    } else {
      window.addEventListener("resize", updateSize);
    }

    // Studio & rim lighting for sharp faceted crystal highlights
    const ambient = new THREE.AmbientLight(0x8ea8ff, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0x6e8bff, 2.8);
    keyLight.position.set(5, 6, 6);
    scene.add(keyLight);

    const cyanRim = new THREE.PointLight(0x25d9ff, 26, 20);
    cyanRim.position.set(-4.2, 2.5, 4.4);
    scene.add(cyanRim);

    const violetRim = new THREE.PointLight(0x875bff, 22, 18);
    violetRim.position.set(4.4, -2.8, 3.2);
    scene.add(violetRim);

    const coreLight = new THREE.PointLight(0x4263ff, 12, 8);
    coreLight.position.set(0, 0, 1.2);
    scene.add(coreLight);

    // Master rig positioned slightly upward so bottom telemetry dock frames cleanly
    const root = new THREE.Group();
    root.position.set(0, 0.25, 0);
    scene.add(root);

    // 1. Primary Faceted Sapphire Knowledge Crystal
    const crystalGeo = new THREE.IcosahedronGeometry(1.42, 1);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#1d3d99"),
      emissive: new THREE.Color("#0e255e"),
      emissiveIntensity: 0.75,
      metalness: 0.32,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.86,
      flatShading: true,
    });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    root.add(crystalMesh);

    // 2. Luminous Cyan Geodesic Lattice Wireframe
    const wireGeo = new THREE.IcosahedronGeometry(1.46, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color("#25d9ff"),
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    root.add(wireMesh);

    // 3. Inner Neural Core Prism (counter-rotating)
    const innerGeo = new THREE.OctahedronGeometry(0.72, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#4263ff"),
      emissive: new THREE.Color("#875bff"),
      emissiveIntensity: 1.4,
      metalness: 0.85,
      roughness: 0.18,
      flatShading: true,
    });
    const innerCore = new THREE.Mesh(innerGeo, innerMat);
    root.add(innerCore);

    // 4. Orbital Ring A + Satellites (Electric Blue)
    const ringAGroup = new THREE.Group();
    ringAGroup.rotation.set(Math.PI * 0.34, Math.PI * 0.12, 0);
    const ringAMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.02, 0.028, 18, 120),
      new THREE.MeshStandardMaterial({
        color: "#4263ff",
        emissive: "#2447d4",
        emissiveIntensity: 1.1,
        metalness: 0.9,
        roughness: 0.2,
      })
    );
    ringAGroup.add(ringAMesh);

    const satMatCyan = new THREE.MeshStandardMaterial({
      color: "#25d9ff",
      emissive: "#25d9ff",
      emissiveIntensity: 1.5,
      metalness: 0.4,
      roughness: 0.15,
    });
    const satA1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), satMatCyan);
    satA1.position.set(2.02, 0, 0);
    const satA2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), satMatCyan);
    satA2.position.set(-2.02, 0, 0);
    ringAGroup.add(satA1, satA2);
    root.add(ringAGroup);

    // 5. Orbital Ring B + Satellites (Neon Cyan)
    const ringBGroup = new THREE.Group();
    ringBGroup.rotation.set(-Math.PI * 0.28, -Math.PI * 0.2, Math.PI * 0.18);
    const ringBMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.36, 0.022, 18, 120),
      new THREE.MeshStandardMaterial({
        color: "#25d9ff",
        emissive: "#1597bd",
        emissiveIntensity: 1.0,
        metalness: 0.85,
        roughness: 0.18,
      })
    );
    ringBGroup.add(ringBMesh);

    const satMatViolet = new THREE.MeshStandardMaterial({
      color: "#b79cff",
      emissive: "#875bff",
      emissiveIntensity: 1.5,
      metalness: 0.4,
      roughness: 0.15,
    });
    const satB1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), satMatViolet);
    satB1.position.set(0, 2.36, 0);
    const satB2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), satMatCyan);
    satB2.position.set(0, -2.36, 0);
    ringBGroup.add(satB1, satB2);
    root.add(ringBGroup);

    // 6. Orbital Ring C (Inner Violet Gyroscope)
    const ringCGroup = new THREE.Group();
    ringCGroup.rotation.set(Math.PI * 0.18, -Math.PI * 0.42, 0);
    const ringCMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.74, 0.018, 16, 100),
      new THREE.MeshStandardMaterial({
        color: "#875bff",
        emissive: "#5b35cc",
        emissiveIntensity: 1.15,
        metalness: 0.85,
        roughness: 0.2,
      })
    );
    ringCGroup.add(ringCMesh);
    root.add(ringCGroup);

    // 7. Ambient Depth Particle Lattice
    const particleCount = 140;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      const r = 2.6 + ((i * 37) % 100) * 0.018;
      const theta = i * 2.399963;
      const phi = Math.acos(1 - (2 * (i + 0.5)) / particleCount);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.82;
      positions[i * 3 + 2] = r * Math.cos(phi);
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const particleTex = createParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: particleTex,
      color: new THREE.Color("#25d9ff"),
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    root.add(particles);

    // Pause animation when scrolled far out of view for clean battery/CPU behavior
    let visible = true;
    let visObserver = null;
    if (typeof IntersectionObserver !== "undefined") {
      visObserver = new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
        },
        { threshold: 0.05 }
      );
      visObserver.observe(host);
    }

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    // Render crisp initial frame immediately so first paint is never blank
    renderer.render(scene, camera);

    const animate = (now) => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!activeRef.current || !visible) return;

      const calm = reducedMotionRef.current;
      const speedScale = calm ? 0.18 : 1;
      elapsed += dt * speedScale;

      if (!dragRef.current.dragging && !calm) {
        dragRef.current.userRotY += dt * 0.18;
      }

      const targetY = dragRef.current.userRotY + dragRef.current.hoverX * 0.42;
      const targetX = dragRef.current.userRotX + dragRef.current.hoverY * 0.28;

      root.rotation.y += (targetY - root.rotation.y) * 0.085;
      root.rotation.x += (targetX - root.rotation.x) * 0.085;
      root.position.y = 0.25 + Math.sin(elapsed * 1.4) * (calm ? 0.02 : 0.09);

      crystalMesh.rotation.y = elapsed * 0.35;
      crystalMesh.rotation.z = Math.sin(elapsed * 0.6) * 0.14;
      wireMesh.rotation.copy(crystalMesh.rotation);

      innerCore.rotation.y = -elapsed * 0.72;
      innerCore.rotation.x = elapsed * 0.45;
      const pulse = 1 + Math.sin(elapsed * 2.4) * 0.05;
      innerCore.scale.setScalar(pulse);

      ringAGroup.rotation.z += dt * 0.42 * speedScale;
      ringBGroup.rotation.z -= dt * 0.32 * speedScale;
      ringCGroup.rotation.x += dt * 0.28 * speedScale;
      particles.rotation.y = elapsed * 0.08;

      renderer.render(scene, camera);
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      else window.removeEventListener("resize", updateSize);
      if (visObserver) visObserver.disconnect();

      crystalGeo.dispose();
      crystalMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      innerGeo.dispose();
      innerMat.dispose();
      ringAMesh.geometry.dispose();
      ringAMesh.material.dispose();
      ringBMesh.geometry.dispose();
      ringBMesh.material.dispose();
      ringCMesh.geometry.dispose();
      ringCMesh.material.dispose();
      satA1.geometry.dispose();
      satA2.geometry.dispose();
      satB1.geometry.dispose();
      satB2.geometry.dispose();
      satMatCyan.dispose();
      satMatViolet.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      if (particleTex) particleTex.dispose();
      renderer.dispose();
    };
  }, []);

  const handlePointerDown = (e) => {
    dragRef.current.dragging = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const handlePointerMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (rect && rect.width > 0 && rect.height > 0) {
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      dragRef.current.hoverX = nx;
      dragRef.current.hoverY = ny;
    }

    if (dragRef.current.dragging) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.userRotY += dx * 0.011;
      dragRef.current.userRotX = Math.max(
        -0.9,
        Math.min(0.9, dragRef.current.userRotX + dy * 0.008)
      );
    }
  };

  const handlePointerUp = () => {
    dragRef.current.dragging = false;
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    dragRef.current.dragging = false;
    dragRef.current.hoverX = 0;
    dragRef.current.hoverY = 0;
    setIsDragging(false);
  };

  const examTitle = featuredExam?.title || "JEE Main Grand Mock — Full Syllabus";
  const examMeta = featuredExam
    ? `${featuredExam.questionCount || 30} MCQs · ${featuredExam.durationMinutes || 180}m`
    : "90 Questions · 180m · Live CBT";
  const examHref = featuredExam?.id ? `/exams/${featuredExam.id}` : "/exams";

  return (
    <div
      className={`mx-3d-stage ${isDragging ? "is-dragging" : ""}`}
      ref={stageRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      <div className="mx-3d-backdrop-glow" aria-hidden="true" />
      <div className="mx-3d-grid-plane" aria-hidden="true" />

      {/* Top Left Telemetry Pill */}
      <div className="mx-3d-float-pill top-left">
        <Sparkles size={13} className="text-cyan" aria-hidden="true" />
        <span>Physics · Mechanics · 92%</span>
      </div>

      {/* Top Right Merit Rank Engine + Interactive Drag Badge */}
      <div className="mx-3d-float-pill top-right">
        <Trophy size={13} className="text-violet" aria-hidden="true" />
        <span>National Merit Engine</span>
        <span className="mx-3d-drag-hint">
          <Move3d size={12} aria-hidden="true" /> Drag 3D
        </span>
      </div>

      {/* Floating 3D-Tilted Holographic Telemetry Side Card */}
      <div className="mx-3d-holo-card" aria-hidden="true">
        <div className="mx-3d-holo-row">
          <ShieldCheck size={13} className="text-cyan" />
          <span>CBT Integrity</span>
        </div>
        <strong className="mono">99.4% Focus</strong>
        <div className="mx-3d-holo-bars">
          <span style={{ height: "45%" }} />
          <span style={{ height: "72%" }} />
          <span style={{ height: "62%" }} />
          <span style={{ height: "94%" }} />
          <span style={{ height: "86%" }} />
        </div>
      </div>

      {/* Main WebGL 3D Canvas */}
      <div className="mx-3d-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="mx-3d-canvas"
          aria-label="Interactive 3D MeritX Knowledge Crystal"
        />
        {!webglReady && <LightweightFallbackOrb />}
      </div>

      {/* Bottom Floating Glass Assessment Card */}
      <div
        className="mx-3d-glass-dock"
        onPointerDown={(e) => e.stopPropagation()}
      >
        <div className="mx-3d-dock-stat">
          <span className="mx-3d-dock-label">Readiness Index</span>
          <div className="mx-3d-dock-value-row">
            <strong className="mono">648</strong>
            <span className="mx-3d-dock-delta">
              <TrendingUp size={12} aria-hidden="true" /> +48 Lift
            </span>
          </div>
        </div>

        <div className="mx-3d-dock-exam">
          <span className="mx-3d-dock-label">Featured Live Assessment</span>
          <div className="mx-3d-dock-exam-title">{examTitle}</div>
          <div className="mx-3d-dock-exam-meta">{examMeta}</div>
        </div>

        <Link to={examHref} className="btn btn-cyan mx-3d-dock-cta">
          Launch <ArrowRight size={14} aria-hidden="true" />
        </Link>
      </div>

      <div className="mx-3d-bottom-chip">
        <span>Timed NTA CBT · Live AI Proctoring</span>
      </div>
    </div>
  );
}
