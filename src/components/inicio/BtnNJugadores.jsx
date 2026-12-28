import Boton from "../ui/Boton";

const BtnNJugadores = ({ index, onHandleClickNPlayer }) => (
  <Boton
    onClick={() => onHandleClickNPlayer(index)}
    aria-label={`${index} ${Number(index) === 1 ? "jugador" : "jugadores"}`}
    tamano="text-4xl"
    className="min-h-16 w-full"
  >
    {index}
  </Boton>
);

export default BtnNJugadores;
