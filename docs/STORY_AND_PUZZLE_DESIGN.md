# BRITPOP MANSION — Arquitectura Narrativa, Escenarios, Puzles y Finales (v2)

> **Estado del diseño:** Guion estructural revisado (previo a diálogos finales, arte visual y diseño sonoro).  
> **Público objetivo:** Jugadores de 35 a 50 años —y amantes del Britpop, la crítica musical, la literatura pop de los 90 y la comedia romántica inteligente.  
> **Coordenadas cinematográficas:** Comedia romántica de desencuentros y timidez británica (*Cuatro Bodas y un Funeral*, 1994 + *Before Sunrise*, 1995) + crónica coral irónica y caótica de la industria indie (*24 Hour Party People*, 2002 + *Alta Fidelidad*, novela de 1995 + *Withnail & I*, 1987) + narrativa paralela de habitaciones conectadas (*Maniac Mansion*, 1987).

---

## 1. Tesis dramática y motor central (Por qué importa la historia)

1. **El disparador emocional y la comedia de enredos:**  
   En lugar de buscar un casete por un simple recado de disquería, **el verdadero motor del Acto II combina *24 Hour Party People* con *Cuatro Bodas***: Damian Rook (*Rainy Day Records*) manda a prensar **500 vinilos de 7" de edición limitada** para la semana de la batalla Blur vs. Oasis… y, por culpa de un apagón en el sótano y una caja mal etiquetada, **envía a fábrica el TDK máster equivocado: aquel en cuya Cara B Jude Mercer grabó a las 3 de la mañana una canción confesional y torpe dedicada a Pippa Thorne**.  
   Si no interceptan la prueba de prensado y las cajas antes del lanzamiento del lunes, el secreto más vulnerable de Jude va a girar en las bandejas de medio Londres —incluida la de **Gid**, el nuevo y encantador novio de Pippa.
2. **Sin villanos de caricatura:** Nadie conspira por maldad. Cada choque surge del orgullo (*High Fidelity*: esconder sentimientos detrás de listas Top 5 y reseñas ácidas), el pánico económico (Simon vendiendo el ampli para huir), la presión de cierre editorial (Tamsin en *Melody Maker*) o la torpeza afectuosa (Gid tropezando con el cable del contestador Panasonic).
3. **Eje romántico (Chico + Chica) en elenco coral:** **Jude Mercer** (Glasgow) y **Pippa Thorne** (Brighton). El jugador elige cualquier trío entre los **6 habitantes británicos/irlandeses**; si uno o ambos no están en el trío activo, siguen vivos en la casa y la historia avanza mediante **escenas paralelas estilo *Maniac Mansion*** y elecciones del grupo.
4. **Cero reloj de juego ni Game Over definitivo:** Todo progresa por escenas e hitos; los accidentes plausibles (vapores químicos en cuarto oscuro, descarga en consola, reja nocturna del subte) activan el **Sistema de Fatalidad Reversible**.

---

## 2. Cronología blindada en 4 épocas (guiños musicales, literarios, TV y cine sin anacronismos)

| Era | Fecha exacta | Referentes reales integrados (música, libros, revistas, TV y cine) | Prohibido estrictamente (anacronismo) |
| :--- | :--- | :--- | :--- |
| **Prólogo & Epílogo (`2024-08`)** | Martes **27 de agosto de 2024** | Anuncio oficial de *Oasis Live '25*, cajas de mudanza de Chalcot Road, vinilos de 7" amarillentos, humor adulto sin solemnidad. | Referencias modernas dentro de los flashbacks 90s. |
| **Acto I (`1994-04`)** | Abril de **1994** (*«La Mudanza, el Empeño y el Ruido Nuevo»*) | Muerte de Kurt Cobain (días antes), salida de *Supersonic* (11 abr) y *Parklife* (25 abr), grabaciones de **John Peel Sessions** en BBC Radio 1, **novela *Trainspotting*** (Irvine Welsh, 1993), ***Fever Pitch*** (Nick Hornby, 1992; Arsenal rumbo a la Recopa '94), ***Withnail & I*** (1987, caldera rota), *The Buddha of Suburbia*, revistas *Melody Maker* y *Select*, programa *The Word*. | *Definitely Maybe* (ago 94), *Common People*, *Morning Glory*, película *Trainspotting* (1996), *Father Ted* (1995), *Euro 96*. |
| **Acto II (`1995-08`)** | Viernes **11** al lunes **14 de agosto de 1995** (*«La Batalla del Britpop y los 500 Vinilos Equivocados»*) | Duelo *Country House* vs *Roll With It*, *Common People* (Pulp, may 95), Glastonbury '95 (Pulp reemplaza a Stone Roses), **novela *Alta Fidelidad*** (Nick Hornby, marzo 1995), ***Father Ted* T1** (abr 1995, té y sarcasmos irlandeses), ***Cuatro Bodas y un Funeral*** (1994), ***Before Sunrise*** (1995), desaparición de Richey Edwards (feb 95, aludida con respeto en Soho), *Top of the Pops*, rivalidad *NME* vs *Melody Maker*. | *(What's the Story) Morning Glory?* (oct 95), *Different Class* (oct 95), película *Trainspotting* (feb 96), *Euro '96*, *Knebworth '96*, *Be Here Now*. |
| **Acto III (`1997-09`)** | Septiembre de **1997** (*«El Velorio, Cool Britannia y Primrose Hill»*) | Desencanto post-*Be Here Now* (ago 97), *OK Computer* (may 97), *Urban Hymns* (sep 97), **novela *La Playa*** (*The Beach*, Alex Garland, 1996, en las cajas), ***Never Mind the Buzzcocks*** (nov 96+), New Labour, elegía tipo W.H. Auden de *Cuatro Bodas* adaptada a un pub de Camden. | Redes, Spotify o *Oasis Live '25* dentro del recuerdo de 1997. |

---

## 3. Elenco completo (15 personajes: 6 protagonistas + 9 secundarios humanos)

### A. Los 6 Protagonistas (Elenco Jugable — UK & Irlanda)

Cada personaje tiene **2 rasgos (`trait_*`)**, un **gusto cultural que define sus observaciones** y un **punto ciego humano**.

| ID | Nombre | Origen, rol y brújula cultural | Rasgos | Conflicto humano y rol en el enredo |
| :--- | :--- | :--- | :--- | :--- |
| `character_test_a` | **Jude Mercer** | Glasgow · Redactor freelance (*Melody Maker*) y ex-guitarrista · *The Smiths, Teenage Fanclub, Local Hero, Alta Fidelidad* | `trait_technical`, `trait_research` | Síndrome de Rob Fleming (*Alta Fidelidad*): ordena el mundo en listas Top 5 y reseñas ácidas para no admitir que grabó una confesión en la Cara B del máster. |
| `character_test_b` | **Pippa Thorne** | Brighton · Prensa junior indie y fotógrafa 35mm · *Pulp, Elastica, Blondie, Blow-Up / Jill Furmanovsky* | `trait_social`, `trait_lockpick` | Pragmática y encantadora, duda en secreto de su ojo artístico; acepta salir con Gid convencida de que Jude la evitó por esnobismo el viernes de Glastonbury. |
| `character_test_c` | **Declan Doyle** | Dublín · Mensajero en bicicleta · *Fever Pitch (Arsenal), Father Ted, Pearl Jam, Blur* | `trait_athletic`, `trait_stealth` | Conoce cada callejón de Soho porque reparte pruebas de prensa; actúa como celestino torpe y teme que la casa se disuelva y lo deje solo. |
| `character_test_d` | **Harriet "Harry" Finch** | Leeds · Cronista pop (*Select* / *The Face*) · *The Cure, Jarvis Cocker, Julie Burchill, Echobelly* | `trait_research`, `trait_social` | Quiere firmar la gran crónica generacional sobre Camden sin convertirse en la periodista cínica que vende la intimidad de sus propios amigos. |
| `character_test_e` | **Gareth "Gaz" Whitaker** | Mánchester · Técnico de sonido post-Madchester · *The Stone Roses (Spike Island 90), Happy Mondays, Inspiral Carpets* | `trait_lockpick`, `trait_technical` | Puente directo con *24 Hour Party People*; teme convertirse en el veterano que solo recuerda 1990 mientras una nueva generación toma la cabina. |
| `character_test_f` | **Cleo Vance** | Bristol · Ilustradora nocturna y fotógrafa de cuarto oscuro · *Massive Attack, Portishead (Dummy), PJ Harvey, i-D* | `trait_stealth`, `trait_athletic` | Contrapunto lúcido frente al ombliguismo del Britpop londinense; guarda en sus hojas de contactos la prueba inocente que aclara el malentendido. |

### B. Los 9 Personajes Secundarios (Conflictos humanos reales)

1. **Nigel "Nidge" Henderson** (*Vinyl Exchange*): Purista del vinilo a lo *High Fidelity*; bloquea el acceso al sótano tras perder cintas en 1994, pero respeta a quien conoce la historia real de un disco.
2. **Gideon "Gid" Shaw** (baterista, pareja de Pippa en Acto II): El *Hamish* de *Cuatro Bodas*—genuinamente amable, encantador y distraído; borra el contestador al tropezar con un cable y, cuando comprende todo en 1997, se retira con elegancia.
3. **Tamsin Bellamy** (editora en Soho): Vive al ritmo tiránico del cierre de los martes; encarna la tentación profesional de convertir vidas privadas en titulares mordaces.
4. **Damian Rook** (*Rainy Day Records*): Idealista caótico a lo Tony Wilson en *24 Hour Party People*—prensa 500 copias con el máster equivocado convencido de que "los errores geniales hacen historia".
5. **Simon Sterling** (ex-compañero de 1994): No es villano; huyó en abril del 94 abrumado tras empeñar el amplificador compartido y dejó sus discos Top 5 como pista de despedida.
6. **Barnaby "Barney" Moss** (parroquiano y ex-roadie de *The Stag*): Memoria viva del pub desde los 70; su muerte entre 1995 y 1997 provoca el reencuentro del velorio en el Acto III.
7. **Mick Hargreaves** (ingeniero veterano de *The Underworld*): Sordo de un oído tras 20 años de Marshall al 11; corta la luz a la 1 AM salvo que le hablen con respeto de oficio.
8. **Tracey O’Connor** (jefa de puerta de Camden): Cansada de colados y periodistas con ínfulas; respeta a quien le resuelve un problema real de taquilla.
9. **Mrs. Patel** (dueña del quiosco y revelado frente a Chalcot Road): Fiel guardiana del correo certificado y los sobres de revelado Ilford; el corazón vecinal de Mornington Crescent.

---

## 4. Mapa de 15 escenarios (4 zonas)

1. **La Casa Compartida ("Britpop Mansion", Chalcot Road) — 7 escenarios:**
   - `scene_house_empty_2024`: **La Casa Vacía (27 Ago 2024)** — Móvil con la noticia de *Oasis Live '25*, cajas selladas de 1997, reproductor portátil para el cierre interactivo.
   - `scene_house_porch`: **Porche Victoriano y Quiosco de Mrs. Patel** — Buzón trabado, timbres y correo retenido de la calle.
   - `scene_house_living`: **El Living Caótico** — Cambia con cada época (cajas de mudanza y caldera rota estilo *Withnail & I* en 1994; póster de *Parklife* y contestador Panasonic en 1995; cajas embaladas en 1997).
   - `scene_house_kitchen`: **Cocina y Pizarrón de Gastos** — Heladera con tickets de conciertos, bolso olvidado de Simon y bajada al sótano.
   - `scene_house_studio`: **Estudio del Sótano (Tascam 4 Pistas)** — Bobinas, mesa de mezcla de Gaz y la verdad de la Cara B.
   - `scene_house_attic`: **Buhardilla y Cuarto Oscuro de Cleo** — Cubetas Ilford, negativos colgados y claraboya al tejado.
   - `scene_house_roof`: **Tejado y Cornisa sobre Chalk Farm** — Antena comunitaria donde firman el pacto bajo la lluvia de 1994.
2. **Camden & Kentish Town — 4 escenarios:**
   - `scene_camden_pub`: **Pub *The Stag* (guiño a *The Good Mixer*)** — Pool y rockola en 1994/95; velorio de Barney Moss en 1997.
   - `scene_camden_records`: **Disquería *Vinyl Exchange*** — Mostrador de Nidge Henderson, bateas de 7" y singles promo.
   - `scene_camden_tube`: **Estación Camden Town (Northern Line)** — Torniquetes, cabina de monedas BT y transbordo a Soho o Primrose Hill.
   - `scene_camden_club`: **Club *The Underworld*** — Escenario y backstage de la batalla Blur vs. Oasis.
3. **Soho: Prensa y Sello Independiente — 3 escenarios:**
   - `scene_soho_phonebox`: **Callejón de Berwick Street** — Cabina telefónica roja y puerta de carga.
   - `scene_soho_press`: **Redacción Indie (*Melody Maker* / *Select*)** — Escritorio de Tamsin Bellamy, fax y galeradas antes de imprenta.
   - `scene_soho_label`: **Sello *Rainy Day Records*** — Cajas de 500 singles 7" recién llegadas de la planta de prensado.
4. **Clímax Emocional — 1 escenario:**
   - `scene_primrose_hill`: **Colina de Primrose Hill al Amanecer (1997)** — Banco frente al skyline de Londres antes del corte definitivo a agosto de 2024.

---

## 5. Desarrollo dramático y puzles multirruta (Prólogo $\rightarrow$ Epílogo)

### Prólogo (`2024-08`)
- **`puzle_pr_01_abrir_caja_2024` (`scene_house_empty_2024`):** Al sonar el anuncio de *Oasis Live '25*, abrir la caja sellada de 1997 con la llave o descifrando el ticket de revelado de Mrs. Patel (`trait_lockpick` / `trait_technical` / `trait_research` / `trait_social`).

### Acto I (`1994-04`) — *La Mudanza y el Empeño*
- **`puzle_a1_buzon_fianza` (`scene_house_porch`):** Recuperar el sobre de la fianza y el resguardo de la casa de empeños (por el ampli desaparecido de Simon) sin romper la puerta ni irritar a Mrs. Patel (`trait_lockpick` / `trait_athletic` / `trait_technical` / `trait_social`).
- **`puzle_a1_descifrar_simon` (`scene_house_kitchen`):** Descifrar la cinta *"Top 5 que arruinaron mi juventud"* de Simon para hallar la llave del sótano y salvar el alquiler del primer mes (`trait_research` / `trait_stealth` / `trait_social` / `trait_lockpick`).
- **Cutscene *Maniac Mansion* #1 (`cutscene_mm_1994_pacto`):** En el tejado (`scene_house_roof`), mientras Radio 1 transmite una *John Peel Session*, Pippa saca la Polaroid del grupo; Jude discute sobre el libro *Trainspotting* para ocultar los nervios y le presta su bufanda bajo la llovizna.

### Acto II (`1995-08`) — *Los 500 Vinilos Equivocados*
- **`puzle_a2_ventilar_revelado` & `puzle_a2_revelar_glastonbury` (`scene_house_attic`):** Ventilar los vapores de la buhardilla (evitando el incidente reversible del cuarto oscuro) y revelar el carrete Ilford de Glastonbury '95 que demuestra que Jude sí esperó a Pippa bajo la lluvia.
- **`puzle_a2_rescate_master_nidge` (`scene_camden_records`):** Convencer a Nidge Henderson en *Vinyl Exchange* —ya sea calibrando su reproductor, negociando su catálogo o identificando un prensaje raro— para reabrir el estudio del sótano (`trait_social` / `trait_technical` / `trait_lockpick` / `trait_athletic`).
- **Cutscene *Maniac Mansion* #2 (`cutscene_mm_1995_malentendido`):** En el Living, Gideon tropieza con el cable del contestador Panasonic tratando de desenchufar un ampli; un pitido largo borra la disculpa de Jude sin que ninguno de los dos lo sepa.
- **`puzle_a2_frenar_galera_soho` (`scene_soho_press`):** Detener o reescribir en Soho la columna cínica *"Generation Fake"* que Jude redactó herido en su orgullo antes del cierre de Tamsin Bellamy (`trait_social` / `trait_stealth` / `trait_research` / `trait_lockpick`).
- **`puzle_a2_pase_underworld_y_damian` (`scene_camden_club`) & `puzle_a2_recuperar_cara_b` (`scene_soho_label`):** Entrar al backstage sorteando a Tracey O’Connor y Mick Hargreaves (cuidado con el tablero trifásico reversible) y rastrear entre las cajas de Damian Rook el **Prensado de Prueba 7"** con la Cara B grabada para Pippa antes de su distribución.
- **Cutscene *Maniac Mansion* #3 (`cutscene_mm_1995_carrete`):** En el callejón de Berwick Street, la hoja de contactos muestra la silueta de Jude bajo el paraguas roto en Glastonbury.

### Acto III (`1997-09`) — *El Velorio y Primrose Hill*
- **`puzle_a3_velorio_barney_pub` (`scene_camden_pub`):** Reunir la púa plateada de Barney Moss, su nota manuscrita detrás de la barra y devolverle voz al viejo ampli a válvulas de *The Stag* para un brindis digno de *Cuatro Bodas* (superando el cierre nocturno de Camden Town sin perder progreso).
- **`puzle_a3_reproducir_cara_b_estudio` (`scene_house_studio`):** Escuchar juntos en el sótano semivacío el prensado 7" / TDK rescatado antes de entregar las llaves.
- **Cutscene *Maniac Mansion* #4 (`cutscene_mm_1997_despedida`):** Gideon comprende todo con nobleza entre cajas embaladas, deja la púa junto al Tascam y se despide como amigo.
- **`puzle_a3_amanecer_primrose_hill` (`scene_primrose_hill`):** Cierre emocional del flashback frente al horizonte de Londres.

### Epílogo Interactivo (`2024-08`)
- **`puzle_ep_regreso_2024` (`scene_house_empty_2024`):** En la casa vacía, con la noticia del regreso de Oasis sonando de fondo, poner el viejo vinilo 7" / cinta en el tocadiscos portátil sobre las cajas para sellar **cuál de los 5 finales** define dónde están hoy los protagonistas.

---

## 6. Los 5 Finales Posibles (1997 + 2024)

1. ***There Is a Light That Never Goes Out*** *(Final Romántico Pleno)*: Cara B escuchada en el sótano + carrete de Glastonbury revelado + columna cínica frenada en Soho. Amanecer juntos en Primrose Hill y reencuentro risueño en 2024 comprando entradas para Wembley.
2. ***Common People*** *(Comedia Coral y Sello Independiente)*: Pacto honesto con Damian Rook + velorio completo de Barney (sin depender del carrete romántico). Transforman *Rainy Day Records* en leyenda caótica de culto y en 2024 siguen discutiendo en un chat interminable sobre aquella mezcla de bajo.
3. ***End of a Century*** *(Realismo Agridulce — Cuatro Bodas sin edulcorante)*: Se honró a Barney pero la columna de Soho salió impresa o faltó la prueba a tiempo. Despedida honesta pero desfasada en 1997; en agosto de 2024, el regreso de Oasis vuelve a cruzarlos en el porche con madurez y segunda oportunidad.
4. ***For Tomorrow*** *(Crónica Generacional y Fotolibro)*: Columna editorial frenada/reescrita con verdad + carrete revelado sin necesidad de forzar el cierre romántico en el sótano. Harry, Cleo y Jude publican la crónica visual definitiva de la escena; en 2024 presentan la reedición en *The Stag*.
5. ***Stay Young*** *(Final Nostálgico Abierto — Ruta base)*: Desenlace mínimo completado: se prometen volver a verse en el mismo pub cuando las bandas de los 90 dejen de pelear, profecía que el 27 de agosto de 2024 cumple palabra por palabra.

---

## 7. Garantía de jugabilidad (`20/20` equipos)
Todos los puzles obligatorios mantienen compuertas duales sin solapamiento excluyente (`>= 4` personajes elegibles por puzle), verificado automáticamente con `auditWorldSolvability(MOVIE_WORLD_BLUEPRINT)` sobre las **20 combinaciones posibles** de trío.
