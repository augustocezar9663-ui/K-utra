---
name: CEINY Estética
description: A luz da janela apresenta a clínica.
colors:
  moldura: "#45251a"
  folha: "#fefdfc"
  parede: "#e4dbd1"
  cartao: "#f6f4f2"
  linha: "#e9e2db"
  tinta: "#1c110c"
  texto: "#5a4c43"
  texto-cena: "#33241c"
  ouro: "#b28c5d"
  bronze: "#9a6433"
  bronze-2: "#875630"
  terra: "#c8652f"
  areia: "#f1dcc3"
  branco: "#ffffff"
  bronze-aceso: "#a06838"
  ouro-aceso: "#c7a075"
  ouro-fundo: "#a37a4b"
  moldura-funda: "#3d2015"
  bolha: "#f7f1ea"
  recado: "#f5ebdf"
  letra-na-sombra: "#8f6046"
  fio-da-abertura: "#d9ae7c"
  luz: "rgba(255,236,208,.34)"
  luz-sobre-claro: "rgba(214,170,116,.34)"
typography:
  display:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, serif"
    fontSize: "min(6.3vw, 13svh, 6rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0em"
  headline:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, serif"
    fontSize: "clamp(2.15rem, 1.45rem + 2.6vw, 3.6rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.005em"
  headline-painel:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, serif"
    fontSize: "clamp(2rem, 1.3rem + 2.4vw, 3.2rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.005em"
  numero:
    fontFamily: "Noto Serif Display, Didot, Bodoni 72, serif"
    fontSize: "clamp(1.9rem, 8vw, 2.7rem)"
    fontWeight: 400
    lineHeight: 1
  lead:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(1rem, 1.3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  control:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "clamp(.875rem, .82rem + .2vw, .9375rem)"
    fontWeight: 500
    lineHeight: 1.3
  label:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.36
  nota:
    fontFamily: "Onest, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  canto: "6px"
  recado: "22px"
  foto: "20px"
  painel: "26px"
  pilula: "99px"
  disco: "50%"
spacing:
  ficha: "8px"
  cartao: "18px"
  painel: "24px"
  margem: "clamp(18px, 5.8vw, 104px)"
  secao: "clamp(80px, 11vw, 150px)"
components:
  botao:
    backgroundColor: "{colors.bronze}"
    textColor: "{colors.branco}"
    rounded: "{rounded.pilula}"
    padding: "0 26px"
    height: "52px"
  botao-claro:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "0 26px"
    height: "52px"
  disco:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.disco}"
    size: "48px"
  disco-hover:
    backgroundColor: "{colors.areia}"
  ficha:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.pilula}"
    padding: "0 18px"
    height: "44px"
  ficha-marcada:
    backgroundColor: "{colors.bronze}"
    textColor: "{colors.branco}"
  campo:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "0 22px"
    height: "52px"
  cartao:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.painel}"
    padding: "18px"
  marco:
    backgroundColor: "{colors.ouro}"
    textColor: "{colors.branco}"
    rounded: "{rounded.disco}"
    size: "68px"
  marco-feito:
    backgroundColor: "{colors.bronze}"
---

# Design System: CEINY Estética

## Overview

**Creative North Star: "A janela acesa"**

A página é uma parede clara com sol entrando pela persiana. A luz é quem apresenta: acende o rosto na primeira tela, atravessa os botões e os cartões tocados, varre os painéis enquanto se rola e termina acendendo o nome no rodapé. Em volta de tudo há uma moldura cacau, como a esquadria.

O resto é quieto de propósito: papel quase branco, cartões claros de canto redondo, uma serifa alta e fina, bronze só no que se toca. A cor forte vem das fotos.

A persiana é também o mecanismo. As mesmas lâminas de duas faces abrem a página, giram do retrato para os seis procedimentos, trocam os destaques e formam o menu do celular. O sol segue a posição real em Boa Vista na hora da visita.

**Key Characteristics:**
- Parede greige com luz de janela e sombra de folha de buriti.
- Moldura cacau em volta da página branca.
- Serifa de muito contraste em caixa alta no título, caixa normal nos demais.
- Bronze reservado para ação e escolha.
- Um só gesto de movimento, a lâmina que gira.

## Colors

Neutros quentes de parede e papel, com dois metais e um cacau de esquadria.

### Primary
- **Bronze** (#9a6433): botões, ficha marcada, campo em foco, passo concluído, avenida no mapa. No botão vai de #875630 a #a06838.
- **Ouro** (#b28c5d): discos dos passos, fios e contornos. Nunca em texto.

### Secondary
- **Terra** (#c8652f): só a flor da marca.

### Neutral
- **Folha** (#fefdfc): fundo da página.
- **Parede** (#e4dbd1): fundo da primeira tela e dos destaques.
- **Cartão** (#f6f4f2): cartões, fichas, campos e painéis.
- **Linha** (#e9e2db): contornos de 1px.
- **Moldura** (#45251a): esquadria, abertura, menu do celular e fecho.
- **Areia** (#f1dcc3): texto e luz sobre a moldura; fundo do disco sob o ponteiro.
- **Tinta** (#1c110c): títulos e texto principal.
- **Texto** (#5a4c43): texto de apoio sobre folha e cartão.
- **Texto de cena** (#33241c): texto pequeno sobre a parede e as fotos.

A luz que atravessa os controles é creme a 34% sobre bronze e ouro a 34% sobre branco.

### Named Rules
**Regra do bronze.** Bronze cheio quer dizer "toque aqui" ou "escolhido". Nada decorativo usa bronze cheio.

**Regra da foto.** Cor saturada entra por foto, não por fundo.

## Typography

**Display Font:** Noto Serif Display (reserva Didot, Bodoni 72)
**Body Font:** Onest (reserva system-ui)

A serifa é alta, estreita e de muito contraste; aparece só em títulos, números e no menu do celular. A Onest faz todo o resto.

### Hierarchy
- **Display** (400, `min(6.3vw, 13svh, 6rem)`, 1): título da primeira tela, em caixa alta, três linhas. No celular, `min(15.6vw, 9.6svh, 5.4rem)`.
- **Headline** (400, `clamp(2.15rem, 1.45rem + 2.6vw, 3.6rem)`, 1.06, -0.005em): título de seção, caixa normal.
- **Headline de painel** (400, `clamp(2rem, 1.3rem + 2.4vw, 3.2rem)`, 1.06): destaques e endereço.
- **Número** (400, `clamp(1.9rem, 8vw, 2.7rem)`, 1): nota, avaliações e seguidores.
- **Lead** (400, `clamp(1rem, 1.3vw, 1.1875rem)`, 1.45): apoio da primeira tela.
- **Title** (600, 1.0625rem, 1.2): nome do procedimento e do passo.
- **Body** (400, 1rem, 1.55): até 44 caracteres por linha nos painéis.
- **Control** (500, 0.875 a 0.9375rem): botões, fichas e links de navegação.
- **Label** (400, 0.8125rem, 1.36): descrições curtas e legendas.
- **Nota** (400, 0.75rem, 1.25): crédito do mapa e aviso de foto ilustrativa. Nada menor, fora o "estética" da marca.

### Named Rules
**Regra do título só.** Título não leva rótulo em cima, número de seção nem linha de apoio obrigatória.

## Layout

Margem lateral de `clamp(18px, 5.8vw, 104px)` e distância entre seções de `clamp(80px, 11vw, 150px)`. A partir de 1024px entra a moldura fixa de 14px e o cabeçalho passa de 60px para 84px.

- **Primeira tela:** ocupa a altura visível. No computador, texto à esquerda e retrato à direita; no celular, título em cima, rosto no meio, botão embaixo.
- **Procedimentos:** seis colunas a partir de 960px, 3 por 2 com o celular deitado, seis fileiras no celular em pé.
- **Quatro passos:** quatro colunas a partir de 1024px; abaixo disso, uma linha do tempo à esquerda.
- **Quebras usadas:** 360, 400, 700, 860, 960, 1024 e 1180px, escritas em `em` para acompanhar o tamanho de letra escolhido no navegador. Em monitores a partir de 1800px e 2300px a letra base sobe para 112,5% e 125%.
- **Letra ampliada:** a página mede se o texto cabe. Sem espaço, a descrição do cartão sai e fica o nome; com letra acima de 20px, a página é a versão parada, que cresce com o texto.

## Elevation & Depth

Quase plano. A separação vem do tom do cartão sobre a folha. Sombra só no que flutua: botão, disco sobre a cena, pino e cartão do endereço.

### Shadow Vocabulary
- **Botão** (`box-shadow: 0 10px 24px -14px rgba(90,48,20,.7)`): botão bronze.
- **Sobre foto** (`box-shadow: 0 12px 30px -18px rgba(60,30,14,.6)`): botão claro.
- **Disco** (`box-shadow: 0 10px 26px -16px rgba(60,30,14,.8)`): disco sobre a cena.
- **Painel solto** (`box-shadow: 0 30px 60px -34px rgba(69,37,26,.42)`): cartão do endereço sobre o mapa.
- **Contorno** (`box-shadow: inset 0 0 0 1px #e9e2db`): fichas e campo.

## Shapes

Painel de 26px, foto de 20px dentro dele, pílula nos controles e círculo nos ícones de ação. O recado do WhatsApp é um balão de conversa: 22px, com um canto de 6px. Ícones de traço em 24 por 24, mesma espessura.

## Components

### Buttons
Seguros e macios; a luz da janela atravessa o botão quando o ponteiro chega.
- **Shape:** pílula (99px), 52px de altura (44px no cabeçalho).
- **Primary:** degradê bronze, texto branco, seta à direita.
- **Claro:** branco com texto tinta, para cima de foto.
- **Hover / Focus / Active:** faixa de luz e seta andando 4px; anel bronze de 2px com folga branca; encolhe para 0.975.

### Disco
Botão redondo de 48px (52px no computador) para tocar, passar destaque, abrir e fechar o menu. Fica areia sob o ponteiro.

### Chips
- **Livre:** cartão com contorno de 1px.
- **Marcada:** bronze cheio, texto branco. É um `checkbox` de verdade; dá para marcar várias.

### Cards / Containers
- **Cartão de procedimento:** foto em cima (ao lado no celular), chapa redonda com ícone, nome, uma linha de descrição e "Agendar". O cartão todo é um link que já marca a ficha.
- **Painel com luz** (`data-luz`): cartão claro onde duas faixas de sol andam com a rolagem.

### Inputs / Fields
Pílula clara com contorno de 1px. Em foco, fundo branco e contorno bronze de 2px.

### Navigation
Transparente sobre a cena, folha com fio embaixo depois dela; some ao descer e volta ao subir. No celular, menu de tela cheia com cinco lâminas cacau e links na serifa.

### Lâminas (assinatura)
Duas faces por lâmina: a de trás já traz a próxima imagem. Em pé na tela larga, deitadas no celular. Rolando, cada lâmina acompanha o dedo; quando a rolagem para, todas terminam o giro para o mesmo lado. O texto só entra depois que as lâminas atrás dele assentaram.

### Agendamento em quatro passos
Cada passo completo troca o ícone por um visto e preenche o fio até o próximo. A mensagem do WhatsApp se escreve enquanto a pessoa escolhe.

## Do's and Don'ts

### Do:
- **Do** usar as lâminas para trocar imagem e a faixa de luz para responder a um toque.
- **Do** manter 44px de alvo e contraste de 4,5:1, inclusive sobre a foto e em qualquer hora do sol.
- **Do** oferecer a mesma página, completa e parada, para quem pede menos movimento ou não tem WebGL2.
- **Do** escrever frases curtas e só o que a clínica confirma.

### Don't:
- **Don't** usar rótulo pequeno acima de título, número de seção ou selo de promoção.
- **Don't** colocar preço, desconto, depoimento ou promessa de resultado sem a clínica fornecer.
- **Don't** usar ouro (#b28c5d) em texto: não tem contraste sobre a folha.
- **Don't** criar outro tipo de transição entre seções; o gesto é a lâmina.

## Como está montado

- `index.html` tem todo o texto e funciona sozinho, com imagens paradas, sem JavaScript, sem WebGL2, em economia de dados ou aberto direto do disco. A cena precisa de um endereço `http(s)`.
- Em aparelho lento a cena baixa a própria resolução; se ainda assim não anda, a página troca para a versão parada sem perder o lugar da leitura.
- `js/`: `gl` (base da GPU), `sol` (posição do sol em Boa Vista), `retrato` (luz na parede e na pele), `laminas` (o giro), `palco` (primeira tela até os cartões), `faixa` (destaques) e `pagina` (cabeçalho, menu, rolagem, formulário).
- `js/vendor/`: GSAP 3.15.1 e ScrollTrigger (licença padrão GreenSock) e Lenis 1.3.32 (MIT).
- **Trocar a foto de um procedimento:** substituir o arquivo em `assets/img/` e ajustar `data-foco` e `object-position`, que marcam o centro do recorte.
- **Mudar a quantidade de procedimentos:** além do cartão e da ficha em `index.html`, ajustar `N` em `js/pagina.js` e as grades de `.vivo .cartoes` em `styles.css`.
- **Quando houver domínio:** `og:image` precisa do endereço completo.

## Origem dos materiais

- Fotos de rosto, corpo e produto: Pexels e Unsplash, de uso comercial livre. Cada arquivo tem a origem no `.json` ao lado. São ilustrativas; trocar por fotos da clínica quando houver.
- Luz, relevo do rosto e sombra da folha: gerados para este site a partir do retrato.
- Foto da equipe: recorte do Google Maps enviado pelo cliente. Trocar pela original.
- Marca: flor e nome redesenhados a partir do print do perfil. Trocar pelo arquivo original quando houver.
- Ruas e rio: OpenStreetMap, via Overture Maps (ODbL). O crédito na página é obrigatório.
- Fontes: Noto Serif Display e Onest (OFL). Ícones: Lucide (ISC), com ventosa, estrias e peeling desenhados para a clínica.
