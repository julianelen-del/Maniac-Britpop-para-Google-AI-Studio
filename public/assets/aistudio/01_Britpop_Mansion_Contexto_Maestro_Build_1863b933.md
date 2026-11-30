# BRITPOP MANSION · CONTEXTO MAESTRO PARA GOOGLE AI STUDIO BUILD

**Versión:** 1.0  
**Fecha de corte:** 22 de noviembre de 2026  
**Responsable humano:** Julian Elencwajg  
**Estado del proyecto Godot:** commit `664f998`, rama `main`, sincronizada con `origin/main`, árbol limpio  
**Calidad técnica verificada:** 67/67 pruebas, 196 aserciones, editor y CLI, `EXIT_CODE=0`  
**Propósito:** evaluar si Google AI Studio Build puede producir con mayor velocidad una versión funcional y profesionalmente encaminada de Britpop Mansion, conservando los requisitos, decisiones y aprendizajes ya validados.

---

## 1. DECISIÓN ESTRATÉGICA ACTUAL

El desarrollo en Godot no se abandona ni se declara fallido. La base existente es estable y constituye una referencia comprobada. Sin embargo, el ritmo manual, la necesidad constante de intervención del usuario y la disponibilidad limitada hacen razonable probar Google AI Studio Build como vía acelerada.

La prueba con Build debe responder una pregunta concreta:

> ¿Puede generar y mantener una versión jugable de calidad, con menos carga manual para el usuario, sin perder control, coherencia, propiedad del proyecto, pruebas ni capacidad de exportación?

No se exige que Build replique internamente la arquitectura de Godot. Sí se exige que preserve sus garantías funcionales: estado único, inventario coherente, guardado fiable, reconstrucción, personajes separados, interacciones deterministas y ausencia de estados parciales.

### Estrategia de coexistencia

1. El repositorio Godot en `664f998` queda congelado como respaldo y especificación ejecutable.
2. Build recibe este paquete y, si es posible, un ZIP del repositorio actual.
3. Build produce primero una prueba de viabilidad jugable pequeña.
4. Se evalúan calidad, velocidad, control del código, exportación, persistencia y mantenibilidad.
5. Sólo después se decide si Build pasa a ser implementación principal, prototipo acelerado o herramienta auxiliar.
6. Microsoft Copilot puede ejercer consultoría, auditoría, edición final, control de calidad, documentación, pruebas y dirección de integración.

---

## 2. IDEA DEL JUEGO

Britpop Mansion es una aventura gráfica point-and-click inspirada en Maniac Mansion, Day of the Tentacle y la tradición LucasArts, pero con identidad propia.

### Premisa

La historia gira alrededor de **Blackwood Summer**, un episodio semilegendario vinculado con una escena britpop ficticia de los años noventa. El centro del misterio no es simplemente resolver un crimen. El jugador reconstruye cómo se fabricó una leyenda cultural mediante:

- recuerdos contradictorios;
- periodismo musical;
- documentos y fotografías;
- fama y egos;
- testimonios parciales;
- versiones interesadas del pasado;
- tensiones entre mito, memoria y verdad.

### Universo cultural

“Britpop” abarca más que música. Incluye Inglaterra y el mundo de los años noventa, incluida Cool Britannia:

- vida cotidiana;
- prensa y revistas;
- moda y diseño;
- arte y cultura popular;
- tecnología y medios;
- deportes y consumo;
- política cultural;
- tensiones sociales.

Las referencias deben integrarse de manera natural. Deben funcionar como guiños para entendidos sin perjudicar la claridad.

### Tono

- aventura con misterio cultural;
- humor británico ocasional;
- diálogos con voz propia;
- ironía sin chistes constantes;
- nostalgia crítica, no mera celebración;
- claridad por encima de la referencia interna.

---

## 3. ALCANCE JUGABLE CONGELADO

- 6 protagonistas disponibles.
- El jugador elige 3 por partida.
- Existen 20 combinaciones posibles.
- Los personajes elegidos pueden permanecer en habitaciones diferentes.
- El jugador puede reunirlos o separarlos.
- Si coinciden en una escena, pueden interactuar entre sí mediante una orden explícita.
- La reducción de 8 a 6 protagonistas es definitiva salvo evidencia posterior al MVP.
- El ahorro debe reinvertirse en escritura, animación, arte, sonido, pruebas y pulido.

### Calidad objetivo

El estándar interno se denomina **Nivel 3 LucasArts**: un juego profesional en diseño de puzles, escritura, interacción, arte, animación, audio, estabilidad, pruebas y pulido.

No se acepta una demo vistosa pero frágil, ni una base técnica impecable sin juego convincente.

---

## 4. FUNCIONES FINALES IMPORTANTES

### Personajes

- seis protagonistas claramente diferenciados;
- tres elegidos por partida;
- habilidades, conocimientos, acceso social y respuestas particulares;
- animaciones cuidadas de desplazamiento y acciones;
- coexistencia en escenas y posibilidad de separación.

### Escenarios

- habitaciones y exteriores navegables;
- hotspots que coincidan exactamente con los objetos;
- colisiones realistas: no atravesar paredes ni objetos;
- sonido ambiente;
- efectos;
- NPC animados;
- reconstrucción desde el estado persistente.

### Interacción

- point-and-click;
- movimiento mediante clic;
- acciones claras;
- objetos recogibles;
- inventario por personaje;
- transferencia entre personajes sólo cuando la ficción lo permita;
- diálogos condicionales;
- puzles con soluciones coherentes y, cuando corresponda, alternativas según el equipo.

### Audio

- leitmotiv con reminiscencias del grunge;
- variantes narrativas;
- música y sonido desactivables;
- diseño sonoro profesional.

### Guardado

- guardado fiable;
- archivo temporal, principal y respaldo;
- detección de corrupción;
- recuperación segura;
- cargar reconstruye el mundo, no repite consecuencias históricas.

---

## 5. MVP TÉCNICO DEFINIDO

El MVP no es el juego final. Debe demostrar:

- 2 escenas grises jugables;
- 1 escena técnica de recuperación;
- 2 protagonistas de prueba;
- 1 NPC;
- 2 objetos;
- 3 flags;
- 1 entidad persistente del mundo;
- 1 puzle;
- cambio de protagonista;
- personajes separados y reunidos;
- inventario y transferencia;
- diálogo condicional;
- cambio de escena;
- guardado, cierre, reapertura, carga y reconstrucción.

### Recorrido crítico del MVP

1. A examina evidencia.
2. A recoge un objeto.
3. A habla con un NPC.
4. A y B se reúnen.
5. A transfiere el objeto a B.
6. B entrega el objeto al NPC.
7. El puzle se resuelve.
8. Un acceso se abre.
9. B cambia de habitación; A permanece en la anterior.
10. Se guarda y se cierra la aplicación.
11. Se reabre y carga.
12. B se reconstruye correctamente.
13. Se cambia a A y se reconstruye la otra habitación.
14. Inventario, NPC, acceso y progreso siguen siendo coherentes.

---

## 6. TRABAJO YA REALIZADO EN GODOT

### Herramientas

- Godot Engine 4.7.2 Standard.
- GDScript.
- GUT 9.7.1.
- Git y GitHub privado.
- Build independiente para Windows validada.
- Recuperación del repositorio mediante clonación validada.

### Sistemas implementados y probados

1. `GameStateData` tipado basado en `RefCounted`.
2. Conversión explícita entre estado y datos planos.
3. Copias profundas controladas.
4. `GameStateStore` como Autoload `GameState`.
5. JSON validado como formato físico.
6. Normalización controlada de enteros recuperados como `1.0`; rechazo de `1.5`.
7. Payload canónico y SHA-256.
8. Transacciones atómicas sobre copia completa del estado.
9. Guardado transaccional con `.tmp`, archivo principal y `.bak`.
10. Recuperación ante principal dañado o checksum alterado.
11. `InventoryManager` como autoridad única.
12. Transferencias entre protagonistas y NPC técnico.
13. Primer greybox visible e interactivo.
14. Movimiento por clic dentro de límites.
15. Objeto visible, aproximación y recogida.
16. Inventario mínimo en pantalla.
17. Reconstrucción de la escena durante la misma sesión.
18. Build Windows independiente del greybox.

### Estado exacto

- commit `664f998`;
- mensaje: `feat(greybox): add first visible interactive room`;
- 67/67 pruebas aprobadas;
- 196 aserciones;
- editor aprobado;
- CLI aprobada;
- `EXIT_CODE=0`;
- árbol limpio;
- remoto sincronizado.

---

## 7. GARANTÍAS TÉCNICAS QUE BUILD DEBE PRESERVAR

Build puede elegir una arquitectura diferente, pero el resultado debe mantener:

1. Una sola fuente de verdad para la partida.
2. Escenas y UI como representación, nunca como autoridad persistente.
3. Cada objeto en una sola ubicación lógica.
4. Cambios múltiples confirmados juntos o descartados juntos.
5. Guardado que no destruya el último archivo válido.
6. Carga que valide antes de reemplazar el estado activo.
7. Recuperación segura ante corrupción.
8. Cambio de personaje sin teletransportarlo.
9. Personajes separados en escenas diferentes.
10. Diálogos y puzles que no repitan consecuencias después de cargar.
11. Interacciones idempotentes: doble clic o repetición no duplica objetos ni recompensas.
12. Pruebas automatizadas y recorrido manual reproducible.
13. Código y archivos exportables, descargables y versionables por el usuario.

---

## 8. PRIMER EXPERIMENTO SOLICITADO A BUILD

No construir el juego completo inmediatamente.

### Objetivo

Producir una vertical funcional pequeña, ejecutable y exportable que demuestre una mejora real de velocidad frente al proceso manual actual.

### Alcance inicial recomendado

- dos habitaciones grises;
- dos protagonistas visibles;
- cambio de control;
- personajes en habitaciones diferentes;
- movimiento point-and-click;
- un objeto recogible;
- inventario visible;
- reunión y transferencia del objeto;
- cambio entre habitaciones;
- persistencia en la sesión;
- guardado y carga si Build puede implementarlos de forma fiable en el mismo bloque;
- panel de depuración que muestre personaje activo, escena e inventarios.

### No incluir todavía

- arte final;
- música final;
- historia completa;
- seis protagonistas completos;
- editor propio;
- producción de contenido masivo;
- sistema universal de aventura gráfica.

### Entregables obligatorios

1. Aplicación ejecutable o preview funcional.
2. Código fuente completo descargable.
3. Instrucciones reproducibles.
4. Estructura de datos documentada.
5. Pruebas o checklist de validación.
6. Lista de limitaciones reales.
7. Estimación de tiempo y esfuerzo para escalar al MVP técnico.
8. Explicación de cómo exportar y versionar fuera de AI Studio.

---

## 9. CRITERIOS PARA DECIDIR SI BUILD PASA A SER PRINCIPAL

Se evaluará frente a Godot, no frente a una maqueta.

### Umbrales mínimos

- El usuario puede descargar el código y ejecutarlo fuera de AI Studio.
- La aplicación conserva estado de forma coherente.
- No pierde ni duplica objetos.
- El cambio de personaje conserva ubicaciones.
- El comportamiento es reproducible.
- Existe una ruta clara de exportación o despliegue.
- El código puede mantenerse e inspeccionarse.
- Los errores son visibles y recuperables.
- La herramienta reduce de manera material la intervención manual.

### Decisión posterior

- **Build principal:** si acelera y mantiene control/calidad.
- **Build como prototipador:** si produce rápido, pero requiere reimplementación controlada.
- **Build como auxiliar:** si sirve para mecánicas, UI, tests o contenido, pero no para el producto principal.
- **Volver a Godot:** si el entorno bloquea exportación, control de código o mantenimiento.

---

## 10. PAPEL DE MICROSOFT COPILOT

Copilot puede continuar como:

- consultor de arquitectura;
- director de alcance;
- auditor de las entregas de Build;
- redactor de especificaciones y ADR;
- diseñador de pruebas;
- revisor de código;
- responsable de integración y acabado;
- editor final de narrativa, diálogos y documentación;
- controlador de Git, builds y criterios de calidad.

La dirección puede pasar de “construir cada paso manualmente” a “definir, auditar, integrar y pulir”.

---

## 11. RIESGOS A VIGILAR EN AI STUDIO BUILD

- dependencia del entorno o vendor lock-in;
- código no descargable o difícil de migrar;
- prototipo visual sin persistencia fiable;
- reescrituras completas en cada prompt;
- pérdida de decisiones previas;
- generación de múltiples fuentes de verdad;
- dificultad para probar combinaciones de personajes;
- almacenamiento inseguro o no versionado;
- uso de servicios pagos o APIs no autorizadas;
- cambios estéticos que oculten fallos funcionales;
- ausencia de exportación real para Windows;
- crecimiento rápido pero inmantenible.

---

## 12. CRONOGRAMA DE REFERENCIA

### Si continúa Godot

- segunda habitación + cambio de escena: 1–3 semanas;
- greybox integrado: 3–6 semanas;
- MVP técnico completo: 6–12 semanas desde el estado actual;
- vertical slice profesional: 3–6 meses después del MVP;
- juego completo: escenario probable 3–4 años, margen conservador 4,5 años.

### Prueba con Build

- fase de viabilidad: 1–3 sesiones de trabajo;
- prototipo comparativo: idealmente 1–2 semanas;
- decisión de plataforma: después de medir exportación, mantenimiento, calidad y velocidad.

No se debe prometer un plazo total nuevo sin haber completado esta comparación.

---

## 13. REGLAS DE TRABAJO Y CALIDAD

- Avanzar con rapidez profesional.
- Automatizar todo paso repetitivo que sea seguro.
- Reducir tedio e intervención manual del usuario.
- No sacrificar pruebas, trazabilidad, calidad ni respaldos.
- Usar controles proporcionales al riesgo.
- Primera vez de un patrón: validación intensa.
- Reutilización: comprobación específica.
- Cambio crítico: validación intensa.
- No expandir alcance por entusiasmo.
- No afirmar que algo funciona sin probarlo.
- Mantener Git/descargas recuperables.

### Regla A

Cuando Julian escribe solamente `A`, significa:

> Continuá autónomamente con la tarea prioritaria del plan vigente.

No implica saltar controles ni improvisar. Implica no pedir confirmaciones innecesarias.

---

## 14. PREGUNTAS QUE BUILD DEBE RESPONDER ANTES DE PRODUCIR MUCHO

1. ¿Qué tecnología y arquitectura propone?
2. ¿Puede exportar todo el código?
3. ¿Puede generar una build ejecutable o desplegable fuera del entorno?
4. ¿Cómo persiste y versiona el estado?
5. ¿Cómo evita duplicaciones o estados parciales?
6. ¿Cómo se prueban dos personajes en escenas separadas?
7. ¿Qué parte depende de servicios de Google?
8. ¿Qué costos, cuotas o límites existen?
9. ¿Cómo se migra el proyecto si Build deja de ser conveniente?
10. ¿Qué cronograma propone para el experimento limitado?

---

## 15. INSTRUCCIÓN FINAL PARA BUILD

No descartes el trabajo realizado. Usalo como especificación, prueba de conceptos y lista de garantías. Proponé la forma más rápida de demostrar, con una aplicación real y exportable, que Google AI Studio Build puede reducir radicalmente el trabajo manual sin degradar la calidad ni el control del producto.
