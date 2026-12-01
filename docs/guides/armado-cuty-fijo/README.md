<div align="center">

# Cómo armar a C.U.T.Y · versión fija

**Guía paso a paso para armar el robot sin experiencia en electrónica.**
44 pasos · 7 etapas · Tec de Monterrey, Campus Guadalajara

</div>

> [!TIP]
> **Versión interactiva:** descarga esta carpeta y abre [`index.html`](index.html) en tu navegador. Trae las mismas instrucciones con animaciones, vista 3D, glosario, tabla para imprimir y solución de problemas. Funciona sin internet.

La lista de piezas y tornillos está en la [guía de la carcasa fija](../../../hardware/cad/carcasa_v17_fija/LEEME.md) y en la [lista de materiales](../../hardware/bom.md). Las pruebas eléctricas con fotos de la placa real están en la [guía de puesta en marcha eléctrica](../puesta-en-marcha-electrica/README.md).

## Contenido

- [Antes de empezar](#antes-de-empezar) · pasos 1–9
- [La placa](#la-placa) · pasos 10–14
- [Revisión](#revisión) · paso 15
- [Energía](#energía) · pasos 16–20
- [Módulos](#módulos) · pasos 21–25
- [Primera prueba](#primera-prueba) · pasos 26–29
- [El cuerpo](#el-cuerpo) · pasos 30–44

## Antes de empezar

### 1. Guía de ensamble

<img src="img2d/intro.webp" width="560" alt="Paso 1: Guía de ensamble">

1. Vas a armar C.U.T.Y, un robot de escritorio, con piezas impresas en 3D y una placa electrónica.
2. Primero preparas y pruebas la electrónica sobre la mesa. Después la metes en el cuerpo del robot.
3. Sigue los pasos en orden: cada uno dice qué necesitas y cómo saber que quedó bien.

> [!TIP]
> **Tip:** No necesitas saber electrónica: vas a soldar unos pocos puntos, atornillar y conectar. La versión interactiva trae un manual con casillas para ir palomeando.

[↑ Contenido](#contenido)

### 2. Lo que llega en las 3 cajas

<img src="img2d/kit.webp" width="560" alt="Paso 2: Lo que llega en las 3 cajas">

1. JLCPCB: la placa verde, con casi todas sus piezas ya soldadas.
2. Mouser: 2 portafusibles negros, 4 fusibles de colores y 1 jumper (un puentecito negro de plástico).
3. Amazon: la Black Pill (tarjeta negra pequeña con USB), 2 reguladores, 2 interruptores, cables, tornillos y topes de silicón.

> [!NOTE]
> **Bien:** También se usan cosas que el equipo ya tiene: Raspberry Pi 5 con su tarjeta micro‑SD ya preparada, pantalla, ReSpeaker (micrófonos), cámara, bocina, 3 servos MG996R, la batería con su cargador y cables Dupont.

[↑ Contenido](#contenido)

### 3. Herramientas

<img src="img2d/herr.webp" width="560" alt="Paso 3: Herramientas">

1. Cautín de 30 a 60 W con su base, soldadura delgada (0.8 mm) y una esponja húmeda para limpiar la punta.
2. Multímetro, desarmador de cruz chico, desarmador plano chico, llave allen de 2.5 mm y pinzas pelacables.
3. Pistola de silicón, cinta de aislar y una regla.

> [!TIP]
> **Tip:** Trabaja en una mesa despejada y con buena luz, sobre algo que no se dañe si cae soldadura.

**Necesitas:** Todo lo de la imagen<br>
**Para revisar:** Tienes todo a la mano antes de empezar.

[↑ Contenido](#contenido)

### 4. Seguridad primero

<img src="img2d/seguro.webp" width="560" alt="Paso 4: Seguridad primero">

1. El cautín llega a unos 350 °C: tómalo solo del mango y déjalo siempre en su base.
2. La batería guarda mucha energía: nunca juntes sus dos cables y no la piques, dobles ni aplastes.
3. Conecta la batería solo cuando un paso lo pida, con los dos interruptores apagados.

> [!WARNING]
> **Ojo:** Si la batería se infla, se calienta mucho o huele raro, desconéctala y no la vuelvas a usar.

[↑ Contenido](#contenido)

### 5. Cómo soldar un punto

<img src="img2d/aprende.webp" width="560" alt="Paso 5: Cómo soldar un punto">

1. Calienta el cautín a unos 350 °C y límpiale la punta en la esponja.
2. Toca al mismo tiempo la pata y el anillo metálico de la placa durante 2 segundos.
3. Acerca la soldadura por el otro lado hasta que se derrita y cubra el anillo. Retira primero la soldadura y luego el cautín.

> [!NOTE]
> **Bien:** Un buen punto queda brillante y con forma de volcancito. Si quedó una bola o une dos patas, vuelve a calentarlo.

<details><summary>Más detalles</summary>

- Si nunca has soldado, practica primero con un pedazo de cable.
- No muevas la pieza hasta que el punto se enfríe, unos segundos.

</details>

[↑ Contenido](#contenido)

### 6. El multímetro

<img src="img2d/multi.webp" width="560" alt="Paso 6: El multímetro">

1. Punta negra en el agujero COM y punta roja en el que dice V Ω.
2. Para buscar cortos, gira la perilla al símbolo del sonido •))): si las puntas se tocan, pita.
3. Para medir voltaje, gírala a la V con línea recta (⎓), en la escala de 20.

> [!TIP]
> **Tip:** OL en la pantalla quiere decir que no hay conexión. Al medir voltaje, el número son directamente los volts.

> [!NOTE]
> **De la armada real:** En el multímetro Steren que usamos, «sin conexión» se ve como un **1** a la izquierda de la pantalla, no como OL. La punta negra va en **COM** (abajo) y la roja en **VΩmA** (en medio); el agujero de **10A** no se usa.

[↑ Contenido](#contenido)

### 7. Cables y bornes verdes

<img src="img2d/cablea.webp" width="560" alt="Paso 7: Cables y bornes verdes">

1. Corta el cable al largo que pida el paso y pela 7 mm de cada punta.
2. Tuerce los hilitos y cúbrelos con un poco de soldadura para que no se abran.
3. En los bornes verdes: afloja el tornillo, mete la punta hasta el fondo, aprieta y jala suave para comprobar que no sale.

> [!TIP]
> **Tip:** Rojo es siempre + y negro es −. La placa tiene marcados + y − junto a cada borne.

[↑ Contenido](#contenido)

### 8. Cómo reconocer los tornillos

<img src="img2d/tornillos.webp" width="560" alt="Paso 8: Cómo reconocer los tornillos">

1. El nombre dice grueso × largo en milímetros: un M3×10 mide 3 mm de grueso y 10 mm de largo, sin contar la cabeza.
2. Los de cruz y cabeza redonda (kit Taiss) van en el plástico: abren su propia rosca al entrar.
3. Los allen negros (kit M3) van en el eje de los servos y se aprietan con la llave de 2.5 mm.

> [!TIP]
> **Tip:** Antes de cada paso separa sus tornillos en un vasito. No los aprietes de más: el plástico se barre.

[↑ Contenido](#contenido)

### 9. Imprime las piezas

<img src="img2d/imprime.webp" width="560" alt="Paso 9: Imprime las piezas">

1. Las 27 piezas están en la carpeta CUTY_V17_Fijo/STL_imprimir, ya acomodadas para la impresora.
2. Ábrelas en Bambu Studio con PLA, capa de 0.2 mm, 3 perímetros y 15 % de relleno giroide.
3. Empieza por K4 (cubo del cuello) y pruébalo en un servo: el eje debe entrar firme.

> [!TIP]
> **Tip:** La tabla «Imprimir las piezas», más abajo, dice el color y cómo acomodar cada pieza. El pedestal B1 va boca abajo.

<details><summary>Más detalles</summary>

- Antes de imprimir el pedestal y el cajón, mide la batería: debe caber en 109 × 35 × 25 mm. Si es más grande, avisa al equipo para ajustar el modelo.
- Si una pieza dice «soportes», actívalos en Bambu Studio solo donde dice la tabla.

</details>

**Necesitas:** Impresora 3D con cama de 18 cm · ≈0.7 kg de PLA

[↑ Contenido](#contenido)

## La placa

### 10. Revisa la placa

<img src="img2d/llega.webp" width="560" alt="Paso 10: Revisa la placa">

1. La placa llega casi completa: JLCPCB ya soldó casi todas sus piezas.
2. Faltan 3 cosas que pones tú: los portafusibles F1 y F2 y el jumper de JP1. Los zócalos negros de abajo (U1) se quedan vacíos por ahora.
3. Revisa que nada esté chueco, flojo o quemado.

> [!NOTE]
> **Bien:** Si algo se ve mal, tómale fotos y avisa al equipo antes de seguir.

**Para revisar:** Ninguna pieza está rota, chueca o suelta.

[↑ Contenido](#contenido)

### 11. Piezas que tienen lado

<img src="img2d/polaridad.webp" width="560" alt="Paso 11: Piezas que tienen lado">

1. Algunas piezas tienen un lado + y uno −. JLCPCB ya las soldó: solo compara con la animación.
2. Capacitores grandes: la franja clara a la derecha. Luces (LEDs): el lado plano en el cuadrito.
3. Conectores negros grandes (J12 y J13): la muesca hacia arriba.
4. Conector amarillo de la batería (XT60): + arriba y − abajo.

<img src="det/polaridad.webp" width="420" alt="Detalle del paso 11">

> [!NOTE]
> **Bien:** Si todo coincide, sigue. Si algo está al revés, avisa al equipo.

[↑ Contenido](#contenido)

### 12. Suelda los portafusibles

<img src="img2d/soldar.webp" width="560" alt="Paso 12: Suelda los portafusibles">

1. Los portafusibles negros van en F1 y F2. Cada uno tiene 4 patas y solo entra en un sentido.
2. Mételo hasta el fondo, voltea la placa y suelda las 4 patas por abajo, con bastante soldadura: por aquí pasa mucha corriente.
3. Pon el jumper (el puentecito negro) en las 2 patitas de JP1, junto a la pieza negra D1.

> [!WARNING]
> **Ojo:** Revisa con lupa que la soldadura no una dos patas vecinas.

**Necesitas:** 2 portafusibles Keystone 3568 · Jumper · Cautín y soldadura<br>
**Para revisar:** 8 puntos brillantes, ninguno unido con otro, y los portafusibles no se mueven.

[↑ Contenido](#contenido)

### 13. Pines de la Black Pill

<img src="img2d/bppines.webp" width="560" alt="Paso 13: Pines de la Black Pill">

1. La Black Pill (la tarjeta negra con USB) trae dos tiras de 20 pines sueltas.
2. Mete las tiras en los zócalos negros U1, con la parte larga hacia abajo. Pon la Black Pill encima: chips arriba y USB hacia la orilla derecha.
3. Suelda los 40 pines por arriba de la Black Pill. Los zócalos los mantienen derechos.

> [!TIP]
> **Tip:** Al terminar sácala jalando parejo: se vuelve a poner más adelante.

**Necesitas:** Black Pill con sus 2 tiras de pines · Cautín y soldadura<br>
**Para revisar:** 40 puntos brillantes, sin bolas ni puentes, y la Black Pill entra y sale de los zócalos.

[↑ Contenido](#contenido)

### 14. Pon los fusibles

<img src="img2d/fusibles.webp" width="560" alt="Paso 14: Pon los fusibles">

1. F1: el fusible rojo de 10 A, que protege a los servos.
2. F2: el fusible café claro de 5 A, que protege a la Raspberry Pi.
3. Entran a presión. Guarda los otros dos de repuesto.

**Necesitas:** Fusible mini de 10 A (rojo) · Fusible mini de 5 A (café claro)

[↑ Contenido](#contenido)

## Revisión

### 15. Prueba de cortos

<img src="img2d/cont.webp" width="560" alt="Paso 15: Prueba de cortos">

1. Antes de conectar nada, pon el multímetro en el símbolo del sonido •))).
2. Por abajo de la placa, toca las dos patas del conector amarillo J1. Luego los dos tornillos de J6 y luego los dos de J5. No debe pitar.
3. Si pita, hay un corto: busca soldadura que una dos patas en F1, F2 o la Black Pill y quítala antes de seguir.

<img src="det/cont.webp" width="420" alt="Detalle del paso 15">

> [!NOTE]
> **Bien:** OL en la pantalla = no hay corto. En J5 un pitido cortito al principio es normal (se cargan los capacitores); un pitido que no para es un corto.

> [!NOTE]
> **De la armada real:** J1 (el XT60) no tiene tornillos: mete las puntas en sus **2 agujeros dorados**. Si al medir J6 se prende débil la **luz roja BAT**, es normal: la corriente del multímetro pasa por el fusible de 5 A hasta esa luz, y además confirma que no hay corto. En J5 los números van subiendo mientras se cargan los dos capacitores de 1000 µF: deja las puntas 15 segundos. Fotos de dónde medir en la [guía de puesta en marcha](../puesta-en-marcha-electrica/README.md#2-prueba-de-cortos).

**Necesitas:** Multímetro<br>
**Para revisar:** Las tres pruebas marcan OL y no pita.

[↑ Contenido](#contenido)

## Energía

### 16. Revisa y carga la batería

<img src="img2d/cargar.webp" width="560" alt="Paso 16: Revisa y carga la batería">

1. La batería tiene dos conectores: el amarillo grande (XT60) da la energía y el blanco chico es el de balanceo.
2. Prueba que el amarillo de la batería entre en la extensión XT60. Si no entra, se necesita otra extensión.
3. Cárgala con su cargador, siguiendo su instructivo: el conector blanco siempre va conectado al cargador.

> [!WARNING]
> **Ojo:** Cárgala sobre algo que no se queme y sin dejarla sola. Cuando el cargador diga que terminó, desconéctala.

**Necesitas:** Batería LiPo 3S 2200 mAh · Su cargador · Extensión XT60<br>
**Para revisar:** La batería entra en la extensión y el cargador marca carga completa.

[↑ Contenido](#contenido)

### 17. Cables de los interruptores

<img src="img2d/interr.webp" width="560" alt="Paso 17: Cables de los interruptores">

1. Corta 4 cables de 35 cm: 2 para cada interruptor.
2. Atrás de cada interruptor hay 3 patas. Suelda un cable a la marcada + y otro a la marcada ACC. La tercera (la de la luz) queda libre.
3. Atornilla los 2 cables del interruptor principal en J2 y los 2 del de servos en J3. Aquí no importa el orden. Déjalos apagados (O).

> [!TIP]
> **Tip:** Cubre las patas soldadas con cinta de aislar. Sin la tercera pata la luz del interruptor no prende: es normal.

> [!NOTE]
> **De la armada real:** Los interruptores se montan en el pedestal (paso 32): el **principal a la izquierda** viendo la cara de Cuty y el **de servos a la derecha**.

**Necesitas:** 2 interruptores redondos · Cable de silicón 16 AWG · Cautín, cinta de aislar, desarmador plano<br>
**Para revisar:** Cada interruptor tiene 2 cables firmes y bien atornillados en J2 y J3.

[↑ Contenido](#contenido)

### 18. Los dos reguladores

<img src="img2d/buckreg.webp" width="560" alt="Paso 18: Los dos reguladores">

1. El buck es la placa azul que baja el voltaje para los servos. Con 2 cables de 15 cm une J4 con su entrada: rojo del + de J4 al IN+ y negro del − al IN−.
2. El convertidor de 5 V (cajita negra con cable USB‑C) trae un cable rojo y uno negro: rojo al + de J6 y negro al −.
3. Todavía no conectes la salida del buck (OUT) ni el USB‑C a la Pi.

> [!TIP]
> **Tip:** En el buck los cables se sueldan en los agujeros marcados IN+ e IN− (o se atornillan si tu buck trae bornes).

> [!NOTE]
> **De la armada real:** J6 **no es una entrada de 5 V**: de ahí sale la batería (11 a 12.6 V) hacia la *entrada* del convertidor. El convertidor tiene que ser de **5 V y 5 A** (25 W) con USB‑C. Detalles en la [guía de puesta en marcha](../puesta-en-marcha-electrica/README.md#4-convertidor-de-5-v-de-la-raspberry-j6).

**Necesitas:** Buck XL4015 (placa azul) · Convertidor de 5 V con USB‑C · Cable rojo y negro<br>
**Para revisar:** Rojo siempre con + y negro siempre con −, en J4 y en J6.

[↑ Contenido](#contenido)

### 19. Primera prueba y ajuste a 6 V

<img src="img2d/prueba.webp" width="560" alt="Paso 19: Primera prueba y ajuste a 6 V">

1. Conecta la batería a J1 con la extensión XT60. Los dos interruptores apagados.
2. Prende el interruptor principal: se enciende la luz roja BAT.
3. Prende el de servos. Pon el multímetro en V⎓ 20, punta roja en OUT+ y negra en OUT− del buck, y gira el tornillito dorado del buck hasta que marque 6.0.
4. Apaga los dos interruptores.

> [!WARNING]
> **Ojo:** El buck viene de fábrica con cualquier voltaje. Si te saltas este ajuste puedes quemar los servos.

<details><summary>Más detalles</summary>

- Si el número sube cuando giras, gira para el otro lado. Son muchas vueltas: es normal.

</details>

> [!NOTE]
> **De la armada real:** ¿El multímetro marca **0.00**? Casi siempre es que **J2 y J3 están vacíos** o apagados: sin interruptores al buck no le llega nada. Revisa también que el switch **ON/OFF del buck** esté en ON y gira el potenciómetro **CV** (no el CC). Mide directo en los tornillos OUT del buck. Ver [qué revisar](../puesta-en-marcha-electrica/README.md#3-ajuste-del-buck-a-6-v).

**Necesitas:** Batería cargada · Extensión XT60 · Multímetro · Desarmador plano chico<br>
**Para revisar:** El multímetro marca entre 5.9 y 6.1.

[↑ Contenido](#contenido)

### 20. Salida del buck a J5

<img src="img2d/buckout.webp" width="560" alt="Paso 20: Salida del buck a J5">

1. Desconecta la batería.
2. Con 2 cables de 15 cm une la salida del buck con J5: OUT+ con el +6V de J5 (abajo) y OUT− con el − de J5 (arriba).
3. Ojo: J5 está al revés que J6. Revisa dos veces las marcas + y − de la placa.
4. Conecta la batería y prende los dos interruptores: se enciende la luz azul 6V.
5. Apaga los dos interruptores y desconecta la batería.

> [!NOTE]
> **De la armada real:** No uses cables Dupont ni aquí ni en J4: con los 3 servos se calientan y los servos tiemblan o se reinician. Usa cable rojo y negro de 16 AWG.

**Necesitas:** Cable rojo y negro de 15 cm<br>
**Para revisar:** La luz azul 6V prende con los dos interruptores.

[↑ Contenido](#contenido)

## Módulos

### 21. Conecta los servos

<img src="img2d/servos.webp" width="560" alt="Paso 21: Conecta los servos">

1. Cada servo tiene un cable de 3 colores: el café (−) va hacia la orilla de la placa, el rojo (+) en medio y el naranja (señal) hacia adentro.
2. J7: servo de la cabeza · J8: brazo izquierdo · J9: brazo derecho. J10 y J11 se quedan vacíos.

<img src="det/servos.webp" width="420" alt="Detalle del paso 21">

> [!TIP]
> **Tip:** Izquierdo y derecho se ven con el robot de frente a ti. Marca cada servo con cinta: cabeza, izquierdo y derecho.

**Necesitas:** 3 servos MG996R · Cinta para marcarlos<br>
**Para revisar:** El cable café de los 3 servos queda del lado de la orilla.

[↑ Contenido](#contenido)

### 22. Pon la Black Pill

<img src="img2d/bp.webp" width="560" alt="Paso 22: Pon la Black Pill">

1. Mete la Black Pill, ya con sus pines, en los zócalos U1: chips arriba y USB hacia la orilla derecha.
2. Antes de empujar, compara con las letras impresas en la placa: PB12 y 5V quedan junto al USB.
3. El jumper de JP1 que pusiste le da energía.

**Para revisar:** Entró completa, sin pines doblados ni sobrantes.

[↑ Contenido](#contenido)

### 23. Micrófonos y bocina

<img src="img2d/resp.webp" width="560" alt="Paso 23: Micrófonos y bocina">

1. El ReSpeaker (la tarjeta con 2 micrófonos) entra directo en las 40 patitas de J14, acostado sobre la placa y con su pin 1 (el cuadrito) a la derecha, como en la imagen.
2. Queda encima de unas resistencias: es normal y no las toca.
3. Conecta la bocina en el conector SPK del ReSpeaker.

**Necesitas:** ReSpeaker 2-Mics · Bocina<br>
**Para revisar:** Las 40 patitas entraron parejas en el ReSpeaker.

[↑ Contenido](#contenido)

### 24. Pantalla con cables Dupont

<img src="img2d/pant.webp" width="560" alt="Paso 24: Pantalla con cables Dupont">

1. La pantalla se conecta a J13 con cables Dupont (los de puntas negras). El ▽ de J13 marca el pin 1.
2. Cada número de J13 va al mismo número de la pantalla. Solo hacen falta 11 cables: pines 1, 4, 6, 11, 18, 19, 21, 22, 23, 24 y 26.
3. Para que alcancen hasta la cabeza, alarga cada hilo: un Dupont macho‑hembra unido a uno hembra‑hembra. Deja una vuelta de sobra, porque la cabeza gira.

<img src="det/pant.webp" width="420" alt="Detalle del paso 24">

> [!TIP]
> **Tip:** Si la pantalla ya funcionaba en la Pi con Dupont, solo pasa cada cable del pin de la Pi al mismo número de J13.

**Necesitas:** Pantalla 3.5″ · 11 Dupont hembra‑hembra · 11 Dupont macho‑hembra<br>
**Para revisar:** 11 cables, cada uno del mismo número en J13 y en la pantalla.

[↑ Contenido](#contenido)

### 25. Raspberry Pi 5 y cámara

<img src="img2d/pi.webp" width="560" alt="Paso 25: Raspberry Pi 5 y cámara">

1. Une J12 con la Raspberry Pi con el cable plano gris: el hilo rojo va del lado del ▽ de J12 y, en la Pi, del lado lejos de los USB (pin 1).
2. Conecta el cable USB‑C del convertidor de 5 V a la entrada de energía de la Pi.
3. Cámara: el cable de 50 cm tiene un lado angosto y uno ancho. Levanta la pestaña de CAM0, mete el angosto con sus contactos dorados mirando al conector de red (Ethernet) y baja la pestaña. El ancho va igual en la cámara.

<details><summary>Más detalles</summary>

- En la cámara, mira dentro de la ranura del conector: sus patitas doradas están arriba o abajo. Mete el cable con sus contactos dorados hacia ese mismo lado.
- Conecta y desconecta la cámara siempre con todo apagado. Un cable al revés puede dañarla.

</details>

**Necesitas:** Raspberry Pi 5 · Cable plano de 40 hilos · Cable de cámara de 50 cm · Cámara<br>
**Para revisar:** El hilo rojo del cable plano está en el pin 1 de los dos lados y el cable de la cámara entró derecho, con las pestañas cerradas.

[↑ Contenido](#contenido)

## Primera prueba

### 26. Primer encendido en la mesa

<img src="img2d/encender.webp" width="560" alt="Paso 26: Primer encendido en la mesa">

1. Con todo conectado y los interruptores apagados, conecta la batería.
2. Prende el principal: luz roja BAT. La Raspberry arranca, se prende la luz verde 5V y se ilumina la pantalla.
3. Prende el de servos: luz azul 6V.
4. Para apagar: primero el de servos. Luego aprieta el botoncito de la Raspberry (junto a su USB‑C; si sale un menú en la pantalla, elige apagar), espera a que su lucecita se ponga roja y al final apaga el principal.

<img src="det/encender.webp" width="420" alt="Detalle del paso 26">

**Para revisar:** Rojo, verde y azul prendidos, y la pantalla muestra la cara o el menú.

[↑ Contenido](#contenido)

### 27. Ajuste de la Raspberry (una vez)

<img src="img2d/config.webp" width="560" alt="Paso 27: Ajuste de la Raspberry (una vez)">

1. Apaga todo, saca la tarjeta micro‑SD de la Raspberry y ponla en una computadora.
2. Abre la unidad llamada bootfs y abre el archivo config.txt con el Bloc de notas (o TextEdit en Mac).
3. Al final agrega estas dos líneas, guarda, expulsa la tarjeta y regrésala a la Raspberry.

```ini
dtparam=uart0=on
usb_max_current_enable=1
```

> [!TIP]
> **Tip:** La primera línea deja que la Raspberry hable con la Black Pill; la segunda les da toda la corriente a sus USB. Si alguien del equipo ya lo hizo, sáltate este paso.

**Necesitas:** Computadora con lector de micro‑SD<br>
**Para revisar:** config.txt termina con las dos líneas.

[↑ Contenido](#contenido)

### 28. Centra los 3 servos (una vez)

<img src="img2d/centrar.webp" width="560" alt="Paso 28: Centra los 3 servos (una vez)">

1. Este paso pone los servos en su punto medio antes de montar brazos y cabeza. Necesitas una computadora con Arduino IDE.
2. Conecta la Black Pill a la computadora por USB‑C y carga este programa. Los clics exactos están en «Más detalle», en el manual.
3. Conecta la batería y prende los dos interruptores: los 3 servos giran a su centro y se quedan quietos. No les gires el eje con la mano.

```cpp
// C.U.T.Y Fijo · los 3 servos a 90°
#include <Servo.h>
// J7 cabeza = PB6, J8 brazo izq = PB7, J9 brazo der = PB8
const uint32_t P[] = {PB6,PB7,PB8};
Servo s[3];
void setup() {
  for (int i = 0; i < 3; i++) {
    s[i].attach(P[i], 500, 2500);
    s[i].write(90);
  }
}
void loop() {}
```

> [!NOTE]
> **Bien:** La electrónica ya funciona. Apaga todo y desconecta la batería.

<details><summary>Más detalles</summary>

- Instala Arduino IDE 2 (arduino.cc) y STM32CubeProgrammer (st.com; es gratis, pide registro).
- En Arduino: Archivo › Preferencias › URLs adicionales del gestor de placas, pega https://github.com/stm32duino/BoardManagerFiles/raw/main/package_stmicroelectronics_index.json
- Herramientas › Placa › Gestor de placas: busca STM32 e instala «STM32 MCU based boards».
- En Herramientas elige Placa: Generic STM32F4 series · Board part number: BlackPill F401CC · Upload method: STM32CubeProgrammer (DFU).
- Pega el programa. Pon la Black Pill en modo carga: deja apretado el botón BOOT0, aprieta y suelta NRST, y suelta BOOT0.
- Presiona Subir (la flecha →). Cuando diga que terminó, aprieta NRST una vez.

</details>

**Necesitas:** Computadora · Cable USB‑C de datos<br>
**Para revisar:** Los 3 servos se quedaron quietos en su centro.

[↑ Contenido](#contenido)

### 29. Prepara para el cuerpo

<img src="img2d/desarma.webp" width="560" alt="Paso 29: Prepara para el cuerpo">

1. Apaga todo y desconecta la batería.
2. Quita la Raspberry con sus cables (el plano, el USB‑C y el de la cámara), la pantalla con sus Dupont, los 3 servos y la bocina.
3. Desatornilla de J2 y J3 los cables de los interruptores: van a pasar por el pedestal.
4. La Black Pill, el ReSpeaker y los cables del buck y del convertidor se quedan en la placa.

> [!TIP]
> **Tip:** Todo se vuelve a conectar igual dentro del robot. Toma una foto antes de desconectar.

**Para revisar:** En la placa solo quedan la Black Pill, el ReSpeaker, el buck y el convertidor.

[↑ Contenido](#contenido)

## El cuerpo

### 30. El cuerpo del robot

<img src="img2d/c_intro.webp" width="560" alt="Paso 30: El cuerpo del robot">

1. El cuerpo son 27 piezas impresas que encajan como bloques, sin pegamento.
2. Se arma de abajo hacia arriba: pedestal, esqueleto con la electrónica, cabeza y al final la carcasa y los brazos.
3. Solo se mueven la cabeza y los brazos; la base se queda fija.

> [!TIP]
> **Tip:** Cada paso dice qué tornillos usar. Si un tornillo entra muy duro, no lo fuerces: revisa que sea el del paso.

[↑ Contenido](#contenido)

### 31. El piso

<img src="img2d/c_piso.webp" width="560" alt="Paso 31: El piso">

1. Pega los 4 topes de silicón en los huecos redondos de abajo del piso (B2).
2. Déjalo en la mesa con los dos rieles hacia arriba.

> [!IMPORTANT]
> **Tornillos:** 4 topes de silicón

**Necesitas:** B2 · piso · 4 topes de silicón

[↑ Contenido](#contenido)

### 32. Pedestal e interruptores

<img src="img2d/c_pedestal.webp" width="560" alt="Paso 32: Pedestal e interruptores">

1. Mete los interruptores a presión en los agujeros de los lados del pedestal (B1): el principal a la izquierda y el de servos a la derecha.
2. Pasa sus cables y la extensión XT60 hacia arriba por los dos huecos de la tapa; la extensión, por el izquierdo.
3. Baja el pedestal sobre el piso un poco girado a la izquierda hasta que entren las 4 pestañas, y gíralo a la derecha hasta que la abertura de atrás quede sobre los rieles.

> [!TIP]
> **Tip:** Así queda trabado. Cuando el cajón esté puesto ya no puede girar y no se abre solo.

**Necesitas:** B1 · pedestal · 2 interruptores con sus cables · Extensión XT60<br>
**Para revisar:** El pedestal no se separa del piso y la abertura de atrás está sobre los rieles.

[↑ Contenido](#contenido)

### 33. Soporte de la plataforma

<img src="img2d/c_soporte.webp" width="560" alt="Paso 33: Soporte de la plataforma">

1. Pon el soporte gris (B4) en el centro de la tapa, con sus 4 agujeros hondos encima de los 4 de la tapa.
2. Atorníllalo desde arriba. Las cabezas quedan escondidas dentro del soporte.

> [!IMPORTANT]
> **Tornillos:** 4 × M3×12 (Taiss)

**Necesitas:** B4 · soporte · 4 tornillos M3×12<br>
**Para revisar:** El soporte no se mueve.

[↑ Contenido](#contenido)

### 34. Plataforma y columna

<img src="img2d/c_plataforma.webp" width="560" alt="Paso 34: Plataforma y columna">

1. En la mesa, mete la columna (K2) en la ranura de la plataforma (K1) y atorníllala por abajo con 2 tornillos.
2. Pon la plataforma sobre el soporte, pasando los cables por los huecos de sus lados, y atorníllala desde arriba con 4 tornillos.
3. Los dos tornillos de atrás quedan debajo de la Raspberry: ponlos antes de montarla.

> [!IMPORTANT]
> **Tornillos:** 2 × M3×12 (columna) · 4 × M3×10 (plataforma), Taiss

**Necesitas:** K1 · plataforma · K2 · columna · 2 × M3×12 · 4 × M3×10<br>
**Para revisar:** La columna queda derecha y la plataforma firme sobre el soporte.

[↑ Contenido](#contenido)

### 35. Placa electrónica

<img src="img2d/c_placa.webp" width="560" alt="Paso 35: Placa electrónica">

1. Atornilla la placa en los 4 postes del frente de la columna, con la Black Pill y el ReSpeaker puestos.
2. Atornilla otra vez los cables de los interruptores en J2 (principal) y J3 (servos), y conecta la extensión XT60 en J1.

> [!IMPORTANT]
> **Tornillos:** 4 × M3×8 (Taiss)

**Necesitas:** La placa · 4 × M3×8<br>
**Para revisar:** Los cables de los interruptores están firmes y la extensión XT60 está conectada en J1.

[↑ Contenido](#contenido)

### 36. Raspberry Pi 5

<img src="img2d/c_pi.webp" width="560" alt="Paso 36: Raspberry Pi 5">

1. La Raspberry va acostada sobre la plataforma, detrás de la columna.
2. Atorníllala en sus 4 postes y conecta el cable plano de J12, que pasa por el lado derecho de la columna.
3. Conecta el cable de la cámara en CAM0 igual que en la mesa (contactos hacia el conector de red) y súbelo por la espalda.

> [!IMPORTANT]
> **Tornillos:** 4 × M2×8 (Taiss)

**Necesitas:** Raspberry Pi 5 · 4 × M2×8

[↑ Contenido](#contenido)

### 37. Soporte de los reguladores

<img src="img2d/c_rack.webp" width="560" alt="Paso 37: Soporte de los reguladores">

1. El buck (placa azul) va contra la columna con sus conexiones arriba; el convertidor de 5 V va de pie en su repisa.
2. Atornilla el soporte (K5) a la columna con sus 4 orejas.
3. Sus cables salen por la ranura de abajo: el rojo y el negro siguen en J6 y el USB‑C va a la Raspberry.

> [!IMPORTANT]
> **Tornillos:** 4 × M3×10 (Taiss), desde el frente de la columna

**Necesitas:** K5 · soporte · 4 × M3×10

[↑ Contenido](#contenido)

### 38. Hombros y cuello

<img src="img2d/c_hombros.webp" width="560" alt="Paso 38: Hombros y cuello">

1. Mete los 2 servos de los brazos (ya centrados) desde adentro de los hombros (K3), con el eje hacia afuera, y atorníllalos.
2. Atornilla los hombros arriba de la columna y conecta los servos: el izquierdo en J8 y el derecho en J9, con el cable café hacia la orilla.
3. Al final, el cubo del cuello (K4) sobre la viga de los hombros.

> [!IMPORTANT]
> **Tornillos:** 8 × M3×10 · 2 × M3×12 · 3 × M3×8 (Taiss)

**Necesitas:** K3 · hombros · K4 · cuello · Servos de los brazos<br>
**Para revisar:** Los dos ejes de los servos salen hacia los lados.

[↑ Contenido](#contenido)

### 39. Pantalla y cámara en el visor

<img src="img2d/c_visor.webp" width="560" alt="Paso 39: Pantalla y cámara en el visor">

1. La pantalla va de cara contra el visor negro (H3), dentro de sus costillas, y dos barras la sujetan por detrás.
2. La cámara entra desde arriba entre sus dos guías, con el lente en la ventana redonda; una barrita la aprieta por detrás.
3. Conecta los 11 Dupont de J13 a la pantalla y el cable a la cámara antes de cerrar la cabeza.

> [!IMPORTANT]
> **Tornillos:** 6 × M2×10 (Taiss): 4 en las barras de la pantalla y 2 en la de la cámara

**Necesitas:** H3 · visor · H4 · barras · Pantalla y cámara<br>
**Para revisar:** La pantalla se ve centrada por el frente y el lente asoma por la ventana.

[↑ Contenido](#contenido)

### 40. La cabeza

<img src="img2d/c_cabeza.webp" width="560" alt="Paso 40: La cabeza">

1. Atornilla el servo de la cabeza (ya centrado) a su base (H5) con 4 tornillos y conecta su cable en J7.
2. Mete el visor en el casco del frente (H1) y cierra con el de atrás (H2). Presiona las orejas y la antena: mantienen todo unido.
3. Atornilla la base a los cascos desde abajo con otros 4 tornillos.
4. Monta la cabeza en el cubo mirando al frente y fíjala con el allen largo (M3×20) desde abajo. Deja una vuelta de cable para que pueda girar.

> [!IMPORTANT]
> **Tornillos:** 8 × M3×10 (Taiss) · 1 × M3×20 allen

**Necesitas:** H1, H2, H5, H6, H7, H8 · Servo de la cabeza<br>
**Para revisar:** La cabeza mira al frente y los cables tienen una vuelta de sobra.

[↑ Contenido](#contenido)

### 41. Panza y espalda

<img src="img2d/c_carcasa.webp" width="560" alt="Paso 41: Panza y espalda">

1. Acuesta la bocina en el hueco de la rejilla naranja (S3), con la cara hacia afuera, y pégala con 2 puntos de silicón. Conecta su cable en SPK del ReSpeaker y encaja la rejilla en la panza (S1).
2. Desliza la panza por el frente y la espalda (S2) por atrás, sobre el pedestal, hasta que se enganchen en la plataforma.
3. Pon el tapón naranja (S4) en el agujero del costado.

> [!TIP]
> **Tip:** Todavía pueden salirse: los brazos las cierran en el siguiente paso.

**Necesitas:** S1, S2, S3, S4 · Bocina · Pistola de silicón

[↑ Contenido](#contenido)

### 42. Brazos, manos y tapas

<img src="img2d/c_brazos.webp" width="560" alt="Paso 42: Brazos, manos y tapas">

1. Pasa cada brazo (A1, A2) por su agujero hasta el eje del servo, apuntando hacia abajo, y atorníllalo con un allen.
2. Presiona las tapas naranjas (A5, A6) sobre el tornillo.
3. Las manos (A3, A4) entran a presión en la punta de cada brazo.

> [!IMPORTANT]
> **Tornillos:** 2 × M3×12 allen

**Necesitas:** A1 a A6 · 2 × M3×12 allen<br>
**Para revisar:** Los dos brazos cuelgan derechos hacia abajo.

[↑ Contenido](#contenido)

### 43. Batería

<img src="img2d/c_bateria.webp" width="560" alt="Paso 43: Batería">

1. Pon la batería acostada a lo largo en el cajón (B3), con los cables hacia el frente.
2. Conéctala a la extensión XT60 y acomoda el conector en el espacio de la izquierda dentro del pedestal.
3. Mete el cajón por la abertura de atrás, sobre los rieles, hasta que caiga en su tope.

> [!TIP]
> **Tip:** Para cargarla, saca el cajón por atrás, desconecta el XT60 afuera del robot y cárgala como en el paso «Revisa y carga la batería».

**Necesitas:** B3 · cajón · Batería cargada<br>
**Para revisar:** El cajón queda al ras del pedestal.

[↑ Contenido](#contenido)

### 44. ¡Listo!

<img src="img2d/c_listo.webp" width="560" alt="Paso 44: ¡Listo!">

1. Prende el interruptor principal y después el de servos.
2. Para apagar: primero el de servos y después el principal.
3. C.U.T.Y ya puede verte, escucharte y saludarte.

> [!NOTE]
> **Bien:** Si algo no prende, revisa la sección «Si algo no funciona» al final de esta página.

[↑ Contenido](#contenido)
