import { useRef, useState } from "react";
import usePlayersStore from "../../store/players";
import Boton from "../ui/Boton";
import Pantalla from "../ui/Pantalla";

/*
nicks: nombres ya escritos, si se vuelve del paso siguiente.
onSeguir recibe la lista de nombres ya limpios, uno por jugador.
*/
const RegJugadores = ({ nicks = [], onSeguir, onVolver }) => {
  const nPlayers = usePlayersStore((state) => state.nPlayers);
  const [nombres, setNombres] = useState(() => Array.from({ length: nPlayers }, (_, i) => nicks[i] ?? ""));
  const [revisado, setRevisado] = useState(false);
  const campos = useRef([]);

  const falta = nombres.map((n) => n.trim() === "");
  const faltan = falta.flatMap((f, i) => (f ? [i + 1] : []));

  const cambiar = (indice, valor) =>
    setNombres((lista) => lista.map((n, i) => (i === indice ? valor : n)));

  const enviar = (e) => {
    e.preventDefault();
    if (faltan.length > 0) {
      setRevisado(true);
      campos.current[faltan[0] - 1].focus();
      return;
    }
    onSeguir(nombres.map((n) => n.trim()));
  };

  return (
    <Pantalla titulo={nPlayers === 1 ? "Escribe tu nombre" : "Escribid los nombres"}>
      <form onSubmit={enviar} noValidate className="flex w-full flex-col gap-4 apaisado:gap-2">
        <div className="grid gap-3 apaisado:grid-cols-2 apaisado:gap-x-4 apaisado:gap-y-2">
          {nombres.map((nombre, i) => {
            const error = revisado && falta[i];
            return (
              <div key={i}>
                <label htmlFor={`jugador-${i}`} className="mb-1 block font-lilita text-lg leading-tight text-amber-200">
                  Jugador {i + 1}
                </label>
                <input
                  ref={(el) => { campos.current[i] = el; }}
                  id={`jugador-${i}`}
                  type="text"
                  maxLength={20}
                  autoComplete="off"
                  value={nombre}
                  onChange={(e) => cambiar(i, e.target.value)}
                  aria-invalid={error}
                  aria-describedby={error ? `error-${i}` : undefined}
                  className={`h-12 w-full rounded-xl border-2 bg-stone-950/70 px-3 text-lg text-white ${error ? "border-red-400" : "border-amber-500"}`}
                />
                {error && <p id={`error-${i}`} className="mt-1 text-sm font-semibold text-red-200">Falta el nombre del jugador {i + 1}.</p>}
              </div>
            );
          })}
        </div>
        <div role="alert" className="sr-only">
          {revisado && faltan.length > 0 && `Faltan nombres: jugador ${faltan.join(", ")}.`}
        </div>
        <div className="flex gap-3">
          <Boton variante="secundario" onClick={onVolver}>Atrás</Boton>
          <Boton type="submit" tamano="text-2xl" className="flex-1">Elegir tema</Boton>
        </div>
      </form>
    </Pantalla>
  );
};

export default RegJugadores;
