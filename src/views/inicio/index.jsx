import { useEffect, useState } from "react"
import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import { useLocation, useNavigate } from "react-router-dom";
import ElegirTema from "../../components/inicio/ElegirTema";
import RegJugadores from "../../components/inicio/RegJugadores";
import NJugadores from "../../components/inicio/NJugadores";

/* Pasos antes de la partida: cuántos jugadores, sus nombres y el tema. */
const Inicio = () => {

  const navigate = useNavigate();
  // "Cambiar tema" vuelve aquí con los nombres ya puestos, directamente al último paso.
  const nicksPrevios = useLocation().state?.nicks;
  const [nicks, setNicks] = useState(nicksPrevios ?? []);
  const [eligiendoTema, setEligiendoTema] = useState(Boolean(nicksPrevios));
  const iniciarPartida = usePartidaStore((state) => state.iniciarPartida);
  const reiniciarPartida = usePartidaStore((state) => state.reiniciarPartida);
  const nPlayers = usePlayersStore((state) => state.nPlayers);
  const setNPlayers = usePlayersStore((state) => state.setNPlayers);

  // Entrar o volver a "/" empieza siempre desde cero: sin jugadores, con el mazo completo.
  useEffect(() => {
    reiniciarPartida();
    setNPlayers(nicksPrevios?.length ?? 0);
  }, [reiniciarPartida, setNPlayers, nicksPrevios])

  if (eligiendoTema) {
    return (
      <ElegirTema
        onElegir={(tema) => {
          iniciarPartida(nicks, tema);
          navigate('/Partida');
        }}
        onVolver={() => setEligiendoTema(false)}
      />
    );
  }

  return nPlayers
    ? (
      <RegJugadores
        nicks={nicks}
        onSeguir={(nombres) => {
          setNicks(nombres);
          setEligiendoTema(true);
        }}
        onVolver={() => {
          setNicks([]);
          setNPlayers(0);
        }}
      />
    )
    : <NJugadores onHandleClickNJugardor={(num) => setNPlayers(Number(num))} />;
}

export default Inicio
