import {
  CATALEG_EDUCATIU,
  OPERACIONS_DISPONIBLES,
  DENOMINADORS_DISPONIBLES
} from "./catalegEducatiu.js";

export class GestorNavegacio {
  constructor({ onCanviSeleccio }) {
    this.onCanviSeleccio = onCanviSeleccio;

    this.barraDesplegables = document.querySelector(".barra-desplegables");
    this.selectEtapa = document.getElementById("select-etapa");
    this.contenidorMateria = document.getElementById("contenidor-materia");
    this.selectMateria = document.getElementById("select-materia");
    this.labelExercici = document.getElementById("label-exercici");
    this.selectExercici = document.getElementById("select-exercici");
    this.contenidorOperacio = document.getElementById("contenidor-operacio");
    this.selectOperacio = document.getElementById("select-operacio");
    this.contenidorDenominador = document.getElementById("contenidor-denominador");
    this.selectDenominador = document.getElementById("select-denominador");

    this.estat = {
      etapaId: "",
      materiaId: "",
      exerciciId: "",
      operacioId: "",
      denominadorId: ""
    };

    this.vincularEsdeveniments();
  }

  vincularEsdeveniments() {
    this.selectEtapa.addEventListener("change", () => {
      this.seleccionarEtapa(this.selectEtapa.value);
    });

    this.selectMateria.addEventListener("change", () => {
      this.seleccionarMateria(this.selectMateria.value);
    });

    this.selectExercici.addEventListener("change", () => {
      this.seleccionarExercici(this.selectExercici.value);
    });

    this.selectOperacio.addEventListener("change", () => {
      this.seleccionarOperacio(this.selectOperacio.value);
    });

    this.selectDenominador.addEventListener("change", () => {
      this.seleccionarDenominador(this.selectDenominador.value);
    });
  }

  seleccionarEtapa(etapaId) {
    this.estat = {
      etapaId,
      materiaId: "",
      exerciciId: "",
      operacioId: "",
      denominadorId: ""
    };
    this.selectEtapa.value = etapaId;
    this.amagarDesplegableOperacions();
    this.amagarDesplegableDenominador();

    if (!etapaId || !CATALEG_EDUCATIU[etapaId]) {
      this.restaurarDesplegablesInicials();
      this.notificarCanvi();
      return;
    }

    const etapa = CATALEG_EDUCATIU[etapaId];

    if (!etapa.teMateries) {
      this.contenidorMateria.classList.add("ocult");
      this.barraDesplegables.classList.add("sense-materia");
      this.labelExercici.textContent = "2. Exercici / Activitat";

      this.omplirSelect(
        this.selectExercici,
        etapa.exercicis,
        "-- Selecciona un exercici d'Infantil --"
      );
      this.selectExercici.disabled = false;
    } else {
      this.contenidorMateria.classList.remove("ocult");
      this.barraDesplegables.classList.remove("sense-materia");
      this.labelExercici.textContent = "3. Exercici / Activitat";

      const llistaMateries = Object.values(etapa.materies);
      this.omplirSelect(
        this.selectMateria,
        llistaMateries,
        "-- Selecciona la matèria --"
      );
      this.selectMateria.disabled = false;

      this.buidarSelect(this.selectExercici, "-- Selecciona primer la matèria --");
      this.selectExercici.disabled = true;
    }

    this.notificarCanvi();
  }

  seleccionarMateria(materiaId) {
    this.estat.materiaId = materiaId;
    this.estat.exerciciId = "";
    this.estat.operacioId = "";
    this.estat.denominadorId = "";
    this.selectMateria.value = materiaId;
    this.amagarDesplegableOperacions();
    this.amagarDesplegableDenominador();

    const etapa = CATALEG_EDUCATIU[this.estat.etapaId];
    if (!etapa || !etapa.teMateries || !materiaId || !etapa.materies[materiaId]) {
      this.buidarSelect(this.selectExercici, "-- Selecciona primer la matèria --");
      this.selectExercici.disabled = true;
      this.notificarCanvi();
      return;
    }

    const exercicis = etapa.materies[materiaId].exercicis;
    this.omplirSelect(
      this.selectExercici,
      exercicis,
      "-- Selecciona l'exercici --"
    );
    this.selectExercici.disabled = false;

    this.notificarCanvi();
  }

  seleccionarExercici(exerciciId) {
    this.estat.exerciciId = exerciciId;
    this.estat.operacioId = "";
    this.estat.denominadorId = "";
    this.selectExercici.value = exerciciId;
    this.amagarDesplegableDenominador();

    const { exercici } = this.obtenirContextActual();

    if (exercici && exercici.teOperacions) {
      this.mostrarDesplegableOperacions();
    } else {
      this.amagarDesplegableOperacions();
    }

    this.notificarCanvi();
  }

  seleccionarOperacio(operacioId) {
    this.estat.operacioId = operacioId;
    this.estat.denominadorId = "";
    this.selectOperacio.value = operacioId;

    const { exercici, operacio } = this.obtenirContextActual();
    const aplicaDenominador =
      Boolean(exercici && exercici.teDenominadorEnSumaResta) &&
      Boolean(operacio && (operacio.id === "sumes" || operacio.id === "restes"));

    if (aplicaDenominador) {
      this.mostrarDesplegableDenominador();
    } else {
      this.amagarDesplegableDenominador();
    }

    this.notificarCanvi();
  }

  seleccionarDenominador(denominadorId) {
    this.estat.denominadorId = denominadorId;
    this.selectDenominador.value = denominadorId;
    this.notificarCanvi();
  }

  mostrarDesplegableOperacions() {
    this.contenidorOperacio.classList.remove("ocult");
    this.barraDesplegables.classList.add("amb-operacions");
    this.omplirSelect(
      this.selectOperacio,
      OPERACIONS_DISPONIBLES,
      "-- Selecciona l'operació --"
    );
    this.selectOperacio.disabled = false;
  }

  amagarDesplegableOperacions() {
    this.contenidorOperacio.classList.add("ocult");
    this.barraDesplegables.classList.remove("amb-operacions");
    this.buidarSelect(this.selectOperacio, "-- Selecciona l'operació --");
    this.selectOperacio.disabled = true;
  }

  mostrarDesplegableDenominador() {
    this.contenidorDenominador.classList.remove("ocult");
    this.barraDesplegables.classList.add("amb-denominador");
    this.omplirSelect(
      this.selectDenominador,
      DENOMINADORS_DISPONIBLES,
      "-- Selecciona el denominador --"
    );
    this.selectDenominador.disabled = false;
  }

  amagarDesplegableDenominador() {
    this.contenidorDenominador.classList.add("ocult");
    this.barraDesplegables.classList.remove("amb-denominador");
    this.buidarSelect(this.selectDenominador, "-- Selecciona el denominador --");
    this.selectDenominador.disabled = true;
  }

  reiniciar() {
    this.seleccionarEtapa("");
  }

  restaurarDesplegablesInicials() {
    this.contenidorMateria.classList.remove("ocult");
    this.barraDesplegables.classList.remove("sense-materia");
    this.barraDesplegables.classList.remove("amb-operacions");
    this.barraDesplegables.classList.remove("amb-denominador");
    this.labelExercici.textContent = "3. Exercici / Activitat";

    this.buidarSelect(this.selectMateria, "-- Selecciona primer l'etapa --");
    this.selectMateria.disabled = true;

    this.buidarSelect(this.selectExercici, "-- Selecciona exercici --");
    this.selectExercici.disabled = true;
  }

  omplirSelect(elementSelect, llistaOpcions, textPerDefecte) {
    elementSelect.innerHTML = "";
    const optDefault = document.createElement("option");
    optDefault.value = "";
    optDefault.textContent = textPerDefecte;
    elementSelect.appendChild(optDefault);

    for (const item of llistaOpcions) {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = item.nom;
      elementSelect.appendChild(opt);
    }
  }

  buidarSelect(elementSelect, textPerDefecte) {
    elementSelect.innerHTML = `<option value="">${textPerDefecte}</option>`;
  }

  obtenirContextActual() {
    const { etapaId, materiaId, exerciciId, operacioId, denominadorId } = this.estat;
    const etapa = etapaId ? CATALEG_EDUCATIU[etapaId] : null;
    const materia = etapa && etapa.teMateries && materiaId ? etapa.materies[materiaId] : null;

    let exercici = null;
    if (etapa && exerciciId) {
      const fontExercicis = etapa.teMateries ? (materia ? materia.exercicis : []) : etapa.exercicis;
      exercici = fontExercicis.find((ex) => ex.id === exerciciId) || null;
    }

    const operacio =
      exercici && exercici.teOperacions && operacioId
        ? OPERACIONS_DISPONIBLES.find((op) => op.id === operacioId) || null
        : null;

    const aplicaDenominador =
      Boolean(exercici && exercici.teDenominadorEnSumaResta) &&
      Boolean(operacio && (operacio.id === "sumes" || operacio.id === "restes"));

    const denominador =
      aplicaDenominador && denominadorId
        ? DENOMINADORS_DISPONIBLES.find((den) => den.id === denominadorId) || null
        : null;

    return { etapa, materia, exercici, operacio, denominador };
  }

  notificarCanvi() {
    const context = this.obtenirContextActual();
    if (typeof this.onCanviSeleccio === "function") {
      this.onCanviSeleccio(context);
    }
  }
}
