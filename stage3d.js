// The 3D stage of 日常生活: shows one thing of a story, to turn round and to tap.
// routinestage.js loads this file and the things of the story only when the stage is opened.
import * as THREE from './vendor/three-stage.js?v=0.188.0-2';

const TAP_DISTANCE = 8; // px: a longer way is a turn
const MOVE_TIME = 450; // ms from one position to the other
const SUNLIGHT = 2.4;
const ROOMLIGHT = 1.3;

// Draws into the host element. Throws when the device cannot show 3D.
// things: THINGS of a stage3d-….js file. onTap gets the word of the part that was tapped, or '' for the thing itself. onLost runs when 3D stops working.
export function createStage(host, { things: plans, onTap, onLost }) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    // The page shows a copy of the picture. When the menu covered part of the 3D canvas itself,
    // Chromium left an empty strip at the top and cut the thing off.
    const canvas = document.createElement('canvas');
    const picture = canvas.getContext('2d');
    canvas.setAttribute('aria-hidden', 'true');
    host.replaceChildren(canvas);

    const isCalm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const sun = new THREE.DirectionalLight('#ffffff', SUNLIGHT);
    const room = new THREE.AmbientLight('#ffffff', ROOMLIGHT);
    sun.position.set(-3, 5, 6);
    scene.add(room, sun);

    const things = {};
    const turntable = new THREE.Group();
    scene.add(turntable);
    let name = '';
    let phase = 0;
    let changedAt = 0;
    let from = 0; // where the last change started, 0 to 1
    let open = 0;
    let frame = 0;
    let drawnSize = '';

    // Only draws while something moves, to save the battery.
    function draw(now) {
        frame = 0;
        const thing = things[name];
        const since = now - changedAt;
        const step = isCalm ? 1 : Math.min(1, Math.max(0, since / (thing.moveTime || MOVE_TIME)));
        open = from + (phase - from) * (1 - (1 - step) ** 3);
        thing.pose(open, phase, since, isCalm);
        const night = thing.getNight?.(open) || 0;
        sun.intensity = SUNLIGHT * (1 - 0.6 * night);
        room.intensity = ROOMLIGHT * (1 - 0.45 * night);
        renderer.render(scene, camera);
        picture.clearRect(0, 0, canvas.width, canvas.height);
        if (night) {
            picture.fillStyle = `rgba(28, 40, 72, ${0.82 * night})`;
            picture.fillRect(0, 0, canvas.width, canvas.height);
        }
        picture.drawImage(renderer.domElement, 0, 0);
        if (step < 1 || (!isCalm && thing.isMoving(phase, since))) wake();
    }

    function wake() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function show(nextName, nextPhase) {
        if (nextName !== name) {
            name = nextName;
            const { build, size = 1, lift = 0, tilt = 0.12 } = plans[name];
            things[name] ||= build();
            turntable.clear();
            turntable.add(things[name].model);
            turntable.rotation.set(tilt, -0.42, 0);
            turntable.scale.setScalar(size);
            turntable.position.y = lift;
            open = nextPhase;
        }
        if (nextPhase !== phase || open === nextPhase) {
            from = open;
            changedAt = performance.now();
        }
        phase = nextPhase;
        wake();
    }

    function resize() {
        const { clientWidth: width, clientHeight: height } = host;
        if (!width || !height || !name) return;
        const size = `${width}x${height}`;
        if (size !== drawnSize) {
            renderer.setSize(width, height, false);
            Object.assign(canvas, { width: renderer.domElement.width, height: renderer.domElement.height });
        }
        drawnSize = size;
        camera.aspect = width / height;
        camera.position.set(0, 0.5, 9.8 * Math.max(1, 0.95 / camera.aspect));
        camera.lookAt(0, 0.1, 0);
        camera.updateProjectionMatrix();
        cancelAnimationFrame(frame);
        draw(performance.now()); // at once: the page was just drawn again, and the stage must not flash
    }
    const watcher = new ResizeObserver(resize);
    watcher.observe(host);

    const pointer = { id: null, x: 0, y: 0, moved: 0 };
    canvas.addEventListener('pointerdown', (event) => {
        if (pointer.id !== null) return;
        Object.assign(pointer, { id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 });
        canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (event.pointerId !== pointer.id) return;
        const [x, y] = [event.clientX - pointer.x, event.clientY - pointer.y];
        pointer.moved += Math.hypot(x, y);
        Object.assign(pointer, { x: event.clientX, y: event.clientY });
        turntable.rotation.y += x * 0.012;
        turntable.rotation.x = Math.min(1, Math.max(-0.35, turntable.rotation.x + y * 0.006));
        wake();
    });
    canvas.addEventListener('pointerup', (event) => {
        if (event.pointerId !== pointer.id) return;
        pointer.id = null;
        if (pointer.moved > TAP_DISTANCE) return;
        const { left, top, width, height } = canvas.getBoundingClientRect();
        const spot = new THREE.Vector2((event.clientX - left) / width * 2 - 1, 1 - (event.clientY - top) / height * 2);
        const ray = new THREE.Raycaster();
        ray.setFromCamera(spot, camera);
        const hit = ray.intersectObject(turntable, true).find(({ object }) => isShown(object));
        if (!hit) return;
        let object = hit.object;
        while (object && !object.userData.word) object = object.parent;
        onTap(object?.userData.word || '');
    });
    canvas.addEventListener('pointercancel', () => { pointer.id = null; });
    const reportLoss = (event) => { event.preventDefault(); onLost(); };
    renderer.domElement.addEventListener('webglcontextlost', reportLoss);

    // The ray also finds parts that are hidden inside the bag.
    function isShown(object) {
        for (let each = object; each; each = each.parent) if (!each.visible) return false;
        return true;
    }

    return {
        show(nextName, nextPhase) { const isFirst = !name; show(nextName, nextPhase); if (isFirst) resize(); },
        close() {
            cancelAnimationFrame(frame);
            watcher.disconnect();
            // forceContextLoss() fires the same event later, when a new stage may already be open.
            renderer.domElement.removeEventListener('webglcontextlost', reportLoss);
            renderer.dispose();
            renderer.forceContextLoss();
            canvas.remove();
        }
    };
}
