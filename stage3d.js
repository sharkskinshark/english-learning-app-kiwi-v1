// The 3D stage of 日常生活: things of the stories to turn round and to tap.
// routineviews.js loads this file only when the stage is opened.
import * as THREE from './vendor/three-stage.js?v=0.188.0-2';

const INK = '#2b2a28';
const OUTLINE = 0.05;
const TAP_DISTANCE = 8; // px: a longer way is a turn
const MOVE_TIME = 450; // ms from one position to the other
const RING_TIME = 2600;
const SUNLIGHT = 2.4;
const ROOMLIGHT = 1.3;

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

// A part that says its own word when it is tapped.
const named = (word, item) => { item.userData.word = word; return item; };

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

/* ---------- Faucet and bowl ---------- */

// Tubes, bowls and shades have no lid, so both sides are painted.
function hollow(geometry, color, place, hasOutline) {
    const material = paint(color);
    material.side = THREE.DoubleSide;
    return part(geometry, material, place, hasOutline);
}

function buildFaucet() {
    const metal = '#aeb7be';
    const sink = group(box(4.2, 0.2, 2.7, '#dfe6ea', [0, -1.7, 0], 0.08),
        box(4.2, 0.5, 0.18, '#eef3f5', [0, -1.45, 1.3], 0.07), box(4.2, 0.5, 0.18, '#eef3f5', [0, -1.45, -1.3], 0.07),
        box(0.18, 0.5, 2.7, '#eef3f5', [-2.05, -1.45, 0], 0.07), box(0.18, 0.5, 2.7, '#eef3f5', [2.05, -1.45, 0], 0.07));
    const neck = part(new THREE.TorusGeometry(0.62, 0.17, 14, 30, Math.PI), metal, [0, 1, -0.5]);
    neck.rotation.y = Math.PI / 2;
    const lever = group(box(0.9, 0.16, 0.24, '#4f8fc4', [0.4, 0, 0], 0.07));
    lever.position.set(0.18, -0.1, -1.12);
    const faucet = group(rod(0.2, 2.5, metal, [0, -0.25, -1.12]), neck, rod(0.21, 0.3, metal, [0, 0.9, 0.12]), lever);
    const water = part(new THREE.CylinderGeometry(0.1, 0.14, 1.75, 20), new THREE.MeshBasicMaterial({ color: '#8fd0ee' }), [0, -0.1, 0.12], false);
    const drops = [-0.5, -0.2, 0.25, 0.5].map((x, i) => part(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: '#8fd0ee' }), [x, 0, 0.35 + (i % 2) * 0.2], false));
    const pool = part(new THREE.CircleGeometry(0.76, 36), new THREE.MeshBasicMaterial({ color: '#bfe6f5' }), [0, -0.98, 0.12], false);
    pool.rotation.x = -Math.PI / 2;
    const bowl = named('bowl', group(hollow(new THREE.SphereGeometry(0.85, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), '#f2b632', [0, -0.66, 0.12]),
        rimOf(0.85, '#fbd676', [0, -0.66, 0.12])));
    const spoon = named('spoon', group(rod(0.06, 1.15, metal, [0, 0.3, 0]), part(new THREE.SphereGeometry(0.2, 18, 12), metal, [0, -0.42, 0])));
    spoon.position.set(0.72, -0.35, 0.2);
    spoon.rotation.z = -0.6;
    const sponge = named('sponge', group(box(0.85, 0.24, 0.55, '#f7d64a', [0, 0, 0], 0.06), box(0.85, 0.12, 0.55, '#5fae6b', [0, 0.17, 0], 0.05)));
    sponge.position.set(-1.35, -1.43, 0.6);
    const all = group(sink, faucet, water, ...drops, pool, bowl, spoon, sponge);
    return {
        model: all,
        isMoving: (phase, since) => phase === 1 && since < RING_TIME,
        pose(on, phase, since, isCalm) {
            lever.rotation.y = -on * 0.9;
            water.visible = on > 0.05;
            water.scale.y = Math.max(0.01, on);
            water.position.y = 0.775 - 0.875 * on;
            pool.visible = on > 0.6;
            const runs = phase === 1 && since < RING_TIME && !isCalm;
            if (runs) water.scale.x = 1 + Math.sin(since / 40) * 0.12;
            drops.forEach((drop, i) => {
                const way = (since / 520 + i / 4) % 1;
                drop.visible = runs && on > 0.8;
                drop.position.y = -0.85 + Math.sin(way * Math.PI) * 0.55;
            });
        }
    };
}

function rimOf(radius, color, place) {
    const rim = part(new THREE.TorusGeometry(radius, 0.06, 10, 44), color, place);
    rim.rotation.x = Math.PI / 2;
    return rim;
}

/* ---------- Laundry basket ---------- */

function buildLaundry() {
    const weave = picture(256, (pen, size) => {
        pen.fillStyle = '#d9a866';
        pen.fillRect(0, 0, size, size);
        pen.fillStyle = '#b98343';
        for (let row = 0; row < 8; row++) for (let at = 0; at < 8; at++) if ((row + at) % 2) pen.fillRect(at * 32 + 3, row * 32 + 3, 26, 26);
    });
    weave.wrapS = THREE.RepeatWrapping;
    weave.repeat.set(4, 1);
    const wall = hollow(new THREE.CylinderGeometry(1.5, 1.15, 1.9, 44, 1, true), '#ffffff', [0, -0.95, 0]);
    wall.material.map = weave;
    const floor = rod(1.13, 0.1, '#b98343', [0, -1.88, 0]);
    const handles = [-1, 1].map((side) => {
        const handle = part(new THREE.TorusGeometry(0.32, 0.08, 10, 24, Math.PI), '#b98343', [side * 1.52, 0, 0]);
        handle.rotation.y = Math.PI / 2;
        return handle;
    });
    const basket = group(wall, floor, rimOf(1.5, '#b98343', [0, 0, 0]), ...handles);

    const sleeve = side => { const each = box(0.72, 0.52, 0.26, '#5aa0d6', [side * 0.86, 0.36, 0], 0.1); each.rotation.z = side * -0.5; return each; };
    const spot = (x, y, size) => part(new THREE.CircleGeometry(size, 20), new THREE.MeshBasicMaterial({ color: '#9c7448' }), [x, y, 0.166], false);
    const shirt = named('clothes', group(sleeve(-1), sleeve(1), box(1.3, 1.45, 0.3, '#5aa0d6', [0, 0, 0], 0.12), box(0.55, 0.14, 0.34, '#ffffff', [0, 0.68, 0], 0.05), spot(0.3, -0.25, 0.17), spot(0.12, -0.42, 0.1), spot(-0.32, 0.12, 0.11)));
    const sock = color => named('sock', group(box(0.36, 0.95, 0.28, color, [0, 0.2, 0], 0.12), box(0.7, 0.36, 0.28, color, [0.17, -0.28, 0], 0.14), box(0.4, 0.16, 0.32, '#ffffff', [0, 0.62, 0], 0.05)));
    const things = [[shirt, 0, 1.55, 0.1, -0.02, 0], [sock('#d8432f'), -1.4, 1.35, 0.4, -0.65, 0.35], [sock('#d8432f'), 1.25, 1.35, 0.4, 0.5, 0.45]];
    const all = group(basket, ...things.map(([item]) => item));
    return {
        model: all,
        moveTime: 900,
        isMoving: () => false,
        pose(inside) {
            things.forEach(([item, x, y, z, inX, inZ], i) => {
                // Up a little first, over the edge, then down into the basket.
                item.position.set(x + (inX - x) * inside, y + (0.12 - y) * inside + Math.sin(inside * Math.PI) * 0.35, z + (inZ - z) * inside);
                item.rotation.set(-0.35 * inside, 0, (i - 1) * -0.35 * inside + Math.sin(inside * Math.PI) * 0.6);
            });
        }
    };
}

/* ---------- Lamp ---------- */

function buildLamp() {
    const green = '#3f9b6b';
    const desk = box(4.4, 0.22, 2.8, '#c98f55', [0, -2, 0], 0.08);
    const base = rod(0.62, 0.2, green, [-1.1, -1.78, -0.3]);
    const low = rod(0.1, 1.9, '#8d949b', [-1.35, -0.9, -0.3]);
    low.rotation.z = 0.28;
    const high = rod(0.1, 1.75, '#8d949b', [-0.97, 0.7, -0.3]);
    high.rotation.z = -0.72;
    const joint = part(new THREE.SphereGeometry(0.19, 18, 12), green, [-1.6, 0.02, -0.3]);
    const shade = hollow(new THREE.CylinderGeometry(0.3, 0.92, 0.95, 40, 1, true), green, [0, 0, 0]);
    const cap = rod(0.3, 0.22, green, [0, 0.52, 0]);
    const [bright, dark] = ['#fff2a8', '#c9ced2'].map(color => new THREE.MeshBasicMaterial({ color }));
    const bulb = part(new THREE.SphereGeometry(0.34, 22, 16), dark, [0, -0.32, 0], false);
    const head = group(shade, cap, bulb);
    head.position.set(-0.2, 1.25, -0.2);
    head.rotation.z = 0.3;
    const beam = part(new THREE.CylinderGeometry(0.86, 1.75, 2.35, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#ffe98a', transparent: true, opacity: 0.4, side: THREE.DoubleSide, depthWrite: false }), [0.33, -0.55, -0.02], false);
    beam.rotation.z = 0.3;
    beam.raycast = () => {}; // a tap goes through the light
    const book = named('communication book', group(box(1.15, 0.14, 1.35, '#f28c6a', [0, 0, 0], 0.04), box(0.7, 0.03, 0.35, '#ffffff', [0, 0.085, -0.25], 0.01, false)));
    book.position.set(0.45, -1.81, 0.25);
    book.rotation.y = 0.2;
    const pen = named('pen', group(rod(0.07, 1, '#4f6fd0', [0, 0, 0]), rod(0.075, 0.2, INK, [0, 0.56, 0], false)));
    pen.position.set(1.55, -1.8, 0.4);
    pen.rotation.set(Math.PI / 2, 0, 0.3);
    const all = group(desk, base, low, high, joint, head, beam, book, pen);
    return {
        model: all,
        isMoving: () => false,
        getNight: on => 1 - on,
        pose(on) {
            bulb.material = on > 0.4 ? bright : dark;
            beam.visible = on > 0.02;
            beam.material.opacity = 0.4 * on;
        }
    };
}

/* ---------- Compass and set square ---------- */

// Half of a box, cut from corner to corner. The middle is where the three sides are equally far away, so that the outline is even.
function triangle(width, height, depth) {
    const geometry = new THREE.BoxGeometry(width, height, depth);
    const places = geometry.attributes.position;
    for (let i = 0; i < places.count; i++) if (places.getX(i) > 0 && places.getY(i) > 0) places.setY(i, -height / 2);
    const inner = (width + height - Math.hypot(width, height)) / 2;
    geometry.translate(width / 2 - inner, height / 2 - inner, 0);
    geometry.computeVertexNormals();
    return geometry;
}

function buildCompass() {
    const radius = 0.95;
    const sheet = picture(512, () => {});
    const pen = sheet.image.getContext('2d');
    let drawn = -1;
    function drawCircle(share) {
        if (share === drawn) return;
        drawn = share;
        pen.fillStyle = '#fffdf5';
        pen.fillRect(0, 0, 512, 512);
        pen.strokeStyle = '#c9dbe6';
        pen.lineWidth = 3;
        for (let at = 64; at < 512; at += 64) for (const ends of [[at, 0, at, 512], [0, at, 512, at]]) { pen.beginPath(); pen.moveTo(ends[0], ends[1]); pen.lineTo(ends[2], ends[3]); pen.stroke(); }
        if (share > 0) {
            pen.strokeStyle = INK;
            pen.lineWidth = 9;
            pen.beginPath();
            pen.arc(256, 256, radius * 512 / 2.9, 0, -share * Math.PI * 2, true);
            pen.stroke();
        }
        sheet.needsUpdate = true;
    }
    const paper = group(box(3, 0.06, 3, '#fffdf5', [0, 0, 0], 0.02));
    const top = part(new THREE.PlaneGeometry(2.9, 2.9), new THREE.MeshBasicMaterial({ map: sheet }), [0, 0.045, 0], false);
    top.rotation.x = -Math.PI / 2;
    paper.add(top);
    paper.position.set(-0.75, 0, 0);

    // The needle stands in the middle and the other leg goes round it.
    const height = 2.3;
    const lean = Math.atan2(radius / 2, height);
    const leg = (side, color) => {
        const each = group(rod(0.09, 1.95, '#aeb7be', [0, 0.2, 0]), part(new THREE.CylinderGeometry(0.09, 0.01, 0.38, 16), color, [0, -0.96, 0], false));
        each.position.set(radius / 2 + side * radius / 4, height / 2 + 0.03, 0);
        each.rotation.z = side * lean;
        return each;
    };
    const hinge = part(new THREE.SphereGeometry(0.24, 20, 14), '#d8432f', [radius / 2, height, 0]);
    const compass = group(leg(-1, '#8d949b'), leg(1, INK), hinge, rod(0.08, 0.45, '#aeb7be', [radius / 2, height + 0.38, 0]));
    compass.position.set(-0.75, 0.04, 0);

    const square = named('set square', group(part(triangle(1.5, 2.1, 0.09), '#7fc4e8'), part(triangle(0.62, 0.9, 0.11), '#e3f4fb', [0, 0, 0], false)));
    square.rotation.set(-Math.PI / 2, 0, 0);
    square.position.set(1.5, 0.05, -0.15);
    const ruler = named('ruler', group(box(3.4, 0.09, 0.42, '#f2c14b', [0, 0, 0], 0.03), ...Array.from({ length: 15 }, (_, i) => part(new THREE.BoxGeometry(0.03, 0.02, i % 5 ? 0.12 : 0.22), new THREE.MeshBasicMaterial({ color: INK }), [-1.5 + i * 0.214, 0.05, -0.1], false))));
    ruler.position.set(0, 0.03, 1.95);
    const rubber = named('rubber', group(box(0.5, 0.26, 0.42, '#ffffff', [0.24, 0, 0], 0.06), box(0.5, 0.28, 0.44, '#f08aa0', [-0.2, 0, 0], 0.04)));
    rubber.position.set(1.65, 0.12, 1.25);
    const all = group(paper, compass, square, ruler, rubber);
    all.position.y = -0.6;
    return {
        model: all,
        moveTime: 1600,
        isMoving: () => false,
        pose(share) {
            compass.rotation.y = share * Math.PI * 2;
            drawCircle(share);
        }
    };
}

const BUILDERS = { clock: buildClock, bag: buildBag, light: buildLight, faucet: buildFaucet, laundry: buildLaundry, lamp: buildLamp, compass: buildCompass };
const LIFTS = { clock: 0, bag: 0.2, light: 0.12, faucet: 0, laundry: 0, lamp: 0.1, compass: 0 };
const TILTS = { faucet: 0.34, laundry: 0.27, lamp: 0.26, compass: 0.74 }; // how far each thing leans towards the child, otherwise 0.12
const SIZES = { clock: 1.08, bag: 1, light: 0.82, faucet: 0.9, laundry: 0.92, lamp: 0.88, compass: 0.9 }; // so that each thing fills the stage, also while it moves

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
            things[name] ||= BUILDERS[name]();
            turntable.clear();
            turntable.add(things[name].model);
            turntable.rotation.set(TILTS[name] || 0.12, -0.42, 0);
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
