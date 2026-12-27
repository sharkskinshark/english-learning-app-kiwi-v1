# Three.js for the 3D stage

`vendor/three-stage.js` is Three.js 0.188.0 (MIT, see `vendor/three-LICENSE.txt`), cut down to what the `stage3d*.js` files use.
The app has no build step, so the finished file is kept in the repository. The page downloads it only when a child opens
the 3D stage. Make it again after a change to `entry.js`:

```sh
mkdir /tmp/three-build && cp tools/three/entry.js /tmp/three-build/ && cd /tmp/three-build
npm init -y && npm install three@0.188.0 esbuild
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three-stage.js
```

Then copy `three-stage.js` to `vendor/` and change the `?v=` of `three-stage.js` in every `stage3d*.js` file.

`stage3d-kit.js` is shared by the files with the things (`stage3d-home.js`, `stage3d-school.js`, `stage3d-shop.js`). After a
change to any of them, change `STAGE_VERSION` in `routinestage.js`, and after a change to the kit also its `?v=` in those files.
