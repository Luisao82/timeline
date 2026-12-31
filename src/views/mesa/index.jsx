import { useCallback, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import AvisoJugada from "../../components/mesa/AvisoJugada";
import Cabecera from "../../components/mesa/Cabecera";
import CartasMesa from "../../components/mesa/CartasMesa";
import Deck from "../../components/mesa/Deck";
import FinPartida from "../../components/mesa/FinPartida";
import ListPlayers from "../../components/mesa/ListPlayers";
import MenuPartida from "../../components/mesa/MenuPartida";
import Msn from "../../components/mesa/Msn";
import Player from "../../components/mesa/Player";
import SelectedCardBoard from "../../components/mesa/SelectedCardBoard";
import Boton from "../../components/ui/Boton";
import Modal from "../../components/ui/Modal";
import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";

const Mesa = () => {
  const navigate = useNavigate();
  const nJugadores = usePlayersStore((state) => state.players.length);
  const terminada = usePartidaStore((state) => state.partidaTerminada);
  const iniciarPartida = usePartidaStore((state) => state.iniciarPartida);

  const [abierto, setAbierto] = useState(null); // null, "jugadores" o "menu"
  const [finVisto, setFinVisto] = useState(false); // se ha cerrado el resultado para ver la mesa
  const [jugada, setJugada] = useState(null);
  const [aviso, setAviso] = useState(null); // jugada que se anuncia en grande, con un número propio
  const cerrarAviso = useCallback(() => setAviso(null), []);

  // Sin jugadores (entrada directa o recarga) no hay partida: volver al inicio.
  if (nJugadores === 0) {
    return <Navigate to="/" replace />;
  }

  const alJugar = (nueva) => {
    setJugada(nueva);
    setAviso((anterior) => ({ jugada: nueva, n: (anterior?.n ?? 0) + 1 }));
  };
  const cerrar = () => setAbierto(null);
  const salir = () => navigate("/");
  const nicks = () => usePlayersStore.getState().players.map((j) => j.nick);
  const cambiarTema = () => navigate("/", { state: { nicks: nicks() } });
  const repetir = () => {
    iniciarPartida(nicks());
    setJugada(null);
    setAviso(null);
    setFinVisto(false);
  };

  return (
    <div className="pantalla flex gap-4">
      <main className="flex min-w-0 flex-1 flex-col gap-1.5 alto:gap-3 raso:gap-1">
        <Cabecera onJugadores={() => setAbierto("jugadores")} onMenu={() => setAbierto("menu")} />
        <CartasMesa jugada={jugada} onJugada={alJugar} />
        <div className="flex flex-col gap-1.5 apaisado:flex-row-reverse apaisado:items-stretch alto:flex-row-reverse alto:gap-4">
          <SelectedCardBoard />
          <Msn jugada={jugada} />
          <Deck />
        </div>
        {terminada ? (
          <div className="flex flex-wrap justify-center gap-3 rounded-2xl border-2 border-amber-700/70 bg-stone-950/50 p-4">
            <Boton onClick={repetir}>Jugar otra vez</Boton>
            <Boton variante="secundario" onClick={() => setFinVisto(false)}>Ver resultado</Boton>
          </div>
        ) : <Player onJugada={alJugar} />}
      </main>

      <aside aria-label="Jugadores" className="hidden w-72 shrink-0 lg:block">
        <div tabIndex={0} role="group" aria-label="Lista de jugadores" className="sticky top-3 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-3xl border-l-4 border-amber-500 bg-gradient-to-r from-stone-800 to-stone-700 p-3">
          <h2 className="mb-3 text-center font-lilita text-2xl text-amber-200">Jugadores</h2>
          <ListPlayers />
        </div>
      </aside>

      {abierto === "jugadores" && (
        <Modal titulo="Jugadores" forma="panel" onCerrar={cerrar}><ListPlayers /></Modal>
      )}
      {abierto === "menu" && <MenuPartida onCerrar={cerrar} onSalir={salir} />}
      {aviso && <AvisoJugada key={aviso.n} jugada={aviso.jugada} onCerrar={cerrarAviso} />}
      {terminada && !finVisto && !abierto && !aviso && (
        <FinPartida onCerrar={() => setFinVisto(true)} onRepetir={repetir} onTema={cambiarTema} onCambiar={salir} />
      )}
    </div>
  )
}

export default Mesa
