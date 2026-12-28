import { useState } from "react";
import usePartidaStore from "../../store/partida";
import { buscarTema } from "../../temas";
import Boton from "../ui/Boton";
import Modal from "../ui/Modal";

const MenuPartida = ({ onCerrar, onSalir }) => {
  const cardsSteals = usePartidaStore((state) => state.cardsSteals);
  const tema = buscarTema(usePartidaStore((state) => state.tema));
  const terminada = usePartidaStore((state) => state.partidaTerminada);
  const [confirmando, setConfirmando] = useState(false);

  if (confirmando) {
    return (
      <Modal key="salir" titulo="¿Salir de la partida?" onCerrar={onCerrar}>
        <p>Se perderá la partida en curso y volveréis a la pantalla de inicio.</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row-reverse">
          <Boton onClick={onCerrar} className="flex-1">Seguir jugando</Boton>
          <Boton variante="peligro" onClick={onSalir} className="flex-1">Salir</Boton>
        </div>
      </Modal>
    );
  }

  return (
    <Modal key="menu" titulo="Cómo se juega" onCerrar={onCerrar}>
      <ol className="list-decimal space-y-2 pl-5">
        <li>Arrastra una carta de tu mano hasta la línea de tiempo.</li>
        <li>Suéltala en el hueco <strong>+</strong> donde creas que va. Si la sueltas fuera, vuelve a tu mano y no pierdes el turno.</li>
        <li>Si aciertas, se queda en la mesa. Si fallas, vuelve al mazo y robas {cardsSteals} {cardsSteals === 1 ? "carta" : "cartas"}.</li>
      </ol>
      <p className="mt-3"><strong>Tema: {tema.nombre}.</strong> {tema.regla}</p>
      <p className="mt-3">Gana quien antes se quede sin cartas. Los demás siguen hasta terminar las suyas.</p>
      <p className="mt-3 text-sm">Con teclado: elige la carta con Intro y después el hueco.</p>
      <div className="mt-5 flex flex-col gap-3">
        <Boton onClick={onCerrar}>Volver a la partida</Boton>
        <Boton variante="secundario" onClick={() => (terminada ? onSalir() : setConfirmando(true))}>Salir de la partida</Boton>
      </div>
    </Modal>
  );
};

export default MenuPartida;
