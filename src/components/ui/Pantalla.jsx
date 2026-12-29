import logo from "../../assets/Logo.png";

// `amplia` encoge el logo y deja más sitio al contenido.
// Marco de las pantallas previas a la partida: el logo va en el flujo y nunca tapa el contenido.
const Pantalla = ({ titulo, amplia = false, children }) => (
  <main className={`pantalla flex flex-col items-center justify-center ${amplia ? "gap-3 bajo:gap-1 alto:gap-5" : "gap-5 bajo:gap-3 apaisado:gap-6 alto:gap-10"} apaisado:flex-row`}>
    <img src={logo} alt="Timeline" width="1536" height="544" className={`h-auto w-full ${amplia ? "max-w-[13rem] bajo:max-w-[8rem] md:max-w-[10rem] apaisado:hidden alto:max-w-xs" : "max-w-xs bajo:max-w-[13rem] sm:max-w-md apaisado:w-2/5 apaisado:max-w-sm alto:max-w-2xl"}`} />
    <div className={`flex w-full flex-col items-center ${amplia ? "max-w-md gap-3 bajo:gap-1.5 md:max-w-2xl apaisado:max-w-3xl apaisado:gap-1.5 alto:max-w-[52rem]" : "max-w-md gap-5 apaisado:gap-3 alto:max-w-xl"}`}>
      <h1 className="text-center font-lilita text-3xl leading-tight text-white apaisado:text-2xl alto:text-5xl">{titulo}</h1>
      {children}
    </div>
  </main>
);

export default Pantalla;
