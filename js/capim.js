/* capim em tufos: cobre os quintais */
import * as THREE from 'three';
export function capim(pontos, vento) {
  const P = [], N = []; for (let i = 0; i < 4; i++) { const a = i * 1.7, x = Math.cos(a) * .07, z = Math.sin(a) * .07, w = .022, c = Math.cos(a * 2.3) * w, s = Math.sin(a * 2.3) * w, h = .15 + i * .035, l = .07; P.push(x - c, 0, z - s, x + c, 0, z + s, x + Math.cos(a) * l, h, z + Math.sin(a) * l); for (let k = 0; k < 3; k++) N.push(0, 1, 0); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .8, envMapIntensity: .4 });
  m.onBeforeCompile = s => { s.uniforms.vento = vento; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float vento;varying float vY;').replace('#include <begin_vertex>', `#include <begin_vertex>
vec2 ba=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);vY=position.y*4.5;transformed.x+=sin(vento*1.8+ba.x*.6+ba.y*.4)*.05*position.y*3.;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vY;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb*=.55+vY*.75;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);'); };
  const k = new THREE.InstancedMesh(g, m, pontos.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), p = new THREE.Vector3(), t = new THREE.Vector3();
  pontos.forEach(([x, z, y], i) => { const r = (i * .618) % 1; k.setMatrixAt(i, M.compose(p.set(x, y, z), q.setFromEuler(e.set(0, r * 6.28, 0)), t.setScalar(.75 + r * .7))); k.setColorAt(i, c.setHSL(.24 + r * .05, .5, .3 + r * .12)); }); k.receiveShadow = true; k.frustumCulled = false; return k;
}
