# C.U.T.Y CAD

The enclosure is a **parametric CadQuery model** (millimetres, Z up, front −Y). Both variants come from the same source in [`carcasa_v17/fuente_cad/`](carcasa_v17/fuente_cad); every part fits the 180 × 180 mm bed of a Bambu A1 mini and prints without glue.

| Folder | Contents |
| --- | --- |
| [`carcasa_v17_fija/`](carcasa_v17_fija/LEEME.md) | **Fixed version — the robot that was built.** Low pedestal, only head (±90°) and arms (±120°) move. 27 STL ready to print, renders, collision report and the assembly guide (screws, printing, step order). 31.6 cm tall. |
| [`carcasa_v17/`](carcasa_v17/LEEME.md) | V17 “Nido” variant, with the body on a gimbal inside the base. 30 STL, renders, verification and the CadQuery generator (`fuente_cad/`). |
| [`glb/`](glb) | Visualization exports: `CUTY_V17_Ensamble_completo.glb` (full assembly) and the archived Nido web model. |

## Rebuild the parts

```sh
cd hardware/cad/carcasa_v17/fuente_cad/v17
pip install cadquery==2.8.0 trimesh manifold3d
CUTY_FIJO=1 python3 build.py --rebuild     # fixed version parts
CUTY_FIJO=1 python3 meshcheck.py           # collisions at rest and while moving head and arms
CUTY_FIJO=1 python3 export.py              # STL, STEP and .glb package
```

Without `CUTY_FIJO=1` the same commands build the Nido variant.

## Notes

- STL, STEP and GLB are derived exports; the CadQuery source is the reference.
- `glb/CUTY_V17_Ensamble_completo.glb` is the supplied V17 visualization assembly: 110 meshes and 116,741 triangles, millimetres with Z vertical (extents 180 × 173.02 × 365). The website uses its own copy at `web/public/models/cuty.glb`; its black materials and animated LCD are runtime effects described in the [web README](../../web/README.md).
- Step-by-step assembly for people without an engineering background: [assembly guide](../../docs/guides/armado-cuty-fijo/README.md).
