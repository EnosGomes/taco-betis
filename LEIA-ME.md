# Taco Betis

O taco de rua em 3D, 2 contra 2, para 1 a 4 pessoas no mesmo aparelho ou em salas online.

## Colocar no GitHub Pages

1. Crie um repositório público chamado `taco-betis`.
2. Em **Add file > Upload files**, arraste tudo que está dentro deste zip: `index.html`, `controle.html` e as pastas `css`, `fontes` e `js`. O `index.html` precisa ficar na raiz.
3. Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. Salve.
4. Em alguns minutos o jogo abre em `https://SEU-USUARIO.github.io/taco-betis/`.

Depois, troque o `link` do Taco Betis no arquivo `js/jogos.js` do Tito Games por esse endereço.

## Online e celular como controle

- Só funcionam no site publicado, com endereço `https`. Na prévia do Claude a conexão entre aparelhos é bloqueada.
- Os aparelhos se ligam direto um no outro (biblioteca PeerJS, em `js/lib`). O servidor gratuito do PeerJS só apresenta os dois lados, e nada fica guardado nele.
- Algumas redes não deixam, principalmente 4G e Wi-Fi de escola ou empresa. No mesmo Wi-Fi costuma funcionar.
- Quem cria a sala precisa ficar com o jogo aberto: é o aparelho dele que comanda a partida.
- Se você já tinha publicado a versão antiga, envie todos os arquivos de novo por cima.

## Controle do Wii

- Em Controles, escolha "Controle do Wii". Só aparece no Chrome ou Edge de computador, no site publicado (`https`) ou em `localhost`.
- Precisa ser o Wii Remote Plus ou ter a peça MotionPlus. Liga pela DolphinBar no modo 4 ou por Bluetooth.
- Em Controle do Wii, no menu inicial, dá para testar os botões, ver o movimento e calibrar a mira para a sua TV.
- Balance para bater ou arremessar, aponte para a bola para pegar e segure A para correr sozinho. No Ubuntu, falta liberar o acesso uma vez: o comando aparece na tela.

## Bom saber

- Não precisa instalar nem compilar nada. Só não abre com dois cliques no `index.html`: precisa estar em um site. Para testar no computador, rode `python3 -m http.server` na pasta e abra `http://localhost:8000`.
- A biblioteca 3D (three.js) vem da internet, do jsDelivr.
- Fora do Claude, moedas e compras ficam guardadas só no navegador de cada pessoa.

## Onde mexer

- `js/regras.js`: pontos, distâncias, velocidade e dificuldade dos bots
- `js/itens.js`: tacos, bolas, garrafas, acessórios e preços
- `js/roupas.js` e `js/boneco.js`: roupas e personagens
- `js/regras.js`, `LINHA` e `PEGA`: a distância da linha do arremesso e o alcance da mão ao agarrar
- `js/wii.js` e `js/wii-teste.js`: controle do Wii e a tela de teste. Não dependem do jogo; em `js/regras.js`, `ADIANTA` acerta o tempo do balanço
- `js/rede.js`: salas e conexão; `controle.html`: o controle do celular
- `css/telas.css`: menus, modo escuro e tela de carregando
- `js/mapas/`: Rua 27, Sítio do Netto e Estádio Diamante Azul
- `js/estadio.js`: o estádio de beisebol (campo, arquibancada, torcida, telão, fogos) e o uniforme branco e azul, que só aparece nele
