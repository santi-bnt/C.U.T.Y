# Puesta en marcha eléctrica de la placa

Pruebas que hicimos con la placa real antes de conectar la Raspberry y los servos, con fotos anotadas. Complementa los pasos 15 a 26 de la [guía de armado](../armado-cuty-fijo/README.md). Todo se hace con un multímetro sencillo; las fotos son de un Steren.

- [1. Configura el multímetro](#1-configura-el-multímetro)
- [2. Prueba de cortos](#2-prueba-de-cortos)
- [3. Ajuste del buck a 6 V](#3-ajuste-del-buck-a-6-v)
- [4. Convertidor de 5 V de la Raspberry (J6)](#4-convertidor-de-5-v-de-la-raspberry-j6)
- [5. Interruptores](#5-interruptores)
- [6. Qué alimenta qué](#6-qué-alimenta-qué)
- [7. Batería y consumo](#7-batería-y-consumo)

## Cómo viaja la energía

```mermaid
flowchart TB
    BAT["LiPo 3S<br/>11.1–12.6 V"] --> J1["J1 · XT60"] --> J2{{"J2 · interruptor<br/>principal"}}
    J2 --> F1["F1 · 10 A"] --> J3{{"J3 · interruptor<br/>servos"}} --> J4["J4"] --> BUCK["Buck XL4015<br/>6.0 V"] --> J5["J5"] --> SERVOS["3 servos<br/>MG996R"]
    J2 --> F2["F2 · 5 A"] --> J6["J6"] --> CONV["Convertidor<br/>5 V · 5 A"] --> PI["Raspberry Pi 5<br/>(USB-C)"]
    PI -->|"5 V y 3.3 V por el cable de 40 pines"| LOGIC["STM32 · pantalla<br/>ReSpeaker · cámara"]
```

La placa ya reparte la batería en dos ramas, cada una con su fusible. No hace falta dividir los cables por fuera.

## 1. Configura el multímetro

| Qué | Dónde |
| --- | --- |
| Punta negra | **COM** (el agujero de abajo) |
| Punta roja | **VΩmA** (el de en medio). El de **10A** no se usa. |
| Buscar cortos | Perilla en el símbolo del sonido **•))) ▶\|** |
| Medir voltaje | Perilla en **V⎓ 20** (la V con línea recta) |

- Sin conexión, la pantalla muestra un **1** a la izquierda (en otros multímetros, *OL*).
- Si juntas las dos puntas, debe pitar. Así sabes que el multímetro funciona.

## 2. Prueba de cortos

Con la **batería desconectada** y nada conectado a la placa. Se mide en tres lugares, una punta en cada contacto:

| Dónde | Cómo | Resultado normal |
| --- | --- | --- |
| **J1** · conector amarillo XT60 | Mete las puntas en sus **2 agujeros dorados** (no tiene tornillos), o toca sus 2 patas soldadas por atrás | **1** y no pita. Ninguna luz prende: el interruptor principal todavía no está conectado. |
| **J6** · borne verde junto al XT60 | Una punta en cada tornillo | No pita. La **luz roja BAT** puede prender débil: la corriente del multímetro pasa por el fusible de 5 A hasta esa luz. Es buena señal. |
| **J5** · el siguiente borne verde | Una punta en cada tornillo | Un **pitido cortito** y números que van subiendo: se cargan los dos capacitores de 1000 µF. Deja las puntas 15 segundos. |

**Hay un corto** si pita sin parar y el número se queda en 000 o casi. Busca soldadura que una dos patas en F1, F2 o la Black Pill antes de seguir.

<p align="center">
  <img src="img/donde-medir-cortos.jpg" width="640" alt="Dónde medir: J1, J6 y J5">
</p>

Para la prueba del pitido casi da igual qué punta va en cada lado, pero conviene usar siempre **roja en + y negra en −**: así ya quedan listas para medir voltaje y los capacitores de J5 se cargan del lado correcto.

<p align="center">
  <img src="img/puntas-arriba.jpg" width="49%" alt="Punta roja y negra vistas desde arriba">
  <img src="img/puntas-frente.jpg" width="49%" alt="Punta roja y negra vistas de frente">
</p>

<details>
<summary><b>¿Seguro que estás tocando dentro del XT60?</b></summary>

En J1 el resultado correcto es **1**, que es lo mismo que sale si la punta no toca nada. Para confirmarlo, cada agujero del XT60 debe pitar contra un tornillo que es el mismo cable:

- **A:** agujero + del XT60 ↔ tornillo de hasta arriba de la columna de la derecha (J2) → debe pitar.
- **B:** agujero − del XT60 ↔ tornillo izquierdo de J6 → debe pitar.

Si A y B pitan y entre los dos agujeros sale **1**, J1 está bien.

<p align="center"><img src="img/prueba-contacto-xt60.jpg" width="640" alt="Prueba de contacto del XT60"></p>
</details>

## 3. Ajuste del buck a 6 V

El buck viene de fábrica con cualquier voltaje: **ajústalo antes de conectar los servos**.

1. Conecta la batería a J1 con los dos interruptores apagados.
2. Prende el **principal**: se enciende la luz roja BAT.
3. Prende el **de servos**.
4. Multímetro en **V⎓ 20**: roja en el tornillo **OUT+** y negra en **OUT−** del buck.
5. Gira el tornillito del potenciómetro **CV** (el de la derecha; el **CC** no se toca) hasta que marque **6.0**. Son muchas vueltas.
6. Apaga los dos interruptores.

<p align="center"><img src="img/buck-ajuste.jpg" width="640" alt="Buck: IN, OUT, ON/OFF y potenciómetro CV"></p>

### Si marca 0.00

Casi siempre es porque **J2 y J3 están vacíos**: la batería tiene que pasar por los dos interruptores para llegar a J4 y al buck.

<p align="center"><img src="img/buck-0v-placa.jpg" width="640" alt="J2 y J3 sin interruptores"></p>

- Conecta los interruptores (paso 17 de la guía) y préndelos. Si todavía no están listos, desconecta la batería y pon un pedacito de cable pelado entre los dos tornillos de J2 y otro en J3; equivale a tenerlos prendidos. Quítalos al terminar.
- Revisa que el switch **ON/OFF del buck** esté en ON.
- Mide directo en los tornillos del buck, no en puntas de cables sueltos.

Si sigue en 0, mide en este orden con los interruptores prendidos:

| Mide en | Debe salir | Si no |
| --- | --- | --- |
| Tornillos de **J4** | El voltaje de la batería, 11 a 12.6 V | El problema está antes: interruptores o fusible de 10 A |
| Tornillos **IN** del buck | Lo mismo que en J4 | Los cables de J4 al buck no hacen contacto |
| Tornillos **OUT** del buck | 6.0 V después del ajuste | Switch ON/OFF del buck apagado |

> [!WARNING]
> Los cables de **J4 → buck** y **buck → J5** tienen que ser de **16 AWG**, rojo y negro. Los cables Dupont sirven para medir sin carga, pero con los 3 servos se calientan y los servos tiemblan o se reinician. En J5 el **−** va arriba (más cerca de J6) y el **+** abajo: está al revés que J6.

## 4. Convertidor de 5 V de la Raspberry (J6)

J6 **no es una entrada de 5 V**. De ahí **sale** la batería (11 a 12.6 V), protegida por el fusible de 5 A, hacia la **entrada** del convertidor. El convertidor baja a 5 V y alimenta la Raspberry Pi por su cable USB‑C.

- El convertidor tiene que ser de **5 V (mejor 5.1 V) y 5 A**, o sea 25 W, con salida USB‑C.
- Cable **rojo** de entrada al **+** de J6: el agujero de arriba, el más cercano al XT60. **Negro** al **−**, abajo.
- Nunca conectes la batería directo a la Pi.

<p align="center"><img src="img/j6-convertidor-5v.jpg" width="560" alt="J6 y J5 en el robot armado"></p>

Con uno de 3 A la Pi también arranca, pero avisa que la fuente es débil y limita sus puertos USB a 600 mA. Si la Pi sigue quejándose, agrega `usb_max_current_enable=1` en `/boot/firmware/config.txt`.

## 5. Interruptores

Van en los dos agujeros redondos del pedestal, debajo de cada brazo:

- **Principal → J2:** el agujero de la izquierda viendo la cara de Cuty.
- **Servos → J3:** el de la derecha.

Cada interruptor tiene 3 patas: suelda un cable de 35 cm a la **+** y otro a la **ACC**. La tercera (la luz) queda libre, por eso la luz del interruptor no prende. En J2 y J3 no importa el orden de los cables.

<p align="center"><img src="img/interruptores.jpg" width="640" alt="Dónde van los interruptores en el pedestal"></p>

Orden para prender: batería → principal → servos. Para apagar, al revés; apaga la Raspberry desde su botón antes de quitar el principal.

## 6. Qué alimenta qué

| Fuente | Alimenta |
| --- | --- |
| **Buck de 6 V** (J5) | Solo los 3 servos |
| **Convertidor de 5 V** (J6 → USB‑C) | La Raspberry Pi 5 |
| **Raspberry Pi**, por el cable de 40 pines (J12) | La pantalla (5 V y 3.3 V), el ReSpeaker y su bocina, la STM32 Black Pill (5 V por el jumper **JP1** y un diodo), la cámara y la luz verde «5V Pi» |

La STM32 solo manda la señal a los servos; no les da energía. Si la Pi está apagada o el cable de 40 pines está flojo, la STM32, la pantalla y el ReSpeaker tampoco prenden: si la luz verde no prende, revisa eso primero.

## 7. Batería y consumo

La batería es una LiPo 3S de 2200 mAh y 50C. Aguanta los dos reguladores con mucho margen.

| Rama | Peor caso a la batería |
| --- | --- |
| Convertidor de la Pi (25 W) | $\frac{25\ \text{W}}{0.9 \times 11.1\ \text{V}} \approx 2.5\ \text{A}$ |
| Buck con los 3 servos atorados ($3 \times 2.5\ \text{A}$ a 6 V $= 45\ \text{W}$) | $\frac{45\ \text{W}}{0.9 \times 11.1\ \text{V}} \approx 4.5\ \text{A}$ |
| **Total** | $\approx 7\ \text{A}$, contra $2.2\ \text{Ah} \times 50 = 110\ \text{A}$ teóricos |

Guarda unos $2.2\ \text{Ah} \times 11.1\ \text{V} \approx 24\ \text{Wh}$; usando el 80 % para cuidarla quedan unos 19.5 Wh:

| Uso | Consumo | Duración aproximada |
| --- | --- | --- |
| Normal: Pi, pantalla, audio y servos de vez en cuando | ≈ 13 W | ≈ 1.5 h |
| Servos moviéndose mucho | ≈ 20 W | ≈ 1 h |

Son estimaciones.

- Si los 3 servos se atoran a la vez, el que llega al límite es el buck de 5 A, no la batería.
- No la descargues abajo de **9.9 V** (3.3 V por celda). El firmware avisa ahí, pero la placa solo trae fusibles: usa una alarma de LiPo y cárgala siempre con el cargador balanceador.
