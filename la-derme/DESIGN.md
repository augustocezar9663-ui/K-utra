---
name: La Derme
description: A luz do dia de Cacoal apresenta a clínica.
colors:
  moldura: "#2b2927"
  folha: "#fffefd"
  parede: "#e6d4cd"
  cartao: "#f7f2f0"
  linha: "#ebe1dd"
  tinta: "#232120"
  texto: "#5d5350"
  texto-cena: "#3b3331"
  rosa: "#c08c7a"
  cobre: "#96594a"
  seda: "#f0d8cd"
  branco: "#ffffff"
  grafite-fundo: "#201e1d"
  grafite: "#35312f"
  grafite-aceso: "#443d3a"
  metal-claro: "#c59380"
  metal: "#b27c6a"
  bolha: "#f6ebe6"
  recado: "#f6e7e0"
  letra-na-sombra: "#6a605b"
  fio-da-abertura: "#dcae9d"
  menu-claro: "#322f2d"
  menu-fundo: "#262422"
  luz: "rgba(240,205,190,.40)"
  luz-sobre-claro: "rgba(214,160,140,.30)"
typography:
  display:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "min(7vw, 14svh, 6rem)"
    fontWeight: 400
    lineHeight: 1
    letterSpacing: "0"
  headline:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "clamp(2.15rem, 1.45rem + 2.6vw, 3.6rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.005em"
  headline-painel:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "clamp(2rem, 1.1rem + 2vw, 3.2rem)"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.005em"
  headline-estreito:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "1.7rem"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.005em"
  numero:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "clamp(1.9rem, 8vw, 2.7rem)"
    fontWeight: 400
    lineHeight: 1
  citacao:
    fontFamily: "Belleza, Optima, Candara, sans-serif"
    fontSize: "clamp(1.25rem, 1.05rem + .8vw, 1.6rem)"
    fontWeight: 400
    lineHeight: 1.32
  lead:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "clamp(1rem, 1.3vw, 1.1875rem)"
    fontWeight: 400
    lineHeight: 1.45
  title:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 600
    lineHeight: 1.2
  body:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.55
  control:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "clamp(.875rem, .82rem + .2vw, .9375rem)"
    fontWeight: 500
    lineHeight: 1.2
  label:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.36
  nota:
    fontFamily: "Commissioner, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  canto: "4px"
  foco: "6px"
  foto: "10px"
  painel: "16px"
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
    backgroundColor: "{colors.grafite}"
    textColor: "{colors.branco}"
    rounded: "{rounded.pilula}"
    padding: "4px 26px"
    height: "52px"
  botao-claro:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.pilula}"
    padding: "4px 26px"
    height: "52px"
  disco:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.tinta}"
    rounded: "{rounded.disco}"
    size: "48px"
  disco-hover:
    backgroundColor: "{colors.seda}"
  ficha:
    backgroundColor: "{colors.cartao}"
    textColor: "{colors.tinta}"
    typography: "{typography.control}"
    rounded: "{rounded.pilula}"
    padding: "4px 18px"
    height: "44px"
  ficha-marcada:
    backgroundColor: "{colors.cobre}"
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
    backgroundColor: "{colors.metal}"
    textColor: "{colors.branco}"
    rounded: "{rounded.disco}"
    size: "68px"
  marco-feito:
    backgroundColor: "{colors.grafite}"
---

# Design System: La Derme

## Overview

**Creative North Star: "O dia entra na sala"**

A página é uma parede rosé com sol entrando pela persiana e a sombra de um galho de cacaueiro. A luz é quem apresenta: acende o rosto na primeira tela, atravessa os botões e os cartões tocados, varre os painéis enquanto se rola e acende o nome no rodapé. De noite a persiana apaga e uma luz macia desce do teto, como na sala de massagem da clínica.

Em volta há uma moldura grafite, a tinta do monograma. O resto é quieto: papel quase branco, cartões claros de canto firme, a letra Belleza em caixa baixa como a escrita da marca. O rosé vem da fita que amarra a caixa do vale.

A persiana é também o mecanismo. As mesmas lâminas de duas faces abrem a página, giram do retrato para os seis tratamentos, trocam os destaques e formam o menu do celular. O sol segue a posição real em Cacoal na hora da visita.

**Key Characteristics:**
- Parede rosé com luz de janela e sombra de cacaueiro com frutos.
- Moldura e botões grafite; cobre só no que está escolhido ou em foco.
- Belleza em caixa baixa nos títulos e números; Commissioner no resto.
- Fio de três linhas, tirado do monograma, ligando os passos.
- Um só gesto de movimento, a lâmina que gira.

## Colors

Rosé de parede e papel, um grafite de tinta e um metal ouro rosé.

### Primary
- **Grafite** (#35312f): botões. O degradê vai de #201e1d a #443d3a.
- **Cobre** (#96594a): ficha marcada, campo em foco, ícones de confiança, avenida no mapa e seleção de texto.

### Secondary
- **Rosa** (#c08c7a): fio dos passos, contorno do retrato e sublinhado dos números. Nunca em texto.
- **Metal** (#b27c6a): discos dos passos, de #c59380 a #96594a.

### Neutral
- **Folha** (#fffefd): fundo da página.
- **Parede** (#e6d4cd): fundo da primeira tela e dos destaques.
- **Cartão** (#f7f2f0): cartões, fichas, campos e painéis.
- **Linha** (#ebe1dd): contornos de 1px.
- **Moldura** (#2b2927): esquadria, abertura, menu do celular e fecho.
- **Seda** (#f0d8cd): texto e luz sobre a moldura; fundo do disco sob o ponteiro.
- **Tinta** (#232120): títulos e texto principal.
- **Texto** (#5d5350): texto de apoio sobre folha e cartão.
- **Texto de cena** (#3b3331): texto pequeno sobre a parede e as fotos.

A luz que atravessa os controles é rosé a 40% sobre grafite e cobre claro a 30% sobre branco.

### Named Rules
**Regra do grafite.** Botão cheio é grafite. Cobre cheio quer dizer "escolhido", nunca "toque aqui".

**Regra da foto.** Cor saturada entra por foto, não por fundo.

## Typography

**Display Font:** Belleza (reserva Optima, Candara)
**Body Font:** Commissioner (reserva system-ui)

A Belleza tem a haste que engrossa e afina, a mesma família de desenho da escrita "La Derme". Aparece em títulos, números, na avaliação citada e no menu do celular. A Commissioner faz todo o resto.

### Hierarchy
- **Display** (400, `min(7vw, 14svh, 6rem)`, 1): título da primeira tela, em caixa baixa, três linhas. No celular, `min(14.4vw, 9.2svh, 5rem)`.
- **Headline** (400, `clamp(2.15rem, 1.45rem + 2.6vw, 3.6rem)`, 1.06, -0.005em): título de seção.
- **Headline de painel** (400, `clamp(2rem, 1.1rem + 2vw, 3.2rem)`, 1.06): destaques e endereço.
- **Headline estreito** (400, 1.7rem, 1.06): tratamentos e endereço em telas de até 360px; "Elaine cuida de você" fica em 1.9rem.
- **Número** (400, `clamp(1.9rem, 8vw, 2.7rem)`, 1): nota, avaliações e seguidores.
- **Citação** (400, `clamp(1.25rem, 1.05rem + .8vw, 1.6rem)`, 1.32): avaliação de cliente.
- **Lead** (400, `clamp(1rem, 1.3vw, 1.1875rem)`, 1.45): apoio da primeira tela.
- **Title** (600, 1.0625rem, 1.2): nome do tratamento e do passo.
- **Body** (400, 1rem, 1.55): até 44 caracteres por linha nos painéis.
- **Control** (500, 0.875 a 0.9375rem): botões, fichas e links de navegação.
- **Label** (400, 0.8125rem, 1.36): descrições curtas e legendas.
- **Nota** (400, 0.75rem, 1.25): crédito do mapa e aviso de foto ilustrativa. Nada menor.

### Named Rules
**Regra do título só.** Título não leva rótulo em cima, número de seção nem linha de apoio obrigatória.

## Layout

Margem lateral de `clamp(18px, 5.8vw, 104px)` e distância entre seções de `clamp(80px, 11vw, 150px)`. A partir de 1024px entra a moldura fixa de 14px e o cabeçalho passa de 60px para 84px.

- **Primeira tela:** ocupa a altura visível. No computador, texto à esquerda e retrato à direita; no celular, título em cima com o disco "Ver o dia passar" ao lado da segunda linha, rosto no meio, botão embaixo.
- **Tratamentos:** seis colunas a partir de 960px, 3 por 2 com o celular deitado, seis fileiras no celular em pé.
- **Destaques:** foto e texto lado a lado a partir de 700px; abaixo disso, foto em cima e texto embaixo.
- **Quatro passos:** quatro colunas de larguras diferentes a partir de 1024px (1,75, 0,9, 0,95 e 1,15), porque o primeiro tem sete fichas; abaixo disso, uma linha do tempo à esquerda.
- **Quebras usadas:** 360, 400, 700, 860, 960, 1024 e 1180px, escritas em `em` para acompanhar o tamanho de letra escolhido no navegador. Em monitores a partir de 1800px e 2300px a letra base sobe para 112,5% e 125%.
- **Letra ampliada:** a página mede se o texto cabe. Sem espaço, a descrição do cartão sai e fica o nome; com letra acima de 20px, a página é a versão parada, que cresce com o texto.

## Elevation & Depth

Quase plano. A separação vem do tom do cartão sobre a folha. Sombra só no que flutua: botão, disco sobre a cena, pino e cartão do endereço.

### Shadow Vocabulary
- **Botão** (`box-shadow: 0 12px 26px -16px rgba(35,30,28,.75)`): botão grafite.
- **Sobre foto** (`box-shadow: 0 12px 30px -18px rgba(45,32,28,.5)`): botão claro.
- **Disco** (`box-shadow: 0 10px 26px -16px rgba(45,32,28,.7)`): disco sobre a cena.
- **Pino** (`box-shadow: 0 14px 30px -12px rgba(43,34,31,.5)`): pino do mapa.
- **Painel solto** (`box-shadow: 0 30px 60px -34px rgba(43,34,31,.4)`): cartão do endereço sobre o mapa.
- **Contorno** (`box-shadow: inset 0 0 0 1px #ebe1dd`): fichas e campo.

## Shapes

Painel de 16px, foto de 10px dentro dele, pílula nos controles e círculo nos ícones de ação. O recado do WhatsApp é um balão de conversa: 16px, com um canto de 4px. O anel de foco tem canto de 6px. Ícones de traço em 24 por 24, com 1,35 de espessura. O fio que liga os passos tem três linhas finas, como as do monograma.

## Components

### Buttons
Seguros e macios; a luz da janela atravessa o botão quando o ponteiro chega.
- **Shape:** pílula (99px), 52px de altura (44px no cabeçalho).
- **Primary:** degradê grafite, texto branco, seta à direita.
- **Claro:** branco com texto tinta, para cima de foto.
- **Hover / Focus / Active:** faixa de luz rosé e seta andando 4px; anel cobre de 2px com folga branca; encolhe para 0.975.

### Disco
Botão redondo de 48px (52px na primeira tela do computador) para tocar, passar destaque, abrir e fechar o menu. Fica seda sob o ponteiro.

### Chips
- **Livre:** cartão com contorno de 1px.
- **Marcada:** cobre cheio, texto branco. É um `checkbox` de verdade; dá para marcar várias.

### Cards / Containers
- **Cartão de tratamento:** foto em cima (ao lado no celular), chapa redonda com ícone, nome, uma linha de descrição e "Agendar". O cartão todo é um link que já marca a ficha.
- **Painel com luz** (`data-luz`): cartão claro onde duas faixas de sol andam com a rolagem.

### Inputs / Fields
Pílula clara com contorno de 1px. Em foco, fundo branco e contorno cobre de 2px.

### Navigation
Transparente sobre a cena, folha com fio embaixo depois dela; some ao descer e volta ao subir. No celular, menu de tela cheia com cinco lâminas grafite e links na Belleza.

### Lâminas (assinatura)
Duas faces por lâmina: a de trás já traz a próxima imagem. Em pé na tela larga, deitadas no celular. Rolando, cada lâmina acompanha o dedo; quando a rolagem para, todas terminam o giro para o mesmo lado. O texto só entra depois que as lâminas atrás dele assentaram.

### Monograma aceso
Na abertura, o contorno do LD se risca e a luz da persiana o enche da esquerda para a direita, antes de as lâminas abrirem.

### Agendamento em quatro passos
Cada passo completo troca o ícone por um visto e preenche o fio até o próximo. A mensagem do WhatsApp se escreve enquanto a pessoa escolhe. O vale massagem é uma ficha e muda o texto da mensagem.

## Do's and Don'ts

### Do:
- **Do** usar as lâminas para trocar imagem e a faixa de luz para responder a um toque.
- **Do** manter 44px de alvo e contraste de 4,5:1, inclusive sobre a foto e em qualquer hora do sol.
- **Do** oferecer a mesma página, completa e parada, para quem pede menos movimento ou não tem WebGL2.
- **Do** dizer quais fotos são da clínica e quais são ilustrativas.
- **Do** escrever frases curtas e só o que a clínica confirma.

### Don't:
- **Don't** usar rótulo pequeno acima de título, número de seção ou selo de promoção.
- **Don't** colocar preço, desconto, depoimento ou promessa de resultado sem a clínica fornecer. Isso inclui as promessas sobre LED que estão no Instagram.
- **Don't** usar rosa (#c08c7a) em texto: não tem contraste sobre a folha.
- **Don't** criar outro tipo de transição entre seções; o gesto é a lâmina.

## Como está montado

- `index.html` tem todo o texto e funciona sozinho, com imagens paradas, sem JavaScript, sem WebGL2, em economia de dados ou aberto direto do disco. A cena precisa de um endereço `http(s)`.
- Em aparelho lento a cena baixa a própria resolução; se ainda assim não anda, a página troca para a versão parada sem perder o lugar da leitura.
- `js/`: `gl` (base da GPU), `sol` (posição do sol em Cacoal), `retrato` (luz na parede e na pele, de dia pela janela e de noite pelo teto), `laminas` (o giro), `palco` (primeira tela até os cartões), `faixa` (destaques) e `pagina` (cabeçalho, menu, rolagem, formulário).
- `js/vendor/`: GSAP 3.15.1 e ScrollTrigger (licença padrão GreenSock) e Lenis 1.3.32 (MIT).
- **Trocar a foto de um tratamento:** substituir os dois arquivos em `assets/img/`, o grande e o `-p` de 400px do celular, e ajustar `data-foco` e `object-position`, que marcam o centro do recorte.
- **Mudar a quantidade de tratamentos:** além do cartão e da ficha em `index.html`, ajustar `N` em `js/pagina.js` e as grades de `.vivo .cartoes` em `styles.css`.
- **Quando houver domínio:** `og:image` precisa do endereço completo.

## Origem dos materiais

- Fotos da clínica (sala, pedras quentes, ventosaterapia, limpeza de pele, caixa do vale e Elaine): recortes dos prints enviados. Trocar pelos arquivos originais e confirmar a autorização de quem aparece.
- Retrato da primeira tela, massagem, peeling, contorno e dois destaques: Pexels, de uso comercial livre, ilustrativas. Cada arquivo tem a origem no `.json` ao lado.
- Luz, relevo do rosto e sombra do cacaueiro: gerados para este site.
- Marca: monograma e nome redesenhados a partir dos prints. Trocar pelo arquivo original quando houver.
- Ruas e rio: OpenStreetMap, via Overture Maps (ODbL). O crédito na página é obrigatório.
- Fontes: Belleza e Commissioner (OFL). Ícones: Lucide (ISC), com pedras, ventosa, diamante e corpo desenhados para a clínica.
