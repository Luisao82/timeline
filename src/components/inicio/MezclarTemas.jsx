import { MINIMO_MEZCLA, TEMAS_MEZCLABLES, cartasPorTema, idMezcla } from "../../temas";
import Boton from "../ui/Boton";
import Pantalla from "../ui/Pantalla";

/*
Elegir varios temas para jugar con las mismas cartas de cada uno.
elegidos: ids marcados. onCambiar recibe la lista nueva y onJugar el id de la mezcla.
*/
const MezclarTemas = ({ elegidos, onCambiar, onJugar, onVolver }) => {
  const todos = elegidos.length === TEMAS_MEZCLABLES.length;
  const suficientes = elegidos.length >= MINIMO_MEZCLA;
  const porTema = cartasPorTema(elegidos);

  const alternar = (id) =>
    onCambiar(elegidos.includes(id) ? elegidos.filter((e) => e !== id) : [...elegidos, id]);

  return (
    <Pantalla titulo="¿Qué mezclamos?" amplia>
      <fieldset className="grid w-full gap-2 px-1.5 bajo:gap-1 md:grid-cols-2 md:gap-3 apaisado:grid-cols-2 apaisado:gap-1.5 raso:gap-1">
        <legend className="sr-only">Temas de la mezcla</legend>
        {TEMAS_MEZCLABLES.map((tema) => {
          const marcado = elegidos.includes(tema.id);
          return (
            <label
              key={tema.id}
              className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border-2 px-2 py-1 transition bajo:min-h-11 bajo:py-0.5 apaisado:min-h-11 apaisado:py-0.5 ${marcado
                ? "border-amber-700 bg-amber-400 text-amber-950"
                : "border-amber-500 bg-amber-950/80 text-amber-100 hover:bg-amber-900"}`}
            >
              <input type="checkbox" checked={marcado} onChange={() => alternar(tema.id)} className="h-6 w-6 shrink-0 accent-amber-950" />
              <img src={`${import.meta.env.BASE_URL}${tema.portada}`} alt="" width="400" height="400" className="h-10 w-10 shrink-0 rounded-lg bajo:h-9 bajo:w-9 apaisado:h-9 apaisado:w-9 alto:h-14 alto:w-14" />
              <span className="min-w-0 flex-1 font-lilita text-lg leading-tight bajo:text-base bajo:leading-tight raso:text-base raso:leading-none">{tema.nombre}</span>{" "}
              <span className="shrink-0 text-sm">{tema.cartas.length} cartas</span>
            </label>
          );
        })}
        <Boton
          variante="secundario"
          onClick={() => onCambiar(todos ? [] : TEMAS_MEZCLABLES.map((tema) => tema.id))}
          className="bajo:min-h-11 bajo:py-1 apaisado:min-h-11 apaisado:py-1"
        >
          {todos ? "Quitar todos" : "Marcar todos"}
        </Boton>
      </fieldset>
      <p className="px-1.5 text-center text-sm leading-tight text-amber-50 bajo:text-xs">
        {suficientes
          ? `Salen ${porTema} cartas de cada tema, al azar: tantas como tiene el más pequeño.`
          : "Las Batallas de Dragon Ball no se mezclan: van por el orden de la historia, no por año."}
      </p>
      <div className="flex w-full gap-3 px-1.5">
        <Boton variante="secundario" onClick={onVolver}>Atrás</Boton>
        <Boton disabled={!suficientes} onClick={() => onJugar(idMezcla(elegidos))} className="flex-1">
          {suficientes ? `Jugar con ${porTema * elegidos.length} cartas` : `Marca al menos ${MINIMO_MEZCLA} temas`}
        </Boton>
      </div>
    </Pantalla>
  );
};

export default MezclarTemas;
