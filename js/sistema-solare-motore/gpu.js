// Pezzi WebGL del motore del Sistema Solare 3D che non tengono stato: i
// sorgenti GLSL degli shader, compila, le mesh (sfera, buffer di linee) e il
// generatore casuale con seme delle fasce. js/sistema-solare-motore.js lo
// carica prima di se' e chiama SA.ssGpu.
(function () {
  'use strict';

  const SA = window.SA = window.SA || {};

  SA.ssGpu = function creaGpu() {
    /* ------------------------------------------------------------ shader */

    const VS_CORPO = `
attribute vec3 aPos;
attribute vec2 aUv;
uniform mat4 uMvp;
uniform mat4 uModello;
uniform vec3 uScalaInv2;
varying vec2 vUv;
varying vec3 vNorm;
varying vec3 vMondo;
void main() {
  vUv = aUv;
  vec4 m = uModello * vec4(aPos, 1.0);
  vMondo = m.xyz;
  vNorm = normalize((uModello * vec4(aPos * uScalaInv2, 0.0)).xyz);
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

    const FS_CORPO = `
precision mediump float;
uniform sampler2D uTex;
uniform float uHaTex;
uniform float uLonU;
uniform vec3 uColore;
uniform vec3 uSole;
uniform float uEmissivo;
uniform float uAmbiente;
uniform vec3 uOcchio;
varying vec2 vUv;
varying vec3 vNorm;
varying vec3 vMondo;
void main() {
  vec3 base = uHaTex > 0.5 ? texture2D(uTex, vec2(vUv.x + uLonU, vUv.y)).rgb : uColore;
  if (uEmissivo > 1.5) {
    // Sole disegnato: chiaro al centro, arancione verso il bordo (come la
    // miniatura nel menu). E' una scelta di disegno: la scheda lo dice.
    float t = max(dot(normalize(vNorm), normalize(uOcchio - vMondo)), 0.0);
    vec3 c = mix(vec3(1.0, 0.5, 0.08), vec3(1.0, 0.72, 0.28), smoothstep(0.0, 0.45, t));
    c = mix(c, vec3(1.0, 0.93, 0.66), smoothstep(0.45, 1.0, t));
    gl_FragColor = vec4(c, 1.0);
    return;
  }
  if (uEmissivo > 0.5) {
    gl_FragColor = vec4(base, 1.0);
    return;
  }
  vec3 L = normalize(uSole - vMondo);
  float luce = max(dot(normalize(vNorm), L), 0.0);
  gl_FragColor = vec4(base * (uAmbiente + (1.0 - uAmbiente) * luce), 1.0);
}`;

    const VS_ANELLO = `
attribute vec3 aPos;
uniform mat4 uMvp;
void main() {
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

    // Anelli: fasce uniformi fra il raggio interno e quello esterno dei dati, con
    // un'opacita' che segue la densita' vera (vedi scripts/build_sistema_solare.py).
    const FS_ANELLO = `
precision mediump float;
uniform vec3 uColore;
uniform float uAlfa;
void main() {
  gl_FragColor = vec4(uColore, uAlfa);
}`;

    const VS_LINEA = `
attribute vec3 aPos;
uniform mat4 uMvp;
uniform float uPunto;
void main() {
  gl_Position = uMvp * vec4(aPos, 1.0);
  gl_PointSize = uPunto;
}`;

    const FS_LINEA = `
precision mediump float;
uniform vec4 uColore;
void main() {
  gl_FragColor = uColore;
}`;

    // Alone del Sole: un quadrato rivolto alla camera con una sfumatura radiale.
    const VS_ALONE = `
attribute vec2 aAngolo;
uniform mat4 uVp;
uniform vec3 uCentro;
uniform vec3 uDestra;
uniform vec3 uSu;
uniform float uRaggio;
varying vec2 vAngolo;
void main() {
  vAngolo = aAngolo;
  vec3 p = uCentro + (uDestra * aAngolo.x + uSu * aAngolo.y) * uRaggio;
  gl_Position = uVp * vec4(p, 1.0);
}`;

    const FS_ALONE = `
precision mediump float;
uniform vec3 uColore;
uniform float uForza;
varying vec2 vAngolo;
void main() {
  float d = length(vAngolo);
  float a = clamp(1.0 - d, 0.0, 1.0);
  gl_FragColor = vec4(uColore, a * a * uForza);
}`;

    // Modelli 3D (la ISS): vertici con normale e indice di colore nella
    // tavolozza dei materiali del modello originale.
    const VS_MODELLO = `
attribute vec3 aPos;
attribute vec3 aNor;
attribute float aCol;
uniform mat4 uMvp;
uniform mat4 uModello;
uniform vec3 uTav[16];
varying vec3 vCol;
varying vec3 vNorm;
varying vec3 vMondo;
void main() {
  vCol = uTav[int(aCol + 0.5)];
  vMondo = (uModello * vec4(aPos, 1.0)).xyz;
  vNorm = normalize((uModello * vec4(aNor, 0.0)).xyz);
  gl_Position = uMvp * vec4(aPos, 1.0);
}`;

    const FS_MODELLO = `
precision mediump float;
uniform vec3 uSole;
varying vec3 vCol;
varying vec3 vNorm;
varying vec3 vMondo;
void main() {
  vec3 L = normalize(uSole - vMondo);
  float luce = abs(dot(normalize(vNorm), L));
  gl_FragColor = vec4(vCol * (0.2 + 0.8 * luce), 1.0);
}`;

    function compila(gl, vs, fs) {
      function shader(tipo, src) {
        const s = gl.createShader(tipo);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        return s;
      }
      const p = gl.createProgram();
      gl.attachShader(p, shader(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, shader(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {};
      const nU = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let k = 0; k < nU; k++) {
        const info = gl.getActiveUniform(p, k);
        u[info.name] = gl.getUniformLocation(p, info.name);
      }
      const a = {};
      const nA = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES);
      for (let k = 0; k < nA; k++) {
        const info = gl.getActiveAttrib(p, k);
        a[info.name] = gl.getAttribLocation(p, info.name);
      }
      return { p, u, a };
    }

    /* ------------------------------------------------------------- mesh */

    function meshSfera(gl, nLat, nLon) {
      const pos = [];
      const uv = [];
      for (let i = 0; i <= nLat; i++) {
        const lat = Math.PI / 2 - (i / nLat) * Math.PI;
        for (let j = 0; j <= nLon; j++) {
          const lon = -Math.PI + (j / nLon) * 2 * Math.PI;
          // Asse z = polo nord del corpo, asse x = longitudine 0.
          pos.push(Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat));
          // Mappe equirettangolari con la longitudine 0 al centro e l'est a destra.
          uv.push(j / nLon, i / nLat);
        }
      }
      const idx = [];
      for (let i = 0; i < nLat; i++) {
        for (let j = 0; j < nLon; j++) {
          const a = i * (nLon + 1) + j;
          const b = a + nLon + 1;
          idx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
      return meshDa(gl, pos, uv, idx);
    }

    function meshDa(gl, pos, uv, idx) {
      const bPos = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bPos);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
      const bUv = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, bUv);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
      const bIdx = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, bIdx);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      return { bPos, bUv, bIdx, n: idx.length };
    }

    function bufferLinea(gl, punti) {
      const b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(punti), gl.STATIC_DRAW);
      return { b, n: punti.length / 3 };
    }

    // Generatore pseudo-casuale deterministico per le fasce di asteroidi: la
    // forma della nuvola di punti resta uguale a ogni caricamento.
    function casuale(seme) {
      let s = seme >>> 0;
      return function () {
        s = (s + 0x6D2B79F5) >>> 0;
        let t = s;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    return { VS_CORPO, FS_CORPO, VS_ANELLO, FS_ANELLO, VS_LINEA, FS_LINEA, VS_ALONE, FS_ALONE, VS_MODELLO, FS_MODELLO, compila, meshSfera, meshDa, bufferLinea, casuale };
  };
})();
