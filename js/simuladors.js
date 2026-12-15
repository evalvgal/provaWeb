const BLANC_LLENC_CSS = "#ffffff";
const BLANC_LLENC_RGB = [255, 255, 255];

const COLORS_PALETA = [
  { rgb: [35, 35, 45], css: "rgb(35, 35, 45)", nom: "Negre" },
  { rgb: [30, 60, 180], css: "rgb(30, 60, 180)", nom: "Blau" },
  { rgb: [231, 76, 60], css: "rgb(231, 76, 60)", nom: "Vermell" },
  { rgb: [39, 174, 96], css: "rgb(39, 174, 96)", nom: "Verd" },
  { rgb: [241, 196, 15], css: "rgb(241, 196, 15)", nom: "Groc" },
  { rgb: [142, 68, 173], css: "rgb(142, 68, 173)", nom: "Lila" }
];

class DibuixModel {
  constructor() {
    this.tracos = [];
    this.tracosDesfets = [];
    this.tracActual = null;

    this.einaActiva = "LLAPIS";
    this.colorLlapis = [35, 35, 45];
    this.gruixLlapis = 12;
    this.gruixGoma = 36;

    this.animant = false;
    this.tempsAnimacio = 0.0;
    this.tipusAnimacioDetectat = "botar";
    this.particules = [];
    this.grupsPersonatges = [];

    this.xTransllacio = 0.0;
    this.velocitatX = 2.8;
    this.direccioX = 1;
  }

  seleccionarLlapis(color = null) {
    this.einaActiva = "LLAPIS";
    if (color) {
      this.colorLlapis = color;
    }
  }

  seleccionarGoma() {
    this.einaActiva = "GOMA";
  }

  iniciarTrac(pos, colorFons = BLANC_LLENC_RGB) {
    if (this.animant) return;
    const esGoma = this.einaActiva === "GOMA";
    this.tracActual = {
      punts: [pos],
      color: esGoma ? colorFons : this.colorLlapis,
      gruix: esGoma ? this.gruixGoma : this.gruixLlapis,
      esGoma
    };
  }

  afegirPunt(pos) {
    if (this.tracActual !== null && !this.animant) {
      const ultim = this.tracActual.punts[this.tracActual.punts.length - 1];
      if (!ultim || ultim[0] !== pos[0] || ultim[1] !== pos[1]) {
        this.tracActual.punts.push(pos);
      }
    }
  }

  finalitzarTrac() {
    if (this.tracActual !== null) {
      if (this.tracActual.punts.length >= 1) {
        this.tracos.push(this.tracActual);
        this.tracosDesfets = [];
      }
      this.tracActual = null;
    }
  }

  desfer() {
    if (!this.animant && this.tracos.length > 0) {
      const ultim = this.tracos.pop();
      this.tracosDesfets.push(ultim);
    }
  }

  refer() {
    if (!this.animant && this.tracosDesfets.length > 0) {
      const recuperat = this.tracosDesfets.pop();
      this.tracos.push(recuperat);
    }
  }

  netejarTot() {
    this.tracos = [];
    this.tracosDesfets = [];
    this.tracActual = null;
    this.animant = false;
    this.tempsAnimacio = 0.0;
    this.particules = [];
    this.grupsPersonatges = [];
    this.xTransllacio = 0.0;
    this.direccioX = 1;
  }

  agruparElements() {
    const tracosValids = this.tracos.filter((t) => !t.esGoma && t.punts && t.punts.length > 0);
    if (!tracosValids.length) return [];

    const caixes = tracosValids.map((trac) => {
      const xs = trac.punts.map((p) => p[0]);
      const ys = trac.punts.map((p) => p[1]);
      return {
        trac,
        minX: Math.min(...xs),
        maxX: Math.max(...xs),
        minY: Math.min(...ys),
        maxY: Math.max(...ys)
      };
    });

    caixes.sort((a, b) => a.minX - b.minX);

    const grups = [];
    const margeUnio = 16;

    for (const c of caixes) {
      let afegit = false;
      for (const g of grups) {
        const solapament = Math.min(g.maxX, c.maxX) - Math.max(g.minX, c.minX);
        const ampleC = Math.max(1, c.maxX - c.minX);
        if (solapament > -margeUnio && (solapament >= ampleC * 0.25 || c.minX <= g.maxX + 5)) {
          g.tracos.push(c.trac);
          g.minX = Math.min(g.minX, c.minX);
          g.maxX = Math.max(g.maxX, c.maxX);
          g.minY = Math.min(g.minY, c.minY);
          g.maxY = Math.max(g.maxY, c.maxY);
          afegit = true;
          break;
        }
      }

      if (!afegit) {
        grups.push({
          tracos: [c.trac],
          minX: c.minX,
          maxX: c.maxX,
          minY: c.minY,
          maxY: c.maxY
        });
      }
    }

    return grups.map((g) => g.tracos);
  }

  _esFiguraTancada(grup) {
    const punts = [];
    for (const t of grup) {
      for (const p of t.punts) punts.push(p);
    }
    if (punts.length < 8) return false;

    const xs = punts.map((p) => p[0]);
    const ys = punts.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const diagonal = Math.hypot(maxX - minX, maxY - minY);
    if (diagonal < 60) return false;

    const inici = punts[0];
    const final = punts[punts.length - 1];
    const distExtrems = Math.hypot(final[0] - inici[0], final[1] - inici[1]);

    return distExtrems <= diagonal * 0.32;
  }

  classificarDibuix() {
    const tracosValids = this.tracos.filter((t) => !t.esGoma);
    const totsPunts = [];
    for (const t of tracosValids) {
      for (const p of t.punts) totsPunts.push(p);
    }
    if (!totsPunts.length) return "botar";

    const xs = totsPunts.map((p) => p[0]);
    const ys = totsPunts.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const ample = Math.max(1, maxX - minX);
    const alcada = Math.max(1, maxY - minY);
    const proporcio = ample / alcada;
    const numTracos = tracosValids.length;

    const grups = this.agruparElements();

    if (grups.length > 0) {
      const totesTancades = grups.every((g) => this._esFiguraTancada(g) && g.length <= 4);
      if (totesTancades) return "figura";
    }

    if (grups.length >= 2) {
      const totsSonCaracters = grups.every((g) => {
        const gYs = [];
        for (const t of g) {
          for (const p of t.punts) gYs.push(p[1]);
        }
        const gAlcada = gYs.length ? Math.max(1, Math.max(...gYs) - Math.min(...gYs)) : 0;
        return g.length <= 3 && gAlcada >= 65;
      });
      if (totsSonCaracters) return "lletra";
    }

    if (numTracos <= 3 && proporcio >= 0.4 && proporcio <= 1.3 && alcada >= 75) {
      return "lletra";
    }

    if (proporcio > 2.2) return "onades";
    if (proporcio < 0.75) return "caminar";
    if (proporcio >= 0.8 && proporcio <= 1.4) return "ma";
    return "botar";
  }

  alternarAnimacio(amplada, alcada, forcarTipus = null) {
    if (!this.tracos.length) return;

    if (forcarTipus) {
      this.animant = true;
      this.tempsAnimacio = 0.0;
      this.tipusAnimacioDetectat = forcarTipus;
      this.grupsPersonatges =
        forcarTipus === "lletra" || forcarTipus === "figura" ? this.agruparElements() : [];
      this._generarParticules(amplada, alcada);
      this.xTransllacio = 0.0;
      this.direccioX = 1;
      return;
    }

    this.animant = !this.animant;
    this.tempsAnimacio = 0.0;
    if (this.animant) {
      this.tipusAnimacioDetectat = this.classificarDibuix();
      this.grupsPersonatges =
        this.tipusAnimacioDetectat === "lletra" || this.tipusAnimacioDetectat === "figura"
          ? this.agruparElements()
          : [];
      this._generarParticules(amplada, alcada);
      this.xTransllacio = 0.0;
      this.direccioX = 1;
    } else {
      this.particules = [];
      this.grupsPersonatges = [];
    }
  }

  actualitzarAnimacio(dt, amplada, alcada) {
    if (!this.animant) return;
    this.tempsAnimacio += dt;

    if (["caminar", "lletra", "figura"].includes(this.tipusAnimacioDetectat)) {
      const totsPunts = [];
      for (const t of this.tracos) {
        for (const p of t.punts) totsPunts.push(p);
      }
      if (totsPunts.length > 0) {
        const xs = totsPunts.map((p) => p[0]);
        const minX = Math.min(...xs);
        const maxX = Math.max(...xs);

        const factorVel = dt * 60;
        this.xTransllacio += this.velocitatX * this.direccioX * factorVel;

        if (maxX + this.xTransllacio > amplada - 90) {
          this.direccioX = -1;
        } else if (minX + this.xTransllacio < 90) {
          this.direccioX = 1;
        }
      }
    }

    const factorVel = dt * 60;
    for (const p of this.particules) {
      p.x += p.vx * factorVel;
      p.y += p.vy * factorVel;
      if (p.y < -20) {
        p.y = alcada + 20;
        p.x = Math.random() * Math.max(1, amplada);
      }
    }
  }

  _generarParticules(amplada, alcada) {
    this.particules = [];
    let colors;
    if (this.tipusAnimacioDetectat === "onades") {
      colors = [[100, 200, 255], [50, 150, 220], [200, 230, 255]];
    } else if (this.tipusAnimacioDetectat === "caminar") {
      colors = [[255, 200, 50], [240, 120, 40], [255, 240, 150]];
    } else if (this.tipusAnimacioDetectat === "ma") {
      colors = [[255, 220, 177], [255, 180, 120], [255, 240, 200]];
    } else if (["lletra", "figura"].includes(this.tipusAnimacioDetectat)) {
      colors = [[100, 220, 150], [90, 170, 255], [255, 210, 80]];
    } else {
      colors = [[255, 120, 180], [155, 89, 182], [46, 204, 113]];
    }

    for (let i = 0; i < 45; i++) {
      const col = colors[Math.floor(Math.random() * colors.length)];
      this.particules.push({
        x: Math.random() * Math.max(1, amplada),
        y: Math.random() * Math.max(1, alcada),
        vx: -0.8 + Math.random() * 1.6,
        vy: -2.5 + Math.random() * 1.7,
        radi: 5 + Math.floor(Math.random() * 7),
        color: `rgb(${col[0]}, ${col[1]}, ${col[2]})`
      });
    }
  }
}

function rgbToCss(rgb) {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export function netejarEinesDibuixCapcalera() {
  document.body.classList.remove("mode-dibuix");
  const contenidorCapcalera = document.getElementById("eines-dibuix-capcalera");
  const accionsCapcalera = document.querySelector(".accions-capcalera");
  if (contenidorCapcalera) {
    contenidorCapcalera.innerHTML = "";
    contenidorCapcalera.classList.add("ocult");
  }
  if (accionsCapcalera) {
    accionsCapcalera.classList.remove("amb-eines-dibuix");
  }
}

export function muntarSimulador(tipus, contenidor) {
  const contenidorEines = document.getElementById("eines-dibuix-capcalera");
  const accionsCapcalera = document.querySelector(".accions-capcalera");

  if (tipus !== "dibuix") {
    netejarEinesDibuixCapcalera();
    contenidor.innerHTML = "";
    return;
  }

  document.body.classList.add("mode-dibuix");

  if (contenidorEines) {
    contenidorEines.classList.remove("ocult");
    contenidorEines.innerHTML = `
      <div class="grup-eines-dibuix">
        <button type="button" id="btn-desfer" class="btn-eina btn-undo-redo" disabled>Desfer</button>
        <button type="button" id="btn-refer" class="btn-eina btn-undo-redo" disabled>Refer</button>
        <button type="button" id="btn-goma" class="btn-eina btn-goma">Goma</button>
        <button type="button" id="btn-netejar" class="btn-eina btn-netejar">Netejar</button>
        <button type="button" id="btn-animar" class="btn-eina btn-animar" disabled>Animar dibuix</button>
        <button type="button" id="btn-personatge" class="btn-eina btn-personatge" disabled>A-Z / 0-9 / Figures</button>
      </div>

      <div class="paleta-colors" role="group" aria-label="Colors del llapis">
        ${COLORS_PALETA.map((c, idx) => `
          <button
            type="button"
            class="btn-color ${idx === 0 ? "actiu" : ""}"
            data-color-idx="${idx}"
            title="${c.nom}"
            aria-label="${c.nom}"
            style="background-color: ${c.css};"
          ></button>
        `).join("")}
      </div>
    `;
  }
  if (accionsCapcalera) {
    accionsCapcalera.classList.add("amb-eines-dibuix");
  }

  contenidor.innerHTML = `<canvas id="canvas-dibuix-magic" class="canvas-dibuix-magic"></canvas>`;

  const model = new DibuixModel();
  const canvas = contenidor.querySelector("#canvas-dibuix-magic");
  const ctx = canvas.getContext("2d");

  const arrelEines = contenidorEines || contenidor;
  const btnDesfer = arrelEines.querySelector("#btn-desfer");
  const btnRefer = arrelEines.querySelector("#btn-refer");
  const btnGoma = arrelEines.querySelector("#btn-goma");
  const btnNetejar = arrelEines.querySelector("#btn-netejar");
  const btnAnimar = arrelEines.querySelector("#btn-animar");
  const btnPersonatge = arrelEines.querySelector("#btn-personatge");
  const botonsColor = Array.from(arrelEines.querySelectorAll(".btn-color"));

  let ampleCss = 0;
  let alcadaCss = 0;
  let dpr = 1;
  let dibuixant = false;
  let colorIdxActiu = 0;
  let tempsAnterior = performance.now();
  let animFrameId = null;

  const sincronitzarEstatUI = () => {
    if (!btnDesfer) return;
    btnDesfer.disabled = model.animant || model.tracos.length === 0;
    btnRefer.disabled = model.animant || model.tracosDesfets.length === 0;
    btnGoma.disabled = model.animant;
    btnAnimar.disabled = model.tracos.length === 0;
    btnPersonatge.disabled = model.tracos.length === 0;

    btnAnimar.textContent = model.animant ? "Aturar" : "Animar dibuix";
    btnAnimar.classList.toggle("aturar", model.animant);

    btnGoma.classList.toggle("seleccionat", model.einaActiva === "GOMA" && !model.animant);
    btnAnimar.classList.toggle(
      "seleccionat",
      model.animant && !["lletra", "figura"].includes(model.tipusAnimacioDetectat)
    );
    btnPersonatge.classList.toggle(
      "seleccionat",
      model.animant && ["lletra", "figura"].includes(model.tipusAnimacioDetectat)
    );

    botonsColor.forEach((b, idx) => {
      const esActiu = model.einaActiva === "LLAPIS" && !model.animant && idx === colorIdxActiu;
      b.classList.toggle("actiu", esActiu);
    });
  };

  const ajustarMidaCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    if (w === ampleCss && h === alcadaCss) return;

    ampleCss = w;
    alcadaCss = h;
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  ajustarMidaCanvas();
  sincronitzarEstatUI();

  let resizeObserver = null;
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(ajustarMidaCanvas);
    resizeObserver.observe(canvas);
  } else {
    window.addEventListener("resize", ajustarMidaCanvas);
  }

  const obtenirPunt = (e) => {
    const rect = canvas.getBoundingClientRect();
    let clientX = e.clientX;
    let clientY = e.clientY;
    if ((typeof clientX !== "number" || typeof clientY !== "number") && e.touches && e.touches[0]) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    }
    return [
      Math.round((clientX || 0) - rect.left),
      Math.round((clientY || 0) - rect.top)
    ];
  };

  const iniciarTrac = (e) => {
    if (e.cancelable) e.preventDefault();
    if (model.animant) return;
    dibuixant = true;
    model.iniciarTrac(obtenirPunt(e), BLANC_LLENC_RGB);
    sincronitzarEstatUI();
  };

  const moureTrac = (e) => {
    if (!dibuixant || model.animant) return;
    if (e.cancelable) e.preventDefault();
    model.afegirPunt(obtenirPunt(e));
  };

  const aturarTrac = () => {
    if (dibuixant) {
      dibuixant = false;
      model.finalitzarTrac();
      sincronitzarEstatUI();
    }
  };

  if (window.PointerEvent) {
    canvas.addEventListener("pointerdown", iniciarTrac, { passive: false });
    canvas.addEventListener("pointermove", moureTrac, { passive: false });
    canvas.addEventListener("pointerup", aturarTrac);
    canvas.addEventListener("pointercancel", aturarTrac);
    canvas.addEventListener("pointerleave", aturarTrac);
  } else {
    canvas.addEventListener("mousedown", iniciarTrac);
    canvas.addEventListener("mousemove", moureTrac);
    window.addEventListener("mouseup", aturarTrac);
    canvas.addEventListener("touchstart", iniciarTrac, { passive: false });
    canvas.addEventListener("touchmove", moureTrac, { passive: false });
    canvas.addEventListener("touchend", aturarTrac);
  }

  if (btnDesfer) {
    btnDesfer.addEventListener("click", () => {
      model.desfer();
      sincronitzarEstatUI();
    });
  }

  if (btnRefer) {
    btnRefer.addEventListener("click", () => {
      model.refer();
      sincronitzarEstatUI();
    });
  }

  if (btnGoma) {
    btnGoma.addEventListener("click", () => {
      model.seleccionarGoma();
      sincronitzarEstatUI();
    });
  }

  if (btnNetejar) {
    btnNetejar.addEventListener("click", () => {
      model.netejarTot();
      sincronitzarEstatUI();
    });
  }

  if (btnAnimar) {
    btnAnimar.addEventListener("click", () => {
      model.alternarAnimacio(ampleCss, alcadaCss);
      sincronitzarEstatUI();
    });
  }

  if (btnPersonatge) {
    btnPersonatge.addEventListener("click", () => {
      model.alternarAnimacio(ampleCss, alcadaCss, "lletra");
      sincronitzarEstatUI();
    });
  }

  botonsColor.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      colorIdxActiu = idx;
      model.seleccionarLlapis(COLORS_PALETA[idx].rgb);
      sincronitzarEstatUI();
    });
  });

  const gestionarTeclat = (e) => {
    if (!document.body.contains(canvas)) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
      e.preventDefault();
      model.desfer();
      sincronitzarEstatUI();
    } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
      e.preventDefault();
      model.refer();
      sincronitzarEstatUI();
    }
  };
  document.addEventListener("keydown", gestionarTeclat);

  const renderitzarTracIndividual = (punts, colorRgb, gruix) => {
    if (!punts || punts.length === 0) return;
    const colorCss = rgbToCss(colorRgb);
    ctx.fillStyle = colorCss;
    ctx.strokeStyle = colorCss;
    ctx.lineWidth = gruix;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (punts.length === 1) {
      ctx.beginPath();
      ctx.arc(punts[0][0], punts[0][1], Math.max(1, gruix / 2), 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    ctx.beginPath();
    ctx.moveTo(punts[0][0], punts[0][1]);
    for (let i = 1; i < punts.length; i++) {
      ctx.lineTo(punts[i][0], punts[i][1]);
    }
    ctx.stroke();

    const radiPunt = Math.max(1, gruix / 2);
    for (const p of punts) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], radiPunt, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const dibuixarAnatomiaPersonatge = (minX, maxX, minY, maxY, t, direccio, desfasament = 0.0) => {
    const cx = (minX + maxX) / 2.0;
    const ample = Math.max(45.0, maxX - minX);
    const alcada = Math.max(70.0, maxY - minY);

    const fase = t * 8.5 + desfasament;
    const pasCama = Math.sin(fase) * 20.0;
    const aixecarPeu1 = Math.max(0.0, Math.cos(fase) * 9.0);
    const aixecarPeu2 = Math.max(0.0, -Math.cos(fase) * 9.0);

    const colorExtremitats = "rgb(45, 50, 70)";
    const colorSabates = "rgb(231, 76, 60)";
    const colorGuants = "rgb(241, 196, 15)";

    const malucY = maxY - 4;
    const llargCama = Math.min(50.0, alcada * 0.34);
    const sepMaluc = Math.min(22.0, ample * 0.24);

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    const malucE = [cx - sepMaluc, malucY];
    const peuE = [cx - sepMaluc - pasCama, malucY + llargCama - aixecarPeu1];
    ctx.strokeStyle = colorExtremitats;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(malucE[0], malucE[1]);
    ctx.lineTo(peuE[0], peuE[1]);
    ctx.stroke();

    ctx.fillStyle = colorSabates;
    ctx.beginPath();
    ctx.ellipse(peuE[0] + direccio * 4, peuE[1] + 0.5, 11, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    const malucD = [cx + sepMaluc, malucY];
    const peuD = [cx + sepMaluc + pasCama, malucY + llargCama - aixecarPeu2];
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(malucD[0], malucD[1]);
    ctx.lineTo(peuD[0], peuD[1]);
    ctx.stroke();

    ctx.fillStyle = colorSabates;
    ctx.beginPath();
    ctx.ellipse(peuD[0] + direccio * 4, peuD[1] + 0.5, 11, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    const espatllaY = minY + alcada * 0.5;
    const llargBrac = Math.min(40.0, ample * 0.35 + 16.0);

    const espE = [minX + 4, espatllaY];
    const maE = [minX - llargBrac * 0.7 + pasCama * 0.75, espatllaY + llargBrac * 0.45];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(espE[0], espE[1]);
    ctx.lineTo(maE[0], maE[1]);
    ctx.stroke();

    ctx.fillStyle = colorGuants;
    ctx.beginPath();
    ctx.arc(maE[0], maE[1], 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    const espD = [maxX - 4, espatllaY];
    const maD = [maxX + llargBrac * 0.7 - pasCama * 0.75, espatllaY + llargBrac * 0.45];
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(espD[0], espD[1]);
    ctx.lineTo(maD[0], maD[1]);
    ctx.stroke();

    ctx.fillStyle = colorGuants;
    ctx.beginPath();
    ctx.arc(maD[0], maD[1], 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.stroke();

    const caraX = cx + direccio * 5;
    const ullsY = minY + alcada * 0.36;
    const sepUlls = Math.min(14, ample * 0.22);
    const radiUll = 9;

    const parpellejant = ((t + desfasament * 0.2) % 3.5) > 3.35;

    for (const dx of [-sepUlls, sepUlls]) {
      const ux = caraX + dx;
      if (parpellejant) {
        ctx.strokeStyle = colorExtremitats;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ux - 7, ullsY);
        ctx.lineTo(ux + 7, ullsY);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = colorExtremitats;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(ux, ullsY, radiUll, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgb(25, 25, 35)";
        ctx.beginPath();
        ctx.arc(ux + direccio * 3, ullsY, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(ux + direccio * 2, ullsY - 2, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Somriure alegre (arc inferior en coordenades Canvas 2D: 0.12*PI -> 0.88*PI)
    ctx.strokeStyle = colorExtremitats;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(caraX, ullsY + 13, 13, Math.PI * 0.12, Math.PI * 0.88, false);
    ctx.stroke();
  };

  const dibuixarLlencITracos = () => {
    ctx.fillStyle = BLANC_LLENC_CSS;
    ctx.fillRect(0, 0, ampleCss, alcadaCss);

    const totsTracos = [...model.tracos];
    if (model.tracActual) totsTracos.push(model.tracActual);

    if (!totsTracos.length) return;

    if (!model.animant) {
      for (const trac of totsTracos) {
        renderitzarTracIndividual(trac.punts, trac.color, trac.gruix);
      }
      return;
    }

    for (const p of model.particules) {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radi, 0, Math.PI * 2);
      ctx.fill();
    }

    const totsPunts = [];
    for (const t of totsTracos) {
      for (const p of t.punts) totsPunts.push(p);
    }
    const xs = totsPunts.map((p) => p[0]);
    const ys = totsPunts.map((p) => p[1]);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const centreDibuixX = (minX + maxX) / 2.0;
    const alcadaTotal = Math.max(1, maxY - minY);
    const t = model.tempsAnimacio;
    const tipus = model.tipusAnimacioDetectat;

    if (tipus === "lletra" || tipus === "figura") {
      const dx = model.xTransllacio;
      const grups = model.grupsPersonatges && model.grupsPersonatges.length ? model.grupsPersonatges : [totsTracos];

      for (let idx = 0; idx < grups.length; idx++) {
        const grupTracos = grups[idx];
        const puntsGrup = [];
        for (const tr of grupTracos) {
          for (const p of tr.punts) puntsGrup.push(p);
        }
        if (!puntsGrup.length) continue;

        const gXs = puntsGrup.map((p) => p[0]);
        const gYs = puntsGrup.map((p) => p[1]);
        const gMinX = Math.min(...gXs);
        const gMaxX = Math.max(...gXs);
        const gMinY = Math.min(...gYs);
        const gMaxY = Math.max(...gYs);

        const desfasament = idx * 0.55;
        const rebotY = -Math.abs(Math.sin(t * 8.5 + desfasament)) * 10.0;

        for (const trac of grupTracos) {
          const puntsElem = trac.punts.map(([px, py]) => [px + dx, py + rebotY]);
          renderitzarTracIndividual(puntsElem, trac.color, trac.gruix);
        }

        dibuixarAnatomiaPersonatge(
          gMinX + dx,
          gMaxX + dx,
          gMinY + rebotY,
          gMaxY + rebotY,
          t,
          model.direccioX,
          desfasament
        );
      }
      return;
    }

    for (const trac of totsTracos) {
      const puntsTransformats = trac.punts.map(([px, py]) => {
        let fx = px;
        let fy = py;

        if (tipus === "onades") {
          fy = py + Math.sin(t * 5.0 + px * 0.02) * 14.0;
        } else if (tipus === "caminar") {
          if (model.direccioX === -1) {
            const distCentre = px - centreDibuixX;
            fx = centreDibuixX - distCentre + model.xTransllacio;
          } else {
            fx = px + model.xTransllacio;
          }

          const relY = (py - minY) / alcadaTotal;
          const relX = px - centreDibuixX;

          if (relY > 0.55) {
            const pasCames = Math.sin(t * 8.0) * 14.0 * ((relY - 0.55) / 0.45);
            const direccioCama = relX >= 0 ? 1.0 : -1.0;
            fx += pasCames * direccioCama * model.direccioX;
          } else if (relY < 0.35) {
            const pasBracos = Math.sin(t * 8.0 + Math.PI) * 10.0 * ((0.35 - relY) / 0.35);
            const direccioBrac = relX >= 0 ? 1.0 : -1.0;
            fx += pasBracos * direccioBrac * model.direccioX;
          }

          fy = py - Math.abs(Math.sin(t * 8.0)) * 10.0;
        } else if (tipus === "ma") {
          const relY = (py - minY) / alcadaTotal;
          if (relY < 0.45) {
            const intensitatDit = (1.0 - relY / 0.45) * 16.0;
            fx = px + Math.sin(t * 9.0 + px * 0.08) * intensitatDit;
          } else {
            fy = py + Math.sin(t * 4.0) * 4.0;
          }
        } else {
          const botY = -Math.abs(Math.sin(t * 4.5)) * 40.0;
          fy = py + botY;
        }

        return [fx, fy];
      });

      renderitzarTracIndividual(puntsTransformats, trac.color, trac.gruix);
    }
  };

  const bucleAnimacio = (ara) => {
    if (!document.body.contains(canvas)) {
      if (resizeObserver) resizeObserver.disconnect();
      document.removeEventListener("keydown", gestionarTeclat);
      return;
    }

    const dt = Math.min(0.1, (ara - tempsAnterior) / 1000.0);
    tempsAnterior = ara;

    model.actualitzarAnimacio(dt, ampleCss, alcadaCss);
    dibuixarLlencITracos();

    animFrameId = requestAnimationFrame(bucleAnimacio);
  };

  animFrameId = requestAnimationFrame(bucleAnimacio);
}
