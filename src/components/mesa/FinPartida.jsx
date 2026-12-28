import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import Boton from "../ui/Boton";
import Icono from "../ui/Iconos";
import Modal from "../ui/Modal";

const FinPartida = ({ onCerrar, onRepetir, onTema, onCambiar }) => {
  const ganador = usePartidaStore((state) => state.ganador);
  const nMesa = usePartidaStore((state) => state.mesa.length);
  const nJugadores = usePlayersStore((state) => state.players.length);

  return (
    <Modal titulo="Fin de la partida" onCerrar={onCerrar}>
      <div className="flex flex-col items-center text-center">
        <Icono nombre="trofeo" className="h-20 w-20 text-amber-300 apaisado:h-10 apaisado:w-10" />
        <p className="w-full break-words font-lilita text-3xl leading-tight text-white">
          {nJugadores === 1 ? `¡Lo has conseguido, ${ganador?.nick}!` : `¡Gana ${ganador?.nick}!`}
        </p>
        <p className="mt-2">
          {nJugadores === 1 ? "Has colocado todas tus cartas." : "Fue quien antes se quedó sin cartas."} La línea de tiempo termina con {nMesa} cartas.
        </p>
      </div>
      <div className="mt-5 grid gap-3 apaisado:mt-3 apaisado:grid-cols-3">
        <Boton onClick={onRepetir} tamano="text-2xl" className="apaisado:col-span-3">Jugar otra vez</Boton>
        <Boton variante="secundario" onClick={onTema}>Cambiar tema</Boton>
        <Boton variante="secundario" onClick={onCambiar}>Cambiar jugadores</Boton>
        <Boton variante="secundario" onClick={onCerrar}>Ver la mesa</Boton>
      </div>
    </Modal>
  );
};

export default FinPartida;
