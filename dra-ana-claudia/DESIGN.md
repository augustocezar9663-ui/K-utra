---
name: Dra. Ana Claudia, Harmonização Facial
description: Nude da parede, marrom da gravura e azul royal só onde a clínica age.
colors:
  azul: "#0e3f8c"
  azul-fundo: "#0a2f6b"
  azul-toque: "#08265a"
  azul-claro: "#d5e0f2"
  azul-claro-toque: "#bccdea"
  creme: "#f8f3ef"
  papel: "#fdfaf8"
  nude: "#e9ddd6"
  tinta: "#3a2a20"
  tinta-2: "#6b5446"
  gravura: "#8a6f5c"
  filete: "#cfbfb4"
  filete-nude: "#c4b1a5"
  branco: "#ffffff"
typography:
  display:
    fontFamily: 'Italiana, "Gill Sans Nova", "Optima", serif'
    fontSize: "min(6.1vw, 5.75rem)"
    fontWeight: 400
    lineHeight: 0.98
  headline:
    fontFamily: 'Italiana, "Gill Sans Nova", "Optima", serif'
    fontSize: "min(clamp(2rem, 3.6vw, 3.75rem), 10.5vw)"
    fontWeight: 400
    lineHeight: 1.02
  title:
    fontFamily: 'Italiana, "Gill Sans Nova", "Optima", serif'
    fontSize: "min(clamp(1.75rem, 2.9vw, 2.5rem), 9.2vw)"
    fontWeight: 400
    lineHeight: 1.08
  lead:
    fontFamily: 'Commissioner, "Segoe UI", system-ui, sans-serif'
    fontSize: "1.1875rem"
    fontWeight: 400
    lineHeight: 1.55
    fontVariation: '"FLAR" 100'
  body:
    fontFamily: 'Commissioner, "Segoe UI", system-ui, sans-serif'
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
    fontVariation: '"FLAR" 100'
  small:
    fontFamily: 'Commissioner, "Segoe UI", system-ui, sans-serif'
    fontSize: "0.9375rem"
    fontWeight: 400
    fontVariation: '"FLAR" 100'
  label:
    fontFamily: 'Commissioner, "Segoe UI", system-ui, sans-serif'
    fontSize: "0.8125rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "0.08em"
    fontVariation: '"FLAR" 100'
rounded:
  none: "0"
spacing:
  borda: "max(clamp(1.25rem, 6.9vw, 6.25rem), 50vw - 50rem, env(safe-area-inset-left), env(safe-area-inset-right))"
  respiro: "clamp(4.5rem, 10vw, 9rem)"
components:
  botao:
    backgroundColor: "{colors.azul}"
    textColor: "{colors.branco}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem clamp(1rem, 5vw, 1.75rem)"
    height: "3.5rem"
  botao-hover:
    backgroundColor: "{colors.azul-fundo}"
  botao-active:
    backgroundColor: "{colors.azul-toque}"
  botao-claro:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.azul}"
    typography: "{typography.label}"
    rounded: "{rounded.none}"
    padding: "0.5rem clamp(1rem, 5vw, 1.75rem)"
    height: "3.5rem"
  botao-claro-hover:
    backgroundColor: "{colors.azul-claro}"
  botao-claro-active:
    backgroundColor: "{colors.azul-claro-toque}"
  ligacao:
    textColor: "{colors.azul}"
    typography: "{typography.label}"
    height: "2.75rem"
  ligacao-clara:
    textColor: "{colors.branco}"
  campo-select:
    backgroundColor: "{colors.papel}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.none}"
    padding: "0.5rem 2.25rem 0.5rem 0.875rem"
    height: "3.25rem"
---

# Design System: Dra. Ana Claudia, Harmonização Facial

## Overview

**Creative North Star: "O Rosto Gravado"**

O rosto é a página. Uma gravura em linhas, como a de uma cédula, mostra onde cada tratamento age, e só a área em questão acende no azul da clínica. Tudo em volta fica quieto: parede nude com luz de janela e sombra de folha de buriti, título fino em caixa alta marrom, texto claro e filetes de 1px.

O azul royal vem do lugar real, da fachada e do blazer da Dra. Por isso ele aparece pouco no começo e toma a tela inteira só na seção do endereço, onde ajuda a pessoa a reconhecer o prédio. As superfícies são planas e os cantos são retos. O que separa uma coisa da outra é espaço, troca de fundo e linha fina.

O sistema recusa o padrão da categoria: cartões iguais com ícone de lótus, modelo de banco de imagem e adjetivo de promessa.

**Key Characteristics:**
- Gravura em linhas marrons, com uma única área azul por vez.
- Italiana em caixa alta nos títulos, Commissioner com terminais alargados no texto.
- Fundos lisos em creme e nude, e uma faixa azul de borda a borda no endereço.
- Cantos retos, filetes de 1px, sem cartões.
- Nome, profissão e CRO sempre legíveis.

## Colors

Paleta quente de parede, papel e tinta marrom, cortada por um único azul royal. Só existe a versão clara: `color-scheme: only light` impede que o Android escureça a gravura e o retrato por conta própria.

### Primary
- **Azul da Fachada** (#0e3f8c): botões, links de ação, foco, seleção, sinais de abrir e fechar, título e área do tratamento ativo, fundo da faixa do endereço.
- **Azul de Fundo** (#0a2f6b) e **Azul de Toque** (#08265a): botão azul com o ponteiro em cima e pressionado.
- **Azul Claro** (#d5e0f2): horário sobre a faixa azul e botão branco com o ponteiro em cima. **Azul Claro de Toque** (#bccdea): botão branco pressionado.

### Neutral
- **Creme** (#f8f3ef): fundo da página, do menu e da barra fixa.
- **Nude da Parede** (#e9ddd6): painel do retrato, seção da avaliação e tira de fatos.
- **Papel** (#fdfaf8): só o fundo do campo de formulário.
- **Tinta** (#3a2a20): títulos e texto. **Tinta Leve** (#6b5446): textos do rodapé.
- **Marrom da Gravura** (#8a6f5c): linhas da gravura, ícones da tira de fatos, borda do campo e filete sob o título principal.
- **Filete** (#cfbfb4) sobre creme e **Filete no Nude** (#c4b1a5) sobre nude: divisórias de 1px.
- **Branco** (#ffffff): texto sobre azul, selo e botão claro.

### Named Rules
**The Azul que Age Rule.** Azul royal só em ação, na área ativa e na seção do endereço. Se uma peça azul não faz nada, não mostra onde o tratamento age e não ajuda a achar o prédio, ela volta para o marrom.

**The Gravura Não É Texto Rule.** O marrom da gravura desenha linha, ícone e borda, nunca texto: sobre o creme o contraste é de 4,23:1, abaixo dos 4,5:1 pedidos para letra pequena. Texto secundário usa a tinta leve (6,39:1 sobre creme).

**The Mesma Cor em Dois Lugares Rule.** O canvas lê `--gravura` e `--azul` do `:root`, mas `img/rosto.svg`, `img/espelho.svg`, a seta do campo, o degradê do mapa, a sombra do menu, o `theme-color`, `favicon.svg` e `icone-180.png` têm a cor escrita à mão. Quem muda um token muda também a cópia.

## Typography

**Display Font:** Italiana (com "Gill Sans Nova", Optima, serif)
**Body Font:** Commissioner variável (com "Segoe UI", system-ui, sans-serif)

A Italiana é fina e de alto contraste, sempre em caixa alta e peso 400. A Commissioner usa o eixo "FLAR" em 100, que alarga os terminais e aproxima o texto do título. As duas fontes ficam na pasta `fonts/`.

### Hierarchy
- **Display** (400, `min(clamp(2.25rem, 11.4vw, 5.5rem), 15vw)` no celular e `min(6.1vw, 5.75rem)` a partir de 73.75em, linha 0.98): só o `h1`, seguido por um filete de 3rem por 1px.
- **Headline** (400, `min(clamp(2rem, 3.6vw, 3.75rem), 10.5vw)`, linha 1.02): títulos de seção. Entre 20em e 389px usa 8.3vw; entre 40em e 61.99em, `clamp(2.75rem, 5.8vw, 3.25rem)`. O título da faixa azul é maior: `min(clamp(2.5rem, 11.4vw, 4.25rem), 15vw)` e, a partir de 62em, `min(5.2vw, 5rem)`.
- **Title** (400, `min(clamp(1.75rem, 2.9vw, 2.5rem), 9.2vw)`, linha 1.08): nome de cada tratamento, em Italiana. Fixo em 2.125rem entre 40em e 61.99em.
- **Lead** (400, 1.1875rem, linha 1.55, até 32em): abertura da avaliação e endereço.
- **Body** (400, 1.0625rem, linha 1.6, entre 30em e 38em conforme o bloco): texto corrido.
- **Small** (400 ou 600, 0.9375rem): rótulo do campo, nota do Google, termos das fichas, fatos e rodapé.
- **Label** (600, 0.8125rem, espaço 0.08em, caixa alta): botões, links de ação e menu. No menu largo o peso é 500.

### Named Rules
**The Alargado Rule.** O atalho `font:` zera o eixo variável. Todo seletor de texto que usa `font:` com a Commissioner precisa repetir `font-variation-settings: inherit`.

**The Título Sem Etiqueta Rule.** O título da seção abre a seção. Nenhuma palavrinha em caixa alta, número ou selo vai acima dele.

## Layout

Seções de borda a borda, com o conteúdo alinhado por `--borda`: de 1.25rem a 6.25rem nas laterais, crescendo depois disso para o conteúdo não passar de 100rem, e respeitando a área segura do aparelho. O ritmo vertical entre seções é `--respiro`, de 4.5rem a 9rem.

No celular é uma coluna: retrato, texto e ação, nessa ordem. O rosto gravado fica preso no alto (42svh, mínimo de 15rem) enquanto os textos passam por baixo. No computador o rosto fica preso à esquerda, com `minmax(0, 1.16fr) minmax(0, 1fr)`, e as seções de avaliação e dúvidas usam 5fr para 7fr. O espaço entre colunas é `clamp(2rem, 5vw, 5rem)`.

As quebras são em `em`, para acompanhar a letra ampliada pelo navegador:
- **40em:** o retrato encosta à direita, listas em duas colunas, a barra fixa sai e o botão "Agendar" entra no cabeçalho.
- **48em a 73.74em:** texto da abertura e formulário lado a lado, abaixo da foto.
- **62em:** os quatro links tomam o lugar da palavra "Menu" e as seções passam a duas colunas.
- **73.75em:** texto sobre a parede ao lado do retrato, e notas ligadas às áreas do rosto.
- **Altura até 30em, abaixo de 62em:** celular deitado, sem rosto preso e sem selo.
- **Altura até 43em, a partir de 73.75em:** abertura mais baixa, para o botão caber na primeira tela.

A única exceção em pixels é o limite de 389px, que ajusta o `h2` em celular estreito e, com a letra ampliada, deixa valer o tamanho geral.

### Named Rules
**The CRO à Vista Rule.** "Cirurgiã-dentista, CRO-RR 1371" aparece como texto corrido no parágrafo da abertura, em qualquer tela. O selo repete a informação e pode sumir; o parágrafo não.

## Elevation & Depth

Superfícies planas, sem cartões elevados. A profundidade vem da troca de fundo (creme, nude, azul), dos filetes e das imagens: luz de janela na parede, foto que se dissolve no azul por máscara, pescoço da gravura que some no papel.

### Shadow Vocabulary
- **Menu aberto** (`box-shadow: 0 1.5rem 2rem -1.25rem rgb(58 42 32 / .4)`): a única sombra do sistema, para soltar o menu do celular da foto que fica atrás dele.

### Named Rules
**The Papel Plano Rule.** Botão, campo, lista e seção não levam sombra. Só o que abre por cima da página pode ter uma.

## Shapes

Cantos sempre retos (`border-radius: 0`) em botões, campos, faixas e fotos. O círculo fica para o selo, que não tem contorno: são dois arcos de texto, um ponto de cada lado e o monograma AC no centro.

As divisórias têm 1px. A seta de ação tem traço de 1.25 e os ícones da tira de fatos, de 1.5, sem preenchimento. A estrela da nota do Google é o único ícone cheio.

### Named Rules
**The Dois Arcos em Pé Rule.** No selo, "CIRURGIÃ-DENTISTA" faz a curva por cima e "CRO-RR 1371" por baixo, as duas com as letras em pé. O arco de baixo é um traçado próprio, percorrido da esquerda para a direita; juntar tudo num círculo só vira o CRO de cabeça para baixo.

## Components

### Buttons
Blocos retos e firmes, com texto curto e seta.
- **Botão azul:** fundo azul, texto branco, altura mínima de 3.5rem e canto reto. Escurece com o ponteiro em cima e mais um pouco ao pressionar, em .25s. A seta anda .375rem. No cabeçalho tem 2.875rem e na barra fixa, 3.25rem.
- **Botão claro:** fundo branco e texto azul, só sobre a faixa azul.
- **Link de ação:** caixa alta azul, sublinhado de 1px que passa a 2px com o ponteiro em cima, e área de toque de 2.75rem. Sobre a faixa fica branco.
- **Foco:** contorno azul de 2px afastado 4px; branco dentro da faixa.

### Inputs / Fields
Um campo só, claro e largo.
- **Escolha do assunto:** fundo papel, borda de 1px no marrom da gravura, seta azul, altura mínima de 3.25rem e rótulo visível em cima. A borda fica azul com o ponteiro em cima. O assunto escolhido vira a mensagem do WhatsApp.

### Navigation
- **Tela larga:** quatro links em caixa alta, com sublinhado azul que surge com o ponteiro em cima, e o botão "Agendar".
- **Celular e tablet:** a palavra "Menu" sublinhada abre uma lista em Italiana de 1.625rem com filetes entre os itens. Fecha com Esc, com toque fora ou ao escolher. A partir de 40em, o botão "Agendar" fica ao lado.
- **Barra fixa:** até 40em, um botão de agendar no pé da tela. Só sai quando outro botão de agendar aparece inteiro, então sempre há um à vista e nunca dois.

### Cards / Containers
Não há cartões. As informações vêm em listas com filetes: ficha do tratamento, o que levar, o que perguntar. A tira de fatos distribui os itens em colunas que se ajustam à largura (duas no celular, quatro no computador), com divisória vertical a partir de 40em.

### Dúvidas
Perguntas em `details` nativo, com filete entre elas, 600 em 1.125rem e altura mínima de 4rem. Um sinal de mais azul gira 45 graus e vira um "x" quando a resposta abre.

### Rosto Gravado
A peça que define o sistema: 248 linhas marrons desenhadas em canvas a partir de `js/rosto-dados.js`.
- **Estado ativo:** o texto mais perto do centro da tela escolhe a área. As linhas dali passam a azul e engrossam, o título do tratamento fica azul e, a partir de 73.75em, notas curtas apontam os pontos.
- **Movimento:** na primeira vez o rosto surge só em linha fina e ganha a gravura. Entre áreas, os desenhos se fundem com ritmo de 170ms.
- **Interação:** passar o mouse mostra a área; tocar leva ao tratamento.
- **Sem JavaScript, ou se o desenho não carregar:** aparece `img/rosto.svg`, todo marrom, e a frase "O azul mostra onde cada um age" some.
- **Menos movimento:** a troca de área é imediata.

**The Linha que Não Encosta Rule.** Cada ponto guarda uma largura normal e uma largura acesa, e a acesa é limitada pelo espaço até a linha vizinha. Engrossar tudo por igual fecha lábios e canto dos olhos em mancha azul. Quem refizer o desenho precisa manter papel visível entre as linhas.

### Retrato e Parede
Retrato recortado sobre o nude, com quase toda a altura do painel. Atrás, luz de janela e duas folhas de buriti que balançam uma vez, em cerca de 4,8s, e param. A curva `--saida` (`cubic-bezier(.16, 1, .3, 1)`) vale para as demais transições.

## Do's and Don'ts

### Do:
- **Do** guardar o azul (#0e3f8c) para ação, área ativa e seção do endereço.
- **Do** manter "cirurgiã-dentista, CRO-RR 1371" como texto legível na abertura, mesmo quando o selo não aparece.
- **Do** conferir a gravura em celular e computador depois de mexer nas larguras: tem que sobrar papel entre as linhas azuis.
- **Do** usar caixa alta em Italiana nos títulos e "FLAR" 100 em todo texto em Commissioner.
- **Do** separar itens com filete de 1px: #cfbfb4 sobre creme, #c4b1a5 sobre nude.
- **Do** manter área de toque de pelo menos 2.75rem em links e botões.
- **Do** escrever quebras novas em `em`.

### Don't:
- **Don't** pôr etiqueta em caixa alta, número ou selo acima dos títulos de seção.
- **Don't** arredondar cantos nem criar cartões com sombra.
- **Don't** acender mais de um tratamento ao mesmo tempo.
- **Don't** escrever o selo num círculo único de texto.
- **Don't** usar o marrom da gravura (#8a6f5c) em texto.
- **Don't** prometer resultado, anunciar preço ou usar a palavra "especialista" no texto do site.
- **Don't** trocar o retrato da Dra. por modelo de banco de imagem.
