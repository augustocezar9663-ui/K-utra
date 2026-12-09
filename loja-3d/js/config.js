// Tudo que muda de cliente para cliente fica aqui: marca, produtos, preços.
// (Os textos das seções ficam no index.html.)

export const BRAND = {
  name: 'k-utra',
  currency: 'BRL',
};

export const PRODUCTS = [
  {
    id: 'kore',
    name: 'KORE',
    cat: 'Computador de IA de borda',
    tag: 'Edge',
    desc: 'O cérebro do sistema. Inferência local em tempo real, sem depender da nuvem, dentro de uma carcaça de vidro técnico e alumínio.',
    price: 3890,
    specs: [['Desempenho', '48 TOPS'], ['Memória', '16 GB LPDDR5'], ['Consumo', '12–25 W'], ['Proteção', 'IP65'], ['Peso', '420 g']],
  },
  {
    id: 'iris',
    name: 'IRIS',
    cat: 'Sensor de visão',
    tag: 'Visão',
    desc: 'Visão computacional de alta faixa dinâmica com processamento no próprio sensor. Enxerga, classifica e mede profundidade.',
    price: 2490,
    specs: [['Resolução', '4K a 60 fps'], ['Campo de visão', '120°'], ['Profundidade', 'Estéreo ativo'], ['Latência', '< 8 ms'], ['Proteção', 'IP67']],
  },
  {
    id: 'axon',
    name: 'AXON',
    cat: 'Controlador robótico',
    tag: 'Controle',
    desc: 'Controle de movimento determinístico para braços e plataformas móveis. Modular, conecta e escala com o seu robô.',
    price: 4290,
    specs: [['Eixos', 'Até 12'], ['Ciclo de controle', '1 kHz'], ['Interfaces', 'EtherCAT · CAN-FD'], ['Segurança', 'SIL 2'], ['Alimentação', '24 V']],
  },
  {
    id: 'halo',
    name: 'HALO',
    cat: 'Sensor multimodal',
    tag: 'Fusão',
    desc: 'Câmera, térmico e radar em um só módulo, com fusão de dados no dispositivo para ambientes reais e imprevisíveis.',
    price: 3190,
    specs: [['Sensores', 'RGB · Térmico · Radar'], ['Alcance', 'até 40 m'], ['Fusão', 'No dispositivo'], ['Proteção', 'IP67'], ['Peso', '310 g']],
  },
  {
    id: 'chrono',
    name: 'CHRONO-01',
    cat: 'Cronógrafo híbrido · Edição Black',
    tag: 'Lançamento',
    desc: 'Caixa em cerâmica preta, mostrador esqueletizado e mecanismo automático visível pelo fundo em safira. Tiragem limitada a 1.000 peças.',
    price: 6490,
    specs: [['Caixa', 'Cerâmica · 44 mm'], ['Mecanismo', 'Automático, cronógrafo'], ['Reserva de marcha', '72 h'], ['Vidro', 'Safira, fundo aberto'], ['Resistência', '100 m']],
  },
];

export const money = (v) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: BRAND.currency, maximumFractionDigits: 0 });
