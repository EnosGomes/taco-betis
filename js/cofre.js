/* COFRE: moedas e compras. Guarda o total ganho e a lista do que foi comprado; o saldo é a diferença.
   Fica no navegador e, quando a página roda no Claude, também na conta de quem joga. */
import { ABAS, item, slotDe } from './itens.js';
const LUGAR = 'taco-betis-cofre', PRESENTE = 200;
export const preco = cod => item(cod)?.preco || 0;
/* usa: { nome do personagem: { taco: 't:remo', cabeca: 'r:gorro', ... } } */
export const cofre = { ganho: PRESENTE, tem: [], usa: {}, quando: 0, mudou: () => {} };
const limpo = c => ({ ganho: Number.isFinite(c?.ganho) ? Math.max(PRESENTE, Math.floor(c.ganho)) : PRESENTE, tem: Array.isArray(c?.tem) ? [...new Set(c.tem.filter(i => typeof i === 'string' && preco(i) > 0))] : [], usa: c?.usa && typeof c.usa === 'object' ? c.usa : {}, quando: Number(c?.quando) || 0 });
/* junta duas cópias sem perder nada: o maior ganho e todas as compras; o que está em uso é o mais recente */
function junta(o) { const a = limpo(o), novo = a.quando > cofre.quando; cofre.ganho = Math.max(cofre.ganho, a.ganho); cofre.tem = [...new Set([...cofre.tem, ...a.tem])]; if (novo) { cofre.usa = JSON.parse(JSON.stringify(a.usa)); cofre.quando = a.quando; } }
/* traz as moedas e os ajustes salvos com o nome antigo do jogo, para ninguém perder nada */
try { for (const f of ['', '-cofre']) { const v = localStorage.getItem('garrafao' + f); if (v !== null) { if (localStorage.getItem('taco-betis' + f) === null) localStorage.setItem('taco-betis' + f, v); localStorage.removeItem('garrafao' + f); } } } catch {}
try { junta(JSON.parse(localStorage.getItem(LUGAR) || '{}')); } catch {}
export const saldo = () => cofre.ganho - cofre.tem.reduce((s, i) => s + preco(i), 0), tem = cod => !!item(cod) && (!preco(cod) || cofre.tem.includes(cod));
let doc = null, timer = 0; const copia = () => ({ ganho: cofre.ganho, tem: [...cofre.tem], usa: JSON.parse(JSON.stringify(cofre.usa)), quando: cofre.quando }), sobe = () => { clearTimeout(timer); timer = setTimeout(() => doc?.set(copia()).catch(() => {}), 700); };
function guarda() { cofre.quando = Date.now(); try { localStorage.setItem(LUGAR, JSON.stringify(copia())); } catch {} if (doc) sobe(); }
export const ganha = n => { cofre.ganho += Math.max(0, Math.round(n)); guarda(); };
export const compra = cod => { if (tem(cod) || saldo() < preco(cod)) return false; cofre.tem.push(cod); guarda(); return true; };
/* tudo que o personagem está usando: { taco: 'remo', bola: 'tenis', garrafa: 'pet', cabeca: 'gorro', ... } */
export function usoDe(nome) { const r = {}, v = cofre.usa[nome] || {}; for (const k in ABAS) if (ABAS[k].base) r[ABAS[k].slot] = ABAS[k].base; for (const s in v) if (typeof v[s] === 'string' && tem(v[s]) && slotDe(v[s]) === s) r[s] = v[s].slice(2); return r; }
export const emUso = (nome, cod) => usoDe(nome)[slotDe(cod)] === cod.slice(2);
/* usa o item; se já estava em uso e não é obrigatório (roupa, acessório), tira */
export function usa(nome, cod) { const r = cofre.usa[nome] ||= {}, s = slotDe(cod); if (emUso(nome, cod) && !ABAS[cod[0]].base) delete r[s]; else r[s] = cod; guarda(); }
(async () => { try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]), id = await user?.id?.(); if (!db || !id) return; const d = db.doc(`data/users/${id}/cofre`), s = await d.get(); if (s.metadata?.fromCache && !s.exists) return; const antes = JSON.stringify(copia()); if (s.exists) junta(s.data()); doc = d; try { localStorage.setItem(LUGAR, JSON.stringify(copia())); } catch {} if (!s.exists || JSON.stringify(copia()) !== JSON.stringify(limpo(s.data()))) sobe(); if (JSON.stringify(copia()) !== antes) cofre.mudou(); } catch (e) { console.warn('cofre só neste navegador', e?.message); } })();
