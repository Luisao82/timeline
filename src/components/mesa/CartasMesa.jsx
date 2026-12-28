import { Fragment } from "react";
import usePartidaStore from "../../store/partida";
import useArrastreStore from "../../store/arrastre";
import { buscarTema } from "../../temas";
import FilaDesplazable from "../ui/FilaDesplazable";
import Icono from "../ui/Iconos";
import { CartaMesa } from "./Card";
import jugarEnHueco from "./jugarEnHueco";

const nombreHueco = (mesa, index) => {
	const izquierda = mesa[index];
	const derecha = mesa[index + 1];
	if (!izquierda) return `Colocar antes de ${derecha.title}, ${derecha.yearShow}`;
	if (!derecha) return `Colocar después de ${izquierda.title}, ${izquierda.yearShow}`;
	return `Colocar entre ${izquierda.title}, ${izquierda.yearShow}, y ${derecha.title}, ${derecha.yearShow}`;
};

// destino: la carta que se arrastra caería aquí al soltarla.
const Hueco = ({ nombre, activo, destino, onClick }) => (
	<button
		type="button"
		data-hueco
		data-destino={destino || undefined}
		aria-label={nombre}
		onClick={onClick}
		className={`mx-0.5 flex w-12 shrink-0 items-center justify-center rounded-xl border-2 transition alto:w-14 ${destino
			? "border-solid border-amber-950 bg-white text-amber-950 ring-4 ring-amber-400"
			: activo ? "border-dashed border-amber-950 bg-amber-300 text-amber-950 shadow-lg shadow-amber-400/40 hover:bg-amber-200"
			: "border-dashed border-amber-200/60 bg-black/20 text-amber-100/80"}`}
	>
		<Icono nombre="mas" className={activo ? "h-8 w-8 motion-safe:animate-pulse" : "h-5 w-5"} />
	</button>
);

/*
jugada: datos de la última jugada, para señalar la carta recién colocada.
onJugada: recibe lo que ha pasado al jugar (ver jugarEnHueco).
*/
const CartasMesa = ({ jugada = null, onJugada }) => {
	const mesa = usePartidaStore((state) => state.mesa);
	const tema = buscarTema(usePartidaStore((state) => state.tema));
	const haySeleccion = usePartidaStore((state) => state.cardSelected.id !== undefined);
	const destino = useArrastreStore((state) => state.destino);

	const idNueva = jugada?.acierto ? jugada.carta.id : null;

	return (
		<FilaDesplazable
			nombre="Línea de tiempo"
			titulo={<>Línea de tiempo · {mesa.length} <span className="ml-1 text-xs text-amber-100 alto:text-base">{tema.fecha}</span></>}
			idVisible={idNueva}
			className={`flex-1 rounded-2xl border-2 bg-gradient-to-b from-amber-900/90 to-amber-950/90 transition-colors ${haySeleccion ? "border-amber-300" : "border-amber-700"}`}
		>
			{mesa.map((carta, index) => (
				<Fragment key={carta.id}>
					{index === 0 && <Hueco nombre={nombreHueco(mesa, -1)} activo={haySeleccion} destino={destino === -1} onClick={() => jugarEnHueco(-1, onJugada)} />}
					<CartaMesa carta={carta} nueva={carta.id === idNueva} />
					<Hueco nombre={nombreHueco(mesa, index)} activo={haySeleccion} destino={destino === index} onClick={() => jugarEnHueco(index, onJugada)} />
				</Fragment>
			))}
		</FilaDesplazable>
	)
}

export default CartasMesa
