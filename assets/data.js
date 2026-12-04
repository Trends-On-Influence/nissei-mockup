/* Nissei Creators — dados fictícios do mockup (cenário simulado: março/2027, ~6 semanas após o lançamento na convenção) */
(function () {
  'use strict';
  let seed = 20261204;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];

  // Praças (a confirmar com a Nissei). total = criadores cadastrados estimados por estado
  const UF = {
    PR: { n: 'Paraná', total: 3620, cities: ['Curitiba', 'Londrina', 'Maringá', 'Ponta Grossa', 'Cascavel', 'São José dos Pinhais', 'Foz do Iguaçu'] },
    SC: { n: 'Santa Catarina', total: 1040, cities: ['Joinville', 'Florianópolis', 'Blumenau', 'Itajaí'] },
    SP: { n: 'São Paulo', total: 580, cities: ['Presidente Prudente', 'Ourinhos', 'Assis'] },
  };
  const NICHES = ['Skincare', 'Beleza', 'Maternidade', 'Fitness', 'Saúde e bem-estar', 'Lifestyle', 'Humor', 'Família'];
  const NETS = ['Instagram', 'TikTok', 'Instagram + TikTok'];

  // Categorias do e-commerce e comissão padrão (editável no painel). Medicamentos fora do programa (validar com jurídico/ANVISA)
  const CATEGORIES = [
    { id: 'dermo', name: 'Dermocosméticos', rate: 8, icon: 'sparkles' },
    { id: 'beleza', name: 'Beleza', rate: 7, icon: 'heart' },
    { id: 'mp', name: 'Marca própria Nissei', rate: 12, icon: 'star', own: true },
    { id: 'higiene', name: 'Higiene pessoal', rate: 5, icon: 'leaf' },
    { id: 'infantil', name: 'Infantil', rate: 5, icon: 'users' },
    { id: 'saude', name: 'Saúde (não medicamentos)', rate: 4, icon: 'shield' },
    { id: 'mercearia', name: 'Mercearia', rate: 3, icon: 'package' },
    { id: 'meds', name: 'Medicamentos', rate: 0, icon: 'lock', blocked: true },
  ];

  // Níveis por vendas acumuladas (R$) com bônus de comissão em pontos percentuais
  const TIERS = [['Bronze', 0, 0], ['Prata', 1500, 1], ['Ouro', 5000, 2], ['Diamante', 12000, 3]];

  const FIRST = ['Ana', 'Bruna', 'Carla', 'Daniela', 'Eduarda', 'Fernanda', 'Gabriela', 'Helena', 'Isabela', 'Juliana', 'Karina', 'Larissa', 'Mariana', 'Natália', 'Paula', 'Rafaela', 'Sabrina', 'Tatiane', 'Vanessa', 'Yasmin', 'Lucas', 'Pedro', 'Rafael', 'Thiago', 'Gustavo', 'Bianca', 'Camila', 'Letícia', 'Priscila', 'Renata'];
  const LAST = ['Takeda', 'Oliveira', 'Souza', 'Kowalski', 'Nakamura', 'Ferreira', 'Lima', 'Ribeiro', 'Martins', 'Yamada', 'Costa', 'Almeida', 'Carvalho', 'Gomes', 'Barbosa', 'Moraes', 'Pereira', 'Szymanski', 'Rocha', 'Teixeira'];

  const creators = [];
  const ufKeys = Object.keys(UF);
  for (let i = 1; i <= 320; i++) {
    const r = rnd(); const uf = r < 0.69 ? 'PR' : r < 0.89 ? 'SC' : 'SP';
    const city = rnd() < 0.5 ? UF[uf].cities[0] : pick(UF[uf].cities);
    const first = pick(FIRST); const last = pick(LAST); const name = first + ' ' + last;
    const handle = '@' + (first + '.' + last).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + (rnd() < 0.3 ? Math.floor(rnd() * 90 + 10) : '');
    const followers = Math.round(Math.exp(7 + rnd() * 4.6)); // ~1,1 mil a ~110 mil
    const s = rnd();
    const status = s < 0.12 ? 'pendente' : s < 0.17 ? 'reprovado' : s < 0.22 ? 'inativo' : 'ativo';
    const type = rnd() < 0.86 ? 'afiliado' : rnd() < 0.7 ? 'permutado' : 'ugc';
    const active = status === 'ativo';
    const orders = active && rnd() < 0.2 ? Math.max(1, Math.round(Math.pow(rnd(), 3) * 7)) : 0; // a maioria ainda não vendeu (gargalo)
    const sales = Math.round(orders * (80 + rnd() * 60));
    creators.push({
      id: i, name, first, handle, net: pick(NETS), followers, engagement: Math.round((1 + rnd() * 7) * 10) / 10,
      uf, city, niches: [pick(NICHES)].concat(rnd() < 0.5 ? [pick(NICHES)] : []).filter((v, j, a) => a.indexOf(v) === j),
      status, type, coupon: active ? (first.toUpperCase().normalize('NFD').replace(/[̀-ͯ]/g, '') + (10 + (i % 5) * 5)) : null,
      orders, sales, posts: active ? Math.round(rnd() * 14) : 0, lifetime: sales + Math.round(rnd() * 3000 * (active ? 1 : 0)),
      joined: (active || status === 'inativo') ? pick(['03/02', '05/02', '11/02', '18/02', '25/02', '04/03', '10/03']) : '—',
      score: Math.round(30 + rnd() * 69), onboarding: active ? Math.floor(rnd() * 4) + (orders ? 1 : 0) : 0,
    });
  }
  // Personas usadas nas jornadas
  Object.assign(creators[0], { name: 'Bruna Takeda', first: 'Bruna', handle: '@bruna.takeda', net: 'Instagram + TikTok', followers: 18400, engagement: 5.8, uf: 'PR', city: 'Curitiba', niches: ['Skincare', 'Beleza'], status: 'ativo', type: 'afiliado', coupon: 'BRUNA10', orders: 9, sales: 1340, posts: 9, lifetime: 3550, score: 91, joined: '05/02', onboarding: 4, me: true });
  Object.assign(creators[1], { name: 'Larissa Kowalski', first: 'Larissa', handle: '@lari.kowalski', net: 'TikTok', followers: 64200, engagement: 7.1, uf: 'PR', city: 'Curitiba', niches: ['Beleza', 'Humor'], status: 'ativo', type: 'afiliado', coupon: 'LARI15', orders: 24, sales: 2890, posts: 14, lifetime: 5320, score: 96, onboarding: 4 });
  Object.assign(creators[2], { name: 'Mariana Nakamura', first: 'Mariana', handle: '@mari.nakamura', net: 'Instagram', followers: 27900, engagement: 6.3, uf: 'PR', city: 'Londrina', niches: ['Maternidade', 'Família'], status: 'ativo', type: 'afiliado', coupon: 'MARI10', orders: 18, sales: 2140, posts: 11, lifetime: 3960, score: 93, onboarding: 4 });
  Object.assign(creators[3], { name: 'Thiago Yamada', first: 'Thiago', handle: '@thi.yamada', net: 'Instagram + TikTok', followers: 41300, engagement: 4.9, uf: 'SC', city: 'Joinville', niches: ['Fitness', 'Saúde e bem-estar'], status: 'ativo', type: 'afiliado', coupon: 'THIAGO10', orders: 15, sales: 1810, posts: 8, lifetime: 3120, score: 88, onboarding: 4 });
  Object.assign(creators[4], { name: 'Camila Souza', first: 'Camila', handle: '@camis.souza', net: 'Instagram', followers: 9800, engagement: 8.2, uf: 'PR', city: 'Maringá', niches: ['Skincare'], status: 'ativo', type: 'permutado', coupon: 'CAMIS10', orders: 6, sales: 640, posts: 6, lifetime: 1190, score: 84, onboarding: 3 });
  Object.assign(creators[5], { name: 'Gabriela Ribeiro', first: 'Gabriela', handle: '@gabiribeiro.skin', net: 'Instagram', followers: 15600, engagement: 6.6, uf: 'PR', city: 'Curitiba', niches: ['Skincare', 'Lifestyle'], status: 'pendente', type: 'afiliado', coupon: null, orders: 0, sales: 0, posts: 0, lifetime: 0, score: 89, onboarding: 0 });
  Object.assign(creators[6], { name: 'Yasmin Ferreira', first: 'Yasmin', handle: '@yasfer', net: 'TikTok', followers: 3100, engagement: 2.1, uf: 'SC', city: 'Blumenau', niches: ['Humor'], status: 'pendente', type: 'afiliado', coupon: null, orders: 0, sales: 0, posts: 0, lifetime: 0, score: 38, onboarding: 0, flag: 'Perfil privado no momento da análise' });

  // Campanhas
  const CAMPAIGNS = [
    { id: 'k1', title: 'Verão Dermo Nissei', type: 'comissao', status: 'ativa', join: 'auto', prefix: 'VERAO', period: '01/03 a 31/03', ends: '31/03', cats: ['dermo', 'beleza'], discount: 10, hashtag: '#NisseiCreators', open: true, participants: 1240, sales: 186400, orders: 1520, posts: 2310, tone: 'blue',
      brief: 'Mostre sua rotina de cuidados no verão com dermocosméticos comprados na Nissei. Fale da sua experiência real, mostre o produto e o cupom na tela. Sinalize a parceria com #publi.',
      products: ['Protetor solar facial FPS 50', 'Água micelar 200 ml', 'Hidratante corporal pós-sol', 'Sérum vitamina C'] },
    { id: 'k2', title: 'Mês da Mulher · Beleza', type: 'ambos', status: 'ativa', join: 'aprovacao', prefix: 'MULHER', period: '08/03 a 31/03', ends: '31/03', cats: ['beleza', 'mp'], discount: 12, hashtag: '#NisseiMulheres', open: true, participants: 380, sales: 61200, orders: 540, posts: 610, tone: 'sun', kit: 'Kit maquiagem + skincare marca própria (até 40 criadoras selecionadas)',
      brief: 'Conteúdo celebrando o mês da mulher. As 40 criadoras com melhor desempenho em fevereiro recebem o kit; todas ganham comissão pelo cupom.',
      products: ['Kit maquiagem básica', 'Demaquilante marca própria', 'Máscara facial', 'Esmaltes'] },
    { id: 'k3', title: 'Lançamento marca própria (permutados)', type: 'permuta', status: 'ativa', join: 'convite', prefix: 'NISSEITEM', period: '01/03 a 15/04', ends: '15/04', cats: ['mp'], discount: 15, hashtag: '#NisseiTem', open: false, participants: 40, sales: 18900, orders: 210, posts: 64, tone: 'violet', kit: 'Linha de higiene marca própria (5 itens)',
      brief: 'Receba a nova linha, grave 1 Reels/TikTok de unboxing e 1 de uso em até 15 dias. O briefing completo chega no seu WhatsApp e você agenda a data de entrega.',
      products: ['Sabonete líquido', 'Shampoo', 'Condicionador', 'Desodorante', 'Hidratante'] },
    { id: 'k4', title: 'Volta às aulas · Infantil', type: 'comissao', status: 'encerrada', join: 'auto', prefix: 'AULAS', period: '01/02 a 28/02', ends: '28/02', cats: ['infantil', 'higiene'], discount: 10, hashtag: '#NisseiVoltaAsAulas', open: true, participants: 860, sales: 74300, orders: 812, posts: 1180, tone: 'teal',
      brief: 'Kit de higiene e cuidados para a volta às aulas.', products: ['Protetor solar infantil', 'Repelente', 'Lenços umedecidos'] },
    { id: 'k5', title: 'Dia das Mães', type: 'comissao', status: 'rascunho', join: 'aprovacao', prefix: 'MAES', period: '20/04 a 12/05', ends: '12/05', cats: ['dermo', 'beleza', 'mp'], discount: 10, hashtag: '#NisseiMaes', open: true, participants: 0, sales: 0, orders: 0, posts: 0, tone: 'coral',
      brief: 'Sugestões de presente para o Dia das Mães.', products: ['Kits de presente', 'Perfumaria'] },
  ];

  // Vendas de março das campanhas ativas = total da base escalado (fonte única com o painel)
  // mesma regra de App.estimate: proporcional por UF
  const MAR_TOTAL = Math.round(Object.keys(UF).reduce((t, u) => { const l = creators.filter((c) => c.uf === u); return t + l.reduce((x, c) => x + c.sales, 0) * UF[u].total / (l.length || 1); }, 0));
  [['k1', 0.703], ['k2', 0.238], ['k3', 0.059]].forEach(([id, sh]) => { const c = CAMPAIGNS.find((x) => x.id === id); c.sales = Math.round(MAR_TOTAL * sh); c.orders = Math.round(c.sales / 118); });

  // Pedidos atribuídos ao cupom da persona (vêm da API de cupons do e-commerce)
  const ORDERS = [
    ['#88213', '12/03', 189.9, 'dermo', 'pendente'], ['#88190', '12/03', 64.5, 'beleza', 'pendente'], ['#88102', '11/03', 312.4, 'dermo', 'pendente'],
    ['#87955', '09/03', 98.7, 'mp', 'aprovada'], ['#87811', '08/03', 145.2, 'dermo', 'aprovada'], ['#87640', '06/03', 52.9, 'higiene', 'cancelada'],
    ['#87502', '05/03', 228.0, 'dermo', 'aprovada'], ['#87411', '04/03', 76.3, 'beleza', 'aprovada'], ['#87302', '03/03', 134.8, 'mp', 'aprovada'],
    ['#87188', '02/03', 89.9, 'infantil', 'aprovada'],
  ].map(([id, date, value, cat, st]) => ({ id, date, value, cat, st, campaign: (cat === 'dermo' || cat === 'beleza') ? 'k1' : null, coupon: (cat === 'dermo' || cat === 'beleza') ? 'VERAO-BRUNA' : 'BRUNA10' }));

  const valid = ORDERS.filter((o) => o.st !== 'cancelada');
  const marSales = Math.round(valid.reduce((a, o) => a + o.value, 0) * 100) / 100;
  const STATEMENTS = [
    { m: 'Fevereiro/2027', orders: 21, sales: 2210, comm: 168.4, bonus: 0, status: 'paga', paid: '10/03 via Pix' },
    { m: 'Março/2027', orders: valid.length, sales: marSales, comm: 0, bonus: 0, status: 'em apuração', paid: 'previsto 10/04' },
  ];
  // Persona coerente com o extrato: vendas de março = pedidos do cupom; acumulado = fev + mar (nível Prata)
  Object.assign(creators[0], { orders: valid.length, sales: marSales, lifetime: Math.round(2210 + marSales) });

  // Entregas dos permutados (kanban)
  const STAGES = ['Briefing enviado', 'Data agendada', 'Aguardando conteúdo', 'Em revisão', 'Aprovado', 'Publicado'];
  const DELIVERIES = [
    ['Camila Souza', '@camis.souza', 'Reels unboxing', 'Em revisão', '14/03', 1], ['Camila Souza', '@camis.souza', 'Reels de uso', 'Data agendada', '22/03', 0],
    ['Renata Moraes', '@re.moraes', 'TikTok unboxing', 'Aguardando conteúdo', '13/03', 0], ['Paula Lima', '@paulalima', 'Reels unboxing', 'Aprovado', '10/03', 0],
    ['Paula Lima', '@paulalima', 'Reels de uso', 'Publicado', '08/03', 0], ['Sabrina Gomes', '@sabri.gomes', 'Stories (3)', 'Publicado', '07/03', 0],
    ['Tatiane Rocha', '@tati.rocha', 'TikTok de uso', 'Briefing enviado', '—', 0], ['Helena Costa', '@helenacosta', 'Reels unboxing', 'Em revisão', '12/03', 2],
    ['Isabela Martins', '@isa.martins', 'Reels unboxing', 'Aguardando conteúdo', '11/03', 0], ['Karina Szymanski', '@kari.szy', 'TikTok unboxing', 'Data agendada', '18/03', 0],
  ].map(([who, handle, what, stage, due, rev], i) => ({ id: 'e' + (i + 1), who, handle, what, stage, due, rev, campaign: 'k3', late: stage === 'Aguardando conteúdo' && i % 2 === 0 }));

  // Conteúdos captados (hashtag / marcação), com vendas pelo cupom
  const POSTS = [
    { who: 'Larissa Kowalski', handle: '@lari.kowalski', net: 'TikTok', type: 'Vídeo', campaign: 'k1', views: 182000, likes: 14200, comments: 611, sales: 3120, sentiment: [78, 17, 5], tone: 'blue' },
    { who: 'Bruna Takeda', handle: '@bruna.takeda', net: 'Instagram', type: 'Reels', campaign: 'k1', views: 41200, likes: 3880, comments: 214, sales: 980, sentiment: [82, 14, 4], tone: 'sun' },
    { who: 'Mariana Nakamura', handle: '@mari.nakamura', net: 'Instagram', type: 'Carrossel', campaign: 'k2', views: 22800, likes: 2130, comments: 167, sales: 980, sentiment: [74, 21, 5], tone: 'coral' },
    { who: 'Thiago Yamada', handle: '@thi.yamada', net: 'TikTok', type: 'Vídeo', campaign: 'k1', views: 67400, likes: 5310, comments: 298, sales: 1210, sentiment: [69, 24, 7], tone: 'teal' },
    { who: 'Camila Souza', handle: '@camis.souza', net: 'Instagram', type: 'Reels', campaign: 'k3', views: 12900, likes: 1420, comments: 88, sales: 410, sentiment: [85, 12, 3], tone: 'violet' },
    { who: 'Paula Lima', handle: '@paulalima', net: 'Instagram', type: 'Stories', campaign: 'k3', views: 6100, likes: 0, comments: 0, sales: 190, sentiment: [0, 0, 0], tone: 'leaf' },
  ];

  // Academia (onboarding para reduzir abandono)
  const ACADEMY = [
    { id: 'a1', title: 'Como funciona o Nissei Creators', dur: '2 min', must: true },
    { id: 'a2', title: 'Seu cupom: onde colocar e como explicar', dur: '3 min', must: true },
    { id: 'a3', title: 'O que pode e o que não pode (publicidade, ANVISA e #publi)', dur: '4 min', must: true },
    { id: 'a4', title: 'Roteiro de vídeo que vende em 30 segundos', dur: '5 min' },
    { id: 'a5', title: 'Como escolher produtos com mais comissão', dur: '3 min' },
    { id: 'a6', title: 'Live de dúvidas com o time Nissei (gravação)', dur: '28 min' },
  ];

  const PRIZES = [
    { pos: 1, title: 'Jantar para 2 + R$ 500 em produtos', icon: 'trophy' },
    { pos: 2, title: 'Almoço para 2 + R$ 300 em produtos', icon: 'award' },
    { pos: 3, title: 'Kit Nissei de R$ 200', icon: 'gift' },
  ];

  window.VC = {
    UF, NICHES, NETS, CATEGORIES, TIERS, creators, CAMPAIGNS, ORDERS, STATEMENTS, STAGES, DELIVERIES, POSTS, ACADEMY, PRIZES,
    total: Object.values(UF).reduce((a, u) => a + u.total, 0),
    scale: Object.values(UF).reduce((a, u) => a + u.total, 0) / 320,
  };
})();
