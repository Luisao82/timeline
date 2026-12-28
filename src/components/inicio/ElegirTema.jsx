import TEMAS from "../../temas";
import Boton from "../ui/Boton";
import Pantalla from "../ui/Pantalla";

/* onElegir recibe el id del tema y empieza la partida */
const ElegirTema = ({ onElegir, onVolver }) => (
  <Pantalla titulo="¿A qué jugamos?">
    <ul className="flex w-full flex-col gap-3 apaisado:gap-2">
      {TEMAS.map((tema) => (
        <li key={tema.id}>
          <button
            type="button"
            onClick={() => onElegir(tema.id)}
            className="flex w-full items-center gap-3 rounded-2xl border-2 border-b-4 border-amber-700 bg-amber-400 p-2 text-left text-amber-950 shadow-md shadow-black/40 transition hover:bg-amber-300 active:translate-y-0.5"
          >
            <img
              src={`${import.meta.env.BASE_URL}${tema.portada}`}
              alt=""
              className="h-20 w-20 shrink-0 rounded-xl border-2 border-amber-950 object-fill apaisado:h-14 apaisado:w-14 alto:h-28 alto:w-28"
            />
            <span className="min-w-0">
              <span className="block font-lilita text-xl leading-tight alto:text-3xl">{tema.nombre}</span>{" "}
              <span className="block text-sm leading-tight alto:mt-1 alto:text-lg">{tema.descripcion}</span>
            </span>
          </button>
        </li>
      ))}
    </ul>
    <Boton variante="secundario" onClick={onVolver}>Atrás</Boton>
  </Pantalla>
);

export default ElegirTema;
