import usePartidaStore from "../../store/partida";
import { CartaTitulo } from "./Card";

const Deck = () => {
  const mazo = usePartidaStore((state) => state.mazo);
  // Carta visible del mazo; con el mazo vacio no hay ninguna
  const card = mazo[0];

  return (
    <section aria-label="Mazo" className="flex min-w-0 items-center gap-2 rounded-xl bg-stone-950/60 px-3 py-1.5 text-sm text-amber-50 bajo:py-1 apaisado:w-80 raso:w-60 raso:py-0.5 apaisado:shrink-0 alto:w-44 alto:shrink-0 alto:flex-col alto:bg-transparent alto:p-0">
      <p className="shrink-0 font-lilita text-base text-amber-300 alto:text-xl">Mazo · {mazo.length}</p>
      {card ? (
        <>
          <p className="min-w-0 flex-1 leading-tight bajo:text-xs bajo:leading-tight apaisado:text-xs apaisado:leading-tight raso:text-[0.6875rem] raso:leading-tight alto:hidden">Siguiente: <strong>{card.title}</strong>{card.tipo && ` (${card.tipo.toLowerCase()})`}</p>
          <div className="hidden alto:block"><CartaTitulo carta={card} /></div>
        </>
      ) : (
        <p className="alto:flex alto:h-44 alto:w-36 alto:items-center alto:justify-center alto:rounded-xl alto:border-2 alto:border-dashed alto:border-amber-200/60 alto:text-center">No quedan cartas</p>
      )}
    </section>
  )
}

export default Deck;
