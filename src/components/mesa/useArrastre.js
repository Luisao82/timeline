import { useEffect, useRef, useState } from "react";
import useArrastreStore from "../../store/arrastre";
import usePartidaStore from "../../store/partida";
import jugarEnHueco from "./jugarEnHueco";

const UMBRAL = 8; // px que hay que mover para que sea un arrastre y no un toque
const ALCANCE = 110; // px de margen a los lados de un hueco para apuntar a él
const BORDE = 56; // px junto a los extremos de la línea de tiempo que la desplazan
const VUELTA = 220; // ms de la vuelta a la mano

const sinMovimiento = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

/*
Hueco al que apunta (x, y): el más cercano, si el puntero está dentro de la línea de tiempo y a su
alcance. Devuelve su índice (-1 = antes de la primera carta) o null si no hay destino.
*/
export const buscarHueco = (x, y, linea, huecos) => {
  if (x < linea.left || x > linea.right || y < linea.top || y > linea.bottom) {
    return null;
  }
  let mejor = null;
  let menor = ALCANCE;
  huecos.forEach(({ left, right }, i) => {
    const distancia = Math.max(left - x, x - right, 0);
    if (distancia < menor) {
      menor = distancia;
      mejor = i - 1;
    }
  });
  return mejor;
};

const medirLinea = () => {
  const huecos = [...document.querySelectorAll("[data-hueco]")];
  return { huecos, fila: huecos[0]?.closest("[data-fila]"), linea: huecos[0]?.closest("section") };
};

const destinoEn = (x, y) => {
  const { huecos, linea } = medirLinea();
  return linea ? buscarHueco(x, y, linea.getBoundingClientRect(), huecos.map((h) => h.getBoundingClientRect())) : null;
};

/*
Arrastre de las cartas de la mano con ratón, dedo o lápiz (eventos de puntero: el arrastre nativo de
HTML no funciona en móviles). Al soltar sobre un hueco se juega; en cualquier otro sitio, o si se
cancela, la carta vuelve a la mano y no se pierde el turno.
*/
const useArrastre = (onJugada) => {
  const [enAire, setEnAire] = useState(null); // { carta, caja } de la carta que se dibuja flotando
  const flotante = useRef(null);
  const actual = useRef(null); // gesto en curso, desde que se pulsa
  const vuelta = useRef(null); // termina ya la animación de vuelta
  const movida = useRef(false); // el clic que sigue a un arrastre no cuenta como toque

  const iniciar = (e, carta) => {
    if (e.button !== 0 || e.isPrimary === false || actual.current) {
      return;
    }
    vuelta.current?.();
    movida.current = false;

    const boton = e.currentTarget;
    const caja = boton.getBoundingClientRect();
    const gesto = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, activo: false, cuadro: 0 };
    actual.current = gesto;

    // Con el dedo, un gesto horizontal desplaza la mano si no cabe entera.
    const fila = boton.closest("[data-fila]");
    const desplazable = e.pointerType === "touch" && fila !== null && fila.scrollWidth > fila.clientWidth;

    const posicion = () => `translate3d(${gesto.x - gesto.x0}px, ${gesto.y - gesto.y0}px, 0) scale(1.05) rotate(2deg)`;

    const actualizar = () => {
      if (flotante.current) {
        flotante.current.style.transform = posicion();
      }
      const destino = destinoEn(gesto.x, gesto.y);
      if (destino !== useArrastreStore.getState().destino) {
        useArrastreStore.setState({ destino });
      }
    };

    // Junto a los extremos de la línea de tiempo, la desplaza para llegar a los huecos que no se ven.
    let previo = null;
    const desplazar = (ahora) => {
      const ms = previo === null ? 0 : Math.min(ahora - previo, 50);
      previo = ahora;
      const { fila: tiempo, linea } = medirLinea();
      if (tiempo) {
        const c = linea.getBoundingClientRect();
        if (gesto.y >= c.top && gesto.y <= c.bottom) {
          const fuerza = Math.max(0, gesto.x - (c.right - BORDE)) - Math.max(0, c.left + BORDE - gesto.x);
          if (fuerza !== 0) {
            tiempo.scrollLeft += (Math.max(-1, Math.min(1, fuerza / BORDE))) * 0.9 * ms;
          }
        }
      }
      actualizar();
      gesto.cuadro = requestAnimationFrame(desplazar);
    };

    const mover = (ev) => {
      if (ev.pointerId !== gesto.id) {
        return;
      }
      gesto.x = ev.clientX;
      gesto.y = ev.clientY;
      if (!gesto.activo) {
        const dx = Math.abs(gesto.x - gesto.x0);
        const dy = Math.abs(gesto.y - gesto.y0);
        if (Math.hypot(dx, dy) < UMBRAL || (desplazable && dx > dy)) {
          return;
        }
        gesto.activo = true;
        movida.current = true;
        boton.setPointerCapture?.(gesto.id);
        setEnAire({ carta, caja });
        useArrastreStore.setState({ arrastrando: true });
        usePartidaStore.getState().selectionCard(carta);
        gesto.cuadro = requestAnimationFrame(desplazar);
      }
      actualizar();
    };

    const limpiar = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", cancelar);
      window.removeEventListener("keydown", tecla);
      boton.removeEventListener("touchmove", retener);
      cancelAnimationFrame(gesto.cuadro);
      actual.current = null;
      if (gesto.activo) {
        useArrastreStore.setState({ arrastrando: false, destino: null });
      }
    };

    const volver = () => {
      limpiar();
      if (!gesto.activo) {
        return;
      }
      usePartidaStore.getState().selectionCard({});
      const el = flotante.current;
      if (!el?.animate || sinMovimiento()) {
        setEnAire(null);
        return;
      }
      // La mano puede haberse desplazado: vuelve a donde está ahora la carta.
      const sitio = boton.getBoundingClientRect();
      const animacion = el.animate(
        [{ transform: posicion() }, { transform: `translate3d(${sitio.left - caja.left}px, ${sitio.top - caja.top}px, 0)` }],
        { duration: VUELTA, easing: "ease-out", fill: "forwards" },
      );
      const terminar = () => {
        vuelta.current = null;
        animacion.onfinish = null;
        setEnAire(null);
      };
      animacion.onfinish = terminar;
      vuelta.current = terminar;
    };

    const soltar = (ev) => {
      if (ev.pointerId !== gesto.id) {
        return;
      }
      const destino = gesto.activo ? destinoEn(ev.clientX, ev.clientY) : null;
      if (destino === null) {
        volver();
        return;
      }
      limpiar();
      setEnAire(null);
      jugarEnHueco(destino, onJugada);
    };

    const cancelar = (ev) => ev.pointerId === gesto.id && volver();
    const tecla = (ev) => ev.key === "Escape" && volver();
    // Safari podría empezar a desplazar la página a mitad del arrastre.
    const retener = (ev) => gesto.activo && ev.cancelable && ev.preventDefault();

    gesto.abandonar = () => {
      limpiar();
      if (gesto.activo) {
        usePartidaStore.getState().selectionCard({});
      }
    };

    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", cancelar);
    window.addEventListener("keydown", tecla);
    boton.addEventListener("touchmove", retener, { passive: false });
  };

  // Si la mano desaparece a mitad del gesto, no deja nada pendiente.
  useEffect(() => () => actual.current?.abandonar(), []);

  return { enAire, flotante, iniciar, fueArrastre: () => movida.current };
};

export default useArrastre;
