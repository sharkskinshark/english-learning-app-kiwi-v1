// The things of the three shopping stories. No real shop marks and no real money designs.
import * as THREE from './vendor/three-stage.js?v=0.188.0-2';
import { INK, RING_TIME, ball, box, group, named, part, picture, rod } from './stage3d-kit.js?v=20261227-things-v1';

const METAL = '#aeb7be';
const flat = color => new THREE.MeshBasicMaterial({ color });

// A label that is painted with canvas. lines: [text, height of the letters, y, color] on a sheet of 256 by 256.
function label(width, height, lines, background = '#ffffff') {
    return part(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: picture(256, (pen) => {
        pen.fillStyle = background;
        pen.fillRect(0, 0, 256, 256);
        pen.textAlign = 'center';
        lines.forEach(([text, size, y, color = INK]) => {
            pen.fillStyle = color;
            pen.save();
            pen.translate(128, y);
            pen.scale(height / width, 1);
            pen.font = `700 ${size}px Andika, sans-serif`;
            pen.fillText(text, 0, 0, 240 * width / height);
            pen.restore();
        });
    }) }), [0, 0, 0], false);
}

function milkBottle(lines) {
    const sheet = label(0.78, 0.72, lines);
    sheet.position.set(0, -0.2, 0.505);
    return group(box(1, 1.45, 1, '#ffffff', [0, -0.12, 0], 0.16), part(new THREE.CylinderGeometry(0.24, 0.44, 0.36, 26), '#ffffff', [0, 0.76, 0]), rod(0.27, 0.22, '#4f8fc4', [0, 1.02, 0]), sheet);
}

function carton(color, lines) {
    const sheet = label(0.66, 0.6, lines);
    sheet.position.set(0, -0.12, 0.41);
    const roof = part(new THREE.CylinderGeometry(0.12, 0.58, 0.36, 4), color, [0, 0.78, 0]);
    roof.rotation.y = Math.PI / 4;
    return group(box(0.8, 1.2, 0.8, color, [0, 0, 0], 0.05), roof, box(0.7, 0.18, 0.1, '#ffffff', [0, 1, 0], 0.03), sheet);
}

/* ---------- Fridge ---------- */

function buildFridge() {
    const color = '#cfe3ec';
    const body = [box(2.6, 4, 0.12, color, [0, 0, -0.75], 0.05), box(0.14, 4, 1.6, color, [-1.25, 0, 0], 0.05), box(0.14, 4, 1.6, color, [1.25, 0, 0], 0.05), box(2.6, 0.16, 1.6, color, [0, 1.95, 0], 0.05), box(2.6, 0.3, 1.6, color, [0, -1.9, 0], 0.05)];
    const shelves = [-0.6, 0.65].map(y => box(2.4, 0.07, 1.4, '#ffffff', [0, y, 0], 0.02));
    const door = group(box(2.6, 3.7, 0.16, '#7fb3d5', [1.3, 0, 0], 0.07), box(0.12, 1, 0.16, METAL, [2.3, 0.1, 0.16], 0.04), box(1.9, 0.5, 0.04, '#ffffff', [1.3, 1.25, 0.1], 0.02));
    door.position.set(-1.3, 0.07, 0.88);
    const place = (word, item, x, y) => { item.scale.setScalar(0.62); item.position.set(x, y, 0.25); return named(word, item); };
    const food = [place('bottle', milkBottle([['MILK', 84, 150, '#31678f']]), -0.6, 1.24), place('bottle', milkBottle([['MILK', 84, 150, '#31678f']]), 0.5, 1.24),
        place('soya milk', carton('#e9d3a4', [['SOYA', 78, 110], ['MILK', 78, 210]]), -0.6, -0.14), place('soya milk', carton('#e9d3a4', [['SOYA', 78, 110], ['MILK', 78, 210]]), 0.5, -0.14),
        place('drinking yoghurt', carton('#f6b6c4', [['YOGHURT', 70, 150, '#a83250']]), -0.6, -1.36), place('drinking yoghurt', carton('#f6b6c4', [['YOGHURT', 70, 150, '#a83250']]), 0.5, -1.36)];
    const all = group(...body, ...shelves, ...food, door);
    return {
        model: all,
        moveTime: 800,
        isMoving: () => false,
        pose(open) {
            door.rotation.y = -open * 2.15;
            all.position.set(open, 0, -1.2 * open); // so that the door stays on the stage
        }
    };
}

/* ---------- Expiry dates ---------- */

function buildDates() {
    const early = named('bottle', milkBottle([['Use by', 60, 84], ['5 March', 78, 190, '#c23a26']]));
    const late = group(milkBottle([['Use by', 60, 84], ['10 March', 78, 190, '#2c7a4b']]));
    const counter = box(4.4, 0.24, 2.6, '#d9a866', [0, -1.6, 0], 0.08);
    const tick = group(...[[0.32, -0.16, -0.12, -0.75], [0.75, 0.17, 0.06, 0.75]].map(([length, x, y, turn]) => { const stroke = box(0.16, length, 0.12, '#3f9b6b', [x, y, 0], 0.05); stroke.rotation.z = -turn; return stroke; }));
    tick.children[0].rotation.z = 0.75;
    const all = group(counter, early, late, tick);
    early.position.set(-0.95, -0.55, -0.1);
    return {
        model: all,
        moveTime: 700,
        isMoving: () => false,
        pose(open) {
            late.position.set(0.95 - 0.1 * open, -0.55 + 0.55 * open, -0.1 + 0.7 * open);
            late.scale.setScalar(1 + 0.12 * open);
            tick.visible = open > 0.6;
            tick.position.set(0.95, 1.85, 0.6);
            tick.scale.setScalar(Math.max(0.05, (open - 0.6) / 0.4) * 1.1);
        }
    };
}

/* ---------- Purse ---------- */

function buildPurse() {
    const color = '#d06a8c';
    const walls = [box(3, 1.75, 0.14, color, [0, 0, 0.36], 0.07), box(3, 1.75, 0.14, color, [0, 0, -0.36], 0.07), box(0.14, 1.75, 0.8, color, [-1.43, 0, 0], 0.06, false), box(0.14, 1.75, 0.8, color, [1.43, 0, 0], 0.06, false), box(2.9, 0.14, 0.8, color, [0, -0.8, 0], 0.06, false)];
    const lid = group(box(3.02, 0.14, 0.86, '#a94a6b', [0, 0, 0.43], 0.06));
    lid.position.set(0, 0.92, -0.42);
    const pull = group(box(0.3, 0.17, 0.2, '#f2b632', [0, 0, 0], 0.05), rod(0.05, 0.36, '#f2b632', [0, -0.22, 0.08]));
    const coin = (value, size, metal) => {
        const front = part(new THREE.CircleGeometry(size * 0.86, 32), new THREE.MeshBasicMaterial({ map: picture(128, (pen) => {
            pen.fillStyle = metal;
            pen.fillRect(0, 0, 128, 128);
            pen.fillStyle = INK;
            pen.textAlign = 'center';
            pen.font = '700 66px Andika, sans-serif';
            pen.fillText(value, 64, 88);
        }) }), [0, 0, 0.066], false);
        const body = rod(size, 0.12, metal);
        body.rotation.x = Math.PI / 2;
        return group(body, front);
    };
    const coins = [['10', -1.05, 1.45], ['10', -0.35, 1.7], ['10', 0.35, 1.7], ['5', 1.05, 1.45]].map(([value, x, y]) => ({ item: coin(value, value === '5' ? 0.27 : 0.34, value === '5' ? '#d5dade' : '#e8c465'), x, y }));
    const all = group(...walls, lid, pull, named('coin', group(...coins.map(({ item }) => item))));
    return {
        model: all,
        moveTime: 900,
        isMoving: () => false,
        pose(open) {
            // The zip runs along the top first, then the purse opens and the coins come out.
            const zip = Math.min(1, open * 2.2);
            const out = Math.max(0, (open - 0.4) / 0.6);
            pull.position.set(1.25 - 2.5 * zip, 1.02 - 0.1 * out, 0.42);
            lid.rotation.x = -1.7 * out;
            coins.forEach(({ item, x, y }) => { item.position.set(x, -0.2 + (y - 0.05) * out, 0); item.visible = out > 0.02; });
            all.position.y = -0.55 * open;
        }
    };
}

/* ---------- Shopping bag ---------- */

function buildShoppingBag() {
    const color = '#5fae6b';
    const walls = [box(2.8, 2.5, 0.12, color, [0, 0, 0.62], 0.05), box(2.8, 2.5, 0.12, color, [0, 0, -0.62], 0.05), box(0.12, 2.5, 1.3, color, [-1.34, 0, 0], 0.05, false), box(0.12, 2.5, 1.3, color, [1.34, 0, 0], 0.05, false), box(2.7, 0.12, 1.3, color, [0, -1.19, 0], 0.05, false)];
    const handles = [0.62, -0.62].map((z) => { const handle = part(new THREE.TorusGeometry(0.62, 0.07, 10, 34, Math.PI), '#3a7d46', [0, 1.24, z]); handle.scale.y = 1.1; return handle; });
    const leaf = ball(0.42, '#ffffff', [0, 0, 0.68], false);
    leaf.scale.set(1.25, 0.8, 0.06);
    leaf.rotation.z = 0.5;
    const milk = named('milk', milkBottle([['MILK', 84, 150, '#31678f']]));
    const soya = named('soya milk', carton('#e9d3a4', [['SOYA', 78, 110], ['MILK', 78, 210]]));
    milk.scale.setScalar(0.85);
    const things = [[milk, -0.62, 2.6, 0.62], [soya, 0.62, 2.6, 0.72]];
    const all = group(...walls, ...handles, leaf, milk, soya);
    return {
        model: all,
        moveTime: 900,
        isMoving: () => false,
        pose(inside) {
            things.forEach(([item, x, high, low], i) => {
                item.position.set(x, high + (low - high) * inside + Math.sin(inside * Math.PI) * 0.15, 0);
                item.rotation.z = Math.sin(inside * Math.PI) * (i ? -0.2 : 0.2);
            });
            all.position.y = -1.05 + 0.3 * inside;
        }
    };
}

/* ---------- Microwave ---------- */

function buildMicrowave() {
    const color = '#eef1f3';
    const shell = [box(3.7, 0.14, 1.9, color, [0, 1.05, 0], 0.05), box(3.7, 0.14, 1.9, color, [0, -1.05, 0], 0.05), box(3.7, 2.2, 0.12, color, [0, 0, -0.9], 0.05), box(0.14, 2.2, 1.9, color, [-1.8, 0, 0], 0.05), box(0.95, 2.2, 1.9, '#c9d2d8', [1.38, 0, 0], 0.08)];
    const screen = box(0.65, 0.34, 0.06, '#23402e', [1.38, 0.68, 0.96], 0.03);
    const time = part(new THREE.PlaneGeometry(0.55, 0.26), flat('#45e07a'), [1.38, 0.68, 1], false);
    const [ready, busy] = ['0:00', '2:00'].map(text => new THREE.MeshBasicMaterial({ map: picture(128, (pen) => {
        pen.fillStyle = '#23402e';
        pen.fillRect(0, 0, 128, 128);
        pen.fillStyle = '#45e07a';
        pen.textAlign = 'center';
        pen.font = '700 58px monospace';
        pen.fillText(text, 64, 84, 116);
    }) }));
    const buttons = Array.from({ length: 6 }, (_, i) => box(0.24, 0.2, 0.08, i === 5 ? '#3f9b6b' : '#ffffff', [1.23 + (i % 2) * 0.3, 0.22 - Math.floor(i / 2) * 0.34, 0.97], 0.04));
    const glass = part(new THREE.PlaneGeometry(1.95, 1.4), new THREE.MeshBasicMaterial({ color: '#33424c', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false }), [1.35, 0, 0], false);
    glass.raycast = () => {}; // a tap goes through the glass
    const door = group(box(2.7, 0.36, 0.14, color, [1.35, 0.88, 0], 0.05), box(2.7, 0.36, 0.14, color, [1.35, -0.88, 0], 0.05), box(0.38, 2.1, 0.14, color, [0.19, 0, 0], 0.05), box(0.38, 2.1, 0.14, color, [2.51, 0, 0], 0.05), box(0.1, 1.2, 0.14, METAL, [2.5, 0, 0.14], 0.04), glass);
    door.position.set(-1.82, 0, 0.98);
    const glow = part(new THREE.PlaneGeometry(2.6, 2), flat('#ffe08a'), [-0.45, 0, -0.82], false);
    const plate = rod(0.95, 0.06, '#bfe0ee', [-0.45, -0.93, 0]);
    const rice = ball(0.36, '#ffffff', [0.28, 0.2, 0]);
    rice.scale.y = 0.5;
    const chicken = box(0.6, 0.26, 0.55, '#c9803c', [-0.32, 0.22, 0.02], 0.1);
    const meal = named('microwave meal', group(box(1.5, 0.3, 1.05, '#39424a', [0, 0, 0], 0.08), rice, chicken, ball(0.09, '#5fae6b', [-0.05, 0.24, 0.35]), ball(0.09, '#ef8f3a', [0.0, 0.24, -0.3])));
    const all = group(...shell, screen, time, ...buttons, glow, plate, meal, door);
    return {
        model: all,
        moveTime: 1200,
        isMoving: (phase, since) => phase === 1 && since < RING_TIME + 1200,
        pose(open, phase, since, isCalm) {
            // The meal goes in first, then the door closes and the light goes on.
            const inside = Math.min(1, open * 1.7);
            const shut = Math.max(0, (open - 0.55) / (1 - 0.55)); // exactly 1 at the end
            meal.position.set(-0.45, -0.72 + Math.sin(inside * Math.PI) * 0.15, 2.15 * (1 - inside));
            meal.rotation.y = phase === 1 && shut === 1 && !isCalm ? (since - 1200) / 700 : 0;
            door.rotation.y = -1.95 * (1 - shut);
            all.position.set(0.85 * (1 - shut), 0, -1 * (1 - shut)); // so that the door stays on the stage
            glow.visible = shut > 0.95;
            time.material = shut > 0.95 ? busy : ready;
        }
    };
}

/* ---------- Ice cream ---------- */

function buildIceCream() {
    const waffle = picture(256, (pen) => {
        pen.fillStyle = '#e3a95c';
        pen.fillRect(0, 0, 256, 256);
        pen.strokeStyle = '#b97a33';
        pen.lineWidth = 7;
        for (let at = -256; at < 512; at += 43) for (const slope of [256, -256]) { pen.beginPath(); pen.moveTo(at, 0); pen.lineTo(at + slope, 256); pen.stroke(); }
    });
    const cone = part(new THREE.CylinderGeometry(0.85, 0.06, 2.3, 40), '#ffffff', [0, -1.05, 0]);
    cone.material.map = waffle;
    const pink = '#f7a8bb';
    const scoop = ball(1, pink, [0, 0.45, 0]);
    const collar = part(new THREE.TorusGeometry(0.8, 0.2, 14, 40), pink, [0, 0.12, 0]);
    collar.rotation.x = Math.PI / 2;
    const berry = ball(0.32, '#d8322f', [0, 0.02, 0]);
    berry.scale.y = 1.2;
    const leaves = [0, 1, 2, 3, 4].map((i) => { const leaf = box(0.3, 0.07, 0.13, '#5fae6b', [Math.cos(i * 1.257) * 0.17, 0.4, Math.sin(i * 1.257) * 0.17], 0.03); leaf.rotation.y = -i * 1.257; return leaf; });
    const strawberry = named('strawberry', group(berry, ...leaves));
    const drops = [0.3, 1.5, 2.6, 3.9, 5.2].map((angle, i) => {
        const drop = group(part(new THREE.CylinderGeometry(0.13, 0.13, 1, 16), pink, [0, -0.5, 0], false), ball(0.17, pink, [0, -1, 0], false));
        drop.position.set(Math.sin(angle) * 0.83, 0.1, Math.cos(angle) * 0.83);
        return { drop, long: [0.9, 0.6, 1.05, 0.7, 0.85][i] };
    });
    const puddle = rod(1, 0.06, pink, [0.1, -2.24, 0.1]);
    const all = group(cone, scoop, collar, strawberry, ...drops.map(({ drop }) => drop), puddle);
    return {
        model: all,
        moveTime: 2400,
        isMoving: () => false,
        pose(open) {
            scoop.scale.set(1 + 0.06 * open, 1 - 0.38 * open, 1 + 0.06 * open);
            scoop.position.y = 0.45 - 0.22 * open;
            strawberry.position.set(0.12 * open, 1.62 - 0.6 * open, 0.05);
            strawberry.rotation.z = -0.4 * open;
            drops.forEach(({ drop, long }) => {
                drop.visible = open > 0.03;
                drop.children[0].scale.y = Math.max(0.01, long * open);
                drop.children[0].position.y = -long * open / 2;
                drop.children[1].position.y = -long * open;
            });
            puddle.visible = open > 0.5;
            puddle.scale.set(Math.max(0.05, (open - 0.5) * 1.3), 1, Math.max(0.05, (open - 0.5) * 1.1));
        }
    };
}

// size: so that each thing fills the stage, also while it moves. tilt: how far it leans towards the child.
export const THINGS = {
    fridge: { build: buildFridge, size: 0.74 },
    dates: { build: buildDates, size: 0.95 },
    purse: { build: buildPurse, size: 1.05, tilt: 0.2 },
    shopbag: { build: buildShoppingBag, size: 0.92, tilt: 0.2 },
    microwave: { build: buildMicrowave, size: 0.74, tilt: 0.2 },
    icecream: { build: buildIceCream, size: 1.02, lift: 0.2 }
};
