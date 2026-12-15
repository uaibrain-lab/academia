#!/usr/bin/env node
// Valida o ficha.json antes de você fazer commit:  node validate.js
const fs = require('fs');
const path = require('path');
const file = process.argv[2] || path.join(__dirname, 'ficha.json');
const errs = [];
const err = m => errs.push(m);
let d;
try { d = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { console.error('JSON inválido:', e.message); process.exit(1); }

const isObj = v => v && typeof v === 'object' && !Array.isArray(v);
if (!Number.isInteger(d.versao)) err('"versao" deve ser um número inteiro (aumente a cada mudança).');
for (const k of ['ex', 'plans', 'phases', 'short', 'nutricao']) if (!isObj(d[k])) err(`"${k}" deve ser um objeto.`);
if (!Array.isArray(d.guias)) err('"guias" deve ser uma lista.');

if (isObj(d.ex)) for (const [id, e] of Object.entries(d.ex)) {
  if (typeof e.n !== 'string' || !e.n) err(`ex.${id}: falta "n" (nome).`);
  if (!Array.isArray(e.c) || !e.c.every(s => typeof s === 'string')) err(`ex.${id}: "c" deve ser lista de textos.`);
  if (typeof e.q !== 'string') err(`ex.${id}: falta "q" (busca do YouTube).`);
  if (typeof e.inc !== 'number') err(`ex.${id}: "inc" (incremento de carga em kg) deve ser número.`);
  if (e.yt !== undefined && !/^[\w-]{11}$/.test(e.yt)) err(`ex.${id}: "yt" deve ter 11 caracteres (ID do vídeo).`);
  if (e.img !== undefined && !/^https?:\/\//.test(e.img)) err(`ex.${id}: "img" deve ser uma URL http(s).`);
}
if (isObj(d.plans)) for (const [pk, plan] of Object.entries(d.plans)) for (const [wid, w] of Object.entries(plan)) {
  if (!w.name || !w.focus) err(`plans.${pk}.${wid}: falta "name" ou "focus".`);
  if (!Array.isArray(w.items) || !w.items.length) { err(`plans.${pk}.${wid}: "items" vazio.`); continue; }
  w.items.forEach((it, i) => {
    const at = `plans.${pk}.${wid}.items[${i}]`;
    if (!isObj(d.ex) || !d.ex[it[0]]) err(`${at}: exercício "${it[0]}" não existe em "ex".`);
    if (!Number.isInteger(it[1]) || it[1] < 1) err(`${at}: séries deve ser inteiro ≥ 1.`);
    if (typeof it[2] !== 'string') err(`${at}: repetições deve ser texto (ex.: "8–12").`);
    if (!Number.isInteger(it[3]) || it[3] < 0) err(`${at}: descanso (segundos) deve ser inteiro.`);
    if (it[4] !== undefined && typeof it[4] !== 'string') err(`${at}: observação deve ser texto.`);
  });
  if (isObj(d.short) && !d.short[wid]) err(`short.${wid}: falta o rótulo curto do treino "${wid}".`);
}
if (isObj(d.phases)) for (const [k, p] of Object.entries(d.phases)) {
  if (!isObj(d.plans) || !d.plans[p.plan]) err(`phases.${k}: plano "${p.plan}" não existe em "plans".`);
  if (typeof p.label !== 'string' || typeof p.desc !== 'string' || typeof p.rir !== 'string') err(`phases.${k}: faltam "label", "desc" ou "rir".`);
  if (!Number.isInteger(p.cap) || p.cap < 0) err(`phases.${k}: "cap" deve ser inteiro (0 = sem limite de séries).`);
  if (!isObj(p.days)) err(`phases.${k}: "days" deve ser objeto (0=Dom ... 6=Sáb).`);
  else for (const [dw, wid] of Object.entries(p.days)) {
    if (!/^[0-6]$/.test(dw)) err(`phases.${k}.days: dia "${dw}" inválido (use 0 a 6).`);
    if (isObj(d.plans) && d.plans[p.plan] && !d.plans[p.plan][wid]) err(`phases.${k}.days.${dw}: treino "${wid}" não existe no plano "${p.plan}".`);
  }
}
if (isObj(d.nutricao)) for (const k of ['kcal', 'prot', 'gord', 'carb']) if (typeof d.nutricao[k] !== 'number') err(`nutricao.${k} deve ser número.`);
if (Array.isArray(d.guias)) d.guias.forEach((g, i) => { if (!g.titulo || !Array.isArray(g.itens)) err(`guias[${i}]: precisa de "titulo" e "itens".`); });

if (errs.length) { console.error('Problemas encontrados:\n- ' + errs.join('\n- ')); process.exit(1); }
console.log(`ficha.json OK · versão ${d.versao} · ${Object.keys(d.ex).length} exercícios · ${Object.keys(d.phases).length} fases`);
