/* =========================================================
   CATÁLOGO DA VIP CONCEPT
   Para editar: mude nome, preço, foto ou tamanhos abaixo.
   preco: número (ex.: 119.99) ou null para "Consultar".
   linha: country | fe | street (aparece nos filtros).
   ========================================================= */

// TROCAR ANTES DE PUBLICAR: número do WhatsApp com 55 + DDD + número, só dígitos.
export const WHATSAPP = '5569900000000';
export const INSTAGRAM = 'vip_concept1';

const TAM = ['P', 'M', 'G', 'GG'];
const JEANS = ['38', '40', '42', '44', '46', '48', '50'];

export const categorias = [
  { id: 'oversize', nome: 'Oversize', img: 'street-flamingo' },
  { id: 'camisas', nome: 'Camisas', img: 'xadrez-mesa' },
  { id: 'jeans', nome: 'Jeans', img: 'jeans-bordada' },
  { id: 'bones', nome: 'Bonés', img: 'bones-cerca' },
  { id: 'calcados', nome: 'Calçados', img: 'tenis-branco' },
  { id: 'acessorios', nome: 'Acessórios', img: 'oculos-trio' },
];

export const filtros = [
  { id: 'todos', nome: 'Tudo' },
  { id: 'country', nome: 'Country' },
  { id: 'fe', nome: 'Fé' },
  { id: 'street', nome: 'Street' },
  ...categorias.map(({ id, nome }) => ({ id, nome })),
];

export const produtos = [
  // Country
  { id: 'polo-terracota', nome: 'Polo Country Terracota', cat: 'camisas', linha: 'country', preco: 145, img: 'country-polo-terracota', tamanhos: TAM },
  { id: 'polo-salvia', nome: 'Polo Country Verde Sálvia', cat: 'camisas', linha: 'country', preco: 145, img: 'country-polo-verde', tamanhos: TAM },
  { id: 'brasao-preta', nome: 'Camiseta Country Brasão Preta', cat: 'camisas', linha: 'country', preco: 145, img: 'country-brasao', tamanhos: TAM },
  { id: 'escudo-branca', nome: 'Camiseta Country Escudo Branca', cat: 'camisas', linha: 'country', preco: 145, img: 'country-escudo', tamanhos: TAM },
  { id: 'xadrez-vinho', nome: 'Camisa Xadrez Vinho Manga Curta', cat: 'camisas', linha: 'country', preco: 144.99, img: 'country-xadrez-vinho', tamanhos: TAM },
  { id: 'xadrez-vichy', nome: 'Camisa Xadrez Vichy Manga Curta', cat: 'camisas', linha: 'country', preco: 144.99, img: 'xadrez-pilha', tamanhos: TAM, nota: 'Várias cores' },
  { id: 'xadrez-miudo', nome: 'Camisa Xadrez Miúdo Manga Curta', cat: 'camisas', linha: 'country', preco: 144.99, img: 'xadrez-trio', tamanhos: TAM, nota: 'Várias cores' },

  // Fé
  { id: 'jesus-salva', nome: 'Oversized Jesus Salva Terracota', cat: 'oversize', linha: 'fe', preco: 114.99, img: 'fe-jesus-salva', tamanhos: TAM },
  { id: 'maranata', nome: 'Oversized Maranata Raglan', cat: 'oversize', linha: 'fe', preco: 114.99, img: 'fe-maranata', tamanhos: TAM },
  { id: 'procurado', nome: 'Oversized Procurado Lucas 15:24', cat: 'oversize', linha: 'fe', preco: 114.99, img: 'fe-procurado', tamanhos: TAM },
  { id: 'cruz', nome: 'Oversized Cruz Pincelada', cat: 'oversize', linha: 'fe', preco: 114.99, img: 'fe-cruz', tamanhos: TAM },
  { id: 'jc-33', nome: 'Oversized Jesus Christ 33', cat: 'oversize', linha: 'fe', preco: 114.99, img: 'fe-33', tamanhos: TAM },

  // Street
  { id: 'rosquinha', nome: 'Oversized Rosquinha Grafite', cat: 'oversize', linha: 'street', preco: 119.99, img: 'street-rosquinha', tamanhos: TAM },
  { id: 'flamingo', nome: 'Oversized Flamingo Preta', cat: 'oversize', linha: 'street', preco: 119.99, img: 'street-flamingo', tamanhos: TAM },
  { id: 'box-areia', nome: 'Oversized Box Logo Areia', cat: 'oversize', linha: 'street', preco: 119.99, img: 'street-box-logo', tamanhos: TAM },
  { id: 'cesta', nome: 'Oversized Cesta de Basquete', cat: 'oversize', linha: 'street', preco: 119.99, img: 'street-cesta', tamanhos: TAM },

  // Jeans
  { id: 'jeans-cruzado', nome: 'Calça Jeans Bolso Bordado Cruzado', cat: 'jeans', linha: 'country', preco: 244.99, img: 'jeans-bordada', tamanhos: JEANS },
  { id: 'jeans-escura', nome: 'Calça Jeans Reta Lavagem Escura', cat: 'jeans', linha: 'country', preco: 244.99, img: 'jeans-escura', tamanhos: ['38', '40', '42', '44', '46', '50'] },
  { id: 'jeans-royal', nome: 'Calça Jeans Azul Royal Bolso W', cat: 'jeans', linha: 'country', preco: 244.99, img: 'jeans-royal', tamanhos: JEANS },
  { id: 'jeans-rustica', nome: 'Calça Jeans Rústica Amaciada', cat: 'jeans', linha: 'country', preco: 244.99, img: 'jeans-reta', tamanhos: JEANS },

  // Bonés
  { id: 'trucker-patches', nome: 'Boné Trucker Country Patches', cat: 'bones', linha: 'country', preco: 115, img: 'bones-cerca', tamanhos: ['Único'], nota: 'Várias cores' },
  { id: 'trucker-caipira', nome: 'Boné Trucker Caipira Preto', cat: 'bones', linha: 'country', preco: 115, img: 'bones-caipira', tamanhos: ['Único'] },
  { id: 'trucker-cocar', nome: 'Boné Trucker Cocar', cat: 'bones', linha: 'country', preco: 84.99, img: 'bones-cocar', tamanhos: ['Único'], nota: 'Branco, verde ou marinho' },

  // Calçados
  { id: 'tenis-branco', nome: 'Tênis Running Branco', cat: 'calcados', linha: 'street', preco: 199.99, img: 'tenis-branco', tamanhos: ['42'], nota: 'Consulte outros números' },
  { id: 'tenis-cinza', nome: 'Tênis Running Cinza', cat: 'calcados', linha: 'street', preco: 199.99, img: 'tenis-cinza', tamanhos: ['42'], nota: 'Consulte outros números' },
  { id: 'tenis-skate', nome: 'Tênis Skate Preto', cat: 'calcados', linha: 'street', preco: 199.99, img: 'tenis-skate', tamanhos: ['36'], nota: 'Consulte outros números' },
  { id: 'chinelo-estampado', nome: 'Chinelo Estampado', cat: 'calcados', linha: 'street', preco: 44.99, img: 'chinelo-41', tamanhos: ['39/40', '41/42', '43/44'], nota: 'Várias estampas' },
  { id: 'chinelo-liso', nome: 'Chinelo Clássico', cat: 'calcados', linha: 'street', preco: 44.99, img: 'chinelo-43', tamanhos: ['39/40', '41/42', '43/44'] },

  // Acessórios
  { id: 'oculos-metal', nome: 'Óculos Metal Lente Espelhada', cat: 'acessorios', linha: 'street', preco: 174.99, img: 'oculos-trio', tamanhos: ['Único'], nota: 'Lente UV, aço inoxidável' },
  { id: 'cuecas-listra', nome: 'Kit 3 Cuecas Boxer Faixa Listrada', cat: 'acessorios', preco: 139.99, img: 'cueca-azul', tamanhos: TAM },
  { id: 'cuecas-cotton', nome: 'Kit 3 Cuecas Boxer Cotton', cat: 'acessorios', preco: 139.99, img: 'cueca-preta-verde', tamanhos: TAM },
  { id: 'perfumes', nome: 'Perfumes Árabes', cat: 'acessorios', preco: 410, img: 'perfumes', tamanhos: ['Consultar fragrância'], nota: 'Várias fragrâncias' },
];

// Looks montados na mesa de sinuca (preço sob consulta). As fotos são recortes sem fundo, com a largura e a altura delas em px.
export const looks = [
  { id: 'look-urso', nome: 'Camiseta Urso, boné vermelho e bermuda estonada', img: 'mesa-look-urso', larg: 892, alt: 1050 },
  { id: 'look-txc-vermelho', nome: 'Camiseta vermelha com boné aba bicolor', img: 'mesa-look-txc-vermelho', larg: 901, alt: 866 },
  { id: 'look-tio-patinhas', nome: 'Camiseta off-white bordada com boné preto', img: 'mesa-look-tio-patinhas', larg: 916, alt: 888 },
  { id: 'look-coelho-oliva', nome: 'Camiseta oliva bordada com boné oliva', img: 'mesa-look-coelho-oliva', larg: 903, alt: 804 },
  { id: 'look-txc-azul', nome: 'Camiseta azul-céu com boné marinho', img: 'mesa-look-txc-azul', larg: 898, alt: 843 },
  { id: 'look-txc-branco', nome: 'Camiseta branca estrelada com boné branco', img: 'mesa-look-txc-branco', larg: 916, alt: 842 },
  { id: 'look-cargo', nome: 'Bermuda cargo areia e chinelo azul', img: 'mesa-look-cargo', larg: 909, alt: 709 },
  { id: 'look-bermuda-xadrez', nome: 'Bermuda estonada e chinelo xadrez', img: 'mesa-look-bermuda-xadrez', larg: 806, alt: 761 },
  { id: 'look-bermuda-monograma', nome: 'Bermuda desfiada e chinelo monograma', img: 'mesa-look-bermuda-monograma', larg: 817, alt: 831 },
];

export const instagram = [
  'country-brasao', 'fe-maranata', 'loja-sinuca', 'oculos-violeta',
  'street-box-logo', 'bones-cocar', 'fe-jesus-salva-detalhe', 'country-xadrez-vinho',
];
