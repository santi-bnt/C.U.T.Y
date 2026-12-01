# C.U.T.Y Hardware

Dos áreas: [CAD](cad/README.md), con la carcasa paramétrica en CadQuery y sus STL, y [electrónica](electronics/README.md), con la placa base en KiCad. El firmware está aparte, en [`../stm32/`](../stm32/README.md).

- **Carcasa V17 fija (la que se construyó):** [cad/carcasa_v17_fija](cad/carcasa_v17_fija/LEEME.md), la carcasa sobre un pedestal bajo, sin movimiento en la base: 27 piezas, 3 servos, 31.6 cm.
- **Carcasa V17 «Nido»:** [cad/carcasa_v17](cad/carcasa_v17/LEEME.md), la variante con el cuerpo en un gimbal; 30 piezas que se arman sin pegamento.
- **Placa base v1.1, pedida ensamblada a JLCPCB:** [electronics/kicad/cuty_carrier](electronics/kicad/cuty_carrier/README.md). Los archivos del pedido están en [fab/jlcpcb](electronics/kicad/cuty_carrier/fab/jlcpcb/LEEME_JLCPCB.md); los de PCBWay quedan como alternativa en [fab/pcba](electronics/kicad/cuty_carrier/fab/pcba/LEEME_PCBA.md).
- **Lista de materiales:** [docs/hardware/bom.md](../docs/hardware/bom.md).
- **Guías paso a paso:** [armado de Cuty fijo](../docs/guides/armado-cuty-fijo/README.md) y [puesta en marcha eléctrica](../docs/guides/puesta-en-marcha-electrica/README.md).
