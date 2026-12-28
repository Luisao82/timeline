import { useNavigate } from "react-router-dom";
import BtnNJugadores from "./BtnNJugadores";
import Boton from "../ui/Boton";
import Pantalla from "../ui/Pantalla";
import imgSetting from "../../assets/setting.png";

const NJugadores = ({ onHandleClickNJugardor }) => {
  const navigate = useNavigate();

  return (
    <Pantalla titulo="¿Cuántos jugadores?">
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 apaisado:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <BtnNJugadores key={n} index={n} onHandleClickNPlayer={onHandleClickNJugardor} />
        ))}
      </div>
      <p className="max-w-sm text-center text-base text-amber-50">
        Coloca tus cartas en orden cronológico. Gana quien antes se quede sin ninguna.
      </p>
      <Boton variante="secundario" onClick={() => navigate("/Configuration")}>
        <img src={imgSetting} alt="" className="h-7 w-7 brightness-0 invert" />
        Ajustes
      </Boton>
    </Pantalla>
  );
};

export default NJugadores;
