import { muntarSimulador, netejarEinesDibuixCapcalera } from "./simuladors.js";

export class RenderitzadorVistes {
  constructor(contenidorPrincipal, { onAccedirEtapa }) {
    this.contenidor = contenidorPrincipal;
    this.onAccedirEtapa = onAccedirEtapa;
  }

  renderitzar({ exercici }) {
    if (!exercici || !exercici.demoTipus) {
      netejarEinesDibuixCapcalera();
      this.contenidor.innerHTML = "";
      return;
    }

    this.contenidor.innerHTML = `<div id="contenidor-simulador"></div>`;
    const contenidorSimulador = document.getElementById("contenidor-simulador");
    muntarSimulador(exercici.demoTipus, contenidorSimulador);
  }
}
