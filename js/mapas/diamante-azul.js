/* Estádio de beisebol, em tamanho de brincadeira: uma garrafa fica na base principal, a outra na segunda base e o X no montinho.
   O desenho está em ../estadio.js. cores e uniforme: neste mapa os times jogam sempre de branco e azul. */
export default {
  id: 'estadio', nome: 'Estádio Diamante Azul', frase: 'Arquibancada cheia, telão e uniforme de beisebol. Mande por cima do muro!',
  tamanho: [56, 46], campo: { x: 0, z: 0 }, bases: [[-8.4, 0], [8.4, 0]], fundo: 'estadio', chao: [], pecas: [],
  cores: ['Branco e azul', '#f6f9ff', '#1d4fc4'], uniforme: true,
  ceu: {
    inicio: { alto: '#2f7fd6', baixo: '#cfe6f7', sol: '#fff3da', forca: 2.5, ambiente: 1.3 },
    fim:    { alto: '#1d2f6e', baixo: '#ff9a6a', sol: '#ffa066', forca: 1.1, ambiente: 1 }
  }
};
