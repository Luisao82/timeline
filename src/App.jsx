import { useEffect } from "react";

import usePartidaStore from "./store/partida";
import Router from "./router";

const App = () => {

  const { getCards } = usePartidaStore(state => ({
    getCards: state.getCards    
    
   }));

  // Llena el mazo al arrancar. Es idempotente: StrictMode puede ejecutar el efecto dos veces.
  useEffect(() => {
    getCards();
  },[getCards])

  return (
    <div >
      <Router />
    </div>
  );
}

export default App;
