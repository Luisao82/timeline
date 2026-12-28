import { create } from "zustand";

/*
Estado visual del arrastre, aparte de la partida:
arrastrando: hay una carta en el aire.
destino: hueco sobre el que caería al soltarla (-1 = antes de la primera carta), o null si volvería a la mano.
*/
const useArrastreStore = create(() => ({ arrastrando: false, destino: null }));

export default useArrastreStore;
