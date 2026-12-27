// The 3D stage of 日常生活: an alarm clock, a school bag and a traffic light to turn round and to tap.
// routineviews.js loads this file only when the stage is opened.
import * as THREE from './vendor/three-stage.js?v=0.188.0-1';

const INK = '#2b2a28';
const OUTLINE = 0.05;
const TAP_DISTANCE = 8; // px: a longer way is a turn
const MOVE_TIME = 450; // ms from one position to the other
const RING_TIME = 2600;

const shades = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
shades.minFilter = shades.magFilter = THREE.NearestFilter;
shades.needsUpdate = true;
const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

const paint = color => new THREE.MeshToonMaterial({ color, gradientMap: shades });

// A part with a dark outline, like the lines of the comics: the same shape, a little larger, seen from inside.
function part(geometry, color, [x, y, z] = [0, 0, 0], hasOutline = true) {
    const mesh = new THREE.Mesh(geometry, typeof color === 'string' ? paint(color) : color);
    mesh.position.set(x, y, z);
    if (hasOutline) {
        geometry.computeBoundingBox();
        const size = geometry.boundingBox.getSize(new THREE.Vector3());
        const outline = new THREE.Mesh(geometry, ink);
        outline.scale.set(...['x', 'y', 'z'].map(axis => (size[axis] + 2 * OUTLINE) / Math.max(size[axis], 0.01)));
        mesh.add(outline);
    }
    return mesh;
}

const box = (width, height, depth, color, place, radius = 0.12, hasOutline = true) => part(new THREE.RoundedBoxGeometry(width, height, depth, 3, radius), color, place, hasOutline);
const rod = (radius, length, color, place, hasOutline) => part(new THREE.CylinderGeometry(radius, radius, length, 28), color, place, hasOutline);

function group(...parts) {
    const all = new THREE.Group();
    all.add(...parts);
    return all;
}

// A picture that is painted with canvas and used as the surface of a part.
function picture(size, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    draw(canvas.getContext('2d'), size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

/* ---------- Alarm clock ---------- */

function buildClock() {
    const face = picture(512, (pen, size) => {
        const middle = size / 2;
        pen.fillStyle = '#fffdf5';
        pen.fillRect(0, 0, size, size);
        pen.fillStyle = INK;
        pen.font = '700 58px Andika, sans-serif';
        pen.textAlign = 'center';
        pen.textBaseline = 'middle';
        for (let hour = 1; hour <= 12; hour++) {
            const angle = hour * Math.PI / 6;
            pen.fillText(String(hour), middle + Math.sin(angle) * 196, middle - Math.cos(angle) * 196);
        }
    });
    const hand = (length, width, turn, color) => {
        const stick = part(new THREE.BoxGeometry(width, length, 0.05), new THREE.MeshBasicMaterial({ color }), [0, length / 2 - 0.1, 0], false);
        const holder = group(stick);
        holder.rotation.z = -turn;
        holder.position.z = 0.47;
        return holder;
    };
    const body = rod(1.45, 0.8, '#d8432f');
    body.rotation.x = Math.PI / 2;
    const dial = part(new THREE.CircleGeometry(1.24, 48), new THREE.MeshBasicMaterial({ map: face }), [0, 0, 0.42], false);
    const rim = part(new THREE.TorusGeometry(1.26, 0.05, 10, 48), new THREE.MeshBasicMaterial({ color: INK }), [0, 0, 0.42], false);
    const bells = [-1, 1].map((side) => {
        const bell = part(new THREE.SphereGeometry(0.52, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#f2b632');
        const holder = group(bell, rod(0.06, 0.4, '#8d949b', [0, -0.15, 0]));
        holder.position.set(side * 0.86, 1.42, 0);
        holder.rotation.z = -side * 0.5;
        return holder;
    });
    const feet = [-1, 1].map((side) => {
        const foot = rod(0.13, 0.7, '#8d949b', [side * 0.85, -1.45, 0]);
        foot.rotation.z = side * 0.5;
        return foot;
    });
    const hammer = group(rod(0.05, 0.55, '#8d949b', [0, 0.27, 0]), part(new THREE.SphereGeometry(0.15, 16, 12), '#8d949b', [0, 0.6, 0]));
    hammer.position.y = 1.4;
    // Twenty minutes to seven: the hands show 6:40, as in the story.
    const hands = [hand(0.72, 0.13, (6 + 40 / 60) * Math.PI / 6, INK), hand(1.02, 0.08, 40 * Math.PI / 30, '#4f8fc4')];
    const pin = part(new THREE.SphereGeometry(0.09, 14, 10), new THREE.MeshBasicMaterial({ color: INK }), [0, 0, 0.5], false);
    const clock = group(body, dial, rim, ...bells, ...feet, hammer, ...hands, pin);
    return {
        model: clock,
        isMoving: (phase, since) => phase === 1 && since < RING_TIME,
        pose(open, phase, since, isCalm) {
            const rings = phase === 1 && since < RING_TIME && !isCalm;
            clock.rotation.z = rings ? Math.sin(since / 22) * 0.07 : 0;
            clock.position.y = rings ? Math.abs(Math.sin(since / 90)) * 0.16 : 0;
            hammer.rotation.z = rings ? Math.sin(since / 18) * 0.55 : 0;
        }
    };
}

/* ---------- School bag ---------- */

function buildBag() {
    const named = (word, item) => { item.userData.word = word; return item; };
    const bookPages = box(0.95, 1.25, 0.2, '#ffffff', [0, 0, 0], 0.03);
    const book = named('textbook', group(bookPages, box(1.02, 1.3, 0.07, '#d8432f', [0, 0, 0.14], 0.03), box(0.6, 0.22, 0.03, '#ffffff', [0, 0.25, 0.19], 0.01)));
    const lunch = named('lunch bag', group(box(0.85, 0.85, 0.42, '#7fc48a'), part(new THREE.TorusGeometry(0.22, 0.05, 10, 24, Math.PI), '#31678f', [0, 0.45, 0])));
    const bottle = named('water bottle', group(rod(0.24, 1.05, '#7fc4e8'), rod(0.16, 0.26, '#ffffff', [0, 0.64, 0])));
    const places = [[book, -0.68, 2.3, 0.12], [lunch, 0.24, 2.15, -0.06], [bottle, 0.88, 2.35, -0.1]];

    const flap = box(2.7, 1.25, 0.16, '#31678f', [0, -0.55, 0.06], 0.08);
    const buckle = box(0.42, 0.34, 0.12, '#f2b632', [0, -1.02, 0.2], 0.05);
    const hinge = group(flap, buckle);
    // Open at the top, so that the things can come out: walls and a floor, no lid.
    const walls = [box(2.6, 2.5, 0.14, '#4f8fc4', [0, 0, 0.62]), box(2.6, 2.5, 0.14, '#4f8fc4', [0, 0, -0.62]),
        box(0.14, 2.5, 1.3, '#4f8fc4', [-1.23, 0, 0], 0.06, false), box(0.14, 2.5, 1.3, '#4f8fc4', [1.23, 0, 0], 0.06, false), box(2.5, 0.14, 1.3, '#4f8fc4', [0, -1.18, 0], 0.06, false)];
    const pocket = box(1.7, 0.95, 0.3, '#7fb3d5', [0, -0.6, 0.8]);
    const handle = part(new THREE.TorusGeometry(0.36, 0.07, 10, 24, Math.PI), '#31678f', [0, 1.25, -0.68]);
    const straps = [-0.7, 0.7].map(x => box(0.3, 2.1, 0.12, '#31678f', [x, -0.05, -0.8], 0.05));
    const bag = named('school bag', group(...walls, pocket, handle, ...straps, hinge));
    const all = group(bag, ...places.map(([item]) => item));
    return {
        model: all,
        isMoving: () => false,
        pose(open) {
            hinge.position.set(0, 1.28, 0.72 - 1.4 * open);
            hinge.rotation.x = -open * 2.6;
            places.forEach(([item, x, top, turn]) => {
                item.position.set(x * (0.75 + 0.25 * open), -0.45 + (top - 0.35) * open, 0);
                item.rotation.z = -turn * open;
                item.visible = open > 0.02;
            });
            all.position.y = -0.7 * open;
        }
    };
}

/* ---------- Traffic light for people ---------- */

function buildLight() {
    // The red man stands and the green man walks.
    const lamp = (isWalking, color) => picture(256, (pen) => {
        pen.fillStyle = '#1f2326';
        pen.fillRect(0, 0, 256, 256);
        pen.strokeStyle = pen.fillStyle = color;
        pen.lineCap = pen.lineJoin = 'round';
        pen.lineWidth = 24;
        const line = (...points) => { pen.beginPath(); points.forEach(([x, y]) => pen.lineTo(x, y)); pen.stroke(); };
        pen.beginPath();
        pen.arc(128, 52, 22, 0, Math.PI * 2);
        pen.fill();
        line([128, 96], [128, 146]);
        if (isWalking) {
            line([82, 142], [104, 104], [128, 98], [152, 126], [178, 134]);
            line([84, 218], [108, 184], [128, 146], [154, 178], [172, 216]);
        } else {
            line([98, 146], [98, 98], [158, 98], [158, 146]);
            line([114, 214], [114, 146], [142, 146], [142, 214]);
        }
    });
    const screen = (y, isWalking, color, dark) => {
        const [on, off] = [color, dark].map(each => new THREE.MeshBasicMaterial({ map: lamp(isWalking, each) }));
        const plate = part(new THREE.CircleGeometry(0.62, 40), on, [0, y, 0.47], false);
        return { plate, setOn: (isOn) => { plate.material = isOn ? on : off; } };
    };
    const red = screen(1.72, false, '#ff4a35', '#4a2a28');
    const green = screen(0.32, true, '#45e07a', '#23402e');
    const hoods = [1.72, 0.32].map((y) => {
        const hood = part(new THREE.CylinderGeometry(0.74, 0.74, 0.42, 32, 1, true, Math.PI / 2, Math.PI), new THREE.MeshBasicMaterial({ color: INK, side: 2 }), [0, y, 0.62], false);
        hood.rotation.x = Math.PI / 2;
        return hood;
    });
    const stripes = [-1.4, -0.7, 0, 0.7, 1.4].map(x => part(new THREE.BoxGeometry(0.38, 0.03, 1.5), '#ffffff', [x, -2.13, 0.75], false));
    const light = group(box(1.75, 2.95, 0.85, '#3f7f86', [0, 1.02, 0], 0.2), red.plate, green.plate, ...hoods,
        rod(0.17, 1.8, '#8d949b', [0, -1.25, -0.05]), box(3.9, 0.16, 2.6, '#7c8084', [0, -2.23, 0.2], 0.06), ...stripes);
    return {
        model: light,
        isMoving: () => false,
        pose(open, phase) {
            red.setOn(phase === 0);
            green.setOn(phase === 1);
            // A small nod when the light changes.
            light.scale.setScalar(1 + Math.sin(open * Math.PI) * 0.06);
            light.position.y = 0.1;
        }
    };
}

const BUILDERS = { clock: buildClock, bag: buildBag, light: buildLight };
const LIFTS = { clock: 0, bag: 0.2, light: 0.12 };
const SIZES = { clock: 1.08, bag: 1, light: 0.82 }; // so that each thing fills the stage, also while it moves

/* ---------- The stage ---------- */

// Draws into the host element. Throws when the device cannot show 3D.
// onTap gets the word of the part that was tapped, or '' for the thing itself. onLost runs when 3D stops working.
export function createStage(host, { onTap, onLost }) {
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
    const sun = new THREE.DirectionalLight('#ffffff', 2.4);
    sun.position.set(-3, 5, 6);
    scene.add(new THREE.AmbientLight('#ffffff', 1.3), sun);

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
        const step = isCalm ? 1 : Math.min(1, Math.max(0, since / MOVE_TIME));
        open = from + (phase - from) * (1 - (1 - step) ** 3);
        thing.pose(open, phase, since, isCalm);
        renderer.render(scene, camera);
        picture.clearRect(0, 0, canvas.width, canvas.height);
        picture.drawImage(renderer.domElement, 0, 0);
        if (step < 1 || (!isCalm && thing.isMoving(phase, since))) wake();
    }

    function wake() {
        if (!frame) frame = requestAnimationFrame(draw);
    }

    function show(nextName, nextPhase) {
        if (nextName !== name) {
            name = nextName;
            things[name] ||= BUILDERS[name]();
            turntable.clear();
            turntable.add(things[name].model);
            turntable.rotation.set(0.12, -0.42, 0);
            turntable.scale.setScalar(SIZES[name]);
            turntable.position.y = LIFTS[name];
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
        turntable.rotation.x = Math.min(0.7, Math.max(-0.35, turntable.rotation.x + y * 0.006));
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
