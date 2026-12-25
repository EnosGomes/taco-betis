/* COMO LER UM MAPA
   As medidas são em metros. O centro é 0,0. x vai para a direita, z vem para baixo.
   pecas: [nome, x, z, giro em graus, opções]. Os nomes existem em ../pecas.js e em ../arena.js.
   bases: onde cada equipe nasce.
   chao:  [tipo, x, z, largura, fundo] pintados em ordem, um por cima do outro.
   ceu:   cores no começo e no fim da partida (a noite vai caindo).

   O bairro: a Rua 27 corta o mapa de ponta a ponta e cruza a Travessa no meio. Atrás das casas da rua
   passam dois becos, com mais casas, um campinho e o terreno da mangueira. */
const casa = (x, z, giro, w, cor, faixa, telhado) => ['casa', x, z, giro, { w, d: 6.6, cor, faixa, telhado }];
export default {
  id: 'rua', nome: 'Rua 27',
  frase: 'Um bairro inteiro: rua, travessa, becos e telhados para planar.',
  tamanho: [84, 56], fundo: 'cidade', corChao: '#b98a5c',
  bases: [[-38.8, -0.6], [38.8, -0.6]],
  placa: ['VENDA DO SEU ZÉ', 'gelinho · bila · tinta fiado não', 10, 3.72, 6.5, Math.PI, 6.4],
  ceu: {
    inicio: { alto: '#4f9bd6', baixo: '#ffd08a', sol: '#ffd9a0', forca: 2.5, ambiente: 1.25 },
    fim:    { alto: '#1d2358', baixo: '#e0605a', sol: '#ff7a58', forca: 0.9, ambiente: 0.95 }
  },
  chao: [
    ['grama', -24, 22, 30, 11], ['grama', 28, 22, 26, 11], ['grama', 24, -22, 34, 11], ['grama', -26, -22, 30, 11],
    ['terra', 0, 16.4, 84, 3.2], ['terra', 0, -16.4, 84, 3.2], ['terra', 30, 22.4, 14, 8],
    ['calcada', 0, 5.2, 84, 2.4], ['calcada', 0, -5.2, 84, 2.4],
    ['rua', 0, 0, 84, 8], ['calcada', -4.1, 17, 1.2, 21.4], ['calcada', 4.1, 17, 1.2, 21.4], ['calcada', -4.1, -17, 1.2, 21.4], ['calcada', 4.1, -17, 1.2, 21.4],
    ['calcada', 0, 17, 7, 22], ['calcada', 0, -17, 7, 22],
    ['amarelinha', -12, 0.4, 5.6, 1.6], ['amarelinha', 0, 20, 5.6, 1.6]
  ],
  pecas: [
    // Rua 27, lado de baixo (frente virada para a rua)
    casa(-34, 10, 180, 8, '#3f9fb5', '#f4e3c1'), casa(-23.6, 10, 180, 8, '#f0b63c', '#c4452f', true), casa(-12.4, 10, 180, 9, '#e8788a', '#fff1da'),
    ['venda', 10, 10, 180, { w: 8, d: 6.6 }], casa(20.6, 10, 180, 9, '#8fbf6a', '#fff1da', true), casa(32, 10, 180, 8, '#b48ad6', '#fff1da'),
    // Rua 27, lado de cima
    casa(-33.4, -10, 0, 9, '#e06a3a', '#fff1da', true), casa(-22.2, -10, 0, 8, '#f3ead6', '#2f6fae'), casa(-11.6, -10, 0, 8, '#6fb7a4', '#fff1da', true),
    casa(11.4, -10, 0, 8, '#7d8fd0', '#ffe08a'), casa(22.4, -10, 0, 9, '#f2a28a', '#7a3b4e', true), casa(33.4, -10, 0, 8, '#e9c15a', '#8a4a2f'),
    // becos: segunda fila de casas
    casa(-31, 22.4, 180, 9, '#d8795a', '#ffe8c4'), casa(-14, 22.4, 180, 8, '#5f9fd0', '#fff1da', true), casa(13, 22.4, 180, 8, '#f0c9d0', '#a83a5a'),
    casa(-15, -22.4, 0, 8, '#c9d66a', '#4f7a2f'), casa(14.6, -22.4, 0, 9, '#ef8f4a', '#fff1da', true), casa(32, -22.4, 0, 8, '#8ac6c0', '#2f5f6a'),
    // terreno da mangueira, em cima à esquerda, e quintais
    ['mangueira', -28, -22, 0, {}], ['monteAreia', -34.6, -20.4, 0, {}], ['tijolos', -22.6, -20, 90, {}], ['goiabeira', 23.6, -23, 0, {}], ['goiabeira', -22.6, 23.4, 0, {}],
    // pula-pulas: jogam a criança no telhado
    ['pulaPula', -29, 15.4, 0, {}], ['pulaPula', -17.8, 15, 0, {}], ['pulaPula', 15.4, 15.6, 0, {}], ['pulaPula', 26.6, 15.4, 0, {}],
    ['pulaPula', -27.6, -15.2, 0, {}], ['pulaPula', -16.8, -15.2, 0, {}], ['pulaPula', 16.8, -15.2, 0, {}], ['pulaPula', 28, -15.2, 0, {}],
    ['pulaPula', -7.2, 5.6, 0, {}], ['pulaPula', 7.2, -5.6, 0, {}], ['pulaPula', 0, -24, 0, {}], ['pulaPula', 0, 25, 0, {}],
    // tonéis: onde se enche a mochila
    ['tonel', 0, 0, 0, {}], ['tonel', -20.6, 5.4, 180, {}], ['tonel', 20.6, -5.4, 0, {}], ['tonel', -29, -5.4, 0, {}], ['tonel', 29, 5.4, 180, {}],
    ['tonel', -7.8, 16.4, 0, {}], ['tonel', 7.8, -16.4, 0, {}], ['tonel', -36.4, 16.6, 0, {}], ['tonel', 36.4, -16.6, 0, {}], ['tonel', -36.4, -16.4, 0, {}], ['tonel', 36.4, 16.4, 0, {}],
    // rua
    ['fusca', -27, 2.7, 0, { cor: '#4aa3df' }], ['kombi', 26, -2.6, 0, { cor: '#d9553f' }], ['fusca', 33, 2.8, 180, { cor: '#f2c230' }], ['fusca', 13.4, 2.8, 0, { cor: '#6abf69' }], ['kombi', -16, -2.6, 180, { cor: '#4b8fc9' }], ['fusca', -34.6, -2.8, 180, { cor: '#e8e2d2' }],
    ['carrinho', -8.6, 2.8, 20, {}], ['carrinho', 18.4, 2.4, -14, {}],
    ['orelhao', -28.6, 5.4, 180, {}], ['orelhao', 15.4, 5.4, 180, {}], ['orelhao', 27.6, -5.4, 0, {}], ['orelhao', -17.2, -5.4, 0, {}], ['banco', -6, -5.6, 180, {}], ['banco', 6, 5.8, 0, {}], ['banco', -15, 5.6, 0, {}],
    ['caixotes', 13.4, 6.1, 0, {}], ['tambor', 17, -5.8, 0, {}], ['tambor', -38, 5.4, 0, {}], ['tambor', 38, -5.4, 0, {}], ['tambor', 25.6, 5.8, 0, {}],
    ['postinho', -36, 4.6, 0, {}], ['postinho', 36, 4.6, 0, {}], ['postinho', -24, -4.6, 0, {}], ['postinho', 8.4, 4.6, 0, {}], ['postinho', 24.4, -4.6, 0, {}],
    ['bandeirinhas', -22, 0, 0, { vao: 12 }], ['bandeirinhas', -9.6, 0, 0, { vao: 12 }], ['bandeirinhas', 9.6, 0, 0, { vao: 12 }], ['bandeirinhas', 22, 0, 0, { vao: 12 }],
    // travessa
    ['caixotes', -2.6, 11, 10, {}], ['tijolos', 2.4, 14.4, 0, {}], ['tambor', 2.6, -11, 0, {}], ['caixotes', -2.4, -14.6, -8, {}], ['manilha', 1.8, -20, 70, {}],
    // campinho e quintais de baixo
    ['manilha', 36.6, 24.6, 90, {}], ['tijolos', 24.4, 20.2, 0, {}], ['caixotes', 30, 22.6, 30, {}], ['moita', 38.6, 20.6, 0, {}], ['moita', 24, 25.6, 0, {}], ['varal', 19.4, 24.8, 90, {}],
    ['varal', -6.8, 23, 90, {}], ['caixaDagua', -38.4, 24.6, 0, {}], ['moita', -37.6, 20.6, 0, {}], ['moita', 7, 25, 0, {}], ['muro', -18.8, 22, 90, { w: 5, cor: '#d8b48a' }], ['moita', -24.8, 26, 0, {}], ['tijolos', -9, 25.8, 0, {}],
    // degraus para alcançar os telhados
    ['tambor', -36.4, 14, 0, {}], ['tijolos', -11, 14.2, 0, {}], ['tijolos', 20, 14.2, 0, {}], ['caixotes', 33.6, 14.4, 0, {}],
    ['tambor', 22.6, -14, 0, {}], ['caixotes', -33.6, -14.2, 0, {}], ['tijolos', -11, -14.2, 0, {}], ['tambor', 35.6, -14.2, 0, {}],
    // quintais de cima
    ['galinheiro', 5.8, -23.8, 0, {}], ['varal', 22.6, -18.8, 0, {}], ['caixaDagua', 38, -24.4, 0, {}], ['moita', 26.6, -25.8, 0, {}], ['moita', 20.2, -26, 0, {}],
    ['muro', -9, -22.4, 90, { w: 5, cor: '#cf9a86' }], ['moita', -7, -25.6, 0, {}], ['moita', -37.8, -25, 0, {}], ['varal', -21.4, -25.4, 0, {}], ['muro', 27, -21.6, 90, { w: 4.5, cor: '#b9c0a4' }]
  ]
};
