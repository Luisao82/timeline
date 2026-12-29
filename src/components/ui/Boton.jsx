const variantes = {
  principal: "border-amber-700 bg-amber-400 text-amber-950 hover:bg-amber-300",
  secundario: "border-amber-500 bg-amber-950/80 text-amber-100 hover:bg-amber-900",
  peligro: "border-red-950 bg-red-700 text-white hover:bg-red-600",
};

const Boton = ({ variante = "principal", tamano = "text-lg", className = "", type = "button", ...props }) => (
  <button
    type={type}
    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border-2 border-b-4 px-5 py-2 text-center font-lilita leading-tight shadow-md shadow-black/40 transition active:translate-y-0.5 disabled:pointer-events-none disabled:opacity-40 ${tamano} ${variantes[variante]} ${className}`}
    {...props}
  />
);

export default Boton;
