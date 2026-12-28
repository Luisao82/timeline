import usePartidaStore from "../../store/partida";
import { CartaTitulo } from "./Card";

// Solo en pantallas altas: en movil la carta elegida ya se ve marcada en la mano y en el aviso.
const SelectedCardBoard = () => {
  const cardSelected = usePartidaStore((state) => state.cardSelected);

  return (
    <section aria-label="Carta elegida" className="hidden w-44 shrink-0 flex-col items-center gap-2 alto:flex">
      <p className="font-lilita text-xl text-amber-300">Carta elegida</p>
      {cardSelected.id !== undefined
        ? <CartaTitulo carta={cardSelected} />
        : <div className="flex h-44 w-36 items-center justify-center rounded-xl border-2 border-dashed border-amber-200/60 text-sm text-amber-50">Ninguna</div>}
    </section>
  )
}

export default SelectedCardBoard
