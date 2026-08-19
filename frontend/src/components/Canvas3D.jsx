import React, { useRef, useEffect } from "react";
import * as THREE from "three";

export default function Canvas3D({ type = "capsule", className = "" }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Setup Scene, Camera, Renderer
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 8;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    
    // Clear old canvases
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);

    // 2. Setup Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(5, 5, 5);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x0d9488, 1.5, 100);
    pointLight.position.set(-5, -3, 2);
    scene.add(pointLight);

    // 3. Create 3D Object Group
    const group = new THREE.Group();
    scene.add(group);

    // Keep track of resources to dispose
    const geometries = [];
    const materials = [];

    const track = (obj) => {
      if (obj.geometry) geometries.push(obj.geometry);
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          materials.push(...obj.material);
        } else {
          materials.push(obj.material);
        }
      }
      return obj;
    };

    // Build models based on type
    if (type === "capsule") {
      // Top half: Emerald plastic capsule
      const topGeo = new THREE.CylinderGeometry(0.8, 0.8, 1.2, 32, 1, true);
      const topCap = new THREE.SphereGeometry(0.8, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2);
      
      const emeraldMat = new THREE.MeshStandardMaterial({
        color: 0x059669,
        roughness: 0.1,
        metalness: 0.1,
      });

      const topCyl = track(new THREE.Mesh(topGeo, emeraldMat));
      topCyl.position.y = 0.6;
      const topSp = track(new THREE.Mesh(topCap, emeraldMat));
      topSp.position.y = 1.2;

      // Bottom half: White glossy capsule
      const botGeo = new THREE.CylinderGeometry(0.79, 0.79, 1.2, 32, 1, true);
      const botCap = new THREE.SphereGeometry(0.79, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
      
      const whiteMat = new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        roughness: 0.1,
        metalness: 0.05,
      });

      const botCyl = track(new THREE.Mesh(botGeo, whiteMat));
      botCyl.position.y = -0.6;
      const botSp = track(new THREE.Mesh(botCap, whiteMat));
      botSp.position.y = -1.2;

      // Center band
      const ringGeo = new THREE.CylinderGeometry(0.81, 0.81, 0.1, 32);
      const ringMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
      const ring = track(new THREE.Mesh(ringGeo, ringMat));

      group.add(topCyl, topSp, botCyl, botSp, ring);
      group.rotation.x = 0.5;
      group.rotation.z = 0.7;

    } else if (type === "bottle") {
      // Amber Bottle Body
      const bodyGeo = new THREE.CylinderGeometry(1.2, 1.2, 2.6, 32);
      const bodyMat = new THREE.MeshPhysicalMaterial({
        color: 0xb45309,
        transparent: true,
        opacity: 0.85,
        roughness: 0.1,
        metalness: 0.1,
        transmission: 0.6,
        thickness: 0.5,
      });
      const body = track(new THREE.Mesh(bodyGeo, bodyMat));

      // Neck
      const neckGeo = new THREE.CylinderGeometry(0.8, 0.8, 0.4, 32);
      const neck = track(new THREE.Mesh(neckGeo, bodyMat));
      neck.position.y = 1.5;

      // White Cap
      const capGeo = new THREE.CylinderGeometry(0.9, 0.9, 0.4, 32);
      const capMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.3 });
      const cap = track(new THREE.Mesh(capGeo, capMat));
      cap.position.y = 1.8;

      // Label wrapped around body
      const labelGeo = new THREE.CylinderGeometry(1.22, 1.22, 1.6, 32, 1, true, 0, Math.PI * 1.7);
      const labelMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.8, side: THREE.DoubleSide });
      const label = track(new THREE.Mesh(labelGeo, labelMat));
      label.rotation.y = 0.2;

      // Inner pills visible inside (simple spheres)
      const pillGeo = new THREE.SphereGeometry(0.2, 8, 8);
      const pillMat = new THREE.MeshStandardMaterial({ color: 0x0d9488 });
      for (let i = 0; i < 5; i++) {
        const pill = track(new THREE.Mesh(pillGeo, pillMat));
        pill.position.set((Math.random() - 0.5) * 1.2, (Math.random() - 0.5) * 1.5 - 0.3, (Math.random() - 0.5) * 1.2);
        group.add(pill);
      }

      group.add(body, neck, cap, label);
      group.rotation.x = 0.3;

    } else if (type === "pharmacy") {
      // Platform
      const platGeo = new THREE.CylinderGeometry(2, 2.1, 0.2, 32);
      const platMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
      const platform = track(new THREE.Mesh(platGeo, platMat));
      platform.position.y = -1.5;
      group.add(platform);

      // Main Building Block
      const blockGeo = new THREE.BoxGeometry(2.4, 2, 2.2);
      const blockMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4 });
      const mainBuilding = track(new THREE.Mesh(blockGeo, blockMat));
      mainBuilding.position.y = -0.4;
      group.add(mainBuilding);

      // Glass door
      const doorGeo = new THREE.BoxGeometry(0.7, 1.2, 0.1);
      const doorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.1, metalness: 0.9 });
      const door = track(new THREE.Mesh(doorGeo, doorMat));
      door.position.set(0, -0.8, 1.11);
      group.add(door);

      // Windows
      const winGeo = new THREE.BoxGeometry(0.6, 0.6, 0.1);
      const winL = track(new THREE.Mesh(winGeo, doorMat));
      winL.position.set(-0.7, 0.1, 1.11);
      const winR = track(new THREE.Mesh(winGeo, doorMat));
      winR.position.set(0.7, 0.1, 1.11);
      group.add(winL, winR);

      // Roof
      const roofGeo = new THREE.BoxGeometry(2.6, 0.3, 2.4);
      const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.3 });
      const roof = track(new THREE.Mesh(roofGeo, roofMat));
      roof.position.y = 0.75;
      group.add(roof);

      // Green Cross Sign
      const crossVertGeo = new THREE.BoxGeometry(0.2, 0.7, 0.2);
      const crossHorGeo = new THREE.BoxGeometry(0.7, 0.2, 0.2);
      const crossMat = new THREE.MeshBasicMaterial({ color: 0x10b981 });
      const vert = track(new THREE.Mesh(crossVertGeo, crossMat));
      const hor = track(new THREE.Mesh(crossHorGeo, crossMat));
      vert.position.set(0, 1.4, 0.8);
      hor.position.set(0, 1.4, 0.8);
      group.add(vert, hor);

      group.rotation.y = -0.5;

    } else if (type === "cross") {
      // Glowy Medical Cross
      const vGeo = new THREE.BoxGeometry(0.8, 2.4, 0.8);
      const hGeo = new THREE.BoxGeometry(2.4, 0.8, 0.8);
      const crossMat = new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        roughness: 0.2,
        metalness: 0.5,
      });

      const vert = track(new THREE.Mesh(vGeo, crossMat));
      const hor = track(new THREE.Mesh(hGeo, crossMat));
      group.add(vert, hor);

      // Outer glowing ring
      const ringGeo = new THREE.TorusGeometry(1.8, 0.12, 16, 100);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0x14b8a6,
        emissive: 0x0d9488,
        roughness: 0.3,
      });
      const ring = track(new THREE.Mesh(ringGeo, ringMat));
      group.add(ring);

      group.rotation.x = 0.2;
      group.rotation.y = 0.2;
    }

    // 4. Mouse movement tracking
    let mouseX = 0;
    let mouseY = 0;
    
    const handleMouseMove = (event) => {
      const rect = containerRef.current.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      mouseX = (x / rect.width) * 2 - 1;
      mouseY = -(y / rect.height) * 2 + 1;
    };

    containerRef.current.addEventListener("mousemove", handleMouseMove);

    // 5. Animation Loop
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();

      // Float effect
      group.position.y = Math.sin(elapsedTime * 1.5) * 0.25;

      // Base rotation
      if (type === "capsule") {
        group.rotation.y = elapsedTime * 0.6;
        group.rotation.x = 0.5 + Math.sin(elapsedTime * 0.5) * 0.15;
      } else if (type === "bottle") {
        group.rotation.y = elapsedTime * 0.5;
      } else if (type === "pharmacy") {
        group.rotation.y = elapsedTime * 0.3;
      } else if (type === "cross") {
        group.rotation.y = elapsedTime * 0.7;
        group.rotation.z = Math.sin(elapsedTime * 0.8) * 0.1;
      }

      // Mouse tracking rotation (smooth lerp transition)
      group.rotation.y += (mouseX * 0.8 - group.rotation.y % (Math.PI * 2)) * 0.05;
      group.rotation.x += (mouseY * 0.5 - group.rotation.x) * 0.05;

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // 6. Handle Resizing
    const handleResize = () => {
      if (!containerRef.current) return;
      const newWidth = containerRef.current.clientWidth;
      const newHeight = containerRef.current.clientHeight;

      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();

      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener("resize", handleResize);

    // Clean up
    return () => {
      window.removeEventListener("resize", handleResize);
      if (containerRef.current) {
        containerRef.current.removeEventListener("mousemove", handleMouseMove);
        containerRef.current.innerHTML = "";
      }
      cancelAnimationFrame(animationFrameId);

      // Clean graphics resources to prevent GPU leaks
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
    };
  }, [type]);

  return <div ref={containerRef} className={`w-full h-full min-h-[250px] cursor-grab active:cursor-grabbing ${className}`} />;
}
