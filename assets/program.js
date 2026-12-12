/* Reunião 10/12: regras e jornadas do protótipo. Sem APIs ou pagamentos reais. */
(function () {
  'use strict';
  const A = window.App, E = A.esc;
  const clone = A.clone;
  const CATALOG = [
    { id: 'solar', name: 'Protetor solar facial FPS 50', cat: 'dermo', price: 79.90, previous: 99.90, stock: true, campaign: 'k1', promotion: true, coupon: false },
    { id: 'serum', name: 'Sérum facial vitamina C', cat: 'dermo', price: 119.90, previous: 139.90, stock: true, campaign: 'k1', coupon: true },
    { id: 'micelar', name: 'Água micelar 200 ml', cat: 'beleza', price: 29.90, stock: true, campaign: 'k2', coupon: true },
    { id: 'kit', name: 'Kit de cuidados marca própria', cat: 'mp', price: 69.90, stock: true, campaign: 'k2', coupon: true },
    { id: 'fralda', name: 'Fraldas infantis pacote econômico', cat: 'infantil', price: 49.90, stock: true, campaign: 'k1', coupon: false, promotion: true },
    { id: 'shampoo', name: 'Shampoo uso diário', cat: 'higiene', price: 19.90, stock: true, campaign: 'k1', coupon: true },
    { id: 'hidratante', name: 'Hidratante corporal 400 ml', cat: 'beleza', price: 34.90, stock: false, campaign: 'k2', coupon: true },
    { id: 'infantil', name: 'Protetor solar infantil', cat: 'infantil', price: 59.90, stock: true, campaign: 'k1', coupon: true },
  ];
  const PEOPLE = [
    { id: 'af1', name: 'Moisés Vilela (exemplo)', first: 'Moisés', slug: 'moises', group: 'publico', personType: 'PF', document: 'Documento de demonstração', email: 'moises@exemplo.invalid', phone: '(41) 00000-0000', city: 'Curitiba', uf: 'PR', coupon: 'MOISES5', active: true, employeeVerified: false, terms: true, trueData: true, module: 'afiliados', selected: ['solar', 'serum', 'kit'], title: 'Achadinhos do Moisés', description: 'Ofertas selecionadas para o seu dia a dia.', pix: 'moises@exemplo.invalid' },
    { id: 'af2', name: 'Ana Souza (exemplo)', first: 'Ana', slug: 'ana', group: 'colaborador', personType: 'PJ', document: 'CNPJ de demonstração', company: 'Ana Conteúdo Exemplo', email: 'ana@exemplo.invalid', phone: '(41) 00000-0000', city: 'Londrina', uf: 'PR', coupon: 'ANA5', active: true, employeeVerified: true, terms: true, trueData: true, module: 'afiliados', selected: ['fralda', 'shampoo'], title: 'Escolhas da Ana', description: 'Minha seleção de ofertas.', pix: 'ana@exemplo.invalid' },
    { id: 'af3', name: 'Bruna Takeda (exemplo)', first: 'Bruna', slug: 'bruna', group: 'ouro', personType: 'PF', document: 'Documento de demonstração', email: 'bruna@exemplo.invalid', phone: '(41) 00000-0000', city: 'Curitiba', uf: 'PR', coupon: 'BRUNA10', active: true, employeeVerified: false, terms: true, trueData: true, module: 'ambos', selected: ['solar', 'micelar'], title: 'Seleção da Bruna', description: 'Beleza e cuidado.', pix: 'bruna@exemplo.invalid' },
  ];
  const GROUPS = { publico: 'Público geral', colaborador: 'Colaboradores', prata: 'Parceiros Prata', ouro: 'Parceiros Ouro' };
  const INIT_RULES = [];
  ['publico', 'colaborador', 'prata', 'ouro'].forEach((g) => window.VC.CATEGORIES.filter(c => !c.blocked).forEach((c) => INIT_RULES.push({ group: g, cat: c.id, rate: g === 'colaborador' ? 6 : g === 'ouro' ? 9 : g === 'prata' ? 7 : 5, discount: g === 'colaborador' ? 5 : 0 })));
  function state() {
    const s = A.S;
    if (!s.program || s.program.version !== 1) s.program = { version: 1, current: 'af1', people: clone(PEOPLE), products: clone(CATALOG), rules: clone(INIT_RULES), orders: [], links: [], log: [], conflict: 'manual', eligibility: 'ambos', api: 'aguardando documentação', closing: { reviewed: false, approved: false }, claims: [], lessons: [], lastSync: null };
    return s.program;
  }
  const person = (id) => state().people.find(p => p.id === (id || state().current));
  const product = (id) => state().products.find(p => p.id === id);
  const campaign = (id) => A.S.campaigns.find(c => c.id === id);
  const log = (what) => { state().log.unshift({ at: new Date().toLocaleString('pt-BR'), what }); A.save(); };
  const round = (x) => Math.round((x + Number.EPSILON) * 100) / 100;
  const available = (item) => item && item.stock && (!item.validUntil || item.validUntil >= '2027-03-13');
  function rule(p, item) {
    const c = campaign(item.campaign), category = A.S.categories.find(x => x.id === item.cat);
    if (!category || category.blocked) return { rate: 0, discount: 0, source: 'Categoria não elegível' };
    const override = c && c.commissionOverrides && c.commissionOverrides[p.group + ':' + item.cat];
    const r = state().rules.find(r => r.group === p.group && r.cat === item.cat);
    return { rate: override != null ? Number(override) : r ? r.rate : category.rate, discount: item.coupon && r ? r.discount : 0, source: override != null ? 'Campanha' : 'Grupo e categoria' };
  }
  const allowed = (p) => p && p.active && (state().eligibility === 'ambos' || p.personType.toLowerCase() === state().eligibility) && (p.group !== 'colaborador' || p.employeeVerified);
  const eligible = (p,item) => { const c=item&&campaign(item.campaign),cat=item&&A.S.categories.find(x=>x.id===item.cat);return !!(allowed(p)&&item&&cat&&!cat.blocked&&(!c||!c.eligibleGroups||c.eligibleGroups.includes(p.group))); };
  function makeLink(id, owner) {
    const p = person(owner), item = product(id);
    if (!allowed(p)) throw Error('Participação pendente ou modalidade não habilitada.');
    if (!available(item)) throw Error('Produto indisponível ou oferta expirada.');
    if (!eligible(p,item)) throw Error('Seu grupo não é elegível para esta campanha ou categoria.');
    const u = new URL('https://www.farmaciasnissei.com.br/');
    u.search = new URLSearchParams({ utm_source: 'afiliados', utm_medium: 'indicacao', utm_campaign: item.campaign, utm_content: item.id, affiliate_id: p.id, produto_demo: item.id }).toString();
    const existing = state().links.find(l => l.person === p.id && l.product === id);
    if (!existing) state().links.unshift({ person: p.id, product: id, url: u.href });
    A.save(); return u.href;
  }
  function ingest(event) {
    const s = state();
    if (!event.id || !Array.isArray(event.items) || !event.items.length) throw Error('Pedido e itens são obrigatórios.');
    if (s.orders.some(o => o.id === event.id)) return { duplicate: true, order: s.orders.find(o => o.id === event.id) };
    const linkP = event.linkPerson && person(event.linkPerson), couponP = event.couponPerson && person(event.couponPerson);
    if (!linkP && !couponP) throw Error('Pedido sem atribuição identificável.');
    const conflict = !!(linkP && couponP && linkP.id !== couponP.id);
    let p = couponP || linkP;
    if (conflict) p = s.conflict === 'cupom' ? couponP : s.conflict === 'link' ? linkP : null;
    if (p && !allowed(p)) throw Error('Participante inelegível para este pedido.');
    const lines = event.items.map(x => {
      const item = product(x.id), qty = Number(x.qty || 1);
      if (!available(item) || !Number.isInteger(qty) || qty < 1 || qty > 99) throw Error('Item indisponível, expirado ou quantidade inválida.');
      if (couponP && !item.coupon) throw Error('Esta oferta não permite cupom. Simule a compra apenas pelo link.');
      if (p && !eligible(p,item)) throw Error('Grupo não elegível para a campanha ou categoria deste item.');
      const r = p ? rule(p, item) : { rate: 0, discount: 0, source: 'Conflito em análise' };
      const discount = couponP ? rule(couponP, item).discount : 0;
      const value = round(item.price * qty * (1 - discount / 100));
      const candidates = {};
      [linkP,couponP].filter(Boolean).forEach(candidate => { candidates[candidate.id] = clone(rule(candidate,item)); });
      return { id: item.id, name: item.name, campaign: item.campaign, category: item.cat, qty, value, discount, candidates, rate: r.rate, source: r.source, commission: round(value * r.rate / 100) };
    });
    const order = { id: event.id, date: '13/03/2027', person: p ? p.id : null, linkPerson: linkP ? linkP.id : null, couponPerson: couponP ? couponP.id : null, via: linkP && couponP ? 'link + cupom' : linkP ? 'link' : 'cupom', status: p ? 'pendente' : 'conflito', lines, value: round(lines.reduce((a,x)=>a+x.value,0)), commission: round(lines.reduce((a,x)=>a+x.commission,0)), rulesVersion: s.ruleVersion || 1 };
    s.orders.unshift(order); s.closing = { reviewed: false, approved: false }; log('Pedido ' + order.id + ' importado: ' + order.via + (conflict ? ' · conflito de atribuição' : '')); return { duplicate: false, order };
  }
  function resolve(id, owner) {
    const o = state().orders.find(x=>x.id===id), p = person(owner);
    if (!o || o.status !== 'conflito' || !p || !allowed(p) || ![o.linkPerson,o.couponPerson].includes(p.id)) throw Error('Resolução inválida.');
    if(o.lines.some(x=>!eligible(p,product(x.id))))throw Error('Participante não elegível para os itens do pedido.');
    o.person = p.id; o.status = 'pendente'; o.lines.forEach(x=>{ const r=x.candidates && x.candidates[p.id] || rule(p,product(x.id)); x.rate=r.rate; x.source=r.source; x.commission=round(x.value*r.rate/100); }); o.commission=round(o.lines.reduce((a,x)=>a+x.commission,0)); state().closing={reviewed:false,approved:false}; log('Conflito ' + id + ' resolvido para ' + p.name);
  }
  function totals(owner, filters) {
    const f=filters||{};
    const rows=state().orders.filter(o=>{const date=o.date.split('/').reverse().join('-'),p=person(o.person);return (!owner||o.person===owner)&&(!f.from||date>=f.from)&&(!f.to||date<=f.to)&&(!f.via||o.via===f.via)&&(!f.group||o.person&&p&&p.group===f.group)&&(!f.status||o.status===f.status);}), valid=rows.filter(o=>!['cancelada','conflito'].includes(o.status));
    const sum=(list,k)=>round(list.reduce((a,o)=>a+o[k],0));
    return { rows, revenue:sum(valid,'value'), commission:sum(valid,'commission'), pending:sum(valid.filter(o=>o.status==='pendente'),'commission'), approved:sum(valid.filter(o=>o.status==='aprovada'),'commission'), paid:round(valid.filter(o=>o.status==='paga').reduce((n,o)=>n+(o.paidCommission==null?o.commission:o.paidCommission),0)), adjustment:round(valid.reduce((n,o)=>n+(o.clawback||0),0)), count:valid.length, conflicts:rows.filter(o=>o.status==='conflito').length };
  }
  function refund(id, percent, reason) {
    const o=state().orders.find(x=>x.id===id);
    if(!o||!['pendente','aprovada','paga'].includes(o.status)||!Number.isFinite(percent)||percent<=0||percent>100||!reason)throw Error('Informe pedido elegível, percentual acumulado de 0 a 100 e motivo.');
    if(percent<=(o.refundPercent||0))throw Error('O percentual acumulado precisa superar o estorno anterior.');
    if(!o.originalLines){o.originalLines=clone(o.lines);o.originalValue=o.value;o.originalCommission=o.commission;}
    if(o.status==='paga'&&o.paidCommission==null)o.paidCommission=o.commission;
    o.refundPercent=percent;o.refundReason=reason;o.lines=o.originalLines.map(x=>Object.assign({},clone(x),{value:round(x.value*(1-percent/100)),commission:round(x.commission*(1-percent/100))}));
    o.value=round(o.lines.reduce((n,x)=>n+x.value,0));o.commission=round(o.lines.reduce((n,x)=>n+x.commission,0));
    if(o.status==='paga')o.clawback=round(o.commission-o.paidCommission);
    else if(percent===100)o.status='cancelada';
    state().closing={reviewed:false,approved:false};log('Estorno acumulado '+percent+'% em '+id+': '+reason);return o;
  }
  function setStatus(id, next) {
    const o=state().orders.find(x=>x.id===id);
    if(!o || !['aprovada','cancelada'].includes(next) || !['pendente','aprovada'].includes(o.status)) throw Error('Transição de pedido inválida.');
    o.status=next; state().closing={reviewed:false,approved:false}; log('Pedido '+id+': '+next);
  }
  function seed() {
    const s=state(); if(s.seeded)return;
    ingest({id:'DEMO-1001',linkPerson:'af1',items:[{id:'solar',qty:2}]});
    ingest({id:'DEMO-1002',couponPerson:'af2',items:[{id:'kit',qty:1}]});
    ingest({id:'DEMO-1003',linkPerson:'af3',couponPerson:'af3',items:[{id:'serum',qty:1}]});
    s.orders[1].status='aprovada';s.orders[2].status='aprovada'; s.seeded=true;A.save();
  }
  function saveRule(group,cat,rate,discount) {
    if(!GROUPS[group] || !A.S.categories.some(c=>c.id===cat&&!c.blocked))throw Error('Grupo ou categoria inválido.');
    if(!Number.isFinite(rate)||rate<0||rate>30||!Number.isFinite(discount)||discount<0||discount>30)throw Error('Informe percentuais de 0 a 30.');
    const r=state().rules.find(r=>r.group===group&&r.cat===cat);Object.assign(r,{rate,discount});state().ruleVersion=(state().ruleVersion||1)+1;log('Regra atualizada: '+GROUPS[group]+' / '+A.catName(cat)+'. Pedidos anteriores preservados.');
  }
  const REQUIREMENTS = [
    ['AF01','Afiliados','Cadastro sem audiência ou produção de vídeo','/cadastro/afiliado','Prioritário'],
    ['AF02','Afiliados','Links por produto, campanha e participante','/afiliado/links','Prioritário'],
    ['AF03','Afiliados','Ofertas sem cupom e sem desconto adicional','/afiliado/ofertas','Prioritário'],
    ['AF04','Afiliados','Link e cupom com regra de comissão equivalente','/afiliado/links','Prioritário'],
    ['AF05','Afiliados','Extrato por origem, pedido e situação','/afiliado/vendas','Prioritário'],
    ['AF06','Afiliados','Tutoriais sem barreira de vídeo obrigatório','/afiliado/academia','Prioritário'],
    ['RE01','Regras','Grupos comerciais e colaboradores verificados','/admin/participantes','Prioritário'],
    ['RE02','Regras','Comissão e desconto por grupo e categoria','/admin/regras','Prioritário'],
    ['RE03','Regras','Precedência de campanha e preservação histórica','/admin/regras','Prioritário'],
    ['RE04','Regras','Conflito link/cupom e revisão humana','/admin/atribuicao','Prioritário'],
    ['RE05','Regras','Idempotência por pedido e cancelamentos','/admin/integracoes','Prioritário'],
    ['CA01','Cadastro','PF/PJ com campos específicos e veracidade','/cadastro/afiliado','Prioritário'],
    ['CA02','Cadastro','Elegibilidade PF/PJ parametrizável','/admin/participantes','Decisão Nissei'],
    ['VI01','Vitrine','URL pessoal e personalização básica','/afiliado/vitrine','Opcional'],
    ['VI02','Vitrine','Seleção do catálogo e compartilhamento','/loja/moises','Opcional'],
    ['VI03','Vitrine','Preços e disponibilidade controlados pela Nissei','/admin/catalogo','Opcional'],
    ['CR01','Creators','Cachê, permuta e modelo combinado','/admin/creators','Módulo Creators'],
    ['CR02','Creators','Campanhas, briefing, calendário e revisão','/admin/entregas','Módulo Creators'],
    ['CR03','Creators','Galeria, métricas e comentários','/admin/conteudos','Módulo Creators'],
    ['CR04','Creators','Direitos de uso e impulsionamento por asset','/admin/direitos','Módulo Creators'],
    ['CR05','Creators','Solicitação de publicação da marca e feed no site','/admin/direitos','Opcional'],
    ['GE01','Gestão','Painéis e exportação separados por módulo','/admin/relatorios','Prioritário'],
    ['GE02','Gestão','Fechamento revisado e exportação ao financeiro','/admin/comissoes','Prioritário'],
    ['IN01','Integrações','Contrato de API e matriz de responsabilidade','/admin/integracoes','Dependência externa'],
    ['IN02','Integrações','Teste de compra até atribuição e comissão','/afiliado/simular','Homologação externa'],
    ['ES01','Escopo','Propostas separadas e vitrine independente','/escopo','Comercial'],
  ];
  seed();
  window.NP={state,person,product,campaign,rule,allowed,eligible,available,makeLink,ingest,resolve,refund,totals,setStatus,saveRule,log,round,GROUPS,REQUIREMENTS};
})();
