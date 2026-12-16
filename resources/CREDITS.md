# Sample files: credits and licences

Every file in `resources/models/` is free to use for anything, including commercial work,
under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) (public domain). No credit is required,
but we credit the authors anyway.

| File | Original | Author | Licence | Source | What we changed |
| --- | --- | --- | --- | --- | --- |
| `velvet-chair.glb` | Sheen Chair | Eric Chadwick, Wayfair LLC | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/SheenChair) | Textures resized to 1024 px, JPEG, quantized mesh |
| `toy-car.glb` | Toy Car | Guido Odendahl (model), Eric Chadwick (extensions, scene) | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/ToyCar) | Removed the fabric play mat under the car, textures 1024 px JPEG, quantized |
| `flowers-in-vase.glb` | Glass Vase with Flowers | Eric Chadwick (vase), Rico Cilliers (flowers) | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/GlassVaseFlowers) | Textures resized to 1024 px, quantized |
| `boom-box.glb` | Boom Box | Microsoft | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/BoomBox) | Textures 1024 px JPEG, quantized |
| `lantern.glb` | Lantern | sbtron, Microsoft | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Lantern) | Textures 1024 px JPEG, quantized |
| `water-bottle.glb` | Water Bottle | Microsoft | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/WaterBottle) | Textures 1024 px JPEG, quantized |
| `avocado.glb` | Avocado | Microsoft | CC0 1.0 | [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/Avocado) | Textures 1024 px JPEG, quantized |
| `robot-buddy.fbx` | Robot buddy | Made for AURON | CC0 1.0 | This repository | Built from three.js primitives, converted to FBX with Assimp |
| `study-desk.obj` | Study desk | Made for AURON | CC0 1.0 | This repository | Built from three.js primitives (1.2 m × 0.6 m desk) |
| `torus-knot.obj` | Torus knot | Made for AURON | CC0 1.0 | This repository | three.js TorusKnotGeometry |

Licences were read from each model's `metadata.json` in the Khronos repository. Models there that are CC BY
(attribution required) or under other licences were left out on purpose.

Every file was checked by importing it into AURON's own 3D Studio (three.js r128 loaders, as shipped in
`Ira-V1.0/Application/assets/studio`). All ten import without errors.

Thumbnails in `resources/thumbs/` were rendered from these files and share their licence.

## The 3D preview

The "Preview in 3D" viewer uses [three.js](https://threejs.org) r170 (MIT licence, see
`assets/vendor/three/LICENSE`), copied unchanged from the `three` npm package.
