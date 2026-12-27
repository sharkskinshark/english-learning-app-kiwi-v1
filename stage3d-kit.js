// What the things of the 3D stage are made of: parts with a dark outline, like the lines of the comics.
import * as THREE from './vendor/three-stage.js?v=0.188.0-2';

export const INK = '#2b2a28';
const OUTLINE = 0.05;
export const RING_TIME = 2600;

const shades = new THREE.DataTexture(new Uint8Array([150, 215, 255]), 3, 1, THREE.RedFormat);
shades.minFilter = shades.magFilter = THREE.NearestFilter;
shades.needsUpdate = true;
const ink = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide });

export const paint = color => new THREE.MeshToonMaterial({ color, gradientMap: shades });

// A part with a dark outline, like the lines of the comics: the same shape, a little larger, seen from inside.
export function part(geometry, color, [x, y, z] = [0, 0, 0], hasOutline = true) {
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

export const box = (width, height, depth, color, place, radius = 0.12, hasOutline = true) => part(new THREE.RoundedBoxGeometry(width, height, depth, 3, radius), color, place, hasOutline);
export const rod = (radius, length, color, place, hasOutline) => part(new THREE.CylinderGeometry(radius, radius, length, 28), color, place, hasOutline);

// A part that says its own word when it is tapped.
export const named = (word, item) => { item.userData.word = word; return item; };

export function group(...parts) {
    const all = new THREE.Group();
    all.add(...parts);
    return all;
}

// A picture that is painted with canvas and used as the surface of a part.
export function picture(size, draw) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    draw(canvas.getContext('2d'), size);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

// Tubes, bowls and shades have no lid, so both sides are painted.
export function hollow(geometry, color, place, hasOutline) {
    const material = paint(color);
    material.side = THREE.DoubleSide;
    return part(geometry, material, place, hasOutline);
}

export function rimOf(radius, color, place) {
    const rim = part(new THREE.TorusGeometry(radius, 0.06, 10, 44), color, place);
    rim.rotation.x = Math.PI / 2;
    return rim;
}

export const ball = (radius, color, place, hasOutline) => part(new THREE.SphereGeometry(radius, 26, 18), color, place, hasOutline);
