---
name: CEINY Estética
colors:
  barro: "#e4a078"
  barro-claro: "#f3c5a6"
  po: "#fcf0e8"
  cacau: "#3a150a"
  cacau-2: "#4a1c0d"
  terra: "#9c3a0e"
  terra-clara: "#a8552f"
  laranja: "#de7c3f"
typography:
  display: { fontFamily: Bellefair, fontWeight: 400 }
  body: { fontFamily: Jost, fontWeight: 400 }
---

# CEINY Estética

Uma sala redonda com um busto de cerâmica no centro. A rolagem faz a volta nele, e uma gota de sérum mostra a pele como gravura.

- **Mundos:** a mesma peça existe em barro (cerâmica lisa) e em linhas (gravura de relevo). As linhas só aparecem dentro da gota, nas letras gigantes que passam sobre a pele, nos botões tocados e nas fichas escolhidas. Fora disso, nada de listras.
- **Paredes:** barro no começo e no rosto, cacau no corpo, laranja no encantar e no agendamento. A troca é um corte seco pintado na parede; o texto que cruza o corte muda de cor no ponto exato.
- **Palavras em relevo:** CEINY, CUIDAR, RELAXAR, ENCANTAR. Vêm da assinatura da clínica e não ganham outras.
- **Escolhas:** cada procedimento escolhido deixa uma gota na escultura e entra na frase do agendamento. No computador, a peça se vira para a última escolha.
- **Títulos:** Bellefair, sem rótulo acima. Texto e controles em Jost.
- **Controles:** pílulas de no mínimo 44 px; o escolhido fica preenchido.
- **Movimento:** uma abertura só (a gota cobre a tela e recua). Há botão de pausa, e quem pede menos movimento recebe trocas sem animação.
- **Marca:** flor e nome foram redesenhados a partir do print do perfil. Trocar pelo arquivo original quando houver.

## Como está montado

- `index.html` tem todo o texto e funciona sozinho, com imagens paradas, sem JavaScript, sem WebGL2 ou em economia de dados.
- `js/`: `marca` e `letreiro` (letras em relevo), `malha` (busto), `tintas` (programas da GPU), `cena` (desenho), `visita` (câmera, luz, gota e pontos da pele), `pagina` (formulário, cabeçalho e rolagem).
- As cores da cena são lidas das variáveis de `styles.css`.
- A cena precisa de um endereço `http(s)`. Aberta direto do disco, a página mostra as imagens paradas.
- **Procedimento novo:** um `<article class="parada">` e uma ficha em `index.html`, mais o ponto da pele em `PELE`, o ângulo em `MESA` e a parada em `LADO` e `pilha`, em `js/visita.js`.
- **Quando houver domínio:** `og:image` precisa do endereço completo.

## Origem dos materiais

- Busto: modelagem própria a partir da malha base do MakeHuman (CC0). `assets/busto.bin` guarda a malha com a luz já calculada.
- Ruas e rio: OpenStreetMap, via Overture Maps (ODbL). O crédito na página é obrigatório.
- Fontes: Bellefair e Jost (OFL).
- Foto da equipe: recorte do Google Maps enviado pelo cliente. Trocar pela original.
