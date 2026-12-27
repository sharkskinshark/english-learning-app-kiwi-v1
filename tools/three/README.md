# Three.js for the 3D stage

`vendor/three-stage.js` is Three.js 0.188.0 (MIT, see `vendor/three-LICENSE.txt`), cut down to what `stage3d.js` uses.
The app has no build step, so the finished file is kept in the repository. The page downloads it only when a child opens
the 3D stage. Make it again after a change to `entry.js`:

```sh
mkdir /tmp/three-build && cp tools/three/entry.js /tmp/three-build/ && cd /tmp/three-build
npm init -y && npm install three@0.188.0 esbuild
npx esbuild entry.js --bundle --minify --format=esm --legal-comments=inline --outfile=three-stage.js
```

Then copy `three-stage.js` to `vendor/` and change the `?v=` in `stage3d.js`.
