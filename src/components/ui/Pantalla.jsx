import logo from "../../assets/Logo.png";

// Marco de las pantallas previas a la partida: el logo va en el flujo y nunca tapa el contenido.
const Pantalla = ({ titulo, children }) => (
  <main className="pantalla flex flex-col items-center justify-center gap-5 bajo:gap-3 apaisado:flex-row apaisado:gap-6 alto:gap-10">
    <img src={logo} alt="Timeline" width="1536" height="544" className="h-auto w-full max-w-xs bajo:max-w-[13rem] sm:max-w-md apaisado:w-2/5 apaisado:max-w-sm alto:max-w-2xl" />
    <div className="flex w-full max-w-md flex-col items-center gap-5 apaisado:gap-3 alto:max-w-xl">
      <h1 className="text-center font-lilita text-3xl leading-tight text-white apaisado:text-2xl alto:text-5xl">{titulo}</h1>
      {children}
    </div>
  </main>
);

export default Pantalla;
