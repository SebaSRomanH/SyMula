// Gravitación, modo "Masas que se atraen": dos cuerpos en órbita circular, fusión que conserva masa y momento,
// y el radio guardado (rad) que se recalcula cuando cambia la masa.
"use strict";
const {read, fn, line, build, check} = require("./util");
const S = read("gravitacion.html");
const M = build([
  "let n = 2, mode = 'nbody', bodies = [], mergeOn = true; const onMerge = () => {}, collapse = () => {};",
  line(S, /const DT = [^;]+;/), line(S, /const ETA = [^;]+;/), line(S, /const radius = [^;]+;/), line(S, /const rad = [^;]+;/),
  line(S, /const C_LUZ = [\s\S]*?const sunR = [^;]+;/), "function setMerge(v){ mergeOn = v; }",
  fn(S, "accN"), fn(S, "stepN"), fn(S, "tDynN"), fn(S, "mergeN")
], "accN, stepN, tDynN, mergeN, setMerge, radius, rad");

module.exports = function(){
  // 1) dos masas iguales a distancia 1 en órbita circular: v² = (m1+m2)/r · (m/M) para cada una, 20 vueltas
  {
    M.setMerge(true);
    const m = 0.5, v = Math.sqrt(2*m)/2;                // cada una gira a r = 0,5 del centro de masa
    const bs = [{x:-0.5, y:0, vx:0, vy:-v, m, ax:0, ay:0}, {x:0.5, y:0, vx:0, vy:v, m, ax:0, ay:0}];
    const E = () => m*(bs[0].vx**2 + bs[0].vy**2)/2 + m*(bs[1].vx**2 + bs[1].vy**2)/2 - m*m/Math.hypot(bs[1].x-bs[0].x, bs[1].y-bs[0].y);
    const E0 = E(), T = 2*Math.PI*Math.sqrt(1/(2*m)); M.accN(bs);
    let emax = 0, dmax = 0;
    for (let t = 0; t < 20*T; ){ const h = Math.min(DTn(), 20*T - t); M.stepN(bs, h); t += h;
      emax = Math.max(emax, Math.abs(E() - E0)); dmax = Math.max(dmax, Math.abs(Math.hypot(bs[1].x-bs[0].x, bs[1].y-bs[0].y) - 1)); }
    function DTn(){ return Math.min(0.0025, 0.015*M.tDynN(bs)); }
    check("N cuerpos", "energía de dos masas en órbita circular (20 vueltas)", E0 + emax, E0, 1e-6);
    console.log(`      desvío máximo de la distancia: ${dmax.toExponential(2)}`);
    check("N cuerpos", "distancia entre las dos masas (20 vueltas)", 1 + dmax, 1, 1e-5);
  }
  // 2) fusión: se conservan la masa total y el momento
  {
    const bs = [{x:0, y:0, vx:1, vy:0.2, m:0.3, ax:0, ay:0, kind:"star"}, {x:0.01, y:0, vx:-0.5, vy:0.7, m:0.1, ax:0, ay:0, kind:"star"}];
    const P = [0.3*1 + 0.1*-0.5, 0.3*0.2 + 0.1*0.7];
    M.mergeN(bs);
    check("N cuerpos", "una sola masa tras el choque", bs.length, 1, 1e-12);
    check("N cuerpos", "masa conservada al fusionar", bs[0].m, 0.4, 1e-12);
    check("N cuerpos", "momento x conservado al fusionar", bs[0].m*bs[0].vx, P[0], 1e-12);
    check("N cuerpos", "momento y conservado al fusionar", bs[0].m*bs[0].vy, P[1], 1e-12);
  }
  // 3) el radio guardado se recalcula cuando cambia la masa
  {
    const b = {m:0.2}; M.rad(b); b.m = 1.6;
    check("N cuerpos", "radio guardado tras cambiar la masa", M.rad(b), M.radius(1.6), 1e-15);
  }
};
