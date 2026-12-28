import Card from "./Card";
import usePartidaStore from "../../store/partida";

const Deck = () => {

  // Carta visible del mazo; con el mazo vacio no se muestra ninguna
  const { mazo } = usePartidaStore(state => ({
    mazo: state.mazo
  }))
  const card = mazo[0] ?? {};

  return (
    <div className="flex flex-col border-4 mx-10 px-10 py-5 rounded-lg border-white w-full h-full text-center">
      <p className=" font-lilita text-xl text-white">DECK</p>
      <div className="absolute mt-6"><Card {...card} showImage /></div>
    </div>
  )
}

export default Deck;