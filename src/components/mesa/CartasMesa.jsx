import { Fragment } from "react";
import usePartidaStore from "../../store/partida";
import usePlayersStore from "../../store/players";
import FilaDesplazable from "../ui/FilaDesplazable";
import Icono from "../ui/Iconos";
import { CartaMesa } from "./Card";

const nombreHueco = (mesa, index) => {
	const izquierda = mesa[index];
	const derecha = mesa[index + 1];
	if (!izquierda) return `Colocar antes de ${derecha.title}, ${derecha.yearShow}`;
	if (!derecha) return `Colocar después de ${izquierda.title}, ${izquierda.yearShow}`;
	return `Colocar entre ${izquierda.title}, ${izquierda.yearShow}, y ${derecha.title}, ${derecha.yearShow}`;
};

const Hueco = ({ nombre, activo, onClick }) => (
	<button
		type="button"
		data-hueco
		aria-label={nombre}
		onClick={onClick}
		className={`mx-0.5 flex w-12 shrink-0 items-center justify-center rounded-xl border-2 border-dashed transition alto:w-14 ${activo
			? "border-amber-950 bg-amber-300 text-amber-950 shadow-lg shadow-amber-400/40 hover:bg-amber-200"
			: "border-amber-200/60 bg-black/20 text-amber-100/80"}`}
	>
		<Icono nombre="mas" className={activo ? "h-8 w-8 motion-safe:animate-pulse" : "h-5 w-5"} />
	</button>
);

/*
jugada: datos de la última jugada, para señalar la carta recién colocada.
onJugada: recibe lo que ha pasado al jugar { acierto, carta, nick, robadas, sinCartas, gana }.
*/
const CartasMesa = ({ jugada = null, onJugada }) => {
	const mesa = usePartidaStore((state) => state.mesa);
	const haySeleccion = usePartidaStore((state) => state.cardSelected.id !== undefined);

	// index es el hueco: -1 antes de la primera carta, y k despues de mesa[k]
	const handleClickPosition = (index) => {
		const { jugarCarta, cardSelected, turnoPlayer, ganador, partidaTerminada } = usePartidaStore.getState();
		const antes = usePlayersStore.getState().players[turnoPlayer];
		jugarCarta(index);

		if (partidaTerminada || cardSelected.id === undefined) {
			return;
		}
		// El store no dice cuantas cartas se han robado: se deduce comparando la mano.
		const despues = usePlayersStore.getState().players[turnoPlayer];
		const acierto = usePartidaStore.getState().msn.type === 1;
		onJugada?.({
			acierto,
			carta: cardSelected,
			nick: antes.nick,
			robadas: despues.cards.length - antes.cards.length + 1,
			sinCartas: despues.cards.length === 0,
			gana: ganador === null && usePartidaStore.getState().ganador !== null,
		});
	}

	const idNueva = jugada?.acierto ? jugada.carta.id : null;

	return (
		<FilaDesplazable
			nombre="Línea de tiempo"
			titulo={`Línea de tiempo · ${mesa.length}`}
			idVisible={idNueva}
			className={`flex-1 rounded-2xl border-2 bg-gradient-to-b from-amber-900/90 to-amber-950/90 transition-colors ${haySeleccion ? "border-amber-300" : "border-amber-700"}`}
		>
			{mesa.map((carta, index) => (
				<Fragment key={carta.id}>
					{index === 0 && <Hueco nombre={nombreHueco(mesa, -1)} activo={haySeleccion} onClick={() => handleClickPosition(-1)} />}
					<CartaMesa carta={carta} nueva={carta.id === idNueva} />
					<Hueco nombre={nombreHueco(mesa, index)} activo={haySeleccion} onClick={() => handleClickPosition(index)} />
				</Fragment>
			))}
		</FilaDesplazable>
	)
}

export default CartasMesa
