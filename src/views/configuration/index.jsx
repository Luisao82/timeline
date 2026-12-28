import { useNavigate } from "react-router-dom"
import usePartidaStore from "../../store/partida"
import Boton from "../../components/ui/Boton"
import Pantalla from "../../components/ui/Pantalla"

const Ajuste = ({ id, etiqueta, ayuda, min, max, valor, onCambio }) => (
  <div>
    <div className="flex items-baseline justify-between gap-3 font-lilita">
      <label htmlFor={id} className="text-xl text-amber-200">{etiqueta}</label>
      <output htmlFor={id} className="text-3xl leading-none text-white">{valor}</output>
    </div>
    <div className="flex items-center gap-3 text-base text-amber-100">
      <span aria-hidden="true">{min}</span>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        value={valor}
        aria-describedby={`${id}-ayuda`}
        onChange={(e) => onCambio(Number(e.target.value))}
        className="h-11 min-w-0 flex-1 cursor-pointer accent-amber-400"
      />
      <span aria-hidden="true">{max}</span>
    </div>
    <p id={`${id}-ayuda`} className="text-sm text-amber-50">{ayuda}</p>
  </div>
)

const Configuration = () => {
  const navigate = useNavigate();
  const nCartas = usePartidaStore((state) => state.nCartas);
  const cardsSteals = usePartidaStore((state) => state.cardsSteals);
  const setNCards = usePartidaStore((state) => state.setNCards);
  const setCardsSteal = usePartidaStore((state) => state.setCardsSteal);

  return (
    <Pantalla titulo="Ajustes">
      <div className="flex w-full flex-col gap-5 rounded-3xl border-2 border-amber-600 bg-stone-950/60 p-4 apaisado:gap-2 apaisado:p-3">
        <Ajuste
          id="cartas-robar"
          etiqueta="Cartas por fallo"
          ayuda="Las que robas del mazo al colocar mal una carta. Cuantas más, más difícil."
          min={1}
          max={3}
          valor={cardsSteals}
          onCambio={setCardsSteal}
        />
        <Ajuste
          id="cartas-iniciales"
          etiqueta="Cartas iniciales"
          ayuda="Las que recibe cada jugador al empezar. Cuantas más, más larga es la partida."
          min={5}
          max={8}
          valor={nCartas}
          onCambio={setNCards}
        />
      </div>
      <Boton onClick={() => navigate('/')} tamano="text-xl" className="w-full sm:w-auto">Guardar y volver</Boton>
    </Pantalla>
  )
}

export default Configuration
