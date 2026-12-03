/**
 * KobetElHawa — Visionneuse 3D Interactive (Moteur de projection 3D HTML5 Canvas sans dépendance)
 * Modélise les 76 pilotis, la passerelle (21,57 m), la superstructure (RDC, R+1, R+2), El Kobba,
 * et compare l'État Actuel (pathologies) vs la Solution Hybride ENIS (Chemisage BA + Micropieux).
 */

class Kobbet3DViewer {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");

    // Camera state
    this.yaw = -0.62;
    this.pitch = 0.34;
    this.zoom = 1.05;
    this.autoRotate = true;
    this.mode = "solution"; // "actuel" | "solution"
    this.layers = {
      sea: true,
      pilotis: true,
      rehab: true,
      superstructure: true,
      labels: true
    };

    // Interaction state
    this.isDragging = false;
    this.lastX = 0;
    this.lastY = 0;
    this.time = 0;

    this.initEvents();
    this.resize();
    window.addEventListener("resize", () => this.resize());
    this.animate();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(300, rect.width);
    this.height = Math.max(340, rect.height || 440);
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initEvents() {
    const startDrag = (x, y) => {
      this.isDragging = true;
      this.autoRotate = false;
      this.lastX = x;
      this.lastY = y;
      this.updateAutoRotateBtn();
    };
    const moveDrag = (x, y) => {
      if (!this.isDragging) return;
      const dx = x - this.lastX;
      const dy = y - this.lastY;
      this.yaw += dx * 0.008;
      this.pitch = Math.max(-0.25, Math.min(1.15, this.pitch + dy * 0.006));
      this.lastX = x;
      this.lastY = y;
    };
    const endDrag = () => {
      this.isDragging = false;
    };

    this.canvas.addEventListener("mousedown", (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener("mousemove", (e) => moveDrag(e.clientX, e.clientY));
    window.addEventListener("mouseup", endDrag);

    this.canvas.addEventListener("touchstart", (e) => {
      if (e.touches.length === 1) {
        startDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    this.canvas.addEventListener("touchmove", (e) => {
      if (e.touches.length === 1 && this.isDragging) {
        moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });
    window.addEventListener("touchend", endDrag);

    this.canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.08 : 0.08;
      this.zoom = Math.max(0.65, Math.min(1.85, this.zoom + delta));
    }, { passive: false });
  }

  updateAutoRotateBtn() {
    const btn = document.getElementById("v3d-autorotate");
    if (btn) {
      btn.setAttribute("aria-pressed", String(this.autoRotate));
      btn.classList.toggle("active", this.autoRotate);
    }
  }

  setMode(mode) {
    this.mode = mode;
  }

  setLayer(layer, visible) {
    this.layers[layer] = visible;
  }

  zoomIn() {
    this.zoom = Math.min(1.85, this.zoom + 0.15);
  }

  zoomOut() {
    this.zoom = Math.max(0.65, this.zoom - 0.15);
  }

  resetView() {
    this.yaw = -0.62;
    this.pitch = 0.34;
    this.zoom = 1.05;
  }

  toggleAutoRotate() {
    this.autoRotate = !this.autoRotate;
    this.updateAutoRotateBtn();
  }

  // Project 3D (x, y, z) where y is up, to 2D canvas coordinates
  project(x, y, z) {
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);

    // Rotate around Y (yaw)
    const x1 = x * cy - z * sy;
    const z1 = x * sy + z * cy;
    // Rotate around X (pitch)
    const y2 = y * cp - z1 * sp;
    const z2 = y * sp + z1 * cp;

    const fov = 560 * this.zoom;
    const dist = 52;
    const scale = fov / (dist + z2);

    return {
      x: this.width * 0.5 + x1 * scale,
      y: this.height * 0.53 - y2 * scale,
      z: z2,
      scale
    };
  }

  drawPoly(pts3d, fill, stroke = null, lineWidth = 1) {
    const pts = pts3d.map((p) => this.project(p[0], p[1], p[2]));
    const depth = pts.reduce((acc, p) => acc + p.z, 0) / pts.length;
    return {
      depth,
      draw: (ctx) => {
        ctx.beginPath();
        ctx.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) {
          ctx.lineTo(pts[i].x, pts[i].y);
        }
        ctx.closePath();
        if (fill) {
          ctx.fillStyle = fill;
          ctx.fill();
        }
        if (stroke) {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
      }
    };
  }

  addBox(queue, cx, cy, cz, w, h, d, colors) {
    const hw = w / 2, hh = h / 2, hd = d / 2;
    const v = [
      [cx - hw, cy - hh, cz - hd],
      [cx + hw, cy - hh, cz - hd],
      [cx + hw, cy + hh, cz - hd],
      [cx - hw, cy + hh, cz - hd],
      [cx - hw, cy - hh, cz + hd],
      [cx + hw, cy - hh, cz + hd],
      [cx + hw, cy + hh, cz + hd],
      [cx - hw, cy + hh, cz + hd]
    ];
    const faces = [
      { idx: [0, 1, 2, 3], c: colors.side },
      { idx: [4, 5, 6, 7], c: colors.front },
      { idx: [0, 4, 7, 3], c: colors.side2 || colors.side },
      { idx: [1, 5, 6, 2], c: colors.front },
      { idx: [3, 2, 6, 7], c: colors.top }
    ];
    faces.forEach((f) => {
      queue.push(this.drawPoly(f.idx.map((i) => v[i]), f.c, colors.stroke || "rgba(11,37,69,0.28)", 0.8));
    });
  }

  addLine(queue, p1, p2, color, width = 2, dashed = false) {
    const a = this.project(p1[0], p1[1], p1[2]);
    const b = this.project(p2[0], p2[1], p2[2]);
    queue.push({
      depth: (a.z + b.z) / 2,
      draw: (ctx) => {
        ctx.save();
        ctx.beginPath();
        if (dashed) ctx.setLineDash([4, 3]);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(1, width * (a.scale / 11));
        ctx.lineCap = "round";
        ctx.stroke();
        ctx.restore();
      }
    });
  }

  addDome(queue, cx, baseY, cz, radius, height) {
    const rings = 5;
    const segs = 12;
    for (let r = 0; r < rings; r++) {
      const phi1 = (r / rings) * (Math.PI / 2);
      const phi2 = ((r + 1) / rings) * (Math.PI / 2);
      const y1 = baseY + Math.sin(phi1) * height;
      const y2 = baseY + Math.sin(phi2) * height;
      const rad1 = Math.cos(phi1) * radius;
      const rad2 = Math.cos(phi2) * radius;
      for (let s = 0; s < segs; s++) {
        const t1 = (s / segs) * Math.PI * 2;
        const t2 = ((s + 1) / segs) * Math.PI * 2;
        const shade = r > 2 ? "#FFFFFF" : "#E8F0FA";
        queue.push(this.drawPoly([
          [cx + Math.cos(t1) * rad1, y1, cz + Math.sin(t1) * rad1],
          [cx + Math.cos(t2) * rad1, y1, cz + Math.sin(t2) * rad1],
          [cx + Math.cos(t2) * rad2, y2, cz + Math.sin(t2) * rad2],
          [cx + Math.cos(t1) * rad2, y2, cz + Math.sin(t1) * rad2]
        ], shade, "rgba(19,64,116,0.22)", 0.6));
      }
    }
    // Finial / Croissant (El Kobba)
    this.addLine(queue, [cx, baseY + height, cz], [cx, baseY + height + 1.5, cz], "#F4B400", 2.6);
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Blueprint dark-marine background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, this.height);
    bg.addColorStop(0, "#081C36");
    bg.addColorStop(1, "#0E2D54");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, this.width, this.height);

    // Subtle blueprint grid
    ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
    ctx.lineWidth = 1;
    for (let x = 0; x < this.width; x += 28) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, this.height); ctx.stroke();
    }
    for (let y = 0; y < this.height; y += 28) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(this.width, y); ctx.stroke();
    }

    const queue = [];

    // 1. Deep competent soil layer (shown clearly in solution mode for micropiles)
    if (this.mode === "solution" && this.layers.rehab) {
      queue.push(this.drawPoly([
        [-16, -8.5, -13], [18, -8.5, -13], [18, -8.5, 13], [-16, -8.5, 13]
      ], "rgba(148, 163, 184, 0.12)", "rgba(244, 180, 0, 0.25)", 0.8));
    }

    // 2. Seabed / Sand plane (y = -4.2)
    queue.push(this.drawPoly([
      [-16, -4.2, -13], [18, -4.2, -13], [18, -4.2, 13], [-16, -4.2, 13]
    ], "rgba(194, 168, 120, 0.16)", "rgba(194, 168, 120, 0.3)", 0.8));

    // 3. Sea level plane (y = -1.3)
    if (this.layers.sea) {
      const wave = Math.sin(this.time * 1.8) * 0.14;
      queue.push(this.drawPoly([
        [-17, -1.3 + wave, -14], [19, -1.3 - wave, -14], [19, -1.3 + wave, 14], [-17, -1.3 - wave, 14]
      ], "rgba(29, 99, 184, 0.28)", "rgba(96, 165, 250, 0.45)", 1.0));
    }

    // 4. Pilotis grid (representative of the 76 cylindrical piles under main body + passerelle)
    const pileCoords = [];
    for (let x = -4; x <= 11; x += 2.5) {
      for (let z = -7.5; z <= 7.5; z += 2.5) {
        pileCoords.push([x, z]);
      }
    }
    // Passerelle piles
    for (let x = -14; x <= -6.5; x += 2.5) {
      pileCoords.push([x, -1.2]);
      pileCoords.push([x, 1.2]);
    }

    if (this.layers.pilotis) {
      pileCoords.forEach(([px, pz], idx) => {
        if (this.mode === "actuel") {
          // Existing concrete pile
          this.addLine(queue, [px, -4.2, pz], [px, 1.2, pz], "#94A3B8", 3.2);
          // Corroded waterline splash zone (marnage)
          this.addLine(queue, [px, -2.0, pz], [px, -0.3, pz], "#EF4444", 4.0);
        } else {
          // Chemisage BA marin (reinforced jacket around existing piles)
          this.addLine(queue, [px, -4.2, pz], [px, 1.2, pz], "#60A5FA", 4.6);
          this.addLine(queue, [px, -2.2, pz], [px, 0.2, pz], "#E0F2FE", 5.2);
        }

        // Solution mode: Deep Micropieux (drilled down to y = -8.5) on key perimeter & load-bearing axes
        if (this.mode === "solution" && this.layers.rehab && (idx % 2 === 0)) {
          this.addLine(queue, [px + 0.35, -8.5, pz + 0.25], [px + 0.15, 0.9, pz + 0.1], "#F4B400", 2.2);
        }
      });

      // Under-slab beams: Rusty steel in Actuel vs Concrete Transfer Longrines in Solution
      if (this.mode === "actuel") {
        for (let z = -5; z <= 5; z += 5) {
          this.addLine(queue, [-4, 0.9, z], [11, 0.9, z], "#B45309", 2.4, true);
        }
      } else if (this.layers.rehab) {
        for (let z = -7.5; z <= 7.5; z += 5) {
          this.addLine(queue, [-4, 1.0, z], [11, 1.0, z], "#F4B400", 3.4);
        }
      }
    }

    // 5. Superstructure (Passerelle, RDC, R+1, R+2, El Kobba)
    if (this.layers.superstructure) {
      const wallColors = this.mode === "solution"
        ? { front: "#FFFFFF", side: "#DBEAFE", side2: "#BFDBFE", top: "#F1F5F9", stroke: "rgba(19,64,116,0.35)" }
        : { front: "#E2E8F0", side: "#CBD5E1", side2: "#94A3B8", top: "#CBD5E1", stroke: "rgba(15,23,42,0.4)" };

      // Passerelle (21.57 x 3.12 m)
      this.addBox(queue, -10.0, 2.2, 0, 11.2, 1.8, 3.0, this.mode === "solution"
        ? { front: "rgba(191,219,254,0.72)", side: "#93C5FD", side2: "#60A5FA", top: "#FFFFFF", stroke: "#1D63B8" }
        : wallColors);

      // Niveau 0 (RDC — Main slab & volume: 28.74 x 23.76 m scaled)
      this.addBox(queue, 3.5, 2.3, 0, 15.6, 2.2, 15.2, wallColors);

      // Niveau 1 (165 m²)
      this.addBox(queue, 3.8, 4.3, -0.5, 11.8, 1.8, 11.2, wallColors);

      // Niveau 2 (170 m² + Terrasse Sud-Est)
      this.addBox(queue, 4.2, 6.2, -1.2, 9.2, 2.0, 8.6, {
        front: "#FFFFFF", side: "#E2E8F0", side2: "#CBD5E1", top: this.mode === "solution" ? "#1D63B8" : "#9A3412", stroke: "rgba(11,37,69,0.35)"
      });

      // Anarchic West Terrace structures (only shown in "État Actuel", removed in "Solution")
      if (this.mode === "actuel") {
        this.addBox(queue, -1.6, 5.9, 4.2, 4.2, 1.5, 4.0, {
          front: "#FCA5A5", side: "#EF4444", side2: "#DC2626", top: "#B91C1C", stroke: "#7F1D1D"
        });
      }

      // El Kobba (Iconic entrance dome Ø 4.16 m)
      this.addDome(queue, -3.2, 3.4, 0, 2.3, 2.7);
    }

    // Painter's algorithm sort (far to near)
    queue.sort((a, b) => b.depth - a.depth);
    queue.forEach((item) => item.draw(ctx));

    // 6. Floating 3D Annotations
    if (this.layers.labels) {
      const annotations = this.mode === "solution"
        ? [
            { pos: [-3.2, 7.2, 0], text: "El Kobba (Ø 4,16 m)", color: "#F4B400" },
            { pos: [-10.0, 4.0, 0], text: "Passerelle vitrée (21,57 m)", color: "#93C5FD" },
            { pos: [6.0, -1.2, 7.8], text: "Chemisage BA marin (76 pilotis)", color: "#60A5FA" },
            { pos: [3.5, -7.8, 7.8], text: "Micropieux profonds + Longrines", color: "#F4B400" }
          ]
        : [
            { pos: [-3.2, 7.2, 0], text: "El Kobba (infiltrations)", color: "#FDE047" },
            { pos: [-1.6, 7.3, 4.2], text: "Locaux parasites à démolir", color: "#FCA5A5" },
            { pos: [6.0, -1.2, 7.8], text: "Corrosion critique (marnage Cl⁻)", color: "#F87171" },
            { pos: [3.5, 0.8, 7.8], text: "Renfort acier rouillé", color: "#FB923C" }
          ];

      ctx.font = "600 11px 'Plus Jakarta Sans', system-ui, sans-serif";
      annotations.forEach((a) => {
        const p = this.project(a.pos[0], a.pos[1], a.pos[2]);
        const tw = ctx.measureText(a.text).width;
        ctx.fillStyle = "rgba(8, 28, 54, 0.86)";
        ctx.strokeStyle = a.color;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(p.x - tw / 2 - 8, p.y - 11, tw + 16, 22, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#FFFFFF";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(a.text, p.x, p.y);
      });
    }
  }

  animate() {
    this.time += 0.016;
    if (this.autoRotate && !this.isDragging) {
      this.yaw += 0.004;
    }
    this.render();
    requestAnimationFrame(() => this.animate());
  }
}
