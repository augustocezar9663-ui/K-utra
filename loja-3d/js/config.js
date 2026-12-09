// Tudo que muda de cliente para cliente fica aqui: marca, produtos em 3D,
// categorias do catálogo e lojas. (Os textos das seções ficam no index.html.)
// Os links de categoria são as páginas de catálogo do site atual da loja.

const SITE = 'https://mrefnof.my.canva.site';

export const BRAND = {
  name: 'inova INFORCEL',
  short: 'INOVA',
  tagline: 'Informática e celulares',
  city: 'Guajará-Mirim, RO',
  catalog: `${SITE}/site-para-link-na-bio-alimenta-o-e-restaurante-quente-org-nico-verde`,
};

const LINK = {
  iphones: `${SITE}/red-colorful-ui-health-and-wellness-bio-link-website`,
  celulares: `${SITE}/dagzktclvhe`,
  notebooks: `${SITE}/dagzkywm1vy`,
  tablets: `${SITE}/green-organic-warm-food-and-restaurant-bio-link-website`,
  caixas: `${SITE}/dagzvcousiq`,
  computadores: `${SITE}/dagz1lx8hze`,
  fones: `${SITE}/dagzsfddxsg`,
  relogios: `${SITE}/dagzw2hdxla`,
  copos: `${SITE}/dagzwyrpri0`,
  monitores: `${SITE}/dagzwxjhhli`,
  jogos: `${SITE}/dagz21aensu`,
  impressoras: `${SITE}/dagz28zcice`,
  mouses: `${SITE}/dagz7veqhfi`,
  teclados: `${SITE}/bright-usb`,
  headsets: `${SITE}/warrior`,
  mochilas: `${SITE}/mochila-de-hidrata-o`,
  cadeiras: `${SITE}/escrit-rio-vinik`,
};

// Produtos com modelo 3D (ilustrativos, sem marca): montam, desmontam e abrem no visualizador
export const PRODUCTS = [
  {
    id: 'phone', name: 'Smartphone', cat: 'iPhones e celulares', tag: 'Celulares',
    desc: 'Do vidro traseiro à tela, camada por camada. Na loja você encontra iPhones e celulares de outras marcas.',
    parts: ['Vidro traseiro fosco', 'Estrutura metálica', 'Bateria', 'Placa principal', 'Módulo de câmeras', 'Tela', 'Vidro frontal'],
    links: [['Ver iPhones', LINK.iphones], ['Ver celulares', LINK.celulares]],
  },
  {
    id: 'notebook', name: 'Notebook', cat: 'Notebooks', tag: 'Notebooks',
    desc: 'Carcaça, bateria, placa-mãe, teclado e tela se encaixam em poucos milímetros. Para trabalho, estudos ou lazer.',
    parts: ['Carcaça inferior', 'Bateria', 'Placa-mãe e processador', 'Ventoinhas', 'Teclado e touchpad', 'Tela'],
    links: [['Ver notebooks', LINK.notebooks]],
  },
  {
    id: 'speaker', name: 'Caixa de som', cat: 'Caixas de som', tag: 'Áudio',
    desc: 'Alto-falantes, radiadores passivos e tecido acústico. Som potente para levar a qualquer lugar.',
    parts: ['Chassi', 'Alto-falantes', 'Radiadores passivos', 'Tecido acústico', 'Para-choques de borracha', 'Alça'],
    links: [['Ver caixas de som', LINK.caixas]],
  },
  {
    id: 'headset', name: 'Headset gamer', cat: 'Headsets e fones', tag: 'Áudio',
    desc: 'Arco, conchas, almofadas e microfone. A iluminação acende quando tudo se encaixa.',
    parts: ['Arco ajustável', 'Conchas', 'Drivers', 'Almofadas', 'Microfone', 'Iluminação'],
    links: [['Ver headsets', LINK.headsets], ['Ver fones', LINK.fones]],
  },
  {
    id: 'watch', name: 'Smartwatch', cat: 'Relógios', tag: 'Relógios',
    desc: 'Caixa, sensores, tela e pulseira de silicone. O relógio que acompanha o seu dia.',
    parts: ['Caixa', 'Sensores', 'Tela', 'Vidro', 'Coroa e botão', 'Pulseira de silicone'],
    links: [['Ver relógios', LINK.relogios]],
  },
  {
    id: 'controller', name: 'Controle', cat: 'Jogos', tag: 'Games',
    desc: 'Carcaça, placa, botões, analógicos e gatilhos: cada peça de um controle se encaixando.',
    parts: ['Carcaça inferior', 'Placa', 'Motores de vibração', 'Botões e direcional', 'Analógicos', 'Gatilhos', 'Carcaça superior'],
    links: [['Ver jogos', LINK.jogos]],
  },
  {
    id: 'keyboard', name: 'Teclado mecânico', cat: 'Teclados', tag: 'Periféricos',
    desc: 'Gabinete, placa, switches e teclas — fileira por fileira, com iluminação RGB.',
    parts: ['Gabinete', 'Placa com RGB', 'Placa de montagem', 'Switches', 'Teclas'],
    links: [['Ver teclados', LINK.teclados]],
  },
  {
    id: 'mouse', name: 'Mouse gamer', cat: 'Mouses', tag: 'Periféricos',
    desc: 'Base, sensor, botões e roda de rolagem, com iluminação RGB.',
    parts: ['Base com pés deslizantes', 'Placa e sensor', 'Roda de rolagem', 'Botões', 'Carcaça', 'Iluminação RGB'],
    links: [['Ver mouses', LINK.mouses]],
  },
  {
    id: 'pc', name: 'PC Gamer', cat: 'Computadores e gabinetes', tag: 'Computadores',
    desc: 'Gabinete, placa-mãe, processador, memórias, placa de vídeo e ventoinhas RGB, montado peça por peça.',
    parts: ['Gabinete', 'Placa-mãe', 'Processador', 'Cooler', 'Memórias RGB', 'Placa de vídeo', 'Fonte', 'Ventoinhas RGB', 'Vidro temperado'],
    links: [['Ver computadores e gabinetes', LINK.computadores]],
  },
];

// Catálogo completo (mesma ordem do site atual), com as fotos da própria loja
export const CATEGORIES = [
  ['iPhones', 'iphones'], ['Celulares', 'celulares'], ['Notebooks', 'notebooks'], ['Tablets', 'tablets'],
  ['Caixas de som', 'caixas'], ['Computadores e gabinetes', 'computadores'], ['Fones', 'fones'], ['Relógios', 'relogios'],
  ['Copos e garrafas', 'copos'], ['Monitores', 'monitores'], ['Jogos', 'jogos'], ['Impressoras', 'impressoras'],
  ['Mouses', 'mouses'], ['Teclados', 'teclados'], ['Headsets', 'headsets'], ['Mochilas', 'mochilas'],
  ['Câmeras de segurança', 'cameras'], ['Cadeiras', 'cadeiras'],
].map(([name, key]) => ({ name, key, img: `img/cat/${key}.webp`, url: LINK[key] || null }));

export const STORES = [
  { street: 'Av. 15 de Novembro, 837', area: 'Centro' },
  { street: 'Av. Dezidério Domingos Lopes, 3274', area: 'Centro' },
].map((s) => ({
  ...s,
  maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.street}, ${s.area}, Guajará-Mirim - RO`)}`,
}));
