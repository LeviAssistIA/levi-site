// Cópia do escritório 3D do app Levi, para o site (só com tarefas de exemplo).
// Escritório do Levi em 3D: cada IA é uma pessoa. Quem tem tarefa fica na mesa trabalhando; quem está livre vai
// para o café ou para o descanso. Quando chega tarefa nova, o Levi (o chefe) leva até a mesa de quem vai fazer.
// Usa o three.js da pasta vendor (sem internet). Para de desenhar quando a tela não está à vista.
window.Escritorio3D = (() => {
let api = null;
function criar(palco, onPessoa, lookLevi) {
const W = () => palco.clientWidth || 800, H = () => palco.clientHeight || 520;
const ALTA = false; // leve: sem sombra em tempo real (notebook com placa Intel)
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); renderer.setSize(W(), H());
renderer.shadowMap.enabled = ALTA; renderer.outputEncoding = THREE.sRGBEncoding;
palco.appendChild(renderer.domElement);
const cena = new THREE.Scene();
let zoom = 8.6, giro = Math.PI / 4 + 0.12; const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, -200, 400);
const OLHAR0 = new THREE.Vector3(-4.6, 0, -3.4), olhar = OLHAR0.clone(), olharAlvo = OLHAR0.clone(); let zoomAlvo = null, segue = null; // clicar numa pessoa aproxima a câmera
function camAjusta() { const a = W() / H(); cam.left = -zoom * a; cam.right = zoom * a; cam.top = zoom; cam.bottom = -zoom; cam.updateProjectionMatrix();
  cam.position.set(olhar.x + Math.sin(giro) * 60, olhar.y + 46, olhar.z + Math.cos(giro) * 60); cam.lookAt(olhar); }
camAjusta();
const ceuLuz = new THREE.HemisphereLight(0xfff3e0, 0xc8d8ff, 0.85); cena.add(ceuLuz);
const sol = new THREE.DirectionalLight(0xffe8c7, 0.6); sol.position.set(14, 26, 18); cena.add(sol);
// ================= materiais e formas =================
const mats = {}; const lampadas = [];
const M = (c, o = {}) => mats[c + JSON.stringify(o)] ||= new THREE.MeshLambertMaterial({ color: c, ...o });
function sombra(m) { m.castShadow = true; m.receiveShadow = true; return m; }
function caixa(w, h, d, cor, x, y, z, pai = cena, o) { const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof cor === 'object' ? cor : M(cor, o))); m.position.set(x, y, z); pai.add(m); return m; }
function cil(rt, rb, h, cor, x, y, z, pai = cena, seg = 20) { const m = sombra(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), M(cor))); m.position.set(x, y, z); pai.add(m); return m; }
function esfera(r, cor, x, y, z, pai = cena, sy = 1) { const m = sombra(new THREE.Mesh(new THREE.SphereGeometry(r, 18, 12), M(cor))); m.scale.y = sy; m.position.set(x, y, z); pai.add(m); return m; }
function textura(w, h, desenha, rep = [1, 1]) { const c = document.createElement('canvas'); c.width = w; c.height = h; desenha(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }
const madeira = textura(256, 256, (g, w, h) => { const cs = ['#e9c99a', '#e2bf8d', '#eccfa3', '#dcb685']; for (let i = 0; i < 8; i++) { g.fillStyle = cs[i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = '#c9a06c55'; g.fillRect(0, i * 32, w, 2); const off = (i * 97) % 256; g.fillRect(off, i * 32, 2, 32); } }, [6, 4]);
const ladrilho = textura(128, 128, (g, w, h) => { g.fillStyle = '#fff1d6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); g.strokeStyle = '#f5dcae'; g.strokeRect(0, 0, w, h); }, [5, 4]);
const carpete = (cor, cor2) => textura(64, 64, (g, w, h) => { g.fillStyle = cor; g.fillRect(0, 0, w, h); g.fillStyle = cor2; for (let i = 0; i < 70; i++) g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }, [8, 5]);
function chao(x1, z1, x2, z2, tex) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x2 - x1, z2 - z1), new THREE.MeshLambertMaterial({ map: tex })); m.rotation.x = -Math.PI / 2; m.position.set((x1 + x2) / 2, 0.02, (z1 + z2) / 2); m.receiveShadow = true; cena.add(m); return m; }
function escritoNoChao(txt, x, z, cor, rot = 0) { const t = textura(512, 128, (g, w, h) => { g.font = 'bold 64px Segoe UI'; g.textAlign = 'center'; g.fillStyle = cor; g.fillText(txt, w / 2, 86); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.55 })); m.rotation.x = -Math.PI / 2; m.rotation.z = rot; m.position.set(x, 0.04, z); cena.add(m); }

// ================= planta do escritório =================
// x: -15..15  z: -10..10   (fundo = z -10 e x -15; a frente fica aberta para a câmera)
caixa(31.2, 0.5, 21.2, 0xc7d6f5, 0, -0.25, 0);
chao(-15, -10, 3, 2, madeira);                        // escritório
chao(3, -10, 15, 2, carpete('#ffd9b0', '#f5c592'));    // reunião
chao(-15, 2, -5, 10, ladrilho);                        // café
chao(-5, 2, 15, 10, carpete('#bff0d6', '#a3e4c3'));    // descanso
escritoNoChao('ESCRITÓRIO', -6, 0.9, '#a77b4a'); escritoNoChao('REUNIÃO', 9, 1, '#c2410c'); escritoNoChao('CAFÉ', -10, 9.2, '#e11d48'); escritoNoChao('DESCANSO', 9, 9.2, '#059669');
// paredes do fundo com janelas
const parede = M(0xf5f8ff), rodape = M(0xcfdcf7);
caixa(30.4, 3.6, 0.35, parede, 0, 1.8, -10.18); caixa(0.35, 3.6, 20.4, M(0xeaf0ff), -15.18, 1.8, 0);
caixa(30.4, 0.25, 0.4, rodape, 0, 0.12, -10); caixa(0.4, 0.25, 20.4, rodape, -15, 0.12, 0);
// janela: o céu muda com a hora de verdade (manhã azul, fim de tarde dourado, noite com lua e luzes da cidade)
const ceuTex = document.createElement('canvas'); ceuTex.width = 128; ceuTex.height = 96;
const ceuMapa = new THREE.CanvasTexture(ceuTex); ceuMapa.encoding = THREE.sRGBEncoding;
const vidroJ = new THREE.MeshBasicMaterial({ map: ceuMapa });
function pintaCeu(per) {
  const g = ceuTex.getContext('2d'), w = 128, h = 96, gr = g.createLinearGradient(0, 0, 0, h);
  const C = { manha: ['#7cc8ff', '#d7f0ff'], tarde: ['#5fb4ff', '#c4e8ff'], fim: ['#ff9a62', '#ffd59e'], noite: ['#1b1f4b', '#3b3a7a'] }[per];
  gr.addColorStop(0, C[0]); gr.addColorStop(1, C[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (per === 'noite') { g.fillStyle = '#fff'; for (let i = 0; i < 22; i++) g.fillRect((i * 53) % w, (i * 31) % 60, 1.6, 1.6); g.fillStyle = '#fff4c2'; g.beginPath(); g.arc(98, 22, 11, 0, 7); g.fill(); g.fillStyle = C[0]; g.beginPath(); g.arc(104, 18, 10, 0, 7); g.fill(); }
  else { g.fillStyle = per === 'fim' ? '#ffe9a8' : '#fff7c2'; g.beginPath(); g.arc(per === 'fim' ? 100 : 96, per === 'fim' ? 58 : 22, 12, 0, 7); g.fill();
    g.fillStyle = '#ffffffd0'; [[24, 26, 16], [36, 22, 12], [48, 28, 13], [66, 44, 10], [76, 41, 13]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); }
  g.fillStyle = per === 'noite' ? '#14163a' : per === 'fim' ? '#c98a7a' : '#a9b8d8'; // prédios ao longe
  [[0, 70, 18], [20, 62, 14], [36, 76, 22], [60, 66, 16], [78, 72, 20], [100, 60, 14], [114, 74, 14]].forEach(([x, y, ww]) => g.fillRect(x, y, ww, h - y));
  if (per === 'noite') { g.fillStyle = '#ffd86b'; for (let i = 0; i < 26; i++) g.fillRect(3 + (i * 37) % 122, 66 + (i * 13) % 26, 2, 2); }
  ceuMapa.needsUpdate = true;
}
function janela(x, z, lado) { const g = new THREE.Group(); g.position.set(x, 2.15, z); if (lado) g.rotation.y = Math.PI / 2; cena.add(g);
  caixa(2.6, 1.7, 0.06, vidroJ, 0, 0, 0.0, g); caixa(2.8, 0.12, 0.14, 0xffffff, 0, 0.9, 0, g); caixa(2.8, 0.12, 0.14, 0xffffff, 0, -0.9, 0, g); caixa(0.12, 1.9, 0.14, 0xffffff, -1.35, 0, 0, g); caixa(0.12, 1.9, 0.14, 0xffffff, 1.35, 0, 0, g); caixa(0.08, 1.7, 0.1, 0xffffff, 0, 0, 0, g); }
janela(1.5, -9.98); janela(12.5, -9.98); janela(-14.98, -6.5, true); janela(-14.98, 6, true);
// divisórias de vidro e meia-parede (com portas)
const vidro = M(0xb8e2ff, { transparent: true, opacity: 0.22 }), meia = M(0xe2dafb);
function divisoria(x1, z1, x2, z2, alto = false) { const w = Math.max(0.16, x2 - x1), d = Math.max(0.16, z2 - z1);
  caixa(w, 0.9, d, meia, (x1 + x2) / 2, 0.45, (z1 + z2) / 2); if (alto) caixa(w, 1.9, d, vidro, (x1 + x2) / 2, 1.85, (z1 + z2) / 2); bloqueia(x1, z1, x2, z2); }

// ================= grade de caminhos (para não atravessar móveis) =================
const CEL = 0.5, NX = 60, NZ = 40, bloq = new Uint8Array(NX * NZ);
const ci = (x) => Math.floor((x + 15) / CEL), cj = (z) => Math.floor((z + 10) / CEL);
function bloqueia(x1, z1, x2, z2, folga = 0.35) { for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = -15 + (i + 0.5) * CEL, z = -10 + (j + 0.5) * CEL; if (x >= Math.min(x1, x2) - folga && x <= Math.max(x1, x2) + folga && z >= Math.min(z1, z2) - folga && z <= Math.max(z1, z2) + folga) bloq[i + j * NX] = 1; } }
bloqueia(-15.5, -10.5, 15.5, -9.9, 0.2); bloqueia(-15.5, -10.5, -14.9, 10.5, 0.2); // paredes do fundo
const livre = (i, j) => i >= 0 && j >= 0 && i < NX && j < NZ && !bloq[i + j * NX];
function caminho(de, para) {
  const s = [ci(de.x), cj(de.z)], g = [ci(para[0]), cj(para[1])], k = (i, j) => i + j * NX;
  const ok = (i, j) => livre(i, j) || (i === g[0] && j === g[1]) || (i === s[0] && j === s[1]);
  const gS = new Map([[k(...s), 0]]), de2 = new Map(), aberto = [[0, ...s]], fechado = new Set();
  while (aberto.length) {
    let mi = 0; for (let n = 1; n < aberto.length; n++) if (aberto[n][0] < aberto[mi][0]) mi = n;
    const [, i, j] = aberto.splice(mi, 1)[0]; const kk = k(i, j); if (fechado.has(kk)) continue; fechado.add(kk);
    if (i === g[0] && j === g[1]) break;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const a = i + di, b = j + dj; if (!ok(a, b)) continue; if (di && dj && (!ok(i + di, j) || !ok(i, j + dj))) continue;
      const nk = k(a, b), ng = gS.get(kk) + (di && dj ? 1.414 : 1); if (ng >= (gS.get(nk) ?? 1e9)) continue;
      gS.set(nk, ng); de2.set(nk, kk); aberto.push([ng + Math.hypot(a - g[0], b - g[1]), a, b]);
    }
  }
  const pts = []; let c = k(...g); if (!de2.has(c) && c !== k(...s)) return [para];
  while (c !== undefined && c !== k(...s)) { pts.unshift([-15 + ((c % NX) + 0.5) * CEL, -10 + (Math.floor(c / NX) + 0.5) * CEL]); c = de2.get(c); }
  if (!pts.length) return [para]; pts[pts.length - 1] = para;
  // encurta: pula pontos quando dá para ir reto sem bater em nada
  const vê = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.2); for (let t = 1; t < n; t++) { const x = a[0] + (b[0] - a[0]) * t / n, z = a[1] + (b[1] - a[1]) * t / n; if (!livre(ci(x), cj(z)) && !(ci(x) === g[0] && cj(z) === g[1])) return false; } return true; };
  const out = []; let atual = [de.x, de.z], idx = 0;
  while (idx < pts.length) { let far = idx; for (let t = pts.length - 1; t > idx; t--) if (vê(atual, pts[t])) { far = t; break; } out.push(pts[far]); atual = pts[far]; idx = far + 1; }
  return out;
}

// ================= salas e móveis =================
divisoria(3, -10, 3, -1.6, true); divisoria(3, 0.2, 3, 2, true);                // escritório | reunião (porta)
divisoria(-15, 2, -11.2, 2); divisoria(-9.4, 2, -2.4, 2); divisoria(-0.6, 2, 3, 2); // escritório | café e descanso
divisoria(3, 2, 7.6, 2, true); divisoria(9.6, 2, 15, 2, true);                     // reunião | descanso
divisoria(-5, 2, -5, 4.8); divisoria(-5, 6.6, -5, 10);                            // café | descanso

// mesas de trabalho: a pessoa senta virada para a frente (para você ver o rosto) e a mesa fica na frente dela
const MESAS = { Claude: [-11.5, -7.2], ChatGPT: [-6.8, -7.2], Gemini: [-11.5, -2.4], Groq: [-6.8, -2.4], Levi: [-1.2, -6.2], Copilot: [-2.6, -2.4], OpenRouter: [0.6, -2.4], Mistral: [4.8, -9.0], Grok: [12.6, -9.0] };
const telas = {};
const CANECAS = [0xff7a59, 0x14b8a6, 0x3b82f6, 0xf59e0b, 0x2563eb, 0xec4899, 0x84cc16, 0xef4444, 0x334155];
Object.entries(MESAS).forEach(([n, [x, z]], idx) => {
  const chefe = n === 'Levi', zt = z + 1.25, w = chefe ? 3.4 : 2.8;
  caixa(w, 0.14, 1.35, chefe ? 0x8a5a33 : 0xf3e7d3, x, 1.05, zt); caixa(w - 0.2, 0.9, 0.08, chefe ? 0x6f4627 : 0xd9c6a8, x, 0.55, zt + 0.6); // tampo e frente
  caixa(0.1, 1, 1.2, 0x9b8a74, x - w / 2 + 0.1, 0.5, zt); caixa(0.1, 1, 1.2, 0x9b8a74, x + w / 2 - 0.1, 0.5, zt);
  caixa(1.3, 0.82, 0.08, 0x2d2a3e, x, 1.62, zt + 0.25);
  { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 152; const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.7), new THREE.MeshBasicMaterial({ map: tx })); m.position.set(x, 1.62, zt + 0.2); m.rotation.y = Math.PI; cena.add(m);
    telas[n] = { cv, tx, chave: '' }; } // a tela mostra o que a IA está fazendo
  caixa(0.14, 0.32, 0.14, 0x2d2a3e, x, 1.27, zt + 0.3); caixa(0.5, 0.04, 0.3, 0x2d2a3e, x, 1.13, zt + 0.3);
  caixa(0.95, 0.04, 0.32, 0xe5e7eb, x - 0.05, 1.14, zt - 0.25); caixa(0.18, 0.04, 0.24, 0xe5e7eb, x + 0.65, 1.14, zt - 0.22);   // teclado e mouse
  cil(0.1, 0.09, 0.22, CANECAS[idx], x - 1.05, 1.23, zt - 0.1); caixa(0.55, 0.03, 0.42, 0xffffff, x + 0.95 * (chefe ? 1.2 : 0.95), 1.13, zt + 0.1); // caneca e papéis
  if (idx % 2 === 0 || chefe) { cil(0.12, 0.1, 0.22, 0xd97706, x + 1.05 * (chefe ? 1.3 : 1), 1.23, zt + 0.35); esfera(0.2, 0x22c55e, x + 1.05 * (chefe ? 1.3 : 1), 1.45, zt + 0.35); }
  // cadeira com rodinhas (encosto atrás da pessoa)
  caixa(0.85, 0.14, 0.8, 0x4c4766, x, 0.52, z); caixa(0.85, 0.9, 0.14, 0x4c4766, x, 1.0, z - 0.42); cil(0.06, 0.06, 0.42, 0x1f1d2b, x, 0.25, z);
  for (let a = 0; a < 5; a++) { const r = (a / 5) * Math.PI * 2; caixa(0.42, 0.05, 0.07, 0x1f1d2b, x + Math.cos(r) * 0.2, 0.05, z + Math.sin(r) * 0.2).rotation.y = -r; }
  if (chefe) { caixa(0.32, 0.42, 0.32, 0xfacc15, x - 1.35, 1.33, zt + 0.25, cena, { emissive: 0xb45309, emissiveIntensity: 0.2 }); }
  bloqueia(x - w / 2, zt - 0.68, x + w / 2, zt + 0.68);
});
// quadro de tarefas (parede do fundo)
caixa(7.6, 2.9, 0.12, 0x9a8ad8, -9.1, 2.25, -9.94); // moldura
const cortica = textura(256, 128, (g, w, h) => { g.fillStyle = '#f3e3c3'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = ['#e6cfa3', '#ead6b0', '#dcc293'][i % 3]; g.fillRect((i * 97) % w, (i * 57) % h, 2, 2); } g.fillStyle = '#ffffff55'; g.fillRect(84, 6, 2, h - 12); g.fillRect(170, 6, 2, h - 12); });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(7.3, 2.6), new THREE.MeshLambertMaterial({ map: cortica })); m.position.set(-9.1, 2.25, -9.87); cena.add(m); }
caixa(7.6, 0.14, 0.3, 0x9a8ad8, -9.1, 0.85, -9.85);
const notas = new THREE.Group(); cena.add(notas);
const titulos = ['NA FILA', 'FAZENDO', 'FEITO'].map((t, i) => { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const tx = new THREE.CanvasTexture(cv); tx.encoding = THREE.sRGBEncoding;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 0.5), new THREE.MeshBasicMaterial({ map: tx, transparent: true })); m.position.set(-11.5 + i * 2.4, 3.27, -9.84); cena.add(m);
  const pinta = (n) => { const g = cv.getContext('2d'); g.clearRect(0, 0, 256, 64); g.font = 'bold 30px Segoe UI'; g.textAlign = 'center'; g.fillStyle = ['#7a5cc9', '#d97706', '#059669'][i]; g.fillText(t + (n ? `  ${n}` : ''), 128, 42); tx.needsUpdate = true; };
  pinta(0); return pinta; });
// post-it com o texto da tarefa (guardado por tarefa, para não redesenhar à toa)
const postits = new Map();
function postit(t, pp) {
  const chave = t.id + '|' + t.estado; if (postits.has(chave)) return postits.get(chave);
  const tx = textura(256, 96, (g, w, h) => { g.fillStyle = pp.claro; g.fillRect(0, 0, w, h); g.fillStyle = pp.css; g.fillRect(0, 0, w, 20);
    g.fillStyle = '#fff'; g.font = 'bold 15px Segoe UI'; g.fillText(pp.n + (t.estado === 'erro' ? '  ⚠' : t.estado === 'feito' ? '  ✓' : ''), 8, 15);
    g.fillStyle = '#1f2937'; g.font = '600 17px Segoe UI'; const pal = String(t.texto || '').split(/\s+/); let l = '', y = 42, n = 0;
    for (const p of pal) { if (g.measureText(l + ' ' + p).width > w - 14) { g.fillText(l, 8, y); y += 21; l = p; if (++n === 2) { l = '…'; break; } } else l = l ? l + ' ' + p : p; }
    if (n < 3) g.fillText(l, 8, y); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 0.6), new THREE.MeshBasicMaterial({ map: tx }));
  postits.set(chave, m); if (postits.size > 60) { const [k, v] = postits.entries().next().value; v.material.map.dispose(); v.material.dispose(); v.geometry.dispose(); postits.delete(k); }
  return m;
}
// estante de livros + impressora + bebedouro
function estante(x, z, ry = 0) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; cena.add(g); caixa(2.4, 2.6, 0.6, 0x9a6b3f, 0, 1.3, 0, g); const cores = [0xef4444, 0x3b82f6, 0x22c55e, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x14b8a6];
  for (let p = 0; p < 3; p++) { caixa(2.2, 0.08, 0.5, 0x7a5230, 0, 0.45 + p * 0.8, 0.04, g); let px = -0.95; while (px < 0.9) { const w = 0.14 + Math.random() * 0.1, h = 0.45 + Math.random() * 0.2; caixa(w, h, 0.36, cores[Math.floor(Math.random() * 7)], px + w / 2, 0.5 + p * 0.8 + h / 2, 0.06, g); px += w + 0.03; } } }
estante(-3.2, -9.55); bloqueia(-4.4, -9.9, -2, -9.2);
caixa(1, 0.8, 0.8, 0xf1f5f9, 1.6, 0.4, -9.4); caixa(0.9, 0.25, 0.7, 0xcbd5e1, 1.6, 0.92, -9.4); caixa(0.6, 0.03, 0.4, 0xffffff, 1.6, 1.06, -9.3); bloqueia(1.1, -9.9, 2.1, -9);  // impressora
cil(0.35, 0.35, 1.1, 0xe2e8f0, -14.3, 0.55, -1); cil(0.3, 0.25, 0.7, 0x93c5fd, -14.3, 1.45, -1); bloqueia(-14.8, -1.5, -13.8, -0.5); // bebedouro
// quadros na parede e relógio
[[5.6, 0xfca5a5], [7.2, 0x93c5fd]].forEach(([x, c]) => { caixa(1.1, 0.8, 0.06, 0xffffff, x, 2.4, -9.97); caixa(0.9, 0.6, 0.02, c, x, 2.4, -9.93); });
// relógio de parede com a hora certa
cil(0.56, 0.56, 0.08, 0x2563eb, -14.95, 2.9, 1.2, cena, 32).rotation.z = Math.PI / 2; cil(0.5, 0.5, 0.06, 0xffffff, -14.9, 2.9, 1.2, cena, 32).rotation.z = Math.PI / 2;
for (let h = 0; h < 12; h++) { const a = h / 12 * Math.PI * 2; caixa(0.02, h % 3 ? 0.06 : 0.11, 0.03, 0x4c4766, -14.86, 2.9 + Math.cos(a) * 0.41, 1.2 - Math.sin(a) * 0.41).rotation.x = -a; }
const ponteiro = (comp, larg, cor) => { const g = new THREE.Group(); g.position.set(-14.84, 2.9, 1.2); cena.add(g); caixa(0.02, comp, larg, cor, 0, comp / 2 - 0.04, 0, g); return g; };
const pHora = ponteiro(0.27, 0.05, 0x1f2937), pMin = ponteiro(0.4, 0.035, 0x1f2937), pSeg = ponteiro(0.42, 0.015, 0xef4444);
function acertaRelogio() { const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
  pSeg.rotation.x = -s / 60 * Math.PI * 2; pMin.rotation.x = -m / 60 * Math.PI * 2; pHora.rotation.x = -h / 12 * Math.PI * 2; }
// cantinho do café no escritório: máquina com vapor, xícaras e planta
caixa(1.6, 1, 0.75, 0xfb7185, -14.2, 0.5, -3.6); caixa(1.7, 0.08, 0.85, 0xfff1f2, -14.2, 1.04, -3.6); bloqueia(-15, -4.4, -13.4, -2.8);
caixa(0.55, 0.7, 0.5, 0x3f3b52, -14.45, 1.43, -3.65); caixa(0.32, 0.1, 0.06, 0xfbbf24, -14.45, 1.6, -3.38, cena, { emissive: 0xf59e0b, emissiveIntensity: 0.7 }); cil(0.07, 0.06, 0.13, 0xffffff, -14.45, 1.15, -3.45);
[-13.85, -13.6].forEach((z2, i) => cil(0.08, 0.07, 0.14, [0xfde68a, 0xa5f3fc][i], z2 + 0.3, 1.15, -3.5));
const vapor = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 })); m.userData.f = i / 3; cena.add(m); return m; });
function animaVapor() { for (const v of vapor) { const f = (relogio * 0.5 + v.userData.f) % 1; v.position.set(-14.45 + Math.sin(f * 9) * 0.04, 1.3 + f * 0.7, -3.45); v.material.opacity = 0.55 * (1 - f); v.scale.setScalar(0.7 + f * 1.4); } }
// luminárias pendentes
function luminaria(x, z, cor) { caixa(0.03, 1.2, 0.03, 0x444444, x, 4.0, z); const l = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.4, 20, 1, true), M(cor, { side: THREE.DoubleSide })); l.position.set(x, 3.25, z); cena.add(l); const b = esfera(0.14, 0xfff7cc, x, 3.1, z); b.material = new THREE.MeshLambertMaterial({ color: 0xfff7cc, emissive: 0xffe58a, emissiveIntensity: 1 }); lampadas.push(b); }
// reunião
cil(2.3, 2.3, 0.14, 0xb98252, 9, 1.05, -4.6, cena, 40); cil(0.35, 0.6, 1, 0x6b4a2f, 9, 0.5, -4.6); bloqueia(6.7, -6.9, 11.3, -2.3);
const CAD_R = []; for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + Math.PI / 6; const x = 9 + Math.sin(a) * 3.1, z = -4.6 + Math.cos(a) * 3.1; const c = caixa(0.8, 0.12, 0.8, 0xf97316, x, 0.5, z); c.rotation.y = a; cil(0.05, 0.05, 0.45, 0x333333, x, 0.24, z); CAD_R.push([x, z, a + Math.PI]); }
for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2 + 0.4; const x = 9 + Math.sin(a) * 1.4, z = -4.6 + Math.cos(a) * 1.4; caixa(0.6, 0.03, 0.42, 0x94a3b8, x, 1.14, z).rotation.y = a; }
caixa(4.4, 2.5, 0.12, 0x1f2937, 9, 2.3, -9.94);
const grafico = textura(256, 144, (g, w, h) => { g.fillStyle = '#1e3a8a'; g.fillRect(0, 0, w, h); const vals = [40, 70, 55, 95, 80, 120]; vals.forEach((v, i) => { g.fillStyle = ['#60a5fa', '#34d399', '#fbbf24', '#f472b6', '#a78bfa', '#22d3ee'][i]; g.fillRect(24 + i * 36, h - 18 - v, 24, v); }); g.fillStyle = '#fff'; g.font = 'bold 16px Segoe UI'; g.fillText('BMs lançados', 18, 22); });
const tv1 = new THREE.Mesh(new THREE.PlaneGeometry(4.1, 2.25), new THREE.MeshBasicMaterial({ map: grafico })); tv1.position.set(9, 2.3, -9.87); cena.add(tv1);
luminaria(9, -4.6, 0xf97316); luminaria(-9.1, -4.8, 0x2563eb); luminaria(-1.2, -4.9, 0x2563eb);
// café
caixa(8.4, 1.1, 1.1, 0xfb7185, -10.6, 0.55, 9.3); caixa(8.6, 0.12, 1.3, 0xfff1f2, -10.6, 1.16, 9.3); bloqueia(-14.8, 8.75, -6.4, 9.9);
caixa(0.9, 1.05, 0.7, 0x3f3b52, -13.6, 1.75, 9.35); caixa(0.5, 0.18, 0.35, 0xfbbf24, -13.6, 1.55, 8.95, cena, { emissive: 0xf59e0b, emissiveIntensity: 0.6 }); cil(0.08, 0.07, 0.16, 0xffffff, -13.6, 1.3, 9);
[-12.2, -11.7, -8.4].forEach((x, i) => cil(0.09, 0.08, 0.2, [0xffffff, 0xfde68a, 0xffffff][i], x, 1.32, 9.1));
caixa(1.6, 0.4, 0.6, 0xf59e0b, -9.6, 1.42, 9.2); [-10.1, -9.6, -9.1].forEach((x) => esfera(0.14, 0xb45309, x, 1.66, 9.2, cena, 0.6)); // pães
const cardapio = textura(256, 160, (g, w, h) => { g.fillStyle = '#1f2937'; g.fillRect(0, 0, w, h); g.fillStyle = '#fde68a'; g.font = 'bold 26px Segoe UI'; g.fillText('☕ Café', 18, 38); g.fillStyle = '#fff'; g.font = '20px Segoe UI'; g.fillText('Expresso ...... 0', 18, 76); g.fillText('Pão de queijo .. 0', 18, 106); g.fillText('Biscoito ...... 0', 18, 136); });
const cart = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshBasicMaterial({ map: cardapio })); cart.position.set(-14.93, 2.3, 6.5); cart.rotation.y = Math.PI / 2; cena.add(cart);
cil(0.75, 0.75, 0.08, 0xffffff, -9.4, 1.15, 5.6, cena, 28); cil(0.08, 0.08, 1.1, 0x9ca3af, -9.4, 0.58, 5.6); cil(0.4, 0.45, 0.06, 0x9ca3af, -9.4, 0.04, 5.6); bloqueia(-10.15, 4.85, -8.65, 6.35);
cil(0.12, 0.1, 0.22, 0xffffff, -9.6, 1.3, 5.5); cil(0.12, 0.1, 0.22, 0xfda4af, -9.1, 1.3, 5.75);
luminaria(-12.4, 7.4, 0xe11d48); luminaria(-9.4, 5.6, 0xe11d48);
// descanso: sofá virado para a TV, tapete, pufes, videogame
caixa(7, 0.04, 4, 0xfef3c7, 3, 0.05, 6.6);
caixa(5.2, 0.55, 1.3, 0x2563eb, 3, 0.35, 4.6); caixa(5.2, 1.05, 0.35, 0x1d4ed8, 3, 0.75, 4.05); caixa(0.4, 0.8, 1.3, 0x1d4ed8, 0.4, 0.55, 4.6); caixa(0.4, 0.8, 1.3, 0x1d4ed8, 5.6, 0.55, 4.6);
[[1.3, 0xfbbf24], [3, 0xf472b6], [4.7, 0x34d399]].forEach(([x, c]) => { const a = caixa(0.7, 0.55, 0.22, c, x, 0.95, 4.3); a.rotation.x = -0.2; });
bloqueia(0.2, 3.9, 5.8, 4.4);
caixa(2.4, 0.12, 1.1, 0x8b5e3c, 3, 0.5, 6.8); [[-1, -0.4], [1, -0.4], [-1, 0.4], [1, 0.4]].forEach(([a, b]) => caixa(0.1, 0.45, 0.1, 0x6b4a2f, 3 + a, 0.23, 6.8 + b)); bloqueia(1.8, 6.25, 4.2, 7.35);
cil(0.13, 0.11, 0.18, 0xffffff, 2.6, 0.65, 6.7); caixa(0.5, 0.06, 0.35, 0x111827, 3.4, 0.6, 6.9); // caneca e controle
caixa(4, 0.6, 0.7, 0xe5e7eb, 3, 0.3, 9.4); caixa(3.6, 2, 0.12, 0x111827, 3, 1.65, 9.55); bloqueia(1, 9.05, 5, 9.8);
const jogo = textura(256, 144, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#60a5fa'); gr.addColorStop(1, '#a7f3d0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#16a34a'; g.fillRect(0, 110, w, 34); g.fillStyle = '#f59e0b'; g.fillRect(60, 88, 22, 22); g.fillStyle = '#ef4444'; g.fillRect(170, 70, 30, 40); g.fillStyle = '#fff'; g.beginPath(); g.arc(200, 30, 14, 0, 7); g.fill(); });
const tv2 = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.85), new THREE.MeshBasicMaterial({ map: jogo })); tv2.position.set(3, 1.65, 9.48); tv2.rotation.y = Math.PI; cena.add(tv2);
[[10.2, 5.4, 0xf472b6], [12.6, 6.6, 0xa78bfa], [11, 8.2, 0xfbbf24]].forEach(([x, z, c]) => { esfera(0.85, c, x, 0.45, z, cena, 0.6); bloqueia(x - 0.7, z - 0.7, x + 0.7, z + 0.7, 0.2); });
estante(14.6, 5.4, -Math.PI / 2); bloqueia(14.2, 4.2, 15, 6.6);
// plantas grandes
function plantaGrande(x, z) { cil(0.4, 0.3, 0.7, 0xc2410c, x, 0.35, z); esfera(0.6, 0x22c55e, x, 1.2, z); esfera(0.45, 0x16a34a, x - 0.3, 1.6, z + 0.1); esfera(0.4, 0x4ade80, x + 0.3, 1.5, z - 0.2); bloqueia(x - 0.5, z - 0.5, x + 0.5, z + 0.5, 0.2); }
plantaGrande(-14.2, -9.2); plantaGrande(2.3, -9.2); plantaGrande(-0.4, -9.3); plantaGrande(14.2, -1); plantaGrande(14.2, -9.2); plantaGrande(-14.2, 3); plantaGrande(-5.8, 9.2); plantaGrande(14.2, 9.2); plantaGrande(-4.2, 2.8);

// ================= pessoas =================
const EQ = [
  { n: 'Levi', cor: 0x2563eb, css: '#2563eb', claro: '#dbeafe', escuro: '#1d4ed8', pele: 0xf2c9a0, cabelo: 0x3b2a1e, calca: 0x1e293b, estilo: 'curto', papel: 'Chefe da equipe', oculos: true },
  { n: 'Claude', cor: 0xff7a59, css: '#ff7a59', claro: '#ffedd5', escuro: '#c2410c', pele: 0xe8b48a, cabelo: 0x7c2d12, calca: 0x334155, estilo: 'coque', papel: 'Navegador e sistemas' },
  { n: 'ChatGPT', cor: 0x14b8a6, css: '#14b8a6', claro: '#ccfbf1', escuro: '#0f766e', pele: 0xc68a5e, cabelo: 0x1c1917, calca: 0x3f3f46, estilo: 'curto', papel: 'Excel, Word, PDF', barba: true },
  { n: 'Gemini', cor: 0x3b82f6, css: '#3b82f6', claro: '#dbeafe', escuro: '#1d4ed8', pele: 0xf5d0b0, cabelo: 0xfacc15, calca: 0x1e3a8a, estilo: 'longo', papel: 'E-mails e resumos' },
  { n: 'Groq', cor: 0xf59e0b, css: '#f59e0b', claro: '#fef3c7', escuro: '#b45309', pele: 0x8d5a3b, cabelo: 0x111827, calca: 0x374151, estilo: 'boné', papel: 'Chat do dia a dia (IAs grátis)' },
  // novas: só aparecem na sala quando estão conectadas
  { n: 'Copilot', extra: true, cor: 0xec4899, css: '#ec4899', claro: '#fce7f3', escuro: '#be185d', pele: 0xd9a37a, cabelo: 0x312e81, calca: 0x1e293b, estilo: 'curto', papel: 'Código, scripts e macros', oculos: true },
  { n: 'OpenRouter', extra: true, cor: 0x84cc16, css: '#65a30d', claro: '#ecfccb', escuro: '#3f6212', pele: 0xf2c9a0, cabelo: 0x9a3412, calca: 0x334155, estilo: 'coque', papel: 'Ajuda grátis (vários modelos)' },
  { n: 'Mistral', extra: true, cor: 0xef4444, css: '#ef4444', claro: '#fee2e2', escuro: '#b91c1c', pele: 0xe8b48a, cabelo: 0x1c1917, calca: 0x3f3f46, estilo: 'longo', papel: 'Textos e traduções' },
  { n: 'Grok', extra: true, cor: 0x334155, css: '#475569', claro: '#e2e8f0', escuro: '#1e293b', pele: 0xa8714a, cabelo: 0x6b7280, calca: 0x111827, estilo: 'curto', papel: 'Pesquisa e notícias', barba: true },
];
// bonecos quadradinhos (estilo Roblox); o Levi usa as cores do mascote dele (robô ou pessoa)
const LOOK = lookLevi || {};
if (EQ[0] && LOOK.body !== 'robo') { // Levi pessoa: cores do mascote
  if (/^#[0-9a-f]{6}$/i.test(LOOK.shirt || '')) EQ[0].cor = parseInt(LOOK.shirt.slice(1), 16);
  if (/^#[0-9a-f]{6}$/i.test(LOOK.hair || '')) EQ[0].cabelo = parseInt(LOOK.hair.slice(1), 16);
  if (/^#[0-9a-f]{6}$/i.test(LOOK.skin || '')) EQ[0].pele = parseInt(LOOK.skin.slice(1), 16);
  EQ[0].oculos = LOOK.accessory === 'oculos'; EQ[0].coroa = LOOK.accessory === 'coroa';
}
function montaPessoa(p) {
  const raiz = new THREE.Group(); raiz.scale.setScalar(1.25); const corpo = new THREE.Group(); raiz.add(corpo); cena.add(raiz);
  const somb = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), new THREE.MeshBasicMaterial({ color: 0x2b2540, transparent: true, opacity: 0.16 })); somb.rotation.x = -Math.PI / 2; somb.position.y = 0.04; raiz.add(somb);
  const robo = p.n === 'Levi' && LOOK.body === 'robo';
  const pal = robo && window.roboPalette ? window.roboPalette(LOOK) : null;
  const hx = (h, d) => (/^#[0-9a-f]{6}$/i.test(String(h || '')) ? parseInt(String(h).slice(1), 16) : d);
  const corCorpo = robo ? hx(pal?.B, 0xe5e7eb) : p.cor; const corPerna = robo ? hx(pal?.S, 0x94a3b8) : p.calca; const corMao = robo ? hx(pal?.B, 0xe5e7eb) : p.pele;
  const perna = (x) => { const g = new THREE.Group(); g.position.set(x, 0.9, 0); caixa(0.27, 0.82, 0.29, corPerna, 0, -0.41, 0, g); caixa(0.29, 0.13, 0.42, robo ? hx(pal?.D, 0x1f2937) : 0x1f2937, 0, -0.85, 0.07, g); corpo.add(g); return g; };
  const braco = (x) => { const g = new THREE.Group(); g.position.set(x, 1.72, 0); caixa(0.21, 0.42, 0.23, corCorpo, 0, -0.18, 0, g); caixa(0.19, 0.32, 0.21, corMao, 0, -0.52, 0, g); corpo.add(g); return g; };
  const pe1 = perna(-0.16), pe2 = perna(0.16);
  caixa(0.74, 0.92, 0.44, corCorpo, 0, 1.34, 0, corpo); caixa(0.76, 0.1, 0.46, 0x1f2937, 0, 0.92, 0, corpo); // camisa e cinto
  if (robo) caixa(0.2, 0.2, 0.02, new THREE.MeshBasicMaterial({ color: hx(pal?.L, 0x38bdf8) }), 0, 1.42, 0.23, corpo); // luz no peito
  else { caixa(0.32, 0.1, 0.46, 0xffffff, 0, 1.77, 0, corpo); caixa(0.14, 0.18, 0.02, 0xffffff, 0.2, 1.5, 0.23, corpo); } // gola e crachá
  const br1 = braco(-0.48), br2 = braco(0.48);
  const cab = new THREE.Group(); cab.position.set(0, 2.2, 0); corpo.add(cab);
  if (robo) {
    const luz = new THREE.MeshBasicMaterial({ color: hx(pal?.L, 0x38bdf8) });
    caixa(0.15, 0.12, 0.15, hx(pal?.S, 0x94a3b8), 0, -0.36, 0, cab); caixa(0.64, 0.6, 0.58, hx(pal?.H, 0xf8fafc), 0, 0, 0, cab);
    caixa(0.52, 0.3, 0.02, hx(pal?.D, 0x1e293b), 0, 0.02, 0.295, cab); // visor
    for (const s2 of [-1, 1]) { caixa(0.11, 0.11, 0.02, luz, s2 * 0.13, 0.04, 0.305, cab); caixa(0.08, 0.2, 0.2, hx(pal?.D, 0x1e293b), s2 * 0.35, 0, 0, cab); } // olhos e orelhas
    caixa(0.18, 0.035, 0.02, luz, 0, -0.07, 0.305, cab); // boca de luz
    caixa(0.04, 0.2, 0.04, hx(pal?.S, 0x94a3b8), 0, 0.4, 0, cab); caixa(0.1, 0.1, 0.1, luz, 0, 0.52, 0, cab); // antena
  } else {
    caixa(0.15, 0.12, 0.15, p.pele, 0, -0.36, 0, cab); caixa(0.62, 0.62, 0.58, p.pele, 0, 0, 0, cab);
    for (const s2 of [-1, 1]) { caixa(0.13, 0.12, 0.02, 0xffffff, s2 * 0.14, 0.04, 0.295, cab); caixa(0.07, 0.09, 0.02, 0x1f2937, s2 * 0.14, 0.03, 0.305, cab); caixa(0.15, 0.035, 0.02, p.cabelo, s2 * 0.14, 0.15, 0.3, cab); caixa(0.1, 0.06, 0.02, 0xf9a8a8, s2 * 0.22, -0.1, 0.295, cab); }
    caixa(0.18, 0.045, 0.02, 0xb4533a, 0, -0.15, 0.3, cab);
    if (p.oculos) { for (const s2 of [-1, 1]) { caixa(0.19, 0.03, 0.02, 0x1f2937, s2 * 0.14, 0.12, 0.315, cab); caixa(0.03, 0.15, 0.02, 0x1f2937, s2 * 0.235, 0.05, 0.315, cab); caixa(0.03, 0.15, 0.02, 0x1f2937, s2 * 0.045, 0.05, 0.315, cab); caixa(0.19, 0.03, 0.02, 0x1f2937, s2 * 0.14, -0.03, 0.315, cab); } }
    if (p.barba) caixa(0.6, 0.18, 0.06, p.cabelo, 0, -0.24, 0.28, cab);
    if (p.estilo === 'curto') { caixa(0.66, 0.18, 0.62, p.cabelo, 0, 0.36, -0.01, cab); caixa(0.66, 0.42, 0.12, p.cabelo, 0, 0.15, -0.28, cab); caixa(0.08, 0.3, 0.5, p.cabelo, -0.33, 0.18, -0.04, cab); caixa(0.08, 0.3, 0.5, p.cabelo, 0.33, 0.18, -0.04, cab); }
    if (p.estilo === 'longo') { caixa(0.68, 0.2, 0.64, p.cabelo, 0, 0.36, 0, cab); caixa(0.7, 0.95, 0.2, p.cabelo, 0, -0.14, -0.27, cab); caixa(0.1, 0.78, 0.5, p.cabelo, -0.34, -0.06, -0.02, cab); caixa(0.1, 0.78, 0.5, p.cabelo, 0.34, -0.06, -0.02, cab); caixa(0.5, 0.1, 0.1, p.cabelo, 0, 0.27, 0.27, cab); }
    if (p.estilo === 'coque') { caixa(0.66, 0.18, 0.62, p.cabelo, 0, 0.36, 0, cab); caixa(0.32, 0.32, 0.32, p.cabelo, 0, 0.55, -0.18, cab); caixa(0.66, 0.42, 0.1, p.cabelo, 0, 0.15, -0.28, cab); }
    if (p.estilo === 'boné') { caixa(0.68, 0.24, 0.64, p.escuro === '#b45309' ? 0xb45309 : p.cor, 0, 0.39, 0, cab); caixa(0.62, 0.06, 0.36, 0xb45309, 0, 0.29, 0.45, cab); }
  }
  if (p.coroa || (robo && LOOK.accessory === 'coroa')) { caixa(0.5, 0.1, 0.5, 0xfbbf24, 0, robo ? 0.36 : 0.5, 0, cab); for (const s2 of [-0.18, 0, 0.18]) caixa(0.08, 0.14, 0.08, 0xfbbf24, s2, robo ? 0.47 : 0.61, 0.21, cab); }
  // caneca (aparece no café)
  const caneca = cil(0.08, 0.07, 0.16, 0xffffff, 0, -0.66, 0.12, br2); caneca.visible = false;
  const rot = document.createElement('div'); rot.className = 'rot';
  rot.innerHTML = `<div class="bal" style="border-color:${p.css};color:${p.escuro}"></div><div class="nome" style="background:${p.claro};color:${p.escuro};border-color:${p.css}"></div><div class="barra" style="--c:${p.css}"><i></i></div>`;
  palco.appendChild(rot);
  Object.assign(p, { raiz, corpo, pe1, pe2, br1, br2, cab, caneca, rot, bal: rot.firstChild, tag: rot.children[1], barra: rot.lastChild, fila: [], pos: new THREE.Vector3(), rumo: 0, pose: 'em pé', estado: 'trab', t: Math.random() * 9, fala: null });
  raiz.traverse((o) => { o.userData.dono = p; });
}
EQ.forEach(montaPessoa);
function mostra(p, sim) { p.oculto = !sim; p.raiz.visible = sim; p.rot.style.display = sim ? '' : 'none'; }
EQ.forEach((p) => { if (p.extra) mostra(p, false); });
const P = Object.fromEntries(EQ.map((p) => [p.n, p]));

let relogio = 0; const v3 = new THREE.Vector3();
// ================= falas: um balão por vez quando estão perto =================
// prioridade: 2 = conversa/entrega de tarefa, 1 = papo, 0 = status do trabalho (só um de cada vez, revezando)
function diz(p, texto, seg = 2.8, prio = 1) { p.fala = { texto, ate: relogio + seg, prio, ini: relogio }; p.ultimaFala = texto; p.bal.textContent = texto; }
const fila = (p, a) => p.fila.push(a);
const vai = (p, alvo, pose = 'em pé', rumo = null, estado = null) => fila(p, { tipo: 'rota', alvo, pose, rumo, estado }); // o caminho é calculado na hora de sair
const falaNaFila = (p, texto, seg = 2.8, prio = 2) => fila(p, { tipo: 'fala', texto, seg, prio });
const espera = (p, seg) => fila(p, { tipo: 'espera', seg });
const faz = (p, fn) => fila(p, { tipo: 'faz', fn });
const limpa = (p) => { p.fila = []; };

const LUGAR = {
  cafe: [[-12.6, 8.0, 0], [-11.1, 8.0, 0], [-9.6, 8.0, 0], [-10.5, 5.6, Math.PI / 2], [-8.3, 5.6, -Math.PI / 2], [-8.1, 8.0, 0], [-6.6, 8.0, 0], [-9.4, 4.3, 0], [-12.8, 6.0, Math.PI / 2]],
  descanso: [[1.4, 4.75, 0, 'sentado'], [3, 4.75, 0, 'sentado'], [4.6, 4.75, 0, 'sentado'], [9.4, 6.6, Math.PI / 2 + 0.4, 'em pé'], [11.6, 7.4, -Math.PI / 2 - 0.3, 'em pé'], [0.6, 7.8, Math.PI / 2, 'em pé'], [5.4, 7.8, -Math.PI / 2, 'em pé'], [8.4, 8.6, Math.PI / 2, 'em pé'], [13.4, 4.4, -Math.PI / 2, 'em pé']],
};
const TAREFAS = {
  Levi: ['Conferindo o trabalho', 'Dividindo os pedidos', 'Avisando você'],
  Claude: ['Pedido · linha 3/12', 'Preenchendo o formulário', 'Salvando no sistema', 'Cadastro · linha 1/9'],
  ChatGPT: ['Lendo a planilha no Excel', 'Montando o relatório', 'Gerando o PDF do mês'],
  Gemini: ['Resumindo 6 e-mails', 'Lendo a foto da nota', 'Rascunho da resposta'],
  Groq: ['Previsão do tempo', 'Lembrete das 14h', 'Cotação do dólar'],
  Copilot: ['Escrevendo a macro', 'Testando o script', 'Corrigindo o código'],
  OpenRouter: ['Ajudando a equipe', 'Revisando a resposta', 'Pesquisando'],
  Mistral: ['Traduzindo o texto', 'Revisando a redação', 'Escrevendo o resumo'],
  Grok: ['Lendo as notícias', 'Pesquisando na internet', 'Comparando preços'],
};
const PAPOS = {
  cafe: [['Esse café tá forte hoje ☕', 'Precisava disso!'], ['Lancei 12 pedidos de manhã', 'Boa! O chefe vai gostar'], ['Viu o e-mail do cliente?', 'Vi, já resumi pra ele'], ['Mais um pão de queijo?', 'Opa, aceito 😄']],
  descanso: [['Que jogo bom esse 🎮', 'Me passa o controle!'], ['Cansei de Excel hoje', 'Descansa, já já tem mais'], ['Alguém sabe se tem tarefa?', 'O Levi avisa, relaxa'], ['Esse sofá é bom demais', 'Melhor lugar do escritório']],
  reuniao: [['Bom dia, equipe! Como estamos?', 'Relatório quase pronto'], ['E os e-mails?', '2 importantes, já marquei'], ['Planilha do mês?', 'Pronta, mando o PDF hoje'], ['Alguma dificuldade?', 'O sistema demorou, mas foi']],
};

// ================= estado de cada pessoa =================
const ICONE = { trab: '⌨️', reuniao: '🗣️', andando: '🚶', cafe: '☕', descanso: '😴', conversa: '💬', fora: '🔌' };
function tags() { EQ.forEach((p) => { const ic = p.desligada && p.estado !== 'andando' ? ICONE.fora : (ICONE[p.estado] || ''); const t = `${ic} ${p.n}`; if (p.tag.textContent !== t) p.tag.textContent = t; }); }
function paraMesa(p) { const [x, z] = MESAS[p.n]; vai(p, [x, z], 'sentado', 0, 'trab'); }
function descansar(p, onde, aviso = true) {
  onde ||= Math.random() < 0.5 ? 'cafe' : 'descanso'; const i = EQ.indexOf(p); const [x, z, r, pose] = LUGAR[onde][i];
  if (aviso) faz(p, () => diz(p, onde === 'cafe' ? 'Hora do café ☕' : 'Vou descansar um pouco 😌', 2, 1));
  vai(p, [x, z], pose || 'em pé', r, onde);
}
const vaiTrabalhar = (p) => p.estado === 'trab' && !p.fila.length || p.fila.some((a) => a.tipo === 'rota' && a.estado === 'trab');
const vaiDescansar = (p) => (p.estado === 'cafe' || p.estado === 'descanso') && !p.fila.length || p.fila.some((a) => a.tipo === 'rota' && (a.estado === 'cafe' || a.estado === 'descanso'));
// o Levi leva a tarefa até a mesa de quem vai fazer
function entrega(p, txt) {
  const L = P.Levi; const [x, z] = MESAS[p.n]; const ponto = [x + 1.85, z - 0.35];
  faz(L, () => diz(L, 'Tarefa nova 📋', 1.6, 1));
  vai(L, ponto, 'em pé', null, 'conversa');
  faz(L, () => { L.rumo = Math.atan2(x - L.pos.x, z - L.pos.z); });
  falaNaFila(L, `${p.n}, pega essa: ${txt.length > 60 ? txt.slice(0, 57) + '…' : txt}`, 3);
  faz(L, () => { diz(p, 'Deixa comigo! 👍', 2.4, 2); p.rumo = Math.atan2(L.pos.x - p.pos.x, L.pos.z - p.pos.z); setTimeout(() => { p.rumo = 0; }, 2300); });
  espera(L, 2); paraMesa(L);
}
// recebe o estado de verdade do Levi (escr:estado) e põe cada um no lugar certo
const visto = {};
let primeira = true;
function atualizar(st) {
  if (!st) return;
  for (const e of st.equipe || []) {
    const p = P[e.nome]; if (!p) continue;
    if (p.extra) { if (!e.conectada) { if (!p.oculto) { limpa(p); mostra(p, false); } continue; } if (p.oculto) mostra(p, true); }
    p.desligada = !e.conectada;
    p.tarefa = e.fazendo ? String(e.fazendo.passo && !/pensando…/i.test(e.fazendo.passo) && !/^Começando/.test(e.fazendo.passo) ? e.fazendo.passo : e.fazendo.texto).replace(/\s·\s\d+s$/, '') : '';
    if (p.tarefa.length > 70) p.tarefa = p.tarefa.slice(0, 67) + '…';
    const fr = p.tarefa.match(/(\d+)\s*(?:\/|de)\s*(\d+)/); p.progresso = fr && +fr[2] > 0 ? Math.min(1, +fr[1] / +fr[2]) : null; // "linha 3/18"
    if (e.fazendo) {
      if (visto[e.nome] !== e.fazendo.id) {
        visto[e.nome] = e.fazendo.id;
        if (!vaiTrabalhar(p)) { limpa(p); paraMesa(p); }
        if (!primeira) entrega(p, e.fazendo.texto); // tarefa nova agora: o Levi vai entregar
      }
    } else if (visto[e.nome]) {
      const fim = (st.tarefas || []).find((t) => t.id === visto[e.nome]); const deuErro = fim?.estado === 'erro';
      visto[e.nome] = null; limpa(p);
      if (fim?.estado === 'cancelada') diz(p, 'Ok, parei 👌', 1.8, 2);
      else { diz(p, deuErro ? 'Hmm, não deu certo 😕' : 'Terminei! ✅', 2, 2); p.anim = { tipo: deuErro ? 'erro' : 'festa', ate: relogio + 2 }; }
      espera(p, 2); descansar(p);
    }
    else if (!vaiDescansar(p) && !p.fila.length) { limpa(p); descansar(p, null, !primeira); }
  }
  const G = P.Groq; G.tarefa = st.chat ? 'Respondendo no chat' : '';
  if (st.chat && !vaiTrabalhar(G)) { limpa(G); paraMesa(G); }
  else if (!st.chat && !vaiDescansar(G) && !G.fila.length) { limpa(G); descansar(G, null, !primeira); }
  // post-its no quadro: fila, fazendo e feitas de hoje
  while (notas.children.length) notas.remove(notas.children[0]);
  const ts = st.tarefas || [];
  [ts.filter((t) => t.estado === 'fila'), ts.filter((t) => t.estado === 'fazendo'), ts.filter((t) => t.estado === 'feito' || t.estado === 'erro')]
    .forEach((col, c) => { titulos[c](col.length); col.slice(-3).reverse().forEach((t, i) => { const pp = P[t.quemNome]; if (!pp) return; const n = postit(t, pp); n.position.set(-11.5 + c * 2.4, 2.75 - i * 0.68, -9.82 + i * 0.002); n.rotation.z = ((i + c) % 3 - 1) * 0.035; notas.add(n); }); });
  primeira = false; tags();
}
// conversas no café e no descanso, e um balão de "o que está fazendo" de cada vez
const papoAte = { cafe: 0, descanso: 0 };
function conversa(g, onde) {
  if (g.length < 2 || relogio < papoAte[onde]) return; const [a, b] = g; const l = PAPOS[onde][Math.floor(Math.random() * PAPOS[onde].length)];
  for (const [p, o] of [[a, b], [b, a]]) if (p.pose === 'em pé') p.rumo = Math.atan2(o.pos.x - p.pos.x, o.pos.z - p.pos.z);
  diz(a, l[0], 2.8, 2); setTimeout(() => diz(b, l[1], 2.8, 2), 2900); papoAte[onde] = relogio + 9;
}
let vez = 0;
const relogioPapo = setInterval(() => {
  if (!vivo()) return;
  for (const onde of ['cafe', 'descanso']) { const g = EQ.filter((p) => !p.oculto && p.estado === onde && !p.fila.length); if (g.length >= 2 && Math.random() < 0.6) conversa(g.sort(() => Math.random() - 0.5), onde); }
  const trab = EQ.filter((p) => !p.oculto && p.estado === 'trab' && !p.fila.length && p.tarefa);
  if (trab.length) { const p = trab[vez++ % trab.length]; diz(p, p.tarefa, 2.8, 0); }
}, 3200);
// ================= telas dos computadores =================
// trabalhando: o que está fazendo + barra; livre: descanso de tela com a cor dela; desligada: tela apagada
function pintaTela(p) {
  const tl = telas[p.n]; if (!tl) return;
  const modo = p.desligada ? 'off' : p.estado === 'trab' && p.tarefa ? 'trab' : p.estado === 'trab' ? 'pronto' : 'livre';
  const tique = modo === 'trab' ? Math.floor(relogio * 4) : 0; const chave = `${modo}|${p.tarefa}|${tique}|${p.progresso}`;
  if (tl.chave === chave) return; tl.chave = chave;
  const g = tl.cv.getContext('2d'), w = 256, h = 152;
  if (modo === 'off') { g.fillStyle = '#1f2233'; g.fillRect(0, 0, w, h); g.fillStyle = '#3b3f57'; g.font = 'bold 22px Segoe UI'; g.textAlign = 'center'; g.fillText('desligado', w / 2, h / 2 + 8); g.textAlign = 'left'; tl.tx.needsUpdate = true; return; }
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, p.escuro); gr.addColorStop(1, p.css); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff22'; g.fillRect(0, 0, w, 26); g.fillStyle = '#fff'; g.font = 'bold 16px Segoe UI'; g.fillText(p.n, 10, 18);
  if (modo === 'trab') {
    g.font = '600 17px Segoe UI'; const pal = p.tarefa.split(/\s+/); let l = '', y = 56, n = 0;
    for (const x of pal) { if (g.measureText(l + ' ' + x).width > w - 20) { g.fillText(l, 10, y); y += 22; l = x; if (++n === 3) { l = ''; break; } } else l = l ? l + ' ' + x : x; }
    if (l) g.fillText(l, 10, y);
    g.fillStyle = '#ffffff40'; g.fillRect(10, h - 22, w - 20, 9); g.fillStyle = '#fff';
    if (p.progresso != null) g.fillRect(10, h - 22, (w - 20) * p.progresso, 9); else { const f = (tique % 8) / 8; g.fillRect(10 + f * (w - 20) * 0.7, h - 22, (w - 20) * 0.3, 9); }
  } else { g.globalAlpha = 0.25; g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h / 2 + 12, 34, 0, 7); g.fill(); g.globalAlpha = 1; g.font = 'bold 34px Segoe UI'; g.textAlign = 'center'; g.fillText(p.n[0], w / 2, h / 2 + 24); g.font = '14px Segoe UI'; g.fillText(modo === 'pronto' ? 'pronto' : 'livre', w / 2, h - 14); g.textAlign = 'left'; }
  tl.tx.needsUpdate = true;
}
// ================= luz da hora do dia (e modo noite no tema escuro) =================
const temaEscuro = () => !document.documentElement.dataset.theme; // tema escuro do Levi = sem data-theme
let perAtual = '';
function luzDoDia() {
  const hr = new Date().getHours(); let per = hr >= 6 && hr < 12 ? 'manha' : hr >= 12 && hr < 17 ? 'tarde' : hr >= 17 && hr < 19 ? 'fim' : 'noite';
  const modo = localStorage.getItem('escrLuz') || 'auto';
  if (modo === 'claro' && (per === 'noite' || per === 'fim')) per = 'tarde';
  const visual = modo === 'escuro' ? 'noite' : modo === 'claro' ? per : temaEscuro() ? 'noite' : per; const chave = per + visual; if (chave === perAtual) return; perAtual = chave;
  pintaCeu(per);
  const L = { manha: [0xfff6e8, 0xc8d8ff, 0.88, 0xfff1d6, 0.6], tarde: [0xfffaf0, 0xcfc4ff, 0.9, 0xffffff, 0.55], fim: [0xffe2c4, 0xd9b8ff, 0.82, 0xffb36b, 0.65], noite: [0xb9b4ff, 0x4a3f8a, 0.62, 0xc7c2ff, 0.3] }[visual];
  ceuLuz.color.setHex(L[0]); ceuLuz.groundColor.setHex(L[1]); ceuLuz.intensity = L[2]; sol.color.setHex(L[3]); sol.intensity = L[4];
  for (const l of lampadas) l.material.emissiveIntensity = visual === 'noite' ? 1.6 : visual === 'fim' ? 1.2 : 0.8;
  palco.classList.toggle('noite', visual === 'noite'); palco.classList.toggle('fimtarde', visual === 'fim');
}
// ================= animação =================
function passo(p, dt) {
  p.t += dt; const a = p.fila[0];
  if (a) {
    if (a.tipo === 'rota') { p.fila.shift(); p.fila.unshift(...caminho(p.pos, a.alvo).map((pt) => ({ tipo: 'anda', alvo: pt })), { tipo: 'chega', pose: a.pose, rumo: a.rumo, estado: a.estado }); }
    else if (a.tipo === 'anda') {
      p.pose = 'em pé'; if (p.estado !== 'andando') { p.estado = 'andando'; tags(); }
      const dx = a.alvo[0] - p.pos.x, dz = a.alvo[1] - p.pos.z, d = Math.hypot(dx, dz), v = 3.4 * dt;
      if (d > 0.01) p.rumo = Math.atan2(dx, dz);
      if (d <= v) { p.pos.x = a.alvo[0]; p.pos.z = a.alvo[1]; p.fila.shift(); } else { p.pos.x += dx / d * v; p.pos.z += dz / d * v; }
    } else if (a.tipo === 'chega') { p.pose = a.pose; if (a.rumo != null) p.rumo = a.rumo; if (a.estado) p.estado = a.estado; p.fila.shift(); tags(); }
    else if (a.tipo === 'fala') { if (a.ini == null) { a.ini = relogio; diz(p, a.texto, a.seg, a.prio); } if (relogio - a.ini > a.seg) p.fila.shift(); }
    else if (a.tipo === 'espera') { a.ini ??= relogio; if (relogio - a.ini > a.seg) p.fila.shift(); }
    else if (a.tipo === 'faz') { p.fila.shift(); a.fn(); }
  }
  const andando = p.fila[0]?.tipo === 'anda' || p.fila[0]?.tipo === 'rota', sent = p.pose === 'sentado' && !andando, falando = p.fala && relogio < p.fala.ate;
  p.corpo.position.y = sent ? -0.42 : (andando ? Math.abs(Math.sin(p.t * 9)) * 0.07 : Math.sin(p.t * 2.2) * 0.015);
  const s = andando ? Math.sin(p.t * 9) * 0.65 : 0;
  p.pe1.rotation.x = sent ? -1.45 : s; p.pe2.rotation.x = sent ? -1.45 : -s;
  p.caneca.visible = p.estado === 'cafe' && !andando;
  if (p.estado === 'trab' && sent) { const k = Math.sin(p.t * 16) * 0.13; p.br1.rotation.x = -1.2 + k; p.br2.rotation.x = -1.2 - k; p.cab.rotation.x = 0.1; p.cab.rotation.y = Math.sin(p.t * 0.7) * 0.08; }
  else if (falando && !andando) { p.br1.rotation.x = -0.45 + Math.sin(p.t * 5) * 0.35; p.br2.rotation.x = p.caneca.visible ? -1.3 : 0; p.cab.rotation.x = 0; p.cab.rotation.y = Math.sin(p.t * 3) * 0.15; }
  else { p.br1.rotation.x = -s; p.br2.rotation.x = p.caneca.visible ? -1.3 + Math.sin(p.t * 1.4) * 0.12 : s; p.cab.rotation.x = 0; p.cab.rotation.y = 0; }
  // comemora quando termina (braços para cima e pulinho) ou coça a cabeça quando dá erro
  if (p.anim && relogio < p.anim.ate && !andando) {
    if (p.anim.tipo === 'festa') { const k = Math.abs(Math.sin(p.t * 9)); p.br1.rotation.x = p.br2.rotation.x = -2.8 + k * 0.3; p.br1.rotation.z = -0.25; p.br2.rotation.z = 0.25; if (!sent) p.corpo.position.y = k * 0.22; }
    else { p.br2.rotation.x = -2.6; p.br2.rotation.z = 0.5 + Math.sin(p.t * 14) * 0.12; p.br1.rotation.x = 0; p.cab.rotation.z = 0.18; p.cab.rotation.y = 0; }
  } else if (p.anim) { p.anim = null; p.br1.rotation.z = p.br2.rotation.z = 0; p.cab.rotation.z = 0; }
  p.raiz.position.copy(p.pos);
  let dr = p.rumo - p.raiz.rotation.y; dr = Math.atan2(Math.sin(dr), Math.cos(dr)); p.raiz.rotation.y += dr * Math.min(1, dt * 9);
  pintaTela(p);
  // barrinha de progresso embaixo do nome enquanto trabalha
  const trabalhando = p.estado === 'trab' && sent && !!p.tarefa;
  if (p.barra.classList.contains('on') !== trabalhando) p.barra.classList.toggle('on', trabalhando);
  if (trabalhando) { const i = p.barra.firstChild; if (p.progresso != null) { i.style.width = Math.round(p.progresso * 100) + '%'; i.style.marginLeft = '0'; } else { const f = (relogio * 0.6) % 1; i.style.width = '35%'; i.style.marginLeft = Math.round(f * 100 - 35) + '%'; } }
  v3.set(p.pos.x, (sent ? 2.75 : 3.3), p.pos.z).project(cam);
  p.sx = (v3.x + 1) / 2 * W(); p.sy = (1 - v3.y) / 2 * H();
  p.rot.style.left = p.sx + 'px'; p.rot.style.top = Math.max(84, p.sy) + 'px'; // balão não some atrás do topo
  p.rot.style.zIndex = Math.round(1000 + p.pos.z * 10 + p.pos.x);
}
// escolhe quais balões aparecem: os mais importantes primeiro, sem um cobrir o outro
function baloes() {
  const vivos = EQ.filter((p) => p.fala && relogio < p.fala.ate).sort((a, b) => b.fala.prio - a.fala.prio || b.fala.ini - a.fala.ini);
  const usados = [];
  for (const p of EQ) p.mostrar = false;
  for (const p of vivos) { const w = Math.min(220, p.fala.texto.length * 7 + 26), r = { x1: p.sx - w / 2, x2: p.sx + w / 2, y1: p.sy - 62, y2: p.sy - 20 };
    if (usados.some((u) => r.x1 < u.x2 && r.x2 > u.x1 && r.y1 < u.y2 && r.y2 > u.y1)) continue; usados.push(r); p.mostrar = true; }
  for (const p of EQ) p.bal.style.opacity = p.mostrar ? 1 : 0;
}

// câmera vai devagar até a pessoa clicada (e acompanha se ela andar)
const verTudo = document.createElement('button'); verTudo.className = 'escr-vertudo'; verTudo.textContent = '↺ Ver o escritório todo'; verTudo.hidden = true; palco.appendChild(verTudo);
function focar(p) { segue = p; zoomAlvo = p ? 5.6 : 8.6; if (!p) olharAlvo.copy(OLHAR0); verTudo.hidden = !p; marcaLugar(p ? null : 'mesas'); }
// botões para ir direto a cada lugar do escritório
const LUGARES = [['mesas', '💻 Mesas', -4.6, -3.4, 8.6], ['reuniao', '🤝 Reunião', 9, -4, 7.5], ['cafe', '☕ Café', -10, 6, 6.8], ['descanso', '🛋️ Descanso', 5, 6, 7.5], ['tudo', '🗺️ Tudo', 0, -0.6, 12.6]];
const barraL = document.createElement('div'); barraL.className = 'escr-lugares';
barraL.innerHTML = LUGARES.map(([k, l]) => `<button data-lugar="${k}">${l}</button>`).join('') + '<span class="escr-dica">Arraste para andar · Ctrl + roda aproxima</span>';
palco.appendChild(barraL);
function marcaLugar(k) { barraL.querySelectorAll('[data-lugar]').forEach((b) => b.classList.toggle('on', b.dataset.lugar === k)); }
function irPara(k) { const L = LUGARES.find((x) => x[0] === k); if (!L) return; segue = null; verTudo.hidden = true; olharAlvo.set(L[2], 0, L[3]); zoomAlvo = L[4]; marcaLugar(k); }
barraL.addEventListener('pointerdown', (e) => e.stopPropagation());
barraL.querySelectorAll('[data-lugar]').forEach((b) => b.addEventListener('click', () => irPara(b.dataset.lugar)));
marcaLugar('mesas');
// botão de luz: automático → sempre claro → sempre escuro
const LUZ = { auto: '🌗 Automático', claro: '☀️ Claro', escuro: '🌙 Escuro' };
const btLuz = document.createElement('button'); btLuz.className = 'escr-luz';
const pintaBtLuz = () => { const m = localStorage.getItem('escrLuz') || 'auto'; btLuz.textContent = LUZ[m] || LUZ.auto; btLuz.title = m === 'auto' ? 'Fica escuro à noite (depois das 19h) ou com o tema escuro. Clique para trocar.' : 'Clique para trocar'; };
btLuz.addEventListener('pointerdown', (e) => e.stopPropagation());
btLuz.addEventListener('click', () => { const ks = Object.keys(LUZ); const m = localStorage.getItem('escrLuz') || 'auto'; localStorage.setItem('escrLuz', ks[(ks.indexOf(m) + 1) % ks.length]); pintaBtLuz(); perAtual = ''; luzDoDia(); });
pintaBtLuz(); palco.appendChild(btLuz);
verTudo.addEventListener('pointerdown', (e) => e.stopPropagation()); verTudo.addEventListener('click', () => focar(null));
function movCamera(dt) {
  if (segue) olharAlvo.set(segue.pos.x, 1.2, segue.pos.z);
  const k = Math.min(1, dt * 3.5); let mudou = false;
  if (olhar.distanceTo(olharAlvo) > 0.01) { olhar.lerp(olharAlvo, k); mudou = true; }
  if (zoomAlvo != null) { if (Math.abs(zoom - zoomAlvo) > 0.01) { zoom += (zoomAlvo - zoom) * k; mudou = true; } else zoomAlvo = null; }
  if (mudou) camAjusta();
}
// só desenha quando a tela do Escritório está à vista
const vivo = () => palco.isConnected && palco.offsetParent !== null && !document.hidden;
let parado = false, ult = performance.now(), larg = 0, alt = 0, luzT = 0;
function anima(agora) {
  if (parado) return;
  const dt = Math.min(0.3, (agora - ult) / 1000); ult = agora;
  if (vivo()) {
    if (W() !== larg || H() !== alt) { larg = W(); alt = H(); renderer.setSize(larg, alt); camAjusta(); }
    relogio += dt; EQ.forEach((p) => passo(p, dt)); baloes(); acertaRelogio(); animaVapor();
    if ((luzT -= dt) <= 0) { luzT = 20; luzDoDia(); }
    movCamera(dt); renderer.render(cena, cam);
    requestAnimationFrame(anima);
  } else setTimeout(() => { ult = performance.now(); requestAnimationFrame(anima); }, 600); // escondida: quase não gasta nada
}
// todos começam na mesa; o primeiro estado manda cada um para o lugar certo
EQ.forEach((p) => { const [x, z] = MESAS[p.n]; p.pos.set(x, 0, z); p.rumo = 0; p.pose = 'sentado'; p.estado = 'trab'; p.raiz.rotation.y = 0; });
tags(); requestAnimationFrame(anima);
// girar, aproximar e clicar numa pessoa
let arr = null; const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
palco.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, g: giro, mov: 0, gira: e.button === 2 || e.shiftKey }; palco.style.cursor = 'grabbing'; });
palco.addEventListener('contextmenu', (e) => e.preventDefault());
const solta = (e) => {
  if (arr && arr.mov < 4) { const r = palco.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mp, cam);
    const hit = ray.intersectObjects(EQ.filter((p) => !p.oculto).map((p) => p.raiz), true)[0]; if (hit) { const p = hit.object.userData.dono; focar(p); onPessoa?.(p.n); } else if (segue) focar(null); }
  arr = null; palco.style.cursor = 'grab'; };
const move = (e) => {
  if (!arr) return; arr.mov += Math.abs(e.movementX) + Math.abs(e.movementY);
  if (arr.gira) { giro = arr.g - (e.clientX - arr.x) * 0.008; camAjusta(); return; }
  if (arr.mov < 4) return; // ainda pode ser um clique
  if (segue) { segue = null; verTudo.hidden = true; }
  zoomAlvo = null; marcaLugar(null);
  const u = (2 * zoom) / H(); const dx = e.movementX * u, dy = e.movementY * u * 1.64;
  const s = Math.sin(giro), c = Math.cos(giro);
  olhar.x = Math.max(-16, Math.min(16, olhar.x - c * dx - s * dy));
  olhar.z = Math.max(-11, Math.min(11, olhar.z + s * dx - c * dy));
  olharAlvo.copy(olhar); camAjusta();
};
addEventListener('pointerup', solta); addEventListener('pointermove', move);
palco.addEventListener('wheel', (e) => { if (!e.ctrlKey) return; e.preventDefault(); zoomAlvo = null; zoom = Math.min(20, Math.max(5, zoom * (e.deltaY > 0 ? 1.1 : 0.9))); camAjusta(); }, { passive: false });
return { atualizar, parar() { parado = true; clearInterval(relogioPapo); removeEventListener('pointerup', solta); removeEventListener('pointermove', move); renderer.dispose(); } };
}
return {
  // monta uma vez (o palco é guardado e reaproveitado quando a tela é redesenhada)
  montar(palco, onPessoa, look) { if (!api) api = criar(palco, onPessoa, look); return api; },
  atualizar(st) { api?.atualizar(st); },
};
})();
