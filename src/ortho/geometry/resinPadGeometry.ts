import * as THREE from 'three';
import type { ResinPadSpec } from '../core/scenarioTypes.ts';

/** Dimensions of the existing, unmodified contoured pad. Local +Y is coronal in BOTH arches. */
export interface ResinPadDimensions { width: number; height: number; curveK: number; backZ: number }

/** Rigid inclination about the seated opposite edge, before any bracket inversion. */
export function resinPadTransform(dim: ResinPadDimensions, spec: ResinPadSpec): THREE.Matrix4 {
  if (!Number.isFinite(spec.thicknessMm) || spec.thicknessMm < 0 || spec.thicknessMm > 1.5) {
    throw new RangeError('resinPad.thicknessMm must be finite and between 0 and 1.5 mm.');
  }
  if (spec.raisedHalf !== 'apical' && spec.raisedHalf !== 'coronal') {
    throw new RangeError('resinPad.raisedHalf must be apical or coronal.');
  }
  const sign = spec.raisedHalf === 'apical' ? -1 : 1;
  const angle = sign * Math.asin(spec.thicknessMm / dim.height);
  const flushY = -sign * dim.height / 2;
  const flushZ = padBackZ(dim, 0, flushY);
  return new THREE.Matrix4().makeTranslation(0, flushY, flushZ)
    .multiply(new THREE.Matrix4().makeRotationX(angle))
    .multiply(new THREE.Matrix4().makeTranslation(0, -flushY, -flushZ));
}

/** Rear pad profile matches the existing bonding pad; no flat block replaces its adaptation. */
export function padBackZ(dim: ResinPadDimensions, x: number, y: number): number {
  return dim.backZ - dim.curveK * (x * x + 0.45 * y * y);
}

/**
 * Closed composite volume between the original adapted pad back and its tilted position.
 * Returned in the tilted bracket's local frame: enamel-side vertices stay fixed while
 * the entire metal bracket (including slot, wings, hook and ligature) inclines as one.
 * A small inset avoids exposing sharp resin corners outside the rounded metal pad.
 */
export function createResinPadGeometry(dim: ResinPadDimensions, tilt: THREE.Matrix4): THREE.BufferGeometry {
  const inverse = tilt.clone().invert();
  const n = 16;
  const positions: number[] = [];
  const indices: number[] = [];
  const stride = n + 1;
  const layer = stride * stride;
  for (let side = 0; side < 2; side++) {
    for (let j = 0; j <= n; j++) {
      const y = (j / n - 0.5) * dim.height;
      for (let i = 0; i <= n; i++) {
        const x = (i / n - 0.5) * dim.width * 0.91;
        const p = new THREE.Vector3(x, y, padBackZ(dim, x, y));
        // Bottom remains on the original adapted surface; top follows the rigid pad.
        if (side === 0) p.applyMatrix4(inverse);
        positions.push(p.x, p.y, p.z);
      }
    }
  }
  const quad = (a: number, b: number, c: number, d: number) => indices.push(a,b,c,a,c,d);
  for (let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const a=j*stride+i;
    quad(a,a+stride,a+stride+1,a+1);
    quad(a+layer,a+1+layer,a+stride+1+layer,a+stride+layer);
  }
  for(let i=0;i<n;i++) {
    quad(i,i+1,i+1+layer,i+layer);
    const a=n*stride+i; quad(a,a+layer,a+1+layer,a+1);
  }
  for(let j=0;j<n;j++) {
    const a=j*stride; quad(a,a+layer,a+stride+layer,a+stride);
    const b=j*stride+n; quad(b,b+stride,b+stride+layer,b+layer);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setIndex(indices); g.computeVertexNormals();
  return g;
}
