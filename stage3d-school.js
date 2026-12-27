// The things of the five school stories.
import * as THREE from './vendor/three-stage.js?v=0.188.0-2';
import { INK, ball, box, group, named, part, picture, rod } from './stage3d-kit.js?v=20261227-things-v1';

const WOOD = '#c98f55';
const METAL = '#aeb7be';
const flat = color => new THREE.MeshBasicMaterial({ color });

// A sheet that lies on something and is seen from above.
function lying(width, depth, material, [x, y, z]) {
    const sheet = part(new THREE.PlaneGeometry(width, depth), material, [x, y, z], false);
    sheet.rotation.x = -Math.PI / 2;
    return sheet;
}

/* ---------- Communication book ---------- */

function buildBook() {
    const write = (title, lines) => new THREE.MeshBasicMaterial({ map: picture(512, (pen) => {
        pen.fillStyle = '#fffdf5';
        pen.fillRect(0, 0, 512, 512);
        pen.fillStyle = INK;
        pen.font = '700 50px Andika, sans-serif';
        pen.fillText(title, 40, 82);
        pen.font = '400 42px Andika, sans-serif';
        lines.forEach((line, i) => pen.fillText(line, 40, 172 + i * 84));
        pen.strokeStyle = '#a9c6d8';
        pen.lineWidth = 4;
        for (let y = 104; y < 500; y += 84) { pen.beginPath(); pen.moveTo(36, y); pen.lineTo(476, y); pen.stroke(); }
    }) });
    const [width, depth] = [1.75, 2.3];
    const back = box(width, 0.08, depth, '#f28c6a', [width / 2, 0, 0], 0.03);
    const pages = box(width - 0.1, 0.16, depth - 0.12, '#ffffff', [width / 2 - 0.02, 0.12, 0], 0.03);
    const right = lying(width - 0.16, depth - 0.18, write('Homework', ['1 Maths', '2 English', '3 Read a book']), [width / 2 - 0.02, 0.21, 0]);
    // The cover turns round the left side. Its inside is the left page.
    const front = box(width, 0.08, depth, '#f28c6a', [width / 2, 0, 0], 0.03);
    const label = lying(1.2, 0.7, new THREE.MeshBasicMaterial({ map: picture(256, (pen) => {
        pen.fillStyle = '#ffffff';
        pen.fillRect(0, 0, 256, 256);
        pen.fillStyle = INK;
        pen.textAlign = 'center';
        pen.font = '700 74px Andika, sans-serif';
        pen.save();
        pen.scale(0.42, 1);
        pen.fillText('Communication', 305, 108);
        pen.fillText('book', 305, 206);
        pen.restore();
    }) }), [width / 2, 0.05, -0.4]);
    const left = lying(width - 0.16, depth - 0.18, write('Tomorrow', ['Bring a towel', 'and a cap']), [width / 2, -0.05, 0]);
    left.rotation.set(Math.PI / 2, 0, Math.PI);
    const cover = group(front, label, left);
    cover.position.y = 0.25;
    const book = group(back, pages, right, cover);
    book.position.set(0, -0.55, 0);
    const pencil = named('pen', group(rod(0.08, 1.5, '#4f6fd0'), rod(0.085, 0.3, INK, [0, 0.85, 0], false)));
    pencil.rotation.set(Math.PI / 2, 0, 0.15);
    pencil.position.set(2.05, -0.5, 0.2);
    const desk = box(4.7, 0.24, 3.1, WOOD, [0, -0.74, 0], 0.08);
    const all = group(desk, book, pencil);
    return {
        model: all,
        moveTime: 800,
        isMoving: () => false,
        pose(open) {
            cover.rotation.z = open * Math.PI * 0.985;
            cover.position.y = 0.25 - 0.2 * open;
            book.position.x = -0.95 * (1 - open);
        }
    };
}

/* ---------- Pencil case ---------- */

function buildPencilCase() {
    const color = '#5fae9b';
    const walls = [box(3.4, 0.95, 0.12, color, [0, 0, 0.62], 0.05), box(3.4, 0.95, 0.12, color, [0, 0, -0.62], 0.05),
        box(0.12, 0.95, 1.3, color, [-1.66, 0, 0], 0.05, false), box(0.12, 0.95, 1.3, color, [1.66, 0, 0], 0.05, false), box(3.3, 0.12, 1.3, color, [0, -0.42, 0], 0.05, false)];
    const lid = group(box(3.42, 0.18, 1.36, '#3f8d7b', [0, 0, 0.68], 0.07), box(0.5, 0.2, 0.12, '#f2b632', [0, -0.05, 1.42], 0.05));
    lid.position.set(0, 0.56, -0.68);
    const tip = part(new THREE.CylinderGeometry(0.1, 0.01, 0.3, 16), '#f3d9b0', [0, 0.85, 0]);
    tip.rotation.x = Math.PI;
    const pencil = group(rod(0.1, 1.4, '#f2c14b'), tip);
    const pen = named('pen', group(rod(0.1, 1.3, '#4f6fd0'), rod(0.11, 0.42, '#31467f', [0, 0.72, 0])));
    const ruler = named('ruler', group(box(0.4, 1.8, 0.08, '#8fd0ee', [0, 0, 0], 0.03), ...Array.from({ length: 8 }, (_, i) => part(new THREE.BoxGeometry(i % 2 ? 0.12 : 0.2, 0.03, 0.02), flat(INK), [-0.08, -0.7 + i * 0.2, 0.05], false))));
    const rubber = named('rubber', group(box(0.46, 0.4, 0.26, '#ffffff', [0, 0.24, 0], 0.06), box(0.48, 0.42, 0.28, '#f08aa0', [0, -0.1, 0], 0.04)));
    const items = [[pencil, -1.15, 1, 0.12], [pen, -0.45, 1, -0.06], [ruler, 0.35, 1.15, 0.05], [rubber, 1.1, 0.8, -0.12]];
    const all = group(...walls, lid, ...items.map(([item]) => item));
    return {
        model: all,
        isMoving: () => false,
        pose(open) {
            lid.rotation.x = -open * 1.9;
            items.forEach(([item, x, top, turn]) => {
                item.position.set(x, -0.2 + top * open, 0);
                item.rotation.z = turn * open;
                item.visible = open > 0.15;
            });
            all.position.y = -0.55 * open;
        }
    };
}

/* ---------- Football goal ---------- */

function footballPicture() {
    return new THREE.MeshBasicMaterial({ map: picture(512, (pen) => {
        pen.fillStyle = '#ffffff';
        pen.fillRect(0, 0, 512, 512);
        pen.fillStyle = INK;
        for (let row = 0; row < 4; row++) for (let at = 0; at < 4; at++) {
            pen.beginPath();
            for (let i = 0; i < 5; i++) { const angle = i * Math.PI * 0.4 - Math.PI / 2; pen.lineTo((at + (row % 2 ? 0.5 : 0)) * 128 + 32 + Math.cos(angle) * 30, 96 + row * 107 + Math.sin(angle) * 30); }
            pen.fill();
        }
    }) });
}

function buildGoal() {
    const mesh = picture(256, (pen) => {
        pen.clearRect(0, 0, 256, 256);
        pen.strokeStyle = '#8fa3ad';
        pen.lineWidth = 7;
        for (let at = 0; at <= 256; at += 32) for (const ends of [[at, 0, at, 256], [0, at, 256, at]]) { pen.beginPath(); pen.moveTo(ends[0], ends[1]); pen.lineTo(ends[2], ends[3]); pen.stroke(); }
    });
    const string = new THREE.MeshBasicMaterial({ map: mesh, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    const sheet = (width, height, place) => part(new THREE.PlaneGeometry(width, height), string, place, false);
    const sides = [-1.9, 1.9].map((x) => { const side = sheet(1.2, 2.2, [x, 0.1, -0.8]); side.rotation.y = Math.PI / 2; return side; });
    const roof = sheet(3.8, 1.2, [0, 1.2, -0.8]);
    roof.rotation.x = Math.PI / 2;
    const net = named('net', group(sheet(3.8, 2.2, [0, 0.1, -1.4]), ...sides, roof));
    const bar = rod(0.09, 3.9, '#ffffff', [0, 1.2, -0.2]);
    bar.rotation.z = Math.PI / 2;
    const posts = [-1.9, 1.9].map(x => rod(0.09, 2.3, '#ffffff', [x, 0.1, -0.2]));
    const grass = box(4.7, 0.2, 3.9, '#7cc46b', [0, -1.12, 0.35], 0.06);
    const line = part(new THREE.BoxGeometry(4.5, 0.02, 0.1), flat('#ffffff'), [0, -1.01, -0.2], false);
    const football = part(new THREE.SphereGeometry(0.34, 28, 20), footballPicture());
    const all = group(grass, line, ...posts, bar, net, football);
    return {
        model: all,
        moveTime: 1000,
        isMoving: () => false,
        pose(open) {
            // Over the grass and up into the top corner.
            football.position.set(-0.7 + 2.05 * open, -0.68 + 1.4 * open + Math.sin(open * Math.PI) * 0.35, 1.75 - 2.75 * open);
            football.rotation.set(-open * 9, 0, open * 2);
        }
    };
}

/* ---------- Goalkeeper gloves ---------- */

function buildGloves() {
    const glove = (side) => {
        const fingers = [-0.42, -0.14, 0.14, 0.42].map((x, i) => {
            const finger = group(box(0.27, [0.72, 0.86, 0.82, 0.66][i], 0.3, '#f2c14b', [0, 0.36, 0], 0.12));
            finger.position.set(x, 0.42, 0);
            return finger;
        });
        const thumb = group(box(0.28, 0.72, 0.3, '#f2c14b', [0, 0.32, 0], 0.12));
        thumb.position.set(-side * 0.5, -0.15, 0);
        thumb.rotation.z = side * 0.75;
        const hand = group(box(1.16, 1.1, 0.42, '#3f9b6b', [0, 0, 0], 0.16), box(0.75, 0.6, 0.08, '#ffffff', [0, 0, -0.24], 0.03, false), box(1.06, 0.42, 0.5, '#31678f', [0, -0.72, 0], 0.1), ...fingers, thumb);
        return { hand, fingers, thumb, side };
    };
    const gloves = [-1, 1].map(glove);
    const football = part(new THREE.SphereGeometry(0.72, 32, 24), footballPicture());
    const all = group(...gloves.map(({ hand }) => hand), football);
    return {
        model: all,
        moveTime: 700,
        isMoving: () => false,
        pose(open) {
            gloves.forEach(({ hand, fingers, thumb, side }) => {
                hand.position.set(side * (1.05 - 0.02 * open), -0.2, 0);
                hand.rotation.set(0, side * -0.75 * open, side * -0.12);
                fingers.forEach((finger) => { finger.rotation.x = 0.75 * open; });
                thumb.rotation.x = 0.5 * open;
            });
            football.visible = open > 0.01;
            football.position.set(0, 0.15 + Math.sin(open * Math.PI) * 0.5, 2.6 - 1.75 * open);
            football.rotation.x = open * 4;
            football.scale.setScalar(Math.min(1, 0.3 + open));
        }
    };
}

/* ---------- Trainers ---------- */

function buildTrainers() {
    const trainer = (z) => {
        const sole = box(2.7, 0.3, 1, '#ffffff', [0, -0.62, 0], 0.13);
        const toe = box(1.5, 0.62, 0.92, '#d8432f', [0.52, -0.22, 0], 0.26);
        const heel = box(1.25, 0.92, 0.92, '#d8432f', [-0.66, -0.08, 0], 0.26);
        const tongue = box(0.75, 0.16, 0.5, '#ffffff', [0.12, 0.24, 0], 0.06);
        tongue.rotation.z = -0.5;
        const hole = part(new THREE.CircleGeometry(0.34, 28), flat('#5a2019'), [-0.74, 0.4, 0], false);
        hole.rotation.x = -Math.PI / 2;
        const stripes = [-0.1, 0.25].map((x) => { const stripe = box(0.13, 0.55, 0.98, '#ffffff', [x, -0.25, 0], 0.03, false); stripe.rotation.z = -0.35; return stripe; });
        const rows = [0, 1, 2].map((i) => { const row = rod(0.045, 0.62, '#4f8fc4', [-0.08 + i * 0.21, 0.42 - i * 0.115, 0], false); row.rotation.x = Math.PI / 2; return row; });
        const loose = [-1, 1].map((side) => { const lace = rod(0.045, 0.8, '#4f8fc4', [-0.02, 0.05, side * 0.52], false); lace.rotation.set(side * -0.25, 0, 0.2); return lace; });
        const loops = [-1, 1].map((side) => { const loop = part(new THREE.TorusGeometry(0.21, 0.06, 10, 26), '#4f8fc4', [-0.08, 0.5, side * 0.24]); loop.rotation.set(Math.PI / 2 - side * 0.5, 0, 0); return loop; });
        const knot = ball(0.1, '#4f8fc4', [-0.08, 0.46, 0]);
        const bow = named('shoelace', group(...loops, knot));
        const ends = named('shoelace', group(...loose));
        const shoe = group(sole, toe, heel, tongue, hole, ...stripes, named('shoelace', group(...rows)), ends, bow);
        shoe.position.z = z;
        return { shoe, bow, ends };
    };
    const pair = [trainer(-0.68), trainer(0.68)];
    pair[0].shoe.position.x = -0.25;
    const all = group(...pair.map(({ shoe }) => shoe));
    return {
        model: all,
        moveTime: 600,
        isMoving: () => false,
        pose(open) {
            pair.forEach(({ bow, ends }) => {
                bow.visible = open > 0.05;
                bow.position.y = 0.46 * (1 - open);
                bow.scale.setScalar(Math.max(0.05, open));
                bow.position.x = -0.08 * open;
                ends.visible = open < 0.6;
            });
            all.position.y = Math.sin(open * Math.PI) * 0.2;
        }
    };
}

/* ---------- Running track ---------- */

function buildTrack() {
    const [half, radius] = [1.0, 1.05]; // the straight part and the bend, in the middle of the track
    const ground = lying(4.6, 4.6, new THREE.MeshBasicMaterial({ map: picture(1024, (pen) => {
        const unit = 1024 / 4.6;
        const oval = (size, color, width) => {
            pen.beginPath();
            pen.arc(512 + half * unit, 512, size * unit, -Math.PI / 2, Math.PI / 2);
            pen.arc(512 - half * unit, 512, size * unit, Math.PI / 2, Math.PI * 1.5);
            pen.closePath();
            if (width) { pen.strokeStyle = color; pen.lineWidth = width; pen.stroke(); } else { pen.fillStyle = color; pen.fill(); }
        };
        pen.fillStyle = '#7cc46b';
        pen.fillRect(0, 0, 1024, 1024);
        oval(radius, '#d9694f', 0.72 * unit);
        for (const size of [0.7, 1.05, 1.4]) oval(size, '#ffffff', 7);
        pen.fillStyle = '#ffffff';
        pen.fillRect(506, 512 + 0.7 * unit, 14, 0.7 * unit);
    }) }), [0, -0.38, 0]);
    // Only the middle of the picture lies on the grass.
    ground.geometry = new THREE.PlaneGeometry(4.6, 3.3);
    const uv = ground.geometry.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 + (uv.getY(i) - 0.5) * 3.3 / 4.6);
    const field = box(4.7, 0.2, 3.4, '#7cc46b', [0, -0.5, 0], 0.06);
    const flags = [0.62, 1.52].map(z => group(rod(0.04, 1.05, METAL, [0, 0.1, z])));
    const banner = box(0.05, 0.3, 0.95, '#ffffff', [0, 0.55, 1.07], 0.02);
    const bench = named('bench', group(box(0.95, 0.09, 0.32, WOOD, [0, 0, 0], 0.03), box(0.95, 0.25, 0.08, WOOD, [0, 0.24, -0.14], 0.03), ...[-0.36, 0.36].map(x => box(0.08, 0.24, 0.28, METAL, [x, -0.15, 0], 0.02))));
    bench.position.set(0, -0.12, 0);

    // A little kiwi that runs.
    const legs = [-0.09, 0.09].map((z) => { const leg = group(rod(0.035, 0.24, '#e39a3b', [0, -0.12, 0]), box(0.17, 0.06, 0.1, '#d8432f', [0.04, -0.25, 0], 0.02)); leg.position.set(0, -0.12, z); return leg; });
    const beak = part(new THREE.CylinderGeometry(0.015, 0.05, 0.36, 12), '#f0c98a', [0.42, 0.3, 0]);
    beak.rotation.z = -1.9;
    const kiwi = group(ball(0.26, '#8a5a35'), ball(0.17, '#8a5a35', [0.18, 0.3, 0]), beak, ball(0.028, INK, [0.28, 0.36, 0.12], false), ball(0.028, INK, [0.28, 0.36, -0.12], false), ...legs);
    const all = group(field, ground, ...flags, banner, bench, kiwi);
    const length = 4 * half + 2 * Math.PI * radius;
    return {
        model: all,
        moveTime: 3200,
        isMoving: () => false,
        pose(open, phase) {
            // One lap ends where it starts. Back to the start is not a lap backwards.
            const way = (phase ? open : 0) * length;
            let [x, z, turn] = [0, 0, 0];
            const bend = Math.PI * radius;
            if (way < half) [x, z] = [way, radius];
            else if (way < half + bend) { turn = (way - half) / radius; [x, z] = [half + Math.sin(turn) * radius, Math.cos(turn) * radius]; }
            else if (way < 3 * half + bend) { turn = Math.PI; [x, z] = [half - (way - half - bend), -radius]; }
            else if (way < 3 * half + 2 * bend) { turn = Math.PI + (way - 3 * half - bend) / radius; [x, z] = [-half + Math.sin(turn) * radius, Math.cos(turn) * radius]; }
            else { turn = 2 * Math.PI; [x, z] = [way - length, radius]; }
            kiwi.position.set(x, 0.05 + Math.abs(Math.sin(way * 5)) * 0.1, z);
            kiwi.rotation.y = turn;
            legs.forEach((leg, i) => { leg.rotation.z = Math.sin(way * 5 + i * Math.PI) * 0.8 * (way > 0 && way < length ? 1 : 0); });
        }
    };
}

/* ---------- Broom and dustpan ---------- */

function buildBroom() {
    const floor = box(4.5, 0.18, 3, '#e3c79a', [0, -1.75, 0], 0.06);
    const seams = [-1, 0, 1].map(z => part(new THREE.BoxGeometry(4.4, 0.01, 0.03), flat('#b98f5a'), [0, -1.65, z * 0.75], false));
    const head = part(new THREE.CylinderGeometry(0.2, 0.52, 0.8, 26), '#f2c14b', [0, 0.4, 0]);
    head.scale.z = 0.6;
    const broom = group(head, rod(0.21, 0.18, '#d8432f', [0, 0.84, 0]), rod(0.07, 2.5, WOOD, [0, 2.1, 0]));
    const pan = named('dustpan', group(box(1.25, 0.08, 1.1, '#4f8fc4', [0, 0, 0], 0.03), box(1.25, 0.34, 0.08, '#4f8fc4', [0, 0.14, -0.53], 0.03), box(0.08, 0.34, 1.1, '#4f8fc4', [0.6, 0.14, 0], 0.03), box(1.25, 0.34, 0.08, '#4f8fc4', [0, 0.14, 0.53], 0.03)));
    const handle = rod(0.09, 0.8, '#31678f', [1.0, 0.2, 0]);
    handle.rotation.z = -1.35;
    pan.add(handle);
    pan.position.set(1, -1.58, 0.3);
    const bits = [[-0.75, 0.15, '#ffffff', 0.11], [-0.5, 0.5, '#8fd0ee', 0.09], [-0.6, 0.32, '#f08aa0', 0.08], [-0.4, 0.1, '#7fc48a', 0.09]].map(([x, z, color, size]) => ({ x, z, bit: ball(size, color) }));
    const all = group(floor, ...seams, broom, pan, named('rubbish', group(...bits.map(({ bit }) => bit))));
    return {
        model: all,
        moveTime: 1300,
        isMoving: () => false,
        pose(open) {
            const swing = Math.sin(open * Math.PI * 3);
            broom.position.set(-1.35 + 1.05 * open, -1.66 + Math.abs(swing) * 0.08, 0.3);
            broom.rotation.z = 0.12 - swing * 0.22;
            bits.forEach(({ bit, x, z }, i) => bit.position.set(x + (1.35 + i * 0.08) * open, -1.57 + 0.09 * Math.min(1, open * 1.5) + Math.abs(swing) * 0.05, z));
        }
    };
}

/* ---------- Bookshelf ---------- */

function buildShelf() {
    const boards = [-1.85, -0.62, 0.62, 1.85].map(y => box(3.5, 0.14, 1, WOOD, [0, y, 0], 0.04));
    const sides = [-1.72, 1.72].map(x => box(0.14, 3.84, 1, WOOD, [x, 0, 0], 0.04));
    const back = box(3.4, 3.7, 0.06, '#a8733f', [0, 0, -0.47], 0.02, false);
    const colors = ['#d8432f', '#4f8fc4', '#f2c14b', '#5fae6b', '#f08aa0', '#8a6fc0', '#ef8f3a'];
    const books = [];
    [1.24, 0, -1.24].forEach((y, row) => {
        for (let i = 0; i < 8; i++) {
            if (row === 0 && i === 4) continue; // the book that comes out
            const height = 0.78 + ((i * 7 + row * 3) % 4) * 0.07;
            books.push(box(0.3, height, 0.68, colors[(i * 3 + row * 2) % colors.length], [-1.38 + i * 0.37, y - 0.53 + height / 2, 0.05], 0.04));
        }
    });
    const cover = part(new THREE.PlaneGeometry(0.86, 1.06), new THREE.MeshBasicMaterial({ map: picture(256, (pen) => {
        pen.fillStyle = '#5fae9b';
        pen.fillRect(0, 0, 256, 256);
        pen.fillStyle = '#ffffff';
        pen.textAlign = 'center';
        pen.font = '700 48px Andika, sans-serif';
        pen.fillText('Animals', 128, 62);
        pen.fillStyle = '#8a5a35';
        for (const [x, y, size] of [[118, 168, 52], [168, 118, 28]]) { pen.beginPath(); pen.arc(x, y, size, 0, Math.PI * 2); pen.fill(); }
        pen.strokeStyle = '#f0c98a';
        pen.lineWidth = 10;
        pen.beginPath(); pen.moveTo(190, 122); pen.lineTo(236, 150); pen.stroke();
        pen.fillStyle = INK;
        pen.beginPath(); pen.arc(176, 112, 5, 0, Math.PI * 2); pen.fill();
    }) }), [0.17, 0, 0], false);
    cover.rotation.y = Math.PI / 2;
    const book = group(box(0.3, 1.1, 0.9, '#5fae9b', [0, 0, 0], 0.04), cover);
    const all = group(back, ...boards, ...sides, ...books, book);
    return {
        model: all,
        moveTime: 900,
        isMoving: () => false,
        pose(open) {
            // First out of the shelf, then round to show the cover.
            const out = Math.min(1, open * 1.8);
            const turn = Math.max(0, (open - 0.4) / 0.6);
            book.position.set(0.1 * (1 - turn), 1.24 - 1.05 * turn, 0.05 + 1.35 * out);
            book.rotation.y = -Math.PI / 2 * turn;
            book.scale.setScalar(0.88 + 0.5 * turn);
        }
    };
}

/* ---------- Drawer ---------- */

function buildDrawer() {
    const top = box(3.9, 0.2, 2.2, WOOD, [0, 0.85, 0], 0.06);
    const legs = [[-1.75, 0.9], [1.75, 0.9], [-1.75, -0.9], [1.75, -0.9]].map(([x, z]) => box(0.2, 2.5, 0.2, METAL, [x, -0.45, z], 0.05));
    const frame = [box(3.3, 0.1, 1.9, '#a8733f', [0, 0.05, 0], 0.03), box(0.12, 0.7, 1.9, '#a8733f', [-1.6, 0.4, 0], 0.03), box(0.12, 0.7, 1.9, '#a8733f', [1.6, 0.4, 0], 0.03)];
    const drawer = group(box(3, 0.56, 0.12, '#e0ac6c', [0, 0, 0.9], 0.05), box(2.9, 0.06, 1.75, '#f0d0a0', [0, -0.24, 0], 0.02), box(0.08, 0.45, 1.75, '#e0ac6c', [-1.42, 0, 0], 0.02), box(0.08, 0.45, 1.75, '#e0ac6c', [1.42, 0, 0], 0.02), box(2.9, 0.45, 0.08, '#e0ac6c', [0, 0, -0.85], 0.02),
        box(0.75, 0.13, 0.16, '#f2b632', [0, 0.02, 1.02], 0.05));
    drawer.position.y = 0.42;
    const strap = part(new THREE.TorusGeometry(0.27, 0.07, 10, 30), '#4f8fc4', [0, 0, 0]);
    strap.scale.z = 2;
    const face = rod(0.2, 0.1, '#ffffff', [0, 0, 0.3]);
    face.rotation.x = Math.PI / 2;
    const watch = named('watch', group(strap, face, part(new THREE.BoxGeometry(0.03, 0.12, 0.02), flat(INK), [0, 0.05, 0.36], false), part(new THREE.BoxGeometry(0.09, 0.03, 0.02), flat(INK), [0.04, 0, 0.36], false)));
    watch.position.set(1.05, 1.28, 0.1);
    const all = group(top, ...legs, ...frame, drawer, watch);
    return {
        model: all,
        moveTime: 700,
        isMoving: () => false,
        pose(open) { drawer.position.z = 1.3 * open; }
    };
}

/* ---------- Cap ---------- */

function buildCap() {
    const seat = named('chair', group(box(2, 0.18, 1.9, '#4f8fc4', [0, 0, 0], 0.07), box(2, 0.95, 0.16, '#4f8fc4', [0, 1.5, -0.9], 0.07),
        ...[-0.8, 0.8].map(x => rod(0.07, 1.4, METAL, [x, 0.7, -0.9])), ...[[-0.85, 0.8], [0.85, 0.8], [-0.85, -0.8], [0.85, -0.8]].map(([x, z]) => rod(0.08, 1.7, METAL, [x, -0.9, z]))));
    seat.position.set(-0.75, 0, -0.3);
    const floor = box(4.5, 0.14, 3.5, '#e3c79a', [0, -1.85, 0.1], 0.05);
    const dome = part(new THREE.SphereGeometry(0.62, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), '#d8432f');
    const peak = part(new THREE.CylinderGeometry(0.56, 0.56, 0.07, 32), '#b03324', [0, 0.02, 0.5]);
    const badge = ball(0.15, '#ffffff', [0, 0.36, 0.5], false);
    badge.scale.z = 0.4;
    const cap = group(dome, peak, badge, ball(0.08, '#b03324', [0, 0.64, 0]));
    const all = group(floor, seat, cap);
    return {
        model: all,
        moveTime: 900,
        isMoving: () => false,
        pose(open) {
            // Out from under the chair first, then up.
            const out = Math.min(1, open * 1.8);
            const up = Math.max(0, (open - 0.35) / 0.65);
            cap.position.set(-0.75 + 1.85 * out, -1.74 + 1.95 * up, -0.1 + 1.0 * out);
            cap.rotation.set(0.1 * up, 0.5 + 0.1 * up, 0);
            cap.scale.setScalar(1 + 0.35 * up);
        }
    };
}

// size: so that each thing fills the stage, also while it moves. tilt: how far it leans towards the child.
export const THINGS = {
    book: { build: buildBook, size: 0.92, lift: 0.4, tilt: 0.85 },
    pencilcase: { build: buildPencilCase, size: 1.05, tilt: 0.35 },
    goal: { build: buildGoal, size: 0.76, tilt: 0.2 },
    gloves: { build: buildGloves, size: 1.02 },
    trainers: { build: buildTrainers, size: 1.2, tilt: 0.45 },
    track: { build: buildTrack, size: 0.84, lift: 0.1, tilt: 0.7 },
    broom: { build: buildBroom, size: 0.88, tilt: 0.3 },
    shelf: { build: buildShelf, size: 0.92 },
    drawer: { build: buildDrawer, size: 0.8, tilt: 0.5 },
    cap: { build: buildCap, size: 0.76, tilt: 0.22 }
};
