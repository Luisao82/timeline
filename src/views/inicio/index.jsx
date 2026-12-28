import { useEffect } from "react"
import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import { useNavigate } from "react-router-dom";
import RegJugadores from "../../components/inicio/RegJugadores";
import NJugadores from "../../components/inicio/NJugadores";

const Inicio = () => {

  const navigate = useNavigate();
  const iniciarPartida = usePartidaStore((state) => state.iniciarPartida);
  const reiniciarPartida = usePartidaStore((state) => state.reiniciarPartida);
  const nPlayers = usePlayersStore((state) => state.nPlayers);
  const setNPlayers = usePlayersStore((state) => state.setNPlayers);

  // Entrar o volver a "/" empieza siempre desde cero: sin jugadores, con el mazo completo.
  useEffect(() => {
    reiniciarPartida();
  }, [reiniciarPartida])

  const handleJugar = (nicks) => {
    iniciarPartida(nicks);
    navigate('/Partida');
  };

  return nPlayers
    ? <RegJugadores onJugar={handleJugar} onVolver={() => setNPlayers(0)} />
    : <NJugadores onHandleClickNJugardor={(num) => setNPlayers(Number(num))} />;
}

export default Inicio
