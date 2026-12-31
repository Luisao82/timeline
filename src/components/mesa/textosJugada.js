/* Frases que explican el resultado de una jugada (ver jugarEnHueco). */
const textoFallo = ({ carta, nick, robadas }) => {
  const robo = robadas > 0
    ? `${nick} roba ${robadas} ${robadas === 1 ? "carta" : "cartas"}.`
    : "No quedaban cartas para robar.";
  return `«${carta.title}» no va ahí. ${robo}`;
};

const textoAcierto = ({ carta, nick, sinCartas, gana }, terminada, tema) => {
  if (gana) return `${nick} se queda sin cartas y gana.${terminada ? "" : " Los demás siguen jugando."}`;
  if (sinCartas) return `${nick} se queda sin cartas.`;
  return `${tema.acierto(carta.title, carta.yearShow, carta).replace(/\.$/, "")}.`;
};

export const textoJugada = (jugada, terminada, tema) =>
  jugada.acierto ? textoAcierto(jugada, terminada, tema) : textoFallo(jugada);
