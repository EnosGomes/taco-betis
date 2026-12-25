# Taco Betis

O taco de rua em 3D, 2 contra 2, para 1 a 4 pessoas no mesmo aparelho.

## Colocar no GitHub Pages

1. Crie um repositório público chamado `taco-betis`.
2. Em **Add file > Upload files**, arraste tudo que está dentro deste zip: `index.html` e as pastas `css`, `fontes` e `js`. O `index.html` precisa ficar na raiz.
3. Em **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`. Salve.
4. Em alguns minutos o jogo abre em `https://SEU-USUARIO.github.io/taco-betis/`.

Depois, troque o `link` do Taco Betis no arquivo `js/jogos.js` do Tito Games por esse endereço.

## Bom saber

- Não precisa instalar nem compilar nada. Só não abre com dois cliques no `index.html`: precisa estar em um site. Para testar no computador, rode `python3 -m http.server` na pasta e abra `http://localhost:8000`.
- A biblioteca 3D (three.js) vem da internet, do jsDelivr.
- Fora do Claude, moedas e compras ficam guardadas só no navegador de cada pessoa.

## Onde mexer

- `js/regras.js`: pontos, distâncias, velocidade e dificuldade dos bots
- `js/itens.js`: tacos, bolas, garrafas, acessórios e preços
- `js/roupas.js` e `js/boneco.js`: roupas e personagens
- `js/mapas/`: Rua 27 e Sítio do Netto
