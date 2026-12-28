/* Os mapas do Guerra de Tinta, sem tonel nem pula-pula e com o meio livre para o jogo.
   postes: [x, z, giro], acesos no modo noite. campo: centro da brincadeira. tira: peças que saem do caminho. muda: peças que trocam de lugar. */
import rua from './rua-27.js';
import sitio from './sitio-do-netto.js';
import diamante from './diamante-azul.js';
const prepara = (m, { campo, tira = [], muda = {}, frase, postes }) => ({
  ...m, frase, campo, bases: [[campo.x - 8.4, campo.z], [campo.x + 8.4, campo.z]],
  pecas: m.pecas.filter(([n, x, z]) => n !== 'tonel' && n !== 'pulaPula' && !tira.includes(`${n} ${x} ${z}`)).map(p => { const novo = muda[`${p[0]} ${p[1]} ${p[2]}`]; return novo ? [p[0], ...novo, ...p.slice(3)] : p; }).concat(postes.map(([x, z, giro]) => ['poste', x, z, giro, {}]))
});
export const MAPAS = [
  prepara(rua, { campo: { x: 0, z: 0 }, tira: ['carrinho -8.6 2.8'], muda: { 'fusca 13.4 2.8': [15.6, 2.9] }, postes: [[-11.8, 4.9, 180], [11.8, -4.9, 0], [3.4, 4.9, 180], [-3.4, -4.9, 0], [-22, 4.9, 180], [21, -4.9, 0], [-31, -4.9, 0], [30.6, 4.9, 180]], frase: 'No meio da rua, com carro, muro e telhado para a bola bater.' }),
  prepara(sitio, { campo: { x: 0, z: 1 }, tira: ['banco 2.6 -3.6'], muda: { 'poco 8 1.6': [14.5, 5.6], 'cerca 17 1.4': [19, 1.4] }, postes: [[-10.8, -4.6, 0], [9.8, -4.4, 0], [-5.6, 7.9, 180], [6.4, 7.6, 180]], frase: 'Terreiro aberto: rebatida forte vai longe, até o milharal.' }),
  diamante
];
