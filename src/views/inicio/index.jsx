import { useEffect, useState } from "react"
import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import { useNavigate } from "react-router-dom";
import RegJugadores from "../../components/inicio/RegJugadores";
import NJugadores from "../../components/inicio/NJugadores";

const Inicio = () => {

  const navigate = useNavigate();
  const [nick, setNick] = useState([])

  const { iniciarPartida, reiniciarPartida } = usePartidaStore(state => ({
    iniciarPartida: state.iniciarPartida,
    reiniciarPartida: state.reiniciarPartida,
  }));

  const { nPlayers, setNPlayers } = usePlayersStore(state => ({
    nPlayers: state.nPlayers,
    setNPlayers: state.setNPlayers,
  }))

  // Entrar o volver a "/" empieza siempre desde cero: sin jugadores, con el mazo completo.
  useEffect(() => {
    reiniciarPartida();
  }, [reiniciarPartida])

  const handleClickJugar = () => {
    // nick[0] no se usa: los jugadores son 1..nPlayers
    const nicks = [];
    for (let i = 1; i <= nPlayers; i++) {
      const texto = (nick[i] ?? "").trim();
      if (texto === "") {
        alert("Debes introducir un Nick");
        return;
      }
      nicks.push(texto);
    }
    iniciarPartida(nicks);
    navigate('/Partida');
  };

  const handleClickNJugadores = (num) => setNPlayers(Number(num));

  return (
    <div className=" bg-fondo bg-cover">
      {nPlayers ? <RegJugadores onHandleClickJugar={handleClickJugar} setNick={setNick} nick={nick} /> : <NJugadores onHandleClickNJugardor={handleClickNJugadores} />}
    </div>
  )


}

export default Inicio
