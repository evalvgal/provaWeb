import { GestorNavegacio } from "./gestorNavegacio.js";
import { RenderitzadorVistes } from "./renderitzador.js";

function detectarResolucióIPerfil() {
  const ample = window.innerWidth || document.documentElement.clientWidth || 1024;
  const alcada = window.innerHeight || document.documentElement.clientHeight || 768;
  const dpr = window.devicePixelRatio || 1;
  const orientacio = ample >= alcada ? "horitzontal" : "vertical";

  let perfil = "escriptori";
  let etiqueta = "Escriptori";

  if (ample < 640) {
    perfil = "mobil";
    etiqueta = "Mòbil";
  } else if (ample < 1024) {
    perfil = "tauleta";
    etiqueta = "Tauleta";
  } else if (ample < 1366) {
    perfil = "portatil";
    etiqueta = "Portàtil";
  } else if (ample >= 1920 || dpr >= 2) {
    perfil = "pissarra-4k";
    etiqueta = "Pantalla gran / 4K / Pissarra";
  }

  document.body.setAttribute("data-perfil-pantalla", perfil);
  document.body.setAttribute("data-orientacio", orientacio);

  const infoPantalla = document.getElementById("info-pantalla");
  if (infoPantalla) {
    infoPantalla.textContent = `${etiqueta} (${ample}×${alcada}px · ${orientacio})`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const zonaPrincipal = document.getElementById("zona-principal");
  const btnReiniciar = document.getElementById("btn-reiniciar");
  const btnPantallaCompleta = document.getElementById("btn-pantalla-completa");

  detectarResolucióIPerfil();

  let marcAnimacioResolució = null;
  const programarDeteccioResolució = () => {
    if (marcAnimacioResolució) {
      cancelAnimationFrame(marcAnimacioResolució);
    }
    marcAnimacioResolució = requestAnimationFrame(() => {
      detectarResolucióIPerfil();
    });
  };

  window.addEventListener("resize", programarDeteccioResolució);
  window.addEventListener("orientationchange", programarDeteccioResolució);
  if (window.visualViewport) {
    window.visualViewport.addEventListener("resize", programarDeteccioResolució);
  }

  let gestor = null;
  let estatSimulat = false;

  const renderitzador = new RenderitzadorVistes(zonaPrincipal, {
    onAccedirEtapa: (etapaId) => {
      gestor.seleccionarEtapa(etapaId);
    }
  });

  gestor = new GestorNavegacio({
    onCanviSeleccio: (context) => {
      renderitzador.renderitzar(context);
    }
  });

  renderitzador.renderitzar(gestor.obtenirContextActual());

  btnReiniciar.addEventListener("click", () => {
    gestor.reiniciar();
  });

  const obtenirElementPantallaCompleta = () =>
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.mozFullScreenElement ||
    document.msFullscreenElement ||
    null;

  const actualitzarTextPantallaCompleta = () => {
    const esPantallaCompleta = Boolean(obtenirElementPantallaCompleta()) || estatSimulat;
    btnPantallaCompleta.textContent = esPantallaCompleta
      ? "Sortir de pantalla completa"
      : "Pantalla completa";
  };

  ["fullscreenchange", "webkitfullscreenchange", "mozfullscreenchange", "MSFullscreenChange"].forEach(
    (eventName) => {
      document.addEventListener(eventName, actualitzarTextPantallaCompleta);
    }
  );

  const solicitarPantallaCompleta = async (el) => {
    if (el.requestFullscreen) {
      return el.requestFullscreen();
    }
    if (el.webkitRequestFullscreen) {
      return el.webkitRequestFullscreen();
    }
    if (el.mozRequestFullScreen) {
      return el.mozRequestFullScreen();
    }
    if (el.msRequestFullscreen) {
      return el.msRequestFullscreen();
    }
    throw new Error("Fullscreen API no disponible");
  };

  const sortirPantallaCompleta = async () => {
    if (document.exitFullscreen) {
      return document.exitFullscreen();
    }
    if (document.webkitExitFullscreen) {
      return document.webkitExitFullscreen();
    }
    if (document.mozCancelFullScreen) {
      return document.mozCancelFullScreen();
    }
    if (document.msExitFullscreen) {
      return document.msExitFullscreen();
    }
    throw new Error("Exit Fullscreen API no disponible");
  };

  btnPantallaCompleta.addEventListener("click", async () => {
    const el = document.documentElement;
    const actiu = Boolean(obtenirElementPantallaCompleta());

    try {
      if (!actiu && !estatSimulat) {
        await solicitarPantallaCompleta(el);
      } else if (actiu) {
        await sortirPantallaCompleta();
      } else {
        estatSimulat = false;
        actualitzarTextPantallaCompleta();
      }
    } catch (err) {
      estatSimulat = !estatSimulat;
      actualitzarTextPantallaCompleta();
    }
  });
});
