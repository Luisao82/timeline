# Registro de cambios

Cambios relevantes de Timeline, de la versión más reciente a la más antigua.
El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/).

## [0.15.1] - 2026-12-31

### Cambiado
- Ilustración nueva para «Alien, el octavo pasajero»: un bicho que sale del pecho de un astronauta, en lugar del gato.

## [0.15.0] - 2026-12-31

### Añadido
- 156 películas nuevas en el tema Cine, que pasa de 57 a 213, cada una con su ilustración propia. Entre ellas, las de Studio Ghibli.

## [0.14.0] - 2026-12-31

### Cambiado
- Mezclas equilibradas: cada tema pone el mismo número de cartas, tantas como tenga el más pequeño, elegidas al azar en cada partida.

## [0.13.1] - 2026-12-31

### Corregido
- Con el móvil en horizontal y muy poca altura, la mesa cabe entera y las cartas de la mano ya no se cortan por abajo.

## [0.13.0] - 2026-12-31

### Añadido
- Partidas mezcladas: «Mezclar varios temas» deja marcar dos o más y jugar con todas sus cartas juntas. Cada carta dice si es película, serie, videojuego… Las Batallas de Dragon Ball no se mezclan, porque no van por año.

## [0.12.0] - 2026-12-29

### Cambiado
- Los temas se eligen en cuadros grandes con su ilustración. En el móvil van de cuatro en cuatro y se pasan con el dedo o con las flechas; en pantallas grandes se ven todos.

## [0.11.0] - 2026-12-29

### Añadido
- Tema Juegos de mesa: 78 juegos, del senet egipcio a los más modernos, ordenados por su primera edición y con una ilustración propia para cada uno.

## [0.10.2] - 2026-12-29

### Cambiado
- Icono de la aplicación: las cartas son ahora como las del juego, una con una rueda y otra con un cohete, y el reloj es más grande.

## [0.10.1] - 2026-12-29

### Cambiado
- Icono nuevo de la aplicación, con un reloj de bolsillo y dos cartas sobre los destellos de la baraja: se ve en la pestaña del navegador y al añadir el juego a la pantalla de inicio.

## [0.10.0] - 2026-12-29

### Añadido
- Tema Series y dibujos: 100 series de televisión, de El Zorro y Bonanza a Miércoles, ordenadas por su estreno original y con una ilustración propia para cada una.

## [0.9.0] - 2026-12-29

### Añadido
- Tema Cofradías de Sevilla: 45 hermandades, ordenadas por el año de fundación que da cada una, con sus nazarenos dibujados con los colores de su hábito.

## [0.8.0] - 2026-12-29

### Añadido
- Tema Monstruos y aventuras: 95 clásicos de la literatura, de Don Quijote a Cthulhu, con una ilustración propia para cada uno.

## [0.7.1] - 2026-12-29

### Cambiado
- Batallas de Dragon Ball: cuando dos rivales se enfrentan más de una vez, el título dice de qué combate se trata, como «Goku contra Vegeta, primer combate».

## [0.7.0] - 2026-12-29

### Añadido
- Tema Batallas de Dragon Ball: 85 combates de todas las sagas y varias películas, cada uno con un objeto ilustrado propio. Se ordenan por el momento de la historia y al colocarlos se ve el año y la saga.

## [0.6.0] - 2026-12-29

### Añadido
- 100 juegos más en el tema Videojuegos, que pasa a tener 200, cada uno con su ilustración: más recreativas, juegos españoles y títulos de PC, consola y móvil hasta hoy.

## [0.5.2] - 2026-12-28

### Cambiado
- El título de la línea de tiempo y el de la mano van en una franja propia, y la sombra de los lados ya no parece cortada.

## [0.5.1] - 2026-12-28

### Añadido
- El acierto y el fallo salen en grande en el centro de la pantalla, con confeti al acertar. Se quitan solos a los pocos segundos o al tocar.

### Corregido
- La sombra de los lados de la línea de tiempo y de la mano ya no se sale por las esquinas redondeadas.

## [0.5.0] - 2026-12-28

### Añadido
- Temas: después de escribir los nombres se elige a qué jugar.
- Tema Cine: 57 películas con su año de estreno original en cualquier país, cada una con su ilustración.
- Tema Videojuegos: 100 juegos de recreativas, Atari, Spectrum, Amstrad, consolas y PC, con el año de su primer lanzamiento y su ilustración.
- «Cambiar tema» al terminar la partida, con los mismos jugadores.
- La línea de tiempo y las reglas indican qué significa el año en cada tema.

### Cambiado
- Al volver atrás desde la elección de tema se conservan los nombres.

## [0.4.0] - 2026-12-28

### Añadido
- Ilustración retro propia para cada una de las 57 cartas, visible en la mano, el mazo y la línea de tiempo.
- Agente `ilustrador-cartas`, con la guía de estilo para dibujar cartas nuevas.

### Cambiado
- Las cartas repetidas o muy parecidas son ahora inventos distintos: Mecanismo de Anticitera, Válvula Triodo, Cine Sonoro, Disco de Nipkow, Radiactividad, Teatro Óptico y Cadena de Montaje.
- Vidrio, Moneda y Gafas sustituyen a tres cartas de fecha dudosa.
- La Declaración de Independencia pasa a titularse «Independencia de EE. UU.».

### Corregido
- Fechas, descripciones y erratas de las cartas.

## [0.3.0] - 2026-12-28

### Cambiado
- Las cartas se colocan arrastrándolas desde la mano hasta un hueco de la línea de tiempo, con ratón o con el dedo. Si se sueltan fuera de un destino, vuelven a la mano sin perder el turno. Con teclado se siguen eligiendo carta y hueco.

## [0.2.0] - 2026-12-28

Puesta al día del juego: sin vulnerabilidades conocidas, sin los fallos detectados y adaptado al móvil.

### Añadido
- Final de partida con ganador y opción de jugar otra vez.
- Menú con las reglas, panel de jugadores y confirmación al salir de la partida.
- Tests del juego, incluidas partidas completas de 1 a 4 jugadores.
- Comando `npm run start:movil` para probar el juego desde el móvil en la misma wifi.
- Agentes de Claude Code para mantener el proyecto (`.claude/agents/`).
- Este registro de cambios.

### Cambiado
- Diseño nuevo, adaptado a móvil (vertical y horizontal), tablet y escritorio.
- Todos los textos de la interfaz están en español.
- Vite y Vitest sustituyen a Create React App, que está abandonado.
- `react-router-dom` pasa de la versión 6 a la 7.

### Corregido
- Entrar directamente o recargar en `/Partida` ya no rompe la app: lleva al inicio.
- Una partida nueva ya no arrastra jugadores, mesa ni mensajes de la anterior.
- Las cartas del mismo año se aceptan en cualquier orden entre ellas.
- Quedarse sin cartas en el mazo ya no introduce cartas vacías.
- Ya no se puede empezar con nombres de jugador vacíos.
- El barajado es uniforme y no altera los datos de las cartas.

### Eliminado
- Dependencia `axios`, que no se usaba, y restos de la plantilla de Create React App.

### Seguridad
- De 74 vulnerabilidades en las dependencias (5 críticas y 38 altas) a ninguna, según `npm audit`.

## [0.1.0]

Primera versión del juego.
