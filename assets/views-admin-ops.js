/* Painel Nissei (admin, operação): comissões, entregas, conteúdos, gamificação, relatórios e integrações */
(function () {
  'use strict';
  const { route, on, esc, fmt, k, avatar, toast, modal, modalH, closeModal, drawer, closeDrawer, go, save, render, brl, brl0 } = App;
  const VC = window.VC;
  const S = () => App.S;
  const A = { shell: 'admin' };
  const arr = (x) => Array.isArray(x) ? x : [];
  const pct = (n, d) => (d ? Math.round(n / d * 1000) / 10 : 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + '%';
  const dec = (n) => Number(n || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const qs = (q) => { const p = new URLSearchParams(); Object.keys(q).forEach((key) => { if (q[key]) p.set(key, q[key]); }); const s = p.toString(); return s ? '?' + s : ''; };

  // ------------------------------------------------------------ CSS local (prefixo .ad-)
  if (!document.getElementById('ad-ops-css')) {
    const st = document.createElement('style'); st.id = 'ad-ops-css';
    st.textContent = `
    .ad-steps{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;margin-bottom:16px}
    .ad-step{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:var(--line-2);font-size:13px;font-weight:700;color:var(--muted);min-width:0}
    .ad-step .n{width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#fff;box-shadow:inset 0 0 0 1px var(--line);flex:none;font-size:12px}
    .ad-step.cur{background:var(--teal-50);color:var(--teal)}.ad-step.cur .n{background:var(--teal);color:#fff;box-shadow:none}
    .ad-step.done{background:var(--leaf-50);color:#17763a}.ad-step.done .n{background:var(--leaf);color:#fff;box-shadow:none}
    .ad-step span.t{min-width:0;overflow:hidden;text-overflow:ellipsis}
    .ad-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px}
    .ad-cal .h{font-size:11px;font-weight:800;text-transform:uppercase;color:var(--muted);text-align:center;padding:4px 0}
    .ad-cal .d{min-height:78px;border-radius:10px;background:var(--line-2);padding:5px;font-size:11px;color:var(--muted);min-width:0;overflow:hidden}
    .ad-cal .d.on{background:#fff;box-shadow:inset 0 0 0 1px var(--line)}
    .ad-cal .d b{display:block;margin-bottom:3px}
    .ad-cal .ev{display:block;width:100%;text-align:left;font-size:10.5px;font-weight:700;padding:2px 5px;border-radius:6px;margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:var(--teal-50);color:var(--teal)}
    .ad-cal .ev.late{background:var(--coral-100);color:#b03e36}.ad-cal .ev.ok{background:var(--leaf-100);color:#17763a}
    .ad-qa{display:flex;gap:4px;margin-top:8px}
    .ad-qa button{flex:1;height:26px;border-radius:7px;box-shadow:inset 0 0 0 1px var(--line);font-size:12px;font-weight:700;color:var(--ink-2);display:inline-flex;align-items:center;justify-content:center}
    .ad-qa button:hover{background:var(--line-2)}.ad-qa button[disabled]{opacity:.35;pointer-events:none}
    .ad-wa{display:grid;gap:8px}.ad-wa .m{background:#e7f6e9;border-radius:12px 12px 12px 4px;padding:9px 12px;font-size:13px}
    .ad-wa .m small{display:block;color:var(--muted);margin-bottom:2px;font-weight:700}
    .ad-rate{width:92px;height:34px}
    .ad-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
    .ad-ph{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
    @media (max-width:900px){.ad-steps{grid-template-columns:1fr}.ad-cal .d{min-height:54px}.ad-cal .ev{font-size:9.5px}}
    @media print{.ad-qa,.no-print{display:none!important}}`;
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------ helpers de interface
  const pageH = (title, sub, right) => `<div class="page-h"><div><h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${right ? '<div class="row" style="flex-wrap:wrap">' + right + '</div>' : ''}</div>`;
  const banner = (f, text) => `<div class="phase-banner f${f}">${icon(f === 2 ? 'clock' : 'sparkles', 18)}<div><b>Fase ${f} do roadmap.</b> ${text}</div></div>`;
  const kpi = (lbl, val, delta, ic, down) => `<div class="card kpi"><div class="lbl">${icon(ic, 15)} ${lbl}</div><div class="val money">${val}</div>${delta ? '<div class="delta ' + (down ? 'down' : '') + '">' + delta + '</div>' : ''}</div>`;
  const bars = (data, opts) => {
    const w = 560; const h = 200; const pad = 26; const max = Math.max.apply(null, data.map((d) => d[1]).concat([1])) * 1.1; const bw = (w - pad * 2) / data.length;
    return `<div class="chart"><svg viewBox="0 0 ${w} ${h + 24}" role="img" aria-label="${esc(opts && opts.label || 'gráfico')}">
      ${[0.25, 0.5, 0.75, 1].map((t) => `<line x1="${pad}" x2="${w - pad}" y1="${h - (h - 20) * t}" y2="${h - (h - 20) * t}" stroke="#eef2f1"/>`).join('')}
      ${data.map((d, i) => { const bh = (h - 20) * d[1] / max; const x = pad + i * bw + bw * 0.18; return `<rect x="${x}" y="${h - bh}" width="${bw * 0.64}" height="${bh}" rx="5" fill="${d[2] || 'var(--teal)'}"><title>${esc(d[0])}: ${fmt(d[1])}</title></rect><text class="ax" x="${x + bw * 0.32}" y="${h + 16}" text-anchor="middle">${esc(d[0])}</text>${opts && opts.values ? `<text class="ax" x="${x + bw * 0.32}" y="${h - bh - 6}" text-anchor="middle" style="font-weight:700;fill:var(--ink-2)">${(opts.fmt || k)(d[1])}</text>` : ''}`; }).join('')}
    </svg></div>`;
  };
  const igIcon = (net, type) => icon(type === 'Stories' || net === 'Instagram' ? 'instagram' : 'tiktok', 28);
  const download = (name, text) => {
    const blob = new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 600);
  };
  const csvCell = (v) => { let s = String(v == null ? '' : v); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; };
  const csvNum = (n) => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');

  // ------------------------------------------------------------ estado e constantes (fonte única)
  const MIN_PAY = 20; // valor mínimo de pagamento (R$); abaixo disso a comissão acumula
  const CANCEL = 0.058; // taxa de cancelamento e devolução observada nos pedidos de cupom
  const KIT_COST = 85; // custo médio de um kit de permuta (R$)
  const FEB = { m: 'Fevereiro/2027', orders: 1730, sales: 188400, creators: 148, comm: 11960, paid: '10/03 via Pix', status: 'paga' };
  const STAGE_DAYS = [0.6, 2.4, 5.1, 1.8, 0.9, 0]; // tempo médio (dias) por etapa do kanban
  const PUBLISHED = 'Publicado';
  const ORIG_PRIZES = VC.PRIZES.map((p) => ({ pos: p.pos, title: p.title, icon: p.icon }));
  const FEB_PRIZES = ORIG_PRIZES.map((p) => p.title); // prêmios de fevereiro: foto fixa, não muda com a edição
  const PRIZE_VALUE =[750, 500, 200]; // custo em R$ de cada prêmio do top 3
  const SEED_WA = [
    { at: 'Hoje 09:10', who: 'Karina Szymanski', tpl: 'lembrete_prazo', text: 'Oi, Karina! Seu TikTok de unboxing vence em 18/03. Precisa de ajuda? É só responder aqui.' },
    { at: 'Hoje 08:30', who: 'Helena Costa', tpl: 'revisao_solicitada', text: 'Helena, revisamos o Reels: pode regravar o trecho do cupom? Os detalhes estão no briefing.' },
    { at: 'Ontem 17:42', who: 'Tatiane Rocha', tpl: 'briefing_campanha', text: 'Oi, Tatiane! Chegou o briefing da campanha de lançamento da marca própria. Responda com a data que prefere entregar.' },
    { at: 'Ontem 11:05', who: 'Paula Lima', tpl: 'conteudo_aprovado', text: 'Paula, seu Reels foi aprovado. Pode publicar e lembre de usar #publi na legenda.' },
  ];
  const WA_TPL = [
    ['briefing_campanha', 'Briefing da campanha', 'Oi, {{nome}}! Chegou o briefing da campanha {{campanha}}. Responda com a data em que prefere entregar.'],
    ['cupom_aprovado', 'Cupom aprovado', 'Parabéns, {{nome}}! Seu cadastro foi aprovado. Seu cupom é {{cupom}}.'],
    ['lembrete_prazo', 'Lembrete de prazo', 'Oi, {{nome}}! Seu conteúdo vence em {{data}}. Precisa de ajuda? É só responder.'],
    ['revisao_solicitada', 'Revisão solicitada', '{{nome}}, revisamos seu conteúdo e pedimos um ajuste: {{motivo}}.'],
    ['comissao_paga', 'Comissão paga', '{{nome}}, sua comissão de {{mes}} foi paga: {{valor}} via Pix.'],
  ];
  const stamp = () => { const s = S(); s.clk = (s.clk || 9 * 60 + 12) + 7; const m = s.clk % 1440; return 'Hoje ' + String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
  const syncPrizes = () => { /* a área do criador lê S().prizes quando não está vazio; nada a sincronizar */ };
  const newClosing = () => ({ month: 'Março/2027', imported: false, applied: false, reviewed: false, approved: false, exported: false, paid: false, method: null, hold: {}, limit: 12, approvedOrders: 0, result: null });
  const ensure = () => {
    const s = S();
    s.waLog = arr(s.waLog).length ? s.waLog : SEED_WA.map((x) => Object.assign({}, x));
    s.ecomLog = arr(s.ecomLog);
    s.rights = arr(s.rights); s.favs = arr(s.favs); s.disabled = arr(s.disabled);
    s.contentTags = s.contentTags && typeof s.contentTags === 'object' ? s.contentTags : {};
    s.categories = arr(s.categories).length ? s.categories : App.clone(VC.CATEGORIES);
    s.deliveries = arr(s.deliveries); s.orders = arr(s.orders); s.statements = arr(s.statements);
    s.invDecisions = s.invDecisions && typeof s.invDecisions === 'object' ? s.invDecisions : {};
    s.invoices = s.invoices && typeof s.invoices === 'object' ? s.invoices : {};
    s.apiCheck = s.apiCheck && typeof s.apiCheck === 'object' ? s.apiCheck : {};
    s.pubFix = s.pubFix || {}; s.prizeDelivered = s.prizeDelivered || { 1: true, 2: true };
    s.prizes = arr(s.prizes).length ? s.prizes : ORIG_PRIZES.map((p, i) => Object.assign({}, p, { value: PRIZE_VALUE[i] }));
    s.challenges = arr(s.challenges).length ? s.challenges : [
      { id: 'd1', title: 'Semana do protetor solar', desc: 'Publique 3 vídeos na semana com o seu cupom e ganhe +R$ 50 em produtos.', reward: 50, winners: 24, joined: 112, ends: '21/03', active: true },
      { id: 'd2', title: 'Primeira venda em 7 dias', desc: 'Quem fizer a 1ª venda em até 7 dias da aprovação ganha um kit de amostras.', reward: 20, winners: 60, joined: 340, ends: 'sempre ativo', active: true },
    ];
    s.exec = Object.assign({ fee: 0, margin: 30, reg: 5000 }, s.exec || {});
    s.integr = Object.assign({ instagram: true, tiktok: true }, s.integr || {});
    s.rules = Object.assign({ publi: true, whatsappOptin: true }, s.rules || {});
    s.access = arr(s.access).length ? s.access : [
      { name: 'Daniel', email: 'daniel@nissei.com', perfil: 'Marketing Nissei' }, { name: 'Carol', email: 'carol@nissei.com', perfil: 'Marketing Nissei' },
      { name: 'Equipe financeira', email: 'financeiro@nissei.com', perfil: 'Financeiro Nissei' }, { name: 'Operação TrendsOn', email: 'operacao@trendsoninfluence.com', perfil: 'TrendsOn' },
    ];
    s.closeHistory = arr(s.closeHistory).length ? s.closeHistory : [Object.assign({}, FEB)];
    s.closing = Object.assign(newClosing(), s.closing && typeof s.closing === 'object' ? s.closing : {});
    s.closing.hold = s.closing.hold || {};
    syncPrizes();
    return s;
  };
  const addWa = (who, tpl, text) => { S().waLog.unshift({ at: stamp(), who, tpl, text }); };

  // ------------------------------------------------------------ notas fiscais (MEI e empresa)
  const INV_M = 'Março/2027';
  const INV_TAG = { pendente: ['sun', 'Pendente'], enviada: ['teal', 'Enviada'], aprovada: ['leaf', 'Aprovada'], recusada: ['coral', 'Recusada'] };
  const isMeiType = (t) => /MEI|empresa|CNPJ/i.test(String(t || ''));
  const invBase = (id) => { const h = ((id * 37 + 11) % 97) % 10; return h < 2 ? 'pendente' : h < 4 ? 'enviada' : h < 9 ? 'aprovada' : 'recusada'; };
  const isMeiRow = (r) => r.c.me ? isMeiType(S().me && S().me.payType) : r.c.id % 10 < 3; // cerca de 30% dos favorecidos
  const wtOf = (r) => r.c.me ? 1 : r.w;
  const invOf = (r) => {
    const s = S();
    if (r.c.me) { const iv = s.invoices[INV_M]; return { st: iv && INV_TAG[iv.status] ? iv.status : 'pendente', note: iv && iv.note || '', file: iv && iv.file || '', number: iv && iv.number || '', value: iv && iv.value || '' }; }
    const d = s.invDecisions[r.id]; return d && INV_TAG[d.status] ? d : { st: invBase(r.id), note: '' };
  };
  const invDecide = (r, st, note) => {
    const s = S(); s.invDecisions[r.id] = { status: st, st, note: note || '', at: stamp() };
    if (r.c.me) s.invoices[INV_M] = Object.assign({}, s.invoices[INV_M], { status: st, note: note || '' });
  };

  // ------------------------------------------------------------ modelo de comissão (fonte única de números)
  // Mix de vendas por categoria (mesmo critério do painel geral). Taxas sempre de S().categories via App.rateOf
  const MIX = { dermo: 0.28, beleza: 0.2, mp: 0.14, higiene: 0.12, infantil: 0.08, saude: 0.1, mercearia: 0.08 };
  const defaultRate = (id) => { const c = VC.CATEGORIES.find((x) => x.id === id); return c && !c.blocked ? c.rate : 0; };
  const mixRateOf = (rateFn) => Object.keys(MIX).reduce((a, id) => a + MIX[id] * rateFn(id), 0);
  // Cada criador da amostra representa wOf(c) criadores da base (mesma escala do painel geral)
  const ufCount = {}; VC.creators.forEach((c) => { ufCount[c.uf] = (ufCount[c.uf] || 0) + 1; });
  const wOf = (c) => (VC.UF[c.uf] && ufCount[c.uf] ? VC.UF[c.uf].total / ufCount[c.uf] : VC.scale);
  // taxa média das categorias: usa o cálculo do painel geral quando existe, para os números baterem
  const avgRate = (rateFn) => (rateFn === App.rateOf && App.adminCalc && App.adminCalc.mixRate ? App.adminCalc.mixRate() : mixRateOf(rateFn));
  const buildModel = (applied, rateFn) => {
    rateFn = rateFn || App.rateOf;
    const s = S(); const rows = []; const byCat = {}; const mr = avgRate(rateFn);
    const addCat = (id, v, w) => { byCat[id] = (byCat[id] || 0) + v * w; };
    VC.creators.forEach((c) => {
      if (c.status !== 'ativo' || s.disabled.indexOf(c.id) >= 0) return;
      const lv = App.level(c.lifetime || 0); const w = wOf(c);
      let r;
      if (c.me) {
        const os = s.orders; if (!os.length) return;
        let gross = 0; let cancel = 0; let net = 0; let base = 0; let bonus = 0; let n = 0;
        os.forEach((o) => {
          gross += o.value; if (o.st === 'cancelada') { if (applied) cancel += o.value; else { net += o.value; n++; base += o.value * rateFn(o.cat) / 100; bonus += o.value * lv.bonus / 100; addCat(o.cat, o.value, w); } return; }
          net += o.value; n++; base += o.value * rateFn(o.cat) / 100; bonus += o.value * lv.bonus / 100; addCat(o.cat, o.value, w);
        });
        r = { c, id: c.id, w, orders: n, gross, cancel, net, base, bonus, lv: lv.name };
      } else if (c.orders > 0) {
        // c.sales já são vendas válidas; antes do passo 2 o e-commerce ainda traz os pedidos que serão cancelados
        const net0 = c.sales; const gross = Math.round(net0 / (1 - CANCEL) * 100) / 100; const net = applied ? net0 : gross;
        r = { c, id: c.id, w, orders: applied ? c.orders : Math.round(c.orders / (1 - CANCEL)), gross, cancel: applied ? gross - net0 : 0, net, base: net * mr / 100, bonus: net * lv.bonus / 100, lv: lv.name };
        Object.keys(MIX).forEach((id) => addCat(id, net * MIX[id], w));
      } else return;
      r.total = r.base + r.bonus; r.rate = r.net ? r.total / r.net * 100 : 0;
      r.flag = !c.me && c.engagement < 3 && c.orders >= 6;
      rows.push(r);
    });
    const hold = s.closing.hold;
    rows.forEach((r) => { r.held = hold[r.id] === true; r.waitInv = !r.held && isMeiRow(r) && invOf(r).st !== 'aprovada'; r.pay = !r.held && !r.waitInv && r.total >= MIN_PAY; r.carry = !r.held && !r.waitInv && r.total < MIN_PAY; });
    rows.sort((a, b) => (b.c.me ? 1 : 0) - (a.c.me ? 1 : 0) || b.total - a.total);
    const sum = (f) => rows.reduce((a, r) => a + f(r) * r.w, 0);
    const T = { gross: sum((r) => r.gross), cancel: sum((r) => r.cancel), net: sum((r) => r.net), orders: Math.round(sum((r) => r.orders)), total: sum((r) => r.total), base: sum((r) => r.base), bonus: sum((r) => r.bonus),
      payable: sum((r) => r.pay ? r.total : 0), payCount: Math.round(sum((r) => r.pay ? 1 : 0)), carry: sum((r) => r.carry ? r.total : 0), carryCount: Math.round(sum((r) => r.carry ? 1 : 0)),
      waitInv: sum((r) => r.waitInv ? r.total : 0), waitInvCount: Math.round(sum((r) => r.waitInv ? 1 : 0)),
      held: sum((r) => r.held ? r.total : 0), heldCount: Math.round(sum((r) => r.held ? 1 : 0)), sellers: Math.round(sum(() => 1)) };
    T.eff = T.net ? T.total / T.net * 100 : 0;
    return { rows, byCat, T };
  };
  const prizeCost = () => S().prizes.reduce((a, p) => a + (+p.value || 0), 0);
  const challengeCost = () => S().challenges.reduce((a, c) => a + (c.active ? c.reward * c.winners : 0), 0);
  const permutaCost = () => { const c = App.campaign('k3'); return KIT_COST * (c ? c.participants : 0); };
  // Resumo financeiro do mês (usado pelo resumo para a convenção e pelos relatórios)
  const finance = () => {
    const m = buildModel(true); const T = m.T; const e = S().exec;
    const fixed = { fee: +e.fee || 0, prizes: prizeCost(), challenges: challengeCost(), permuta: permutaCost() };
    const cost = fixed.fee + T.total + fixed.prizes + fixed.challenges + fixed.permuta;
    const margin = (+e.margin || 0) / 100;
    return { m, T, fixed, comm: T.total, cost, revenue: T.net, orders: T.orders, ticket: T.orders ? T.net / T.orders : 0, roas: cost ? T.net / cost : 0,
      roi: cost ? (T.net * margin - cost) / cost * 100 : 0, perOrder: T.orders ? cost / T.orders : 0, per100: T.net ? cost / T.net * 100 : 0, year: cost * 12, margin };
  };
  const SCEN = [
    { id: 'cons', name: 'Conservador', rate: 0.05, factor: 0.5, note: '5% dos cadastros vendendo por mês; cada um vende metade do que vende hoje' },
    { id: 'otim', name: 'Otimista', rate: 0.08, factor: 0.7, note: '8% dos cadastros vendendo por mês; cada um vende 70% do que vende hoje' },
  ];
  const project = (F, sc) => {
    const reg = +S().exec.reg || 5000; const sellers = reg * sc.rate; const avg = F.T.sellers ? F.T.net / F.T.sellers * sc.factor : 0;
    const rev = sellers * avg; const comm = rev * F.T.eff / 100;
    const cost = F.fixed.fee + comm + F.fixed.prizes + F.fixed.challenges + F.fixed.permuta;
    return { reg, sellers, avg, rev, comm, cost, revYear: rev * 12, costYear: cost * 12, roas: cost ? rev / cost : 0, roi: cost ? (rev * F.margin - cost) / cost * 100 : 0 };
  };
  // Sincronização com a API de cupons do e-commerce (simulada)
  const ecomSync = (who) => {
    const T = buildModel(false).T; const blocked = Math.round(T.orders * 0.047);
    S().ecomLog.unshift({ at: stamp(), who, what: fmt(T.orders) + ' pedidos com cupom importados (' + brl0(T.gross) + ') · ' + fmt(blocked) + ' itens de medicamentos ignorados' });
    return T;
  };
  const logRows = () => S().ecomLog.map((l) => typeof l === 'string' ? { at: '', who: l, what: '' } : l);

  // ------------------------------------------------------------ relatórios por período
  const PER = [['fev', 'Fevereiro/2027'], ['mar', 'Março/2027 (parcial até 13/03)'], ['all', 'Desde o lançamento']];
  // campanhas por período vêm do estado: encerradas = fevereiro, ativas = março; rascunhos ficam de fora
  const perCamps = () => { const cs = arr(S().campaigns); const fev = cs.filter((c) => c.status === 'encerrada').map((c) => c.id); const mar = cs.filter((c) => c.status === 'ativa').map((c) => c.id); return { fev, mar, all: fev.concat(mar) }; };
  const NOCAMP = 0.08; // parte das vendas feita com o cupom permanente, fora de campanhas
  const JOIN_LBL = { auto: 'Automática', aprovacao: 'Com aprovação', convite: 'Por convite' };
  const noAcc = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const campOf = (id) => App.campaign(id) || VC.CAMPAIGNS.find((x) => x.id === id) || null;
  const couponsOf = (c, per) => {
    const s = S(); const ids = perCamps()[per] || [];
    let list = [];
    if (c.me) list = Object.keys(s.campCoupons && typeof s.campCoupons === 'object' ? s.campCoupons : {}).filter((id) => ids.indexOf(id) >= 0).map((id) => s.campCoupons[id]);
    else {
      const mine = [c.type === 'permutado' ? 'k3' : 'k1']; if (c.type === 'afiliado' && c.id % 3 === 0) mine.push('k2'); if (c.id % 2 === 0) mine.push('k4');
      list = mine.filter((id) => ids.indexOf(id) >= 0).map((id) => { const k2 = campOf(id); return (k2 && k2.prefix ? k2.prefix + '-' : '') + noAcc(c.first); });
    }
    const perm = c.me ? s.me.coupon : c.coupon; if (perm) list.push(perm);
    return list;
  };
  const periodData = (per, F) => {
    const s = S(); const T = F.T; const rows = F.m.rows;
    const st = arr(s.statements).find((x) => /^Fev/.test(x.m)) || { orders: 21, sales: 2210, comm: 168.4 };
    // fevereiro: divisão coerente do total já pago (FEB) entre quem entrou até fevereiro, ponderada por desempenho de março
    const cand = rows.filter((r) => !r.c.me && /^\d{2}\/02$/.test(r.c.joined || '')).sort((a, b) => (a.id * 37 % 101) - (b.id * 37 % 101));
    let acc = 0; const pick = []; cand.forEach((r) => { if (acc < FEB.creators - 1) { pick.push(r); acc += r.w; } });
    const fw = (r) => 0.55 + ((r.id * 17) % 9) / 10;
    const den = pick.reduce((a, r) => a + r.w * r.net * fw(r), 0);
    const kk = den ? Math.max(0, FEB.sales - st.sales) / den : 0;
    const dSales = Math.max(0, FEB.sales - st.sales); const ticket = FEB.orders - st.orders > 0 && dSales ? dSales / (FEB.orders - st.orders) : 1; const rate = dSales ? Math.max(0, FEB.comm - st.comm) / dSales : 0; // linhas somam o total de fevereiro
    const zero = { orders: 0, sales: 0, comm: 0 }; const fev = new Map();
    rows.forEach((r) => { if (r.c.me) fev.set(r.id, { orders: st.orders, sales: st.sales, comm: st.comm }); });
    pick.forEach((r) => { const sales = r.net * fw(r) * kk; fev.set(r.id, { orders: Math.max(1, Math.round(sales / ticket)), sales, comm: sales * rate }); });
    const list = rows.map((r) => {
      const a = per === 'fev' ? zero : { orders: r.orders, sales: r.net, comm: r.total }; const b = per === 'mar' ? zero : (fev.get(r.id) || zero);
      return { r, orders: a.orders + b.orders, sales: a.sales + b.sales, comm: a.comm + b.comm };
    }).filter((x) => x.sales > 0).sort((a, b) => b.sales - a.sales);
    const tm = { orders: T.orders, sales: T.net, comm: T.total }; const tf = { orders: FEB.orders, sales: FEB.sales, comm: FEB.comm };
    const tot = per === 'mar' ? tm : per === 'fev' ? tf : { orders: tm.orders + tf.orders, sales: tm.sales + tf.sales, comm: tm.comm + tf.comm };
    const sellers = per === 'mar' ? T.sellers : per === 'fev' ? FEB.creators : FEB.creators + T.sellers - Math.round(Math.min(FEB.creators, T.sellers) * 0.7);
    // campanhas
    const activeAll = Math.max(1, Math.round(VC.creators.reduce((a, c) => a + (c.status === 'ativo' ? wOf(c) : 0), 0)));
    const sl = { mar: { tot: tm, ratio: T.sellers / activeAll, ids: perCamps().mar }, fev: { tot: tf, ratio: FEB.creators / activeAll, ids: perCamps().fev } };
    const camps = []; let nocamp = { orders: 0, sales: 0, comm: 0 };
    ['fev', 'mar'].forEach((p) => {
      if (per !== 'all' && per !== p) return;
      const x = sl[p]; const cs = x.ids.map(campOf).filter(Boolean); let rest = { orders: x.tot.orders, sales: x.tot.sales, comm: x.tot.comm };
      const base = p === 'mar' ? cs.reduce((a, c) => a + c.sales, 0) || 1 : 1;
      cs.forEach((c) => {
        const sh = p === 'mar' ? (1 - NOCAMP) * c.sales / base : Math.min(0.95, c.sales / x.tot.sales);
        const row = { id: c.id, name: c.title, join: JOIN_LBL[c.join] || (c.open === false ? 'Por convite' : 'Automática'), cupons: Number(c.participants) || 0, orders: x.tot.orders * sh, sales: x.tot.sales * sh, comm: x.tot.comm * sh };
        row.inscritos = Math.round(row.cupons / (c.join === 'aprovacao' ? 0.85 : 1)); row.ativos = Math.min(row.cupons, Math.round(row.cupons * x.ratio));
        camps.push(row); rest = { orders: rest.orders - row.orders, sales: rest.sales - row.sales, comm: rest.comm - row.comm };
      });
      nocamp = { orders: nocamp.orders + rest.orders, sales: nocamp.sales + rest.sales, comm: nocamp.comm + rest.comm };
    });
    camps.push({ id: '_perm', name: 'Cupom permanente (sem campanha)', join: '—', inscritos: null, cupons: activeAll, ativos: sellers, orders: nocamp.orders, sales: nocamp.sales, comm: nocamp.comm });
    return { list, tot, sellers, camps };
  };

  App.finance = () => { ensure(); return finance(); }; // exposto para outras telas do painel, se quiserem reutilizar os números

  // ============================================================ /admin/comissoes
  route('/admin/comissoes', Object.assign({ title: 'Vendas e comissões' }, A), () => {
    const s = ensure(); const cl = s.closing;
    const M = buildModel(cl.applied); const T = M.T;
    const stepsDone = [cl.imported, cl.applied, cl.reviewed, cl.approved, cl.paid];
    const cur = stepsDone.indexOf(false); // -1 = tudo concluído
    const flagged = M.rows.filter((r) => r.flag);
    const unresolved = flagged.filter((r) => cl.hold[r.id] === undefined);
    const prev = buildModel(cl.applied, defaultRate).T;

    on('cl-import', () => { const t = ecomSync('Fechamento de março'); cl.imported = true; save(); render(); toast('Importamos ' + fmt(t.orders) + ' pedidos com cupom da API do e-commerce', 'refresh'); });
    on('cl-apply', () => {
      let n = 0; s.orders.forEach((o) => { if (o.st === 'pendente') { o.st = 'aprovada'; n++; } });
      cl.applied = true; cl.approvedOrders = n; const T2 = buildModel(true).T;
      s.ecomLog.unshift({ at: stamp(), who: 'Fechamento de março', what: 'Cancelamentos e devoluções descontados: ' + brl0(T2.gross - T2.net) + ' · ' + n + ' pedidos de março estavam fora do prazo de devolução em 01/04 (simulação)' });
      save(); render(); toast('Descontamos ' + brl0(T2.gross - T2.net) + ' de cancelamentos e devoluções', 'check');
    });
    on('cl-hold', (el) => { cl.hold[el.dataset.id] = el.dataset.v === '1'; save(); render(); toast(el.dataset.v === '1' ? 'Pagamento retido para análise do time' : 'Comissão liberada para pagamento', el.dataset.v === '1' ? 'lock' : 'checkCircle'); });
    on('cl-review', () => { cl.reviewed = true; save(); render(); toast('Revisão concluída. Falta aprovar o lote', 'check'); });
    on('cl-approve', () => { cl.approved = true; save(); render(); toast('Lote aprovado: ' + fmt(T.payCount) + ' pagamentos de ' + brl(T.payable), 'checkCircle'); });
    on('cl-unapprove', () => { cl.approved = false; cl.reviewed = false; cl.exported = false; save(); render(); toast('Aprovação desfeita. Revise e aprove novamente', 'refresh'); });
    on('cl-more', () => { cl.limit = cl.limit > 12 ? 12 : 9999; save(); render(); });
    on('cl-csv', () => {
      const head = ['Criador', 'Instagram', 'Cupom', 'Chave Pix', 'Tipo de recebimento', 'Nível', 'Pedidos', 'Vendas líquidas (R$)', 'Comissão base (R$)', 'Bônus do nível (R$)', 'Total a pagar (R$)'];
      const lines = M.rows.filter((r) => r.pay).map((r) => [r.c.name, r.c.handle, r.c.coupon || '', r.c.me ? s.me.pix : r.c.handle.replace('@', '') + '@email.com', r.c.me ? s.me.payType : 'Pessoa física (RPA)', r.lv, r.orders, csvNum(r.net), csvNum(r.base), csvNum(r.bonus), csvNum(r.total)].map(csvCell).join(';'));
      const pr = M.rows.filter((r) => r.pay); const ps = (f) => pr.reduce((a, r) => a + f(r), 0);
      lines.push(['TOTAL DA AMOSTRA (' + pr.length + ' criadores)', '', '', '', '', '', ps((r) => r.orders), csvNum(ps((r) => r.net)), csvNum(ps((r) => r.base)), csvNum(ps((r) => r.bonus)), csvNum(ps((r) => r.total))].map(csvCell).join(';'));
      lines.push(['TOTAL DA BASE (' + T.payCount + ' criadores, ampliado a partir da amostra)', '', '', '', '', '', T.orders, csvNum(T.net), csvNum(T.base), csvNum(T.bonus), csvNum(T.payable)].map(csvCell).join(';'));
      download('nissei-creators-comissoes-2027-03.csv', head.map(csvCell).join(';') + '\r\n' + lines.join('\r\n') + '\r\n');
      cl.exported = true; s.ecomLog.unshift({ at: stamp(), who: 'Financeiro', what: 'Arquivo CSV de pagamentos gerado: ' + fmt(T.payCount) + ' linhas, ' + brl(T.payable) }); save(); render(); toast('Arquivo CSV baixado. Envie ao financeiro da Nissei', 'download');
    });
    on('cl-pay', (el) => {
      const me = M.rows.find((r) => r.c.me); const method = el.dataset.m;
      cl.paid = true; cl.method = method;
      cl.result = { sales: T.net, orders: T.orders, creators: T.payCount, comm: T.payable };
      const st = s.statements.find((x) => /^Mar/.test(x.m));
      if (st && me) { st.orders = me.orders; st.sales = Math.round(me.net * 100) / 100; st.comm = Math.round(me.base * 100) / 100; st.bonus = Math.round(me.bonus * 100) / 100; st.status = me.waitInv ? 'aguardando NF' : me.pay ? 'paga' : 'acumulada'; st.paid = me.waitInv ? 'aguardando nota fiscal aprovada' : me.pay ? '10/04 via Pix' : 'acumulada para abril'; }
      s.closeHistory = s.closeHistory.filter((h) => !/^Mar/.test(h.m)); s.closeHistory.push({ m: 'Março/2027', orders: T.orders, sales: Math.round(T.net), creators: T.payCount, comm: Math.round(T.payable * 100) / 100, paid: '10/04 via ' + (method === 'pix' ? 'Pix' : 'arquivo do financeiro'), status: 'paga' });
      if (me && me.pay) App.notify({ icon: 'checkCircle', tone: 'leaf', title: 'Comissão de março paga', text: brl(me.total) + ' via Pix em 10/04', go: '/app/vendas' });
      s.ecomLog.unshift({ at: stamp(), who: 'Financeiro', what: (method === 'pix' ? 'Lote Pix enviado ao banco' : 'Pagamento confirmado pelo financeiro') + ': ' + fmt(T.payCount) + ' criadores, ' + brl(T.payable) });
      save(); render(); toast(method === 'pix' ? 'Lote Pix enviado. Cada criador recebe o aviso por WhatsApp' : 'Pagamento confirmado. Os extratos foram atualizados', 'wallet');
    });
    on('cl-reset', () => {
      s.closing = newClosing();
      const i = s.statements.findIndex((x) => /^Mar/.test(x.m)); const base = VC.STATEMENTS.find((x) => /^Mar/.test(x.m));
      if (i >= 0 && base) s.statements[i] = App.clone(base);
      s.orders.forEach((o) => { const b = VC.ORDERS.find((x) => x.id === o.id); if (b) o.st = b.st; });
      s.closeHistory = s.closeHistory.filter((h) => !/^Mar/.test(h.m));
      save(); render(); toast('Fechamento reiniciado para nova demonstração', 'refresh');
    });
    on('rate', (el) => {
      const c = s.categories.find((x) => x.id === el.dataset.id); if (!c || c.blocked) return;
      const v = Math.min(30, Math.max(0, parseFloat(String(el.value).replace(',', '.')) || 0)); c.rate = Math.round(v * 2) / 2;
      save(); render(); toast(c.name + ': ' + c.rate.toLocaleString('pt-BR') + '%. A área do criador já usa a nova taxa', 'percent');
    });
    on('rates-reset', () => { s.categories = App.clone(VC.CATEGORIES); save(); render(); toast('Taxas restauradas para o padrão da proposta', 'refresh'); });
    on('meds-why', () => modal(modalH('Por que medicamentos ficam fora', 'Regra de compliance do programa') + `<div class="modal-b stack"><p>Medicamentos são produtos com publicidade regulada pela ANVISA (RDC 96/2008) e pelo CONAR. Comissão por venda estimula a divulgação, que não é permitida para influenciadores.</p><div class="notice sun">${icon('alert', 18)}<div>Validar com o jurídico da Nissei antes do lançamento. O cupom não vale para itens dessa categoria e a taxa fica travada em 0%.</div></div></div><div class="modal-f"><button class="btn btn-primary" data-act="close-modal">Entendi</button></div>`));
    on('hist-export', () => toast('O relatório detalhado de ' + 'fevereiro' + ' seria baixado em planilha para a contabilidade', 'download'));

    // ---- documentos fiscais (MEI e empresa)
    const invRows = M.rows.filter(isMeiRow); const rpaRows = M.rows.filter((r) => !isMeiRow(r));
    const rowById = (id) => M.rows.find((r) => String(r.id) === String(id));
    on('inv-approve', (el) => { const r = rowById(el.dataset.id); if (!r) return; invDecide(r, 'aprovada', ''); if (r.c.me) App.notify({ icon: 'checkCircle', tone: 'leaf', title: 'Nota fiscal aprovada', text: 'Sua comissão de março será paga no lote de 10/04', go: '/app/vendas' }); save(); render(); toast('Nota fiscal de ' + r.c.name + ' aprovada. O pagamento fica liberado', 'checkCircle'); });
    on('inv-reopen', (el) => { const r = rowById(el.dataset.id); if (!r) return; invDecide(r, 'enviada', ''); save(); render(); toast('Nota reaberta para nova análise', 'refresh'); });
    on('inv-refuse', (el) => { const r = rowById(el.dataset.id); if (!r) return;
      modal(modalH('Recusar nota fiscal', esc(r.c.name) + ' · ' + esc(r.c.handle)) + `<div class="modal-b stack"><div class="field"><label>Motivo da recusa</label><textarea class="textarea" id="inv-reason" maxlength="240" placeholder="Ex.: o CNPJ da nota não é o mesmo do cadastro"></textarea><span class="hint">O criador recebe o motivo no WhatsApp e pode enviar uma nova nota.</span></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="inv-refuse-ok" data-id="${esc(r.id)}">Recusar nota</button></div>`); });
    on('inv-refuse-ok', (el) => { const r = rowById(el.dataset.id); const t2 = document.getElementById('inv-reason'); if (!r || !t2) return;
      if (!t2.value.trim()) { t2.classList.add('err'); return; }
      invDecide(r, 'recusada', t2.value.trim()); addWa(r.c.name, 'revisao_solicitada', r.c.first + ', não conseguimos aprovar sua nota fiscal: ' + t2.value.trim() + '. Pode enviar uma nova?');
      if (r.c.me) App.notify({ icon: 'alert', tone: 'coral', title: 'Nota fiscal recusada', text: t2.value.trim(), go: '/app/vendas' });
      save(); closeModal(); render(); toast('Nota recusada. O motivo foi enviado ao criador no WhatsApp', 'send'); });
    on('inv-nudge', () => {
      const pend = invRows.filter((r) => invOf(r).st === 'pendente'); const n = Math.round(pend.reduce((a, r) => a + wtOf(r), 0));
      if (!pend.length) { toast('Nenhuma nota pendente para cobrar', 'info'); return; }
      pend.slice(0, 4).forEach((r) => addWa(r.c.name, 'lembrete_prazo', 'Oi, ' + r.c.first + '! Falta enviar a nota fiscal de março para liberarmos seu pagamento. É só responder aqui com o arquivo.'));
      save(); render(); toast('Cobrança enviada no WhatsApp para ' + fmt(n) + ' criadores com nota pendente', 'whatsapp'); });
    on('inv-more', () => { cl.invAll = !cl.invAll; save(); render(); });

    // ---- painel do passo atual
    const stepInfo = [
      ['Importar vendas', 'cart', 'Em 01/04, buscamos na API do e-commerce todos os pedidos de março feitos com cupom de criador (de 01/03 a 31/03).', 'cl-import', 'Importar vendas do e-commerce', 'refresh'],
      ['Descontar cancelamentos', 'x', 'Pedidos cancelados e devolvidos saem da base. Em 01/04, todos os pedidos de março (o último é de 31/03) já passaram dos 7 dias de devolução, então os pendentes ficam aprovados.', 'cl-apply', 'Descontar cancelamentos e devoluções', 'check'],
      ['Revisar por criador', 'userCheck', unresolved.length ? 'Há ' + unresolved.length + ' criador(es) com muitos pedidos para o engajamento. Decida entre reter ou liberar cada um na tabela abaixo.' : 'Confira a tabela de comissões por criador. Nenhum alerta pendente.', 'cl-review', 'Concluir revisão', 'check'],
      ['Aprovar o lote', 'shield', 'Ao aprovar, o lote de pagamentos fica travado para o financeiro: ' + fmt(T.payCount) + ' pagamentos, total de ' + brl(T.payable) + '.' + ' Comissões de MEI e empresas sem nota fiscal aprovada saem do lote e vão para o próximo.', 'cl-approve', 'Aprovar lote de pagamentos', 'checkCircle'],
      ['Pagar ou exportar', 'wallet', 'Gere o pagamento por Pix pelo banco ou exporte o arquivo CSV para o financeiro da Nissei processar.', null, '', ''],
    ];
    const stepper = `<div class="ad-steps">${stepInfo.map((x, i) => `<div class="ad-step ${stepsDone[i] ? 'done' : i === cur ? 'cur' : ''}"><span class="n">${stepsDone[i] ? icon('check', 14) : i + 1}</span><span class="t">${x[0]}</span></div>`).join('')}</div>`;
    let panel;
    if (cur === -1) {
      const me = M.rows.find((r) => r.c.me);
      panel = `<div class="notice leaf">${icon('checkCircle', 20)}<div><b>Simulação do fechamento de março concluída.</b> ${fmt(T.payCount)} criadores pagos (${brl(T.payable)}) por ${cl.method === 'pix' ? 'Pix' : 'arquivo do financeiro'}. ${me && me.pay ? 'O extrato da Bruna já mostra ' + brl(me.total) + ' como paga.' : ''}${me && me.waitInv ? 'A comissão da Bruna ficou aguardando a nota fiscal aprovada e sai no próximo lote.' : ''}${T.waitInvCount ? ' ' + fmt(T.waitInvCount) + ' criadores MEI ou empresa sem nota aprovada ficam para o próximo lote (' + brl(T.waitInv) + ').' : ''}${T.carryCount ? ' ' + fmt(T.carryCount) + ' criadores abaixo de ' + brl0(MIN_PAY) + ' acumulam para abril (' + brl(T.carry) + ').' : ''}</div></div>
        <div class="row" style="margin-top:12px;flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-go="/app/vendas">${icon('eye', 14)} Ver extrato da criadora</button><button class="btn btn-ghost btn-sm" data-act="cl-reset">${icon('refresh', 14)} Reiniciar fechamento (demonstração)</button></div>`;
    } else if (cur < 4) {
      const x = stepInfo[cur]; const blocked = cur === 2 && unresolved.length;
      panel = `<div class="row-between" style="flex-wrap:wrap;gap:14px"><div style="max-width:620px"><b style="font-size:15px">Passo ${cur + 1}: ${x[0]}</b><p class="small muted" style="margin-top:4px">${x[2]}</p></div><div class="row" style="flex-wrap:wrap">${cur === 3 || cur === 2 ? '' : ''}<button class="btn btn-primary" data-act="${x[3]}" ${blocked ? 'disabled' : ''}>${icon(x[5], 16)} ${x[4]}</button></div></div>`;
    } else {
      panel = `<div class="row-between" style="flex-wrap:wrap;gap:14px"><div style="max-width:620px"><b style="font-size:15px">Passo 5: Pagar ou exportar</b><p class="small muted" style="margin-top:4px">${stepInfo[4][2]}${cl.exported ? ' O arquivo CSV já foi gerado: confirme abaixo quando o financeiro pagar.' : ''}</p></div>
        <div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost" data-act="cl-unapprove">Voltar</button><button class="btn btn-ghost" data-act="cl-csv">${icon('download', 16)} Exportar CSV</button>${cl.exported ? '<button class="btn btn-soft" data-act="cl-pay" data-m="csv">' + icon('check', 16) + ' Confirmar pagamento do financeiro</button>' : ''}<button class="btn btn-primary" data-act="cl-pay" data-m="pix">${icon('wallet', 16)} Gerar lote Pix</button></div></div>`;
    }

    // ---- painel de documentos fiscais
    const cnt = { pendente: 0, enviada: 0, aprovada: 0, recusada: 0 }; let waitPay = 0;
    invRows.forEach((r) => { const st = invOf(r).st; cnt[st] += wtOf(r); if (r.waitInv) waitPay += r.total * wtOf(r); });
    const meiN = Math.round(invRows.reduce((a, r) => a + wtOf(r), 0)); const rpaN = Math.round(rpaRows.reduce((a, r) => a + wtOf(r), 0));
    const termsN = Math.round(VC.creators.reduce((a, c) => a + (c.status === 'ativo' || c.status === 'inativo' ? wOf(c) : 0), 0));
    const invShown = cl.invAll ? invRows : invRows.slice(0, 8);
    const invTable = !cl.imported ? '' : `<div class="table-wrap"><table class="t"><thead><tr><th>Criador</th><th>Recebe como</th><th>Nota de março</th><th>Ações</th></tr></thead><tbody>
      ${invShown.map((r) => { const v = invOf(r); const tg = INV_TAG[v.st]; return `<tr class="${r.c.me ? 'sel' : ''}"><td><div class="row">${avatar(r.c.name, 'sm')}<div><b style="font-size:13px">${esc(r.c.name)}${r.c.me ? ' <span class="tag teal">Persona</span>' : ''}</b><div class="small muted">${esc(r.c.handle)} · ${brl(r.total)}</div></div></div></td><td class="small">${esc(r.c.me ? S().me.payType : 'MEI (nota fiscal)')}</td><td><span class="tag ${tg[0]}">${tg[1]}</span>${v.file || v.number || v.value ? '<div class="small">' + icon('file', 12) + ' ' + esc(v.file || 'arquivo') + (v.number ? ' · NF ' + esc(v.number) : '') + (v.value ? ' · valor ' + esc(v.value) : '') + '</div>' : ''}${r.waitInv ? '<div class="small muted">Aguardando NF: fora do lote</div>' : ''}${v.note ?'<div class="small muted">' + esc(v.note) + '</div>' : ''}</td><td>${v.st === 'enviada' ? '<div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn btn-soft btn-sm" data-act="inv-approve" data-id="' + esc(r.id) + '">' + icon('check', 13) + ' Aprovar</button><button class="btn btn-ghost btn-sm" data-act="inv-refuse" data-id="' + esc(r.id) + '">Recusar</button></div>' : v.st === 'aprovada' ? '<button class="link small" data-act="inv-reopen" data-id="' + esc(r.id) + '">Reabrir análise</button>' : '<span class="small muted">' + (v.st === 'recusada' ? 'Aguardando nova nota' : 'Aguardando envio') + '</span>'}</td></tr>`; }).join('')}
      </tbody></table></div>${invRows.length > 8 ? `<div style="padding:12px 16px;text-align:center"><button class="btn btn-ghost btn-sm" data-act="inv-more">${cl.invAll ? 'Mostrar só os 8 primeiros' : 'Ver todos os ' + fmt(invRows.length) + ' da amostra'}</button></div>` : ''}`;
    const invPanel = `<div class="card" style="margin-bottom:18px" data-tour="ad-invoices"><div class="card-h"><h3>${icon('file', 17)} Documentos fiscais do lote</h3><button class="btn btn-soft btn-sm" data-act="inv-nudge">${icon('whatsapp', 14)} Cobrar pendentes no WhatsApp</button></div>
      <div class="card-b stack">
        <div class="notice sun">${icon('info', 18)}<div><b>Regra:</b> o pagamento de MEI e empresa só é liberado depois que a nota fiscal for aprovada. Notas pendentes ficam para o próximo lote.${cl.imported ? ' Hoje isso segura <b>' + brl(waitPay) + '</b> em comissões.' : ''}</div></div>
        ${cl.imported ? `<div class="grid3"><div><div class="small muted">Recebem como MEI ou empresa</div><b>${fmt(meiN)}</b> <span class="small muted">(${pct(meiN, meiN + rpaN)})</span></div><div><div class="small muted">Pendentes e enviadas</div><b>${fmt(cnt.pendente)}</b> pendentes · <b>${fmt(cnt.enviada)}</b> enviadas</div><div><div class="small muted">Aprovadas e recusadas</div><b>${fmt(cnt.aprovada)}</b> aprovadas · <b>${fmt(cnt.recusada)}</b> recusadas</div></div>` : '<p class="small muted">Importe as vendas (passo 1) para ver quem recebe como MEI ou empresa neste fechamento.</p>'}
        ${invTable}
        ${cl.imported ? `<div class="row small" style="gap:8px;flex-wrap:wrap"><span class="tag leaf">${icon('check', 12)} RPA gerado automaticamente</span><span>${fmt(rpaN)} criadores recebem por RPA${!isMeiRow(M.rows.find((r) => r.c.me) || { c: { me: false, id: 1 } }) ? ', inclusive a Bruna' : ''}: a Nissei emite o RPA, sem nota fiscal.</span></div>` : ''}
        <div class="row small" style="gap:8px;flex-wrap:wrap"><span class="tag teal">${icon('shield', 12)} Contratação digital</span><span><b>${fmt(termsN)}</b> criadores com termo de adesão aceito no cadastro (100%), sem contrato manual.</span></div>
      </div></div>`;

    // ---- tabela por criador
    const show = M.rows.filter((r, i) => i < cl.limit || (r.flag && cl.hold[r.id] === undefined));
    const status = (r) => r.held ? '<span class="tag coral">Retida</span>' : r.waitInv ? '<span class="tag sun">Aguardando NF</span>' : r.carry ? '<span class="tag">Acumula (abaixo de ' + brl0(MIN_PAY) + ')</span>' : cl.paid ? '<span class="tag leaf">Paga</span>' : cl.approved ? '<span class="tag teal">Aprovada</span>' : '<span class="tag sun">A pagar</span>';
    const table = !cl.imported ? `<div class="empty"><div class="ic">${icon('cart', 30)}</div><b>Nenhuma venda importada ainda</b><p class="small">Execute o passo 1 para trazer os pedidos com cupom do e-commerce.</p></div>` : `<div class="table-wrap"><table class="t"><thead><tr><th>Criador</th><th>Cupom</th><th class="ad-num">Pedidos</th><th class="ad-num">Vendas ${cl.applied ? 'líquidas' : 'brutas'}</th><th class="ad-num">Comissão</th><th class="ad-num">Bônus nível</th><th class="ad-num">Total</th><th>Situação</th></tr></thead><tbody>
      ${show.map((r) => `<tr class="${r.c.me ? 'sel' : ''}"><td><div class="row">${avatar(r.c.name, 'sm')}<div><b style="font-size:13px">${esc(r.c.name)}${r.c.me ? ' <span class="tag teal">Persona</span>' : ''}</b><div class="small muted">${esc(r.c.handle)} · ${esc(r.lv)}</div>${r.flag ? '<div class="small" style="color:var(--coral);font-weight:700">' + icon('alert', 12) + ' Muitos pedidos para o engajamento (' + String(r.c.engagement).replace('.', ',') + '%)</div>' : ''}</div></div></td><td><code>${esc(r.c.coupon || '')}</code></td><td class="ad-num">${fmt(r.orders)}</td><td class="ad-num">${brl(r.net)}</td><td class="ad-num">${brl(r.base)}</td><td class="ad-num">${r.bonus ? brl(r.bonus) : '—'}</td><td class="ad-num"><b>${brl(r.total)}</b></td>
        <td>${r.flag && cl.hold[r.id] === undefined ? '<div class="row" style="gap:6px"><button class="btn btn-danger btn-sm" data-act="cl-hold" data-id="' + r.id + '" data-v="1">Reter</button><button class="btn btn-ghost btn-sm" data-act="cl-hold" data-id="' + r.id + '" data-v="0">Liberar</button></div>' : status(r) + (r.flag && !cl.paid ? ' <button class="link small" data-act="cl-hold" data-id="' + r.id + '" data-v="' + (r.held ? '0' : '1') + '">' + (r.held ? 'Liberar' : 'Reter') + '</button>' : '')}</td></tr>`).join('')}
      </tbody><tfoot><tr><td colspan="2"><b>Total da base (≈ ${fmt(T.sellers)} criadores vendendo)</b></td><td class="ad-num"><b>${fmt(T.orders)}</b></td><td class="ad-num"><b>${brl(T.net)}</b></td><td class="ad-num"><b>${brl(T.base)}</b></td><td class="ad-num"><b>${brl(T.bonus)}</b></td><td class="ad-num"><b>${brl(T.total)}</b></td><td></td></tr></tfoot></table></div>
      ${M.rows.length > 12 ? `<div style="padding:12px 16px;text-align:center"><button class="btn btn-ghost btn-sm" data-act="cl-more">${cl.limit > 12 ? 'Mostrar só os 12 primeiros' : 'Ver todos os ' + fmt(M.rows.length) + ' da amostra'}</button></div>` : ''}`;

    // ---- regras por categoria
    const catRows = s.categories.map((c) => {
      const sold = M.byCat[c.id] || 0; const bonusMax = App.LEVELS[App.LEVELS.length - 1][2];
      return `<tr><td><div class="row"><span class="tag ${c.blocked ? 'coral' : c.own ? 'violet' : 'teal'}" style="padding:0;width:30px;height:30px;justify-content:center;border-radius:9px">${icon(c.icon || 'tag', 15)}</span><div><b>${esc(c.name)}</b>${c.own ? '<div class="small muted">Margem maior para a marca própria</div>' : ''}${c.blocked ? '<div class="small" style="color:var(--coral)">Fora do programa (ANVISA, CONAR)</div>' : ''}</div></div></td>
        <td>${c.blocked ? '<div class="row" style="gap:6px"><span class="tag coral">' + icon('lock', 12) + ' Bloqueada</span><button class="link small" data-act="meds-why">Por quê?</button></div>' : `<div class="row" style="gap:6px"><input class="input ad-rate" type="number" min="0" max="30" step="0.5" value="${c.rate}" data-change="rate" data-id="${esc(c.id)}" aria-label="Comissão de ${esc(c.name)} em %"><b>%</b></div>`}</td>
        <td class="ad-num small">${c.blocked ? '—' : c.rate + ' a ' + (c.rate + bonusMax) + '%'}</td><td class="ad-num small">${sold ? brl0(sold) : '—'}</td></tr>`;
    }).join('');
    const delta = T.total - prev.total;
    const levelCount = (nm) => Math.round(M.rows.reduce((a, r) => a + (r.lv === nm ? r.w : 0), 0));

    const kp = `<div class="kpis">${kpi('Vendas ' + (cl.applied ? 'líquidas' : 'brutas'), cl.imported ? brl0(cl.applied ? T.net : T.gross) : '—', cl.imported ? fmt(T.orders) + ' pedidos com cupom' : 'Importe as vendas para começar', 'cart')}
      ${kpi('Cancelamentos e devoluções', cl.applied ? brl0(T.gross - T.net) : '—', cl.applied ? pct(T.gross - T.net, T.gross) + ' das vendas brutas' : 'Passo 2 do fechamento', 'x', cl.applied)}
      ${kpi('Comissão a pagar', cl.imported ? brl(T.payable) : '—', cl.imported ? 'Taxa média de ' + dec(T.eff) + '% sobre as vendas' : '', 'wallet')}
      ${kpi('Criadores a pagar', cl.imported ? fmt(T.payCount) : '—', cl.imported ? (T.carryCount ? fmt(T.carryCount) + ' acumulam para abril (mínimo ' + brl0(MIN_PAY) + ')' : 'Todos acima do mínimo') + (T.heldCount ? ' · ' + T.heldCount + ' retido(s)' : '') + (T.waitInvCount ? ' · ' + fmt(T.waitInvCount) + ' aguardando nota fiscal (' + brl0(T.waitInv) + ')' : '') : '', 'users')}</div>`;

    return `<div class="page">${pageH('Vendas e comissões', 'Fechamento de março: as vendas vêm do e-commerce, as taxas por categoria são da Nissei e o pagamento sai em um lote por mês.', '<button class="btn btn-ghost" data-act="meds-why">' + icon('shield', 15) + ' Regra de medicamentos</button>')}
      ${kp}
      <div class="card" data-tour="ad-closing" style="margin-bottom:18px"><div class="card-h"><h3>${icon('calendar', 17)} Fechamento de março/2027 (simulação de 01/04)</h3>${cl.paid ? '<span class="tag leaf">Simulação concluída</span>' : '<span class="tag sun">Simulação</span>'}</div><div class="card-b"><div class="notice sun" style="margin-bottom:14px">${icon('info', 18)}<div><b>Simulação:</b> o fechamento real roda em 01/04, depois do prazo de devolução. Hoje (13/03) as vendas de março ainda estão abertas; este passo a passo mostra como o fechamento será feito. O pagamento está previsto para 10/04.</div></div>${stepper}${panel}</div></div>
      ${invPanel}
      <div class="card" style="margin-bottom:18px"><div class="card-h"><h3>${icon('users', 17)} Comissão por criador</h3><span class="small muted">Linhas: amostra da base, com os maiores valores primeiro. Totais e contagens já consideram toda a base. Pagamento mínimo de ${brl0(MIN_PAY)}: abaixo disso a comissão acumula.</span></div>${table}</div>
      <div class="cols" style="margin-bottom:18px">
        <div class="card" data-tour="ad-rates"><div class="card-h"><h3>${icon('percent', 17)} Regras de comissão por categoria ${App.phase(2)}</h3><button class="btn btn-ghost btn-sm" data-act="rates-reset">${icon('refresh', 14)} Restaurar padrão</button></div>
          <div class="table-wrap"><table class="t"><thead><tr><th>Categoria</th><th>Comissão base</th><th class="ad-num">Com bônus de nível</th><th class="ad-num">Vendido no mês</th></tr></thead><tbody>${catRows}</tbody></table></div>
          <div class="card-b"><div class="notice ${delta === 0 ? '' : 'leaf'}">${icon('info', 18)}<div>${delta === 0 ? 'Taxas iguais ao padrão da proposta.' : 'Com estas taxas, a comissão do mês é de <b>' + brl(T.total) + '</b>, ' + (delta > 0 ? '<b>' + brl(delta) + ' a mais' : '<b>' + brl(-delta) + ' a menos') + '</b> que no padrão (' + brl(prev.total) + ').'} A área do criador usa estas mesmas taxas.</div></div></div></div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('award', 17)} Bônus por nível</h3></div><div class="card-b stack-sm small">${App.LEVELS.map((l) => `<div class="row-between"><span><b>${l[0]}</b> · a partir de ${brl0(l[1])} em vendas</span><span class="tag ${l[2] ? 'leaf' : ''}">${l[2] ? '+' + l[2] + ' p.p.' : 'sem bônus'}</span></div><div class="small muted" style="margin-top:-4px">${fmt(levelCount(l[0]))} criadores vendendo neste nível</div>`).join('')}<p class="muted">O bônus soma à taxa da categoria. Quem sobe de nível ganha mais em todas as vendas.</p></div></div>
        </div></div>
      <div class="card"><div class="card-h"><h3>${icon('clock', 17)} Histórico de fechamentos</h3></div><div class="table-wrap"><table class="t"><thead><tr><th>Mês</th><th class="ad-num">Pedidos</th><th class="ad-num">Vendas</th><th class="ad-num">Criadores pagos</th><th class="ad-num">Comissão paga</th><th>Pagamento</th></tr></thead><tbody>
        ${s.closeHistory.slice().reverse().map((h) => `<tr><td><b>${esc(h.m)}</b></td><td class="ad-num">${fmt(h.orders)}</td><td class="ad-num">${brl0(h.sales)}</td><td class="ad-num">${fmt(h.creators)}</td><td class="ad-num">${brl(h.comm)}</td><td><span class="tag leaf">${esc(h.paid)}</span></td></tr>`).join('')}
        ${cl.paid ? '' : `<tr><td><b>Março/2027</b></td><td class="ad-num" colspan="4"><span class="muted">Em apuração. Pagamento previsto para 10/04</span></td><td><span class="tag sun">Em apuração</span></td></tr>`}
      </tbody></table></div></div></div>`;
  });

  // ============================================================ /admin/entregas
  route('/admin/entregas', Object.assign({ title: 'Entregas (permutados)' }, A), () => {
    const s = ensure(); const ST = VC.STAGES; const ds = s.deliveries;
    const find = (id) => ds.find((d) => d.id === id);
    const setStage = (d, stage) => {
      d.stage = stage; d.rejected = false;
      if (stage === 'Data agendada' && (!d.due || d.due === '—')) d.due = '25/03';
      if (stage === 'Briefing enviado') addWa(d.who, 'briefing_campanha', 'Oi, ' + d.who.split(' ')[0] + '! Chegou o briefing da campanha de lançamento da marca própria. Responda com a data em que prefere entregar.');
      if (stage === 'Aprovado') addWa(d.who, 'conteudo_aprovado', d.who.split(' ')[0] + ', seu conteúdo foi aprovado. Pode publicar e lembre de usar #publi na legenda.');
      if (stage === 'Em revisão' && !d.link && !d.file) d.link = 'https://instagram.com/reel/exemplo';
      save();
    };
    const card = (d) => { const i = ST.indexOf(d.stage); return `<div class="kc ${d.late ? 'late' : ''}" data-act="dv-open" data-id="${esc(d.id)}" tabindex="0">
      <div class="row" style="gap:8px">${avatar(d.who, 'sm')}<div style="min-width:0"><b style="display:block;font-size:13px">${esc(d.who)}</b><span class="small muted">${esc(d.what)}</span></div></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><span class="tag">${icon('calendar', 11)} ${esc(d.due || '—')}</span>${d.late ? '<span class="tag coral">Atrasado</span>' : ''}${d.rev ? '<span class="tag sun">Revisão ' + d.rev + '</span>' : ''}${d.rejected ? '<span class="tag coral">Reprovado</span>' : ''}${d.mine ? '<span class="tag teal">Persona</span>' : ''}</div>
      <div class="ad-qa"><button data-act="dv-move" data-id="${esc(d.id)}" data-d="-1" ${i <= 0 ? 'disabled' : ''} aria-label="Etapa anterior">${icon('left', 13)}</button><button data-act="dv-move" data-id="${esc(d.id)}" data-d="1" ${i >= ST.length - 1 ? 'disabled' : ''} aria-label="Próxima etapa">${icon('right', 13)}</button></div></div>`; };

    on('dv-move', (el) => { const d = find(el.dataset.id); if (!d) return; const i = ST.indexOf(d.stage) + (+el.dataset.d); if (i < 0 || i >= ST.length) return; setStage(d, ST[i]); render(); toast(d.who + ' foi para "' + ST[i] + '"', 'kanban'); });
    on('dv-stage', (el) => { const d = find(el.dataset.id); if (!d) return; setStage(d, el.value); closeModal(); render(); toast(d.who + ' foi para "' + el.value + '"', 'kanban'); });
    on('dv-approve', (el) => { const d = find(el.dataset.id); if (!d) return; setStage(d, 'Aprovado'); closeModal(); render(); toast('Conteúdo aprovado. Aviso enviado no WhatsApp para publicar', 'checkCircle'); });
    on('dv-publish', (el) => { const d = find(el.dataset.id); if (!d) return; setStage(d, PUBLISHED); closeModal(); render(); toast('Marcado como publicado. O conteúdo entra na galeria', 'check'); });
    on('dv-revise', (el) => {
      const d = find(el.dataset.id); const t = document.getElementById('dv-reason'); if (!d || !t) return;
      if (!t.value.trim()) { t.classList.add('err'); return; }
      d.note = t.value.trim(); d.rev = (d.rev || 0) + 1; setStage(d, 'Aguardando conteúdo');
      addWa(d.who, 'revisao_solicitada', d.who.split(' ')[0] + ', revisamos seu conteúdo e pedimos um ajuste: ' + d.note);
      save(); closeModal(); render(); toast('Revisão enviada ao criador no WhatsApp', 'send');
    });
    on('dv-reject', (el) => {
      const d = find(el.dataset.id); const t = document.getElementById('dv-reason'); if (!d || !t) return;
      if (!t.value.trim()) { t.classList.add('err'); return; }
      d.note = t.value.trim(); d.rev = (d.rev || 0) + 1; setStage(d, 'Aguardando conteúdo'); d.rejected = true;
      addWa(d.who, 'revisao_solicitada', d.who.split(' ')[0] + ', não conseguimos aproveitar este conteúdo: ' + d.note + '. Pode gravar uma nova versão?');
      save(); closeModal(); render(); toast('Conteúdo reprovado. O criador foi avisado no WhatsApp', 'x');
    });
    on('dv-open', (el) => {
      const d = find(el.dataset.id); if (!d) return; const i = ST.indexOf(d.stage);
      modal(modalH(esc(d.who) + ' · ' + esc(d.what), esc(d.handle) + ' · campanha de lançamento da marca própria') + `<div class="modal-b stack">
        <div class="ad-steps" style="grid-template-columns:repeat(${ST.length},1fr);gap:4px">${ST.map((x, j) => `<div class="ad-step ${j < i ? 'done' : j === i ? 'cur' : ''}" style="padding:6px;justify-content:center" title="${esc(x)}"><span class="n">${j + 1}</span></div>`).join('')}</div>
        <dl class="kv"><dt>Etapa atual</dt><dd>${esc(d.stage)}</dd><dt>Data de entrega</dt><dd>${esc(d.due || '—')}</dd><dt>Revisões</dt><dd>${d.rev || 0}</dd><dt>Conteúdo enviado</dt><dd>${d.link ? esc(d.link) : d.file ? esc(d.file) : 'Ainda não enviado'}</dd>${d.note ? '<dt>Último pedido</dt><dd>' + esc(d.note) + '</dd>' : ''}</dl>
        <div class="field"><label>Mover para outra etapa</label><select class="select" data-change="dv-stage" data-id="${esc(d.id)}">${ST.map((x) => `<option ${x === d.stage ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div class="field"><label>Motivo (obrigatório para pedir revisão ou reprovar)</label><textarea class="textarea" id="dv-reason" placeholder="Ex.: mostrar o cupom na tela nos primeiros 5 segundos e incluir #publi na legenda"></textarea><span class="hint">A mensagem sai pelo WhatsApp Business, em nome da Nissei.</span></div></div>
        <div class="modal-f" style="flex-wrap:wrap"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-danger" data-act="dv-reject" data-id="${esc(d.id)}">Reprovar</button><button class="btn btn-ghost" data-act="dv-revise" data-id="${esc(d.id)}">${icon('whatsapp', 15)} Pedir revisão</button>${d.stage === 'Aprovado' ? '<button class="btn btn-primary" data-act="dv-publish" data-id="' + esc(d.id) + '">Marcar como publicado</button>' : '<button class="btn btn-primary" data-act="dv-approve" data-id="' + esc(d.id) + '">' + icon('check', 15) + ' Aprovar</button>'}</div>`, { wide: true, nofocus: true });
    });
    on('wa-remind', () => {
      const list = ds.filter((d) => d.late || (d.stage === 'Aguardando conteúdo' && !d.rejected && d.due && d.due !== '—'));
      if (!list.length) { toast('Nenhum criador com prazo próximo ou atrasado', 'info'); return; }
      list.forEach((d) => { d.reminded = true; addWa(d.who, 'lembrete_prazo', 'Oi, ' + d.who.split(' ')[0] + '! Seu conteúdo vence em ' + d.due + '. Precisa de ajuda? É só responder.'); });
      save(); render(); toast('Lembrete enviado para ' + list.length + ' criadores no WhatsApp', 'whatsapp');
    });
    on('wa-open', () => modal(modalH('Briefing enviado pelo WhatsApp', 'Assim o criador recebe a mensagem. Ele responde com a data e envia o conteúdo na mesma conversa.') + `<div class="modal-b"><div class="ad-wa"><div class="m"><small>Nissei Creators · modelo aprovado pela Meta</small>${esc(WA_TPL[0][2].replace('{{nome}}', 'Camila').replace('{{campanha}}', 'Lançamento marca própria'))}</div><div class="m" style="background:#fff;box-shadow:inset 0 0 0 1px var(--line)"><small>Camila</small>Posso entregar dia 22/03?</div><div class="m"><small>Nissei Creators</small>Combinado! Data agendada para 22/03. Avisamos 1 dia antes.</div></div></div><div class="modal-f"><button class="btn btn-primary" data-act="close-modal">Fechar</button></div>`));

    const count = (st) => ds.filter((d) => d.stage === st).length;
    const lateN = ds.filter((d) => d.late).length;
    const maxDays = Math.max.apply(null, STAGE_DAYS);
    const bott = ST[STAGE_DAYS.indexOf(maxDays)];
    // calendário de março/2027 (1º de março cai em uma segunda-feira)
    const byDay = {}; ds.forEach((d) => { const m = /^(\d{1,2})\/03$/.exec(d.due || ''); if (m) (byDay[+m[1]] = byDay[+m[1]] || []).push(d); });
    const cal = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].map((x) => '<div class="h">' + x + '</div>').join('') + Array.from({ length: 35 }, (_, i) => { const day = i + 1; if (day > 31) return '<div></div>'; const ev = byDay[day] || '';
      return `<div class="d ${ev ? 'on' : ''}"><b>${day}</b>${ev ? ev.map((d) => `<button class="ev ${d.late ? 'late' : ST.indexOf(d.stage) >= 4 ? 'ok' : ''}" data-act="dv-open" data-id="${esc(d.id)}" title="${esc(d.who + ' · ' + d.what)}">${esc(d.who.split(' ')[0])}</button>`).join('') : ''}</div>`; }).join('');
    const noDate = ds.filter((d) => !/^\d{1,2}\/03$/.test(d.due || ''));

    return `<div class="page">${pageH('Entregas dos permutados ' + App.phase(2), 'Acompanhe cada conteúdo da campanha de marca própria, da combinação pelo WhatsApp até a publicação.', '<button class="btn btn-ghost" data-act="wa-open">' + icon('whatsapp', 15) + ' Ver o briefing no WhatsApp</button><button class="btn btn-primary" data-act="wa-remind">' + icon('send', 15) + ' Lembrar atrasados</button>')}
      <div class="kpis">${kpi('Conteúdos na campanha', fmt(ds.length), 'campanha de lançamento da marca própria', 'video')}${kpi('Em revisão', fmt(count('Em revisão')), 'aguardando decisão da Nissei', 'eye')}${kpi('Atrasados', fmt(lateN), lateN ? 'envie um lembrete pelo WhatsApp' : 'tudo em dia', 'clock', lateN > 0)}${kpi('Publicados', fmt(count(PUBLISHED)), fmt(count('Aprovado')) + ' aprovados aguardando publicar', 'checkCircle')}</div>
      <div class="card" data-tour="ad-kanban" style="margin-bottom:18px"><div class="card-h"><h3>${icon('kanban', 17)} Kanban por conteúdo</h3><span class="small muted">Clique no cartão para aprovar, pedir revisão ou reprovar. As setas movem de etapa.</span></div><div class="card-b"><div class="kanban" style="grid-template-columns:repeat(${ST.length},minmax(190px,1fr))">
        ${ST.map((st) => `<div class="col"><h4><span>${esc(st)}</span><span>${count(st)}</span></h4>${ds.filter((d) => d.stage === st).map(card).join('') || '<div class="small muted" style="padding:8px">Nenhum conteúdo</div>'}</div>`).join('')}</div></div></div>
      <div class="cols" style="margin-bottom:18px">
        <div class="card"><div class="card-h"><h3>${icon('calendar', 17)} Calendário de entregas · março/2027</h3></div><div class="card-b"><div class="ad-cal">${cal}</div>${noDate.length ? '<p class="small muted" style="margin-top:10px">Sem data em março: ' + noDate.map((d) => esc(d.who)).join(', ') + '.</p>' : ''}</div></div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('trend', 17)} Gargalos</h3></div><div class="card-b bars">${ST.slice(0, 5).map((x, i) => `<div class="bar-row" style="grid-template-columns:120px 1fr 52px"><span class="small">${esc(x)}</span><div class="progress ${STAGE_DAYS[i] === maxDays ? 'sun' : 'teal'}"><i style="width:${STAGE_DAYS[i] / maxDays * 100}%"></i></div><b>${dec(STAGE_DAYS[i])} d</b></div>`).join('')}<p class="small muted" style="margin-top:8px">Tempo médio em cada etapa. O gargalo é <b>${esc(bott)}</b>: o lembrete por WhatsApp um dia antes do prazo costuma reduzir esse tempo.</p></div></div>
          <div class="card"><div class="card-h"><h3>${icon('whatsapp', 17)} Mensagens do WhatsApp</h3><span class="tag leaf">${fmt(s.waLog.length)}</span></div><div class="card-b"><div class="ad-wa">${s.waLog.slice(0, 5).map((m) => `<div class="m"><small>${esc(m.at)} · ${esc(m.who)} · <code>${esc(m.tpl)}</code></small>${esc(m.text)}</div>`).join('')}</div></div></div>
        </div></div></div>`;
  });

  // ============================================================ /admin/conteudos
  const POST_AI = [
    { tema: 'Rotina de skincare no verão', produto: 'Protetor solar facial FPS 50', publi: true, meds: false, topics: [30, 32, 18, 15, 5], quotes: [['pos', 'Amei, vou usar seu cupom hoje!'], ['neu', 'Esse protetor deixa a pele oleosa?']] },
    { tema: 'Antes e depois com sérum', produto: 'Sérum vitamina C', publi: true, meds: false, topics: [32, 30, 14, 20, 4], quotes: [['pos', 'Meu sérum chegou em 2 dias'], ['neu', 'Qual a diferença para o outro sérum?']] },
    { tema: 'Kit do mês da mulher', produto: 'Kit maquiagem básica', publi: false, meds: false, topics: [38, 20, 22, 12, 8], quotes: [['pos', 'Esse kit é lindo!'], ['neg', 'O cupom não funcionou para mim']] },
    { tema: 'Rotina fitness e pele', produto: 'Hidratante corporal pós-sol', publi: true, meds: true, topics: [25, 18, 16, 14, 27], quotes: [['neu', 'E esse analgésico que você citou, serve para quê?'], ['pos', 'Vou comprar o hidratante']] },
    { tema: 'Unboxing da marca própria', produto: 'Shampoo marca própria', publi: true, meds: false, topics: [20, 40, 22, 16, 2], quotes: [['pos', 'O cheiro é ótimo'], ['pos', 'Onde acho na loja?']] },
    { tema: 'Stories de uso da linha de higiene', produto: 'Sabonete líquido', publi: false, meds: false, topics: [0, 0, 0, 0, 0], quotes: [] },
  ];
  const TOPIC_LBL = ['Preço e cupom', 'Resultado e textura', 'Onde comprar e entrega', 'Dúvida de uso', 'Dúvida sobre medicamento'];
  const TAGS = ['Melhor conteúdo', 'Usar em anúncio', 'Bom roteiro', 'Marca própria', 'Revisar legenda'];
  let rt = null; // rascunho do pedido de direito de imagem

  route('/admin/conteudos', Object.assign({ title: 'Conteúdos e IA' }, A), (p, q) => {
    const s = ensure(); q = q || {};
    const posts = VC.POSTS.map((x, i) => Object.assign({ id: 'p' + i, ai: POST_AI[i] || POST_AI[0] }, x));
    const nameOf = (id) => { const c = App.campaign(id); return c ? c.title : id; };
    const tagsOf = (id) => arr(s.contentTags[id]);
    const list = posts.filter((x) => (!q.c || x.campaign === q.c) && (!q.n || x.net === q.n) && (!q.t || tagsOf(x.id).indexOf(q.t) >= 0) && (q.fav !== '1' || s.favs.indexOf(x.id) >= 0));
    const link = (patch) => '/admin/conteudos' + qs(Object.assign({ c: q.c, n: q.n, t: q.t, fav: q.fav }, patch));
    const chip = (on_, l, patch) => `<span class="chip ${on_ ? 'on' : ''}" data-go="${esc(link(patch))}">${l}</span>`;

    on('ct-fav', (el) => { const i = s.favs.indexOf(el.dataset.id); if (i >= 0) s.favs.splice(i, 1); else s.favs.push(el.dataset.id); save(); render(); });
    on('ct-tags', (el) => { const id = el.dataset.id; const x = posts.find((y) => y.id === id); if (!x) return;
      modal(modalH('Etiquetas', esc(x.who) + ' · ' + esc(x.type)) + `<div class="modal-b stack"><div class="chips">${TAGS.concat(tagsOf(id).filter((t) => TAGS.indexOf(t) < 0)).map((t) => `<span class="chip ${tagsOf(id).indexOf(t) >= 0 ? 'on' : ''}" data-act="ct-tag" data-id="${id}" data-t="${esc(t)}">${esc(t)}</span>`).join('')}</div><div class="field"><label>Etiqueta nova</label><div class="row"><input class="input" id="tg-new" placeholder="Ex.: Campanha de verão" maxlength="30"><button class="btn btn-soft" data-act="ct-tag-new" data-id="${id}">Adicionar</button></div></div></div><div class="modal-f"><button class="btn btn-primary" data-act="ct-tags-done">Concluir</button></div>`, { nofocus: true }); });
    on('ct-tag', (el) => { const id = el.dataset.id; const l = arr(s.contentTags[id]).slice(); const i = l.indexOf(el.dataset.t); if (i >= 0) l.splice(i, 1); else l.push(el.dataset.t); s.contentTags[id] = l; save(); el.classList.toggle('on', i < 0); });
    on('ct-tag-new', (el) => { const t = document.getElementById('tg-new'); const v = t.value.trim(); if (!v) { t.classList.add('err'); return; } const id = el.dataset.id; const l = arr(s.contentTags[id]).slice(); if (l.indexOf(v) < 0) l.push(v); s.contentTags[id] = l; save(); closeModal(); render(); toast('Etiqueta "' + v + '" adicionada', 'tag'); });
    on('ct-tags-done', () => { closeModal(); render(); });
    on('ct-rights', (el) => { const id = el.dataset.id; const x = posts.find((y) => y.id === id); if (!x) return; closeDrawer(); rt = { id, days: 90, uses: ['Instagram da Nissei'], reward: 'Kit de produtos Nissei' };
      modal(modalH('Solicitar direito de imagem', 'O criador recebe o pedido pelo WhatsApp e aceita com um toque. Sem aceite, o conteúdo não pode ser reutilizado.') + `<div class="modal-b stack"><div class="small muted">Conteúdo de <b>${esc(x.who)}</b> · ${esc(x.type)} em ${esc(x.net)}</div>
        <div class="field"><label>Período de uso</label><div class="chips" id="rt-days">${[30, 90, 180, 365].map((d) => `<span class="chip ${d === 90 ? 'on' : ''}" data-act="rt-days" data-v="${d}">${d} dias</span>`).join('')}</div></div>
        <div class="field"><label>Onde a Nissei pode usar</label><div class="chips">${['Instagram da Nissei', 'Anúncios pagos', 'Site e e-commerce', 'Lojas físicas'].map((u, i) => `<span class="chip ${i === 0 ? 'on' : ''}" data-act="rt-use" data-v="${esc(u)}">${esc(u)}</span>`).join('')}</div></div>
        <div class="field"><label>Contrapartida</label><select class="select" data-change="rt-reward"><option>Kit de produtos Nissei</option><option>Pagamento a combinar</option><option>Comissão extra de 2 p.p. por 90 dias</option></select></div></div>
        <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="rt-ok">${icon('send', 15)} Enviar pedido</button></div>`, { nofocus: true }); });
    on('rt-days', (el) => { if (!rt) return; rt.days = +el.dataset.v; document.querySelectorAll('#rt-days .chip').forEach((c) => c.classList.toggle('on', c === el)); });
    on('rt-use', (el) => { if (!rt) return; const i = rt.uses.indexOf(el.dataset.v); if (i >= 0) rt.uses.splice(i, 1); else rt.uses.push(el.dataset.v); el.classList.toggle('on', i < 0); });
    on('rt-reward', (el) => { if (rt) rt.reward = el.value; });
    on('rt-ok', () => { if (!rt) return; if (!rt.uses.length) { toast('Escolha ao menos um local de uso', 'info'); return; } const x = posts.find((y) => y.id === rt.id); if (!x) return;
      s.rights.unshift({ id: rt.id, who: x.who, handle: x.handle, days: rt.days, uses: rt.uses.slice(), reward: rt.reward, status: 'aguardando aceite' });
      addWa(x.who, 'direito_imagem', x.who.split(' ')[0] + ', a Nissei quer reutilizar seu conteúdo por ' + rt.days + ' dias. Contrapartida: ' + rt.reward + '. Você aceita?');
      save(); rt = null; closeModal(); render(); toast('Pedido enviado para ' + x.who + ' no WhatsApp', 'send'); });
    on('rt-accept', (el) => { const r = s.rights.find((y) => y.id === el.dataset.id); if (r) { r.status = 'concedido'; save(); render(); toast('Direito de imagem concedido por ' + r.who, 'checkCircle'); } });
    on('ct-fix', (el) => { const x = posts.find((y) => y.id === el.dataset.id); if (!x) return; s.pubFix[x.id] = true; addWa(x.who, 'revisao_solicitada', x.who.split(' ')[0] + ', ajuste a legenda para incluir #publi e retire menções a medicamentos.'); save(); closeDrawer(); render(); toast('Pedido de ajuste enviado a ' + x.who + ' no WhatsApp', 'send'); });
    on('ct-ai', (el) => { const x = posts.find((y) => y.id === el.dataset.id); if (!x) return; const a = x.ai; const tot = a.topics.reduce((u, v) => u + v, 0) || 1; const sn = x.sentiment;
      drawer(`<div class="row-between" style="padding:18px 20px;border-bottom:1px solid var(--line)"><b>Análise de IA do conteúdo</b><button class="iconbtn" data-act="close-drawer" aria-label="Fechar">${icon('x')}</button></div><div style="padding:20px" class="stack">
        <div class="row" style="gap:12px">${avatar(x.who, 'lg')}<div><h2 style="font-size:19px">${esc(x.who)}</h2><div class="small muted">${esc(x.handle)} · ${esc(x.type)} · ${esc(nameOf(x.campaign))}</div></div></div>
        <dl class="kv"><dt>Tema</dt><dd>${esc(a.tema)}</dd><dt>Produto citado</dt><dd>${esc(a.produto)}</dd><dt>#publi</dt><dd>${a.publi ? '<span class="tag leaf">Presente</span>' : '<span class="tag coral">Ausente</span>'}</dd><dt>Medicamento</dt><dd>${a.meds ? '<span class="tag coral">Citado na legenda</span>' : '<span class="tag leaf">Não citado</span>'}</dd></dl>
        ${x.comments ? `<div><b>Sentimento dos ${fmt(x.comments)} comentários</b><div class="sent" style="margin:8px 0"><i style="width:${sn[0]}%"></i><i style="width:${sn[1]}%"></i><i style="width:${sn[2]}%"></i></div><div class="small muted">${sn[0]}% positivos · ${sn[1]}% neutros · ${sn[2]}% negativos</div></div>
        <div class="bars"><b>Sobre o que comentam</b>${a.topics.map((v, i) => `<div class="bar-row" style="grid-template-columns:150px 1fr 40px"><span class="small">${TOPIC_LBL[i]}</span><div class="progress ${i === 4 ? 'sun' : 'teal'}"><i style="width:${v / tot * 100}%"></i></div><b>${Math.round(v / tot * 100)}%</b></div>`).join('')}</div>
        <div class="stack-sm"><b>Exemplos</b>${a.quotes.map((c) => `<div class="small" style="padding:8px 10px;border-radius:10px;background:var(--line-2)"><span class="tag ${c[0] === 'pos' ? 'leaf' : c[0] === 'neg' ? 'coral' : ''}">${c[0] === 'pos' ? 'Positivo' : c[0] === 'neg' ? 'Negativo' : 'Neutro'}</span> ${esc(c[1])}</div>`).join('')}</div>` : '<div class="notice">' + icon('info', 18) + '<div>Stories não têm comentários públicos. A IA analisa só a legenda e o vídeo.</div></div>'}
        <div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="ct-rights" data-id="${x.id}">${icon('file', 14)} Direito de imagem</button>${(!a.publi || a.meds) && !s.pubFix[x.id] ? '<button class="btn btn-primary btn-sm" data-act="ct-fix" data-id="' + x.id + '">' + icon('whatsapp', 14) + ' Pedir ajuste</button>' : ''}</div></div>`); });
    on('ct-boost', (el) => { const ok = s.rights.some((r) => r.id === el.dataset.id && r.status === 'concedido'); toast(ok ? 'Conteúdo enviado ao gerenciador de anúncios da Meta' : 'Para impulsionar, o direito de imagem precisa estar concedido', ok ? 'trend' : 'info'); });

    // métricas e IA agregadas do filtro atual
    const sum = (f) => list.reduce((a, x) => a + f(x), 0);
    const comm = sum((x) => x.comments); const sent = [0, 1, 2].map((i) => comm ? Math.round(sum((x) => x.sentiment[i] * x.comments) / comm) : 0);
    const topicTot = TOPIC_LBL.map((_, i) => sum((x) => x.ai.topics[i] * x.comments));
    const topicSum = topicTot.reduce((a, v) => a + v, 0) || 1;
    const alerts = list.filter((x) => (!x.ai.publi || x.ai.meds) && !s.pubFix[x.id]);
    const views = sum((x) => x.views);

    const card = (x) => { const tg = tagsOf(x.id); const r = s.rights.find((y) => y.id === x.id); const warn = (!x.ai.publi || x.ai.meds); return `<div class="card ig-card" style="overflow:hidden"><div class="thumb ${x.tone}" data-act="ct-ai" data-id="${x.id}" style="cursor:pointer">${igIcon(x.net, x.type)}<span class="tag" style="position:absolute;top:8px;left:8px;background:rgba(0,0,0,.35);color:#fff;z-index:1">${esc(x.type)}</span>${warn ? '<span class="tag coral" style="position:absolute;top:8px;right:8px;z-index:1">' + (s.pubFix[x.id] ? 'Ajuste pedido' : 'Alerta') + '</span>' : ''}</div>
      <div style="padding:10px 12px" class="stack-sm"><b style="font-size:13px">${esc(x.handle)}</b><span class="small muted">${esc(nameOf(x.campaign))} · ${esc(x.net)}</span>
      <div class="row-between small"><span>${icon('eye', 12)} ${k(x.views)}</span><span>${icon('heart', 12)} ${k(x.likes)}</span><span>${icon('message', 12)} ${fmt(x.comments)}</span></div>
      <div class="row-between small"><span class="muted">Vendas pelo cupom</span><b class="money">${brl0(x.sales)}</b></div>
      ${x.comments ? `<div class="sent"><i style="width:${x.sentiment[0]}%"></i><i style="width:${x.sentiment[1]}%"></i><i style="width:${x.sentiment[2]}%"></i></div>` : '<span class="small muted">Stories: sem comentários públicos</span>'}
      <div class="row" style="gap:4px;flex-wrap:wrap">${tg.map((t) => '<span class="tag teal">' + esc(t) + '</span>').join('')}${warn ? '<span class="tag ' + (s.pubFix[x.id] ? 'sun' : 'coral') + '">' + (!x.ai.publi ? 'Sem #publi' : 'Cita medicamento') + '</span>' : ''}</div>
      <div class="row ig-acts"><button data-act="ct-fav" data-id="${x.id}" class="${s.favs.indexOf(x.id) >= 0 ? 'on' : ''}" title="Favoritar" aria-label="Favoritar">${icon('star', 14)}</button><button data-act="ct-tags" data-id="${x.id}" title="Etiquetas" aria-label="Etiquetas">${icon('tag', 14)}</button>${r ? '<span class="tag ' + (r.status === 'concedido' ? 'leaf' : 'teal') + '" style="flex:1;justify-content:center">' + (r.status === 'concedido' ? 'Direito ok' : 'Direito pedido') + '</span>' : '<button data-act="ct-rights" data-id="' + x.id + '" style="flex:1">' + icon('file', 13) + ' Direito de imagem</button>'}<button data-act="ct-boost" data-id="${x.id}" title="Impulsionar" aria-label="Impulsionar">${icon('trend', 14)}</button></div></div></div>`; };

    const nets = Array.from(new Set(VC.POSTS.map((x) => x.net)));
    const allTags = Array.from(new Set(TAGS.concat(Object.keys(s.contentTags).reduce((a, id) => a.concat(arr(s.contentTags[id])), []))));
    return `<div class="page">${pageH('Conteúdos e IA ' + App.phase(2), 'Galeria dos conteúdos captados por hashtag e marcação, com vendas do cupom, análise de comentários e alerta de compliance.')}
      <div class="kpis">${kpi('Conteúdos na seleção', fmt(list.length), 'de ' + fmt(posts.length) + ' captados', 'video')}${kpi('Visualizações', k(views), fmt(sum((x) => x.likes)) + ' curtidas', 'eye')}${kpi('Vendas pelo cupom', brl0(sum((x) => x.sales)), brl0(views ? sum((x) => x.sales) / views * 1000 : 0) + ' a cada mil visualizações', 'cart')}${kpi('Alertas de compliance', fmt(alerts.length), alerts.length ? 'sem #publi ou citando medicamento' : 'tudo em conformidade', 'alert', alerts.length > 0)}</div>
      <div class="cols">
        <div class="card" data-tour="ad-gallery"><div class="card-h"><h3>${icon('video', 17)} Galeria</h3><span class="small muted">Etiquetas, favoritos e direito de imagem</span></div><div class="card-b stack">
          <div class="chips">${chip(!q.c, 'Todas as campanhas', { c: '' })}${Array.from(new Set(VC.POSTS.map((x) => x.campaign))).map((c) => chip(q.c === c, esc(nameOf(c)), { c })).join('')}</div>
          <div class="chips">${chip(!q.n, 'Todas as redes', { n: '' })}${nets.map((n) => chip(q.n === n, esc(n), { n })).join('')}${chip(q.fav === '1', icon('star', 12) + ' Favoritos (' + s.favs.length + ')', { fav: q.fav === '1' ? '' : '1' })}</div>
          <div class="chips">${chip(!q.t, 'Todas as etiquetas', { t: '' })}${allTags.map((t) => chip(q.t === t, esc(t), { t })).join('')}</div>
          ${list.length ? '<div class="ig-grid">' + list.map(card).join('') + '</div>' : '<div class="empty"><div class="ic">' + icon('filter', 28) + '</div>Nenhum conteúdo com esses filtros.</div>'}</div></div>
        <div class="stack">
          <div class="card" data-tour="ad-ai"><div class="card-h"><h3>${icon('sparkles', 17)} IA nos comentários</h3></div><div class="card-b stack">
            ${comm ? `<div><b>${fmt(comm)} comentários analisados</b><div class="sent" style="margin:8px 0"><i style="width:${sent[0]}%"></i><i style="width:${sent[1]}%"></i><i style="width:${sent[2]}%"></i></div><div class="small muted">${sent[0]}% positivos · ${sent[1]}% neutros · ${sent[2]}% negativos</div></div>
            <div class="bars">${TOPIC_LBL.map((t, i) => `<div class="bar-row" style="grid-template-columns:130px 1fr 38px"><span class="small">${t}</span><div class="progress ${i === 4 ? 'sun' : 'teal'}"><i style="width:${topicTot[i] / topicSum * 100}%"></i></div><b>${Math.round(topicTot[i] / topicSum * 100)}%</b></div>`).join('')}</div>` : '<p class="small muted">Sem comentários na seleção.</p>'}
            <div class="notice sun">${icon('alert', 18)}<div>Dúvidas sobre medicamentos aparecem nos comentários. O time responde que a Nissei não faz recomendação de uso e indica o farmacêutico.</div></div></div></div>
          <div class="card"><div class="card-h"><h3>${icon('shield', 17)} Compliance por IA</h3></div><div class="card-b stack-sm">
            ${list.map((x) => { const bad = !x.ai.publi || x.ai.meds; return `<div class="row-between" style="gap:8px"><div style="min-width:0"><b class="small">${esc(x.handle)}</b><div class="small muted">${esc(x.ai.tema)} · ${esc(x.ai.produto)}</div></div>${bad ? (s.pubFix[x.id] ? '<span class="tag sun">Ajuste pedido</span>' : '<button class="btn btn-danger btn-sm" data-act="ct-fix" data-id="' + x.id + '">' + (!x.ai.publi ? 'Sem #publi' : 'Cita medicamento') + '</button>') : '<span class="tag leaf">' + icon('check', 11) + ' Ok</span>'}</div>`; }).join('') || '<p class="small muted">Nenhum conteúdo na seleção.</p>'}
            <p class="small muted">A IA classifica tema, produto citado e presença de #publi. Todo conteúdo precisa sinalizar a parceria.</p></div></div>
          <div class="card"><div class="card-h"><h3>${icon('file', 17)} Pedidos de direito de imagem</h3></div><div class="card-b stack-sm">${s.rights.length ? s.rights.map((r) => `<div class="row-between small" style="gap:8px"><div style="min-width:0"><b>${esc(r.who)}</b><div class="muted">${r.days} dias · ${esc(arr(r.uses).join(', '))}</div></div>${r.status === 'concedido' ? '<span class="tag leaf">Concedido</span>' : '<button class="btn btn-soft btn-sm" data-act="rt-accept" data-id="' + esc(r.id) + '" title="Simula o aceite do criador">Simular aceite</button>'}</div>`).join('') : '<p class="small muted">Nenhum pedido ainda. Use "Direito de imagem" em um conteúdo.</p>'}</div></div>
        </div></div></div>`;
  });

  // ============================================================ /admin/gamificacao
  route('/admin/gamificacao', Object.assign({ title: 'Ranking e prêmios' }, A), () => {
    const s = ensure();
    const ranked = VC.creators.filter((c) => c.status === 'ativo' && s.disabled.indexOf(c.id) < 0).sort((a, b) => b.sales - a.sales);
    const top = ranked.slice(0, 10); const me = ranked.find((c) => c.me); const myPos = ranked.indexOf(me) + 1;
    const winners = ['Larissa Kowalski', 'Mariana Nakamura', 'Thiago Yamada'];
    const M = buildModel(true);

    on('pz-edit', (el) => { const i = +el.dataset.i; const p = s.prizes[i]; if (!p) return;
      modal(modalH('Prêmio do ' + p.pos + 'º lugar', 'O texto aparece para os criadores no site e na área do ranking.') + `<div class="modal-b stack"><div class="field"><label>Prêmio</label><input class="input" id="pz-title" value="${esc(p.title)}" maxlength="90"></div><div class="field"><label>Custo para a Nissei (R$)</label><input class="input" id="pz-value" type="number" min="0" step="10" value="${+p.value || 0}"><span class="hint">Entra no custo mensal do resumo para a convenção.</span></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="pz-ok" data-i="${i}">Salvar prêmio</button></div>`); });
    on('pz-ok', (el) => { const t = document.getElementById('pz-title'); if (!t.value.trim()) { t.classList.add('err'); return; } const p = s.prizes[+el.dataset.i]; if (!p) return; p.title = t.value.trim(); p.value = Math.max(0, +document.getElementById('pz-value').value || 0); save(); closeModal(); render(); toast('Prêmio atualizado. Já aparece para os criadores', 'gift'); });
    on('pz-deliver', (el) => { s.prizeDelivered[el.dataset.pos] = true; save(); render(); toast('Entrega do prêmio registrada', 'checkCircle'); });
    on('ch-new', () => modal(modalH('Novo desafio relâmpago', 'Um desafio curto, com recompensa em produtos. Os criadores recebem o aviso no WhatsApp.') + `<div class="modal-b stack"><div class="field"><label>Nome</label><input class="input" id="ch-title" placeholder="Ex.: Semana do protetor solar" maxlength="60"></div><div class="field"><label>Regra</label><input class="input" id="ch-desc" placeholder="Ex.: 3 vídeos na semana com o cupom" maxlength="120"></div><div class="grid3"><div class="field"><label>Recompensa (R$)</label><input class="input" id="ch-reward" type="number" min="0" value="50"></div><div class="field"><label>Ganhadores previstos</label><input class="input" id="ch-win" type="number" min="1" value="20"></div><div class="field"><label>Termina em</label><input class="input" id="ch-end" placeholder="31/03" value="31/03" maxlength="10"></div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="ch-ok">Lançar desafio</button></div>`));
    on('ch-ok', () => { const t = document.getElementById('ch-title'); if (!t.value.trim()) { t.classList.add('err'); return; }
      s.challenges.unshift({ id: 'd' + Date.now(), title: t.value.trim(), desc: document.getElementById('ch-desc').value.trim() || 'Complete o desafio e ganhe a recompensa.', reward: Math.max(0, +document.getElementById('ch-reward').value || 0), winners: Math.max(1, +document.getElementById('ch-win').value || 1), joined: 0, ends: document.getElementById('ch-end').value.trim() || '31/03', active: true });
      App.notify({ icon: 'flame', tone: 'sun', title: 'Novo desafio: ' + t.value.trim(), text: 'Veja a regra e participe', go: '/app/ranking' });
      save(); closeModal(); render(); toast('Desafio lançado. Aviso enviado no WhatsApp', 'flame'); });
    on('ch-toggle', (el) => { const c = s.challenges.find((x) => x.id === el.dataset.id); if (!c) return; c.active = !c.active; save(); render(); toast(c.active ? 'Desafio reativado' : 'Desafio encerrado', c.active ? 'flame' : 'x'); });

    const costP = prizeCost(); const costC = challengeCost();
    return `<div class="page">${pageH('Ranking e prêmios ' + App.phase(2), 'Os três primeiros do mês ganham brinde, almoço ou jantar. Desafios relâmpago mantêm o criador ativo e reduzem o abandono.', '<button class="btn btn-primary" data-act="ch-new">' + icon('plus', 16) + ' Novo desafio</button>')}
      <div class="kpis">${kpi('Criadores no ranking', fmt(M.T.sellers), 'vendendo em março', 'users')}${kpi('Líder do mês', esc(top[0] ? top[0].first : '—'), top[0] ? brl0(top[0].sales) + ' em vendas' : '', 'trophy')}${kpi('Prêmios do mês', brl0(costP), 'custo do top 3', 'gift')}${kpi('Desafios ativos', fmt(s.challenges.filter((c) => c.active).length), 'custo previsto de ' + brl0(costC), 'flame')}</div>
      <div class="cols" style="margin-bottom:18px">
        <div class="card"><div class="card-h"><h3>${icon('trophy', 17)} Ranking de março</h3><span class="small muted">Por vendas pelo cupom</span></div><div class="card-b">
          ${top.map((c, i) => `<div class="rank-row ${c.me ? 'me' : ''}"><span class="pos">${i + 1}</span><div class="row" style="gap:10px;min-width:0">${avatar(c.name, 'sm')}<div style="min-width:0"><b style="font-size:13px">${esc(c.name)}</b><div class="small muted">${esc(c.city)}/${esc(c.uf)} · ${esc(App.level(c.lifetime || 0).name)}</div></div></div><div style="text-align:right"><b class="money">${brl0(c.sales)}</b>${i < 3 ? '<div class="tag leaf" style="margin-top:2px">' + icon('gift', 11) + ' prêmio</div>' : ''}</div></div>`).join('')}
          ${me && myPos > 10 ? `<div class="rank-row me"><span class="pos">${myPos}</span><div class="row" style="gap:10px">${avatar(me.name, 'sm')}<b style="font-size:13px">${esc(me.name)} (persona)</b></div><b class="money">${brl0(me.sales)}</b></div>` : ''}</div></div>
        <div class="stack">
          <div class="card" data-tour="ad-prizes"><div class="card-h"><h3>${icon('gift', 17)} Prêmios do top 3</h3></div><div class="card-b stack-sm">
            ${s.prizes.map((p, i) => `<div class="row-between" style="gap:10px;padding:8px 0;border-bottom:1px solid var(--line-2)"><div class="row" style="gap:10px;min-width:0"><span class="tag sun" style="padding:0;width:30px;height:30px;justify-content:center;border-radius:9px;font-weight:800">${p.pos}º</span><div style="min-width:0"><b class="small">${esc(p.title)}</b><div class="small muted">Custo: ${brl0(p.value)}</div></div></div><button class="btn btn-ghost btn-sm" data-act="pz-edit" data-i="${i}">${icon('pencil', 13)} Editar</button></div>`).join('')}
            <p class="small muted">Custo mensal do top 3: <b>${brl0(costP)}</b>. Entra no resumo para a convenção.</p></div></div>
          <div class="card"><div class="card-h"><h3>${icon('award', 17)} Níveis e bônus</h3></div><div class="card-b stack-sm small">${App.LEVELS.map((l) => `<div class="row-between"><span><b>${l[0]}</b> · a partir de ${brl0(l[1])}</span><span class="tag ${l[2] ? 'leaf' : ''}">${l[2] ? '+' + l[2] + ' p.p.' : 'sem bônus'}</span></div>`).join('')}<p class="muted">O bônus soma à comissão da categoria e vem da mesma regra usada no fechamento.</p></div></div>
        </div></div>
      <div class="cols">
        <div class="card"><div class="card-h"><h3>${icon('flame', 17)} Desafios relâmpago</h3></div><div class="card-b stack">
          ${s.challenges.map((c) => `<div class="row-between" style="gap:12px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid var(--line-2)"><div style="min-width:0;flex:1"><b>${esc(c.title)}</b> ${c.active ? '<span class="tag leaf">Ativo</span>' : '<span class="tag">Encerrado</span>'}<div class="small muted">${esc(c.desc)}</div><div class="small">${fmt(c.joined)} participando · recompensa de ${brl0(c.reward)} · ${c.ends === 'sempre ativo' ? 'sempre ativo' : 'até ' + esc(c.ends)}</div></div><button class="btn btn-ghost btn-sm" data-act="ch-toggle" data-id="${esc(c.id)}">${c.active ? 'Encerrar' : 'Reativar'}</button></div>`).join('') || '<p class="small muted">Nenhum desafio criado.</p>'}</div></div>
        <div class="card"><div class="card-h"><h3>${icon('clock', 17)} Ganhadores anteriores</h3></div><div class="card-b stack-sm"><b class="small">Fevereiro/2027</b>
          ${winners.map((n, i) => `<div class="row-between" style="gap:8px"><div class="row" style="gap:8px;min-width:0">${avatar(n, 'sm')}<div style="min-width:0"><b class="small">${i + 1}º ${esc(n)}</b><div class="small muted">${esc(FEB_PRIZES[i] || '')}</div></div></div>${s.prizeDelivered[i + 1] ? '<span class="tag leaf">Entregue</span>' : '<button class="btn btn-soft btn-sm" data-act="pz-deliver" data-pos="' + (i + 1) + '">Marcar entregue</button>'}</div>`).join('')}</div></div>
      </div></div>`;
  });

  // ============================================================ /admin/relatorios
  route('/admin/relatorios', Object.assign({ title: 'Relatórios' }, A), (p, q) => {
    const s = ensure(); q = q || {}; const tab = q.tab === 'exec' ? 'exec' : 'geral';
    const per = PER.some((x) => x[0] === q.per) ? q.per : 'mar'; const perLbl = PER.find((x) => x[0] === per)[1];
    const F = finance(); const T = F.T;
    const PD = tab === 'geral' ? periodData(per, F) : null;
    on('print', () => window.print());
    on('sched', () => modal(modalH('Relatório periódico', 'Envio automático do resumo por e-mail para o marketing e a diretoria.') + `<div class="modal-b stack"><div class="field"><label>Frequência</label><div class="chips"><span class="chip" data-act="rp-chip">Semanal</span><span class="chip on" data-act="rp-chip">Mensal</span></div></div><div class="field"><label>Destinatários</label><input class="input" id="rp-to" value="marketing@nissei.com"></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="sched-ok">Agendar envio</button></div>`));
    on('rp-chip', (el) => { el.parentElement.querySelectorAll('.chip').forEach((c) => c.classList.toggle('on', c === el)); });
    on('sched-ok', () => { closeModal(); toast('Relatório mensal agendado para todo dia 1º', 'calendar'); });
    on('exec-set', (el) => { const key = el.dataset.k; const v = Math.max(0, parseFloat(String(el.value).replace(',', '.')) || 0); s.exec[key] = key === 'margin' ? Math.min(100, v) : v; save(); render(); toast('Premissa atualizada. Todos os números foram recalculados', 'refresh'); });

    on('rp-csv', (el) => {
      if (!PD) return; const kind = el.dataset.t; const stampN = per === 'fev' ? '2027-02' : per === 'mar' ? '2027-03-parcial' : 'desde-o-lancamento';
      let head; let lines;
      if (kind === 'camp') {
        head = ['Campanha', 'Entrada', 'Inscritos', 'Participantes ativos', 'Cupons emitidos', 'Pedidos', 'Vendas líquidas (R$)', 'Comissão (R$)'];
        lines = PD.camps.map((c) => [c.name, c.join, c.inscritos == null ? '' : c.inscritos, c.ativos, c.cupons, Math.round(c.orders), csvNum(c.sales), csvNum(c.comm)].map(csvCell).join(';'));
        lines.push(['TOTAL (' + perLbl + ')', '', '', '', '', Math.round(PD.tot.orders), csvNum(PD.tot.sales), csvNum(PD.tot.comm)].map(csvCell).join(';'));
      } else {
        head = ['Posição', 'Criador', 'Instagram ou TikTok', 'Praça', 'Cupons (amostra)', 'Pedidos', 'Vendas líquidas (R$)', 'Comissão (R$)'];
        lines = PD.list.slice(0, 50).map((x, i) => [i + 1, x.r.c.name, x.r.c.handle, x.r.c.city + '/' + x.r.c.uf, couponsOf(x.r.c, per).join(' '), Math.round(x.orders), csvNum(x.sales), csvNum(x.comm)].map(csvCell).join(';'));
      }
      download('nissei-creators-' + (kind === 'camp' ? 'por-campanha-' : 'por-criador-') + stampN + '.csv', head.map(csvCell).join(';') + '\r\n' + lines.join('\r\n') + '\r\n');
      toast('Arquivo CSV baixado: ' + (kind === 'camp' ? 'resultado por campanha' : 'top 50 criadores') + ' · ' + perLbl, 'download');
    });

    const tabs = `<div class="tabs no-print"><button class="${tab === 'geral' ? 'on' : ''}" data-go="/admin/relatorios">Visão geral</button><button class="${tab === 'exec' ? 'on' : ''}" data-go="/admin/relatorios?tab=exec">Resumo para a convenção</button></div>`;
    const right = '<button class="btn btn-ghost" data-act="sched">' + icon('mail', 15) + ' Agendar envio</button><button class="btn btn-primary" data-act="print">' + icon('download', 15) + ' Exportar PDF</button>';
    let body = '';
    if (tab === 'geral') {
      const wk = [420, 910, 1380, 1190, 780]; wk.push(Math.max(0, VC.total - wk.reduce((a, v) => a + v, 0)));
      const pf = T.net ? PD.tot.sales / T.net : 0;
      const byUf = {}; F.m.rows.forEach((r) => { byUf[r.c.uf] = (byUf[r.c.uf] || 0) + r.net * r.w * pf; });
      const cats = Object.keys(F.m.byCat).map((id) => [App.catName(id), F.m.byCat[id] * pf]).sort((a, b) => b[1] - a[1]);
      const topR = PD.list.slice(0, 5);
      const perChips = `<div class="chips no-print" style="margin-bottom:16px">${PER.map((x) => `<button class="chip ${x[0] === per ? 'on' : ''}" data-go="/admin/relatorios${x[0] === 'mar' ? '' : '?per=' + x[0]}">${esc(x[1])}</button>`).join('')}</div>`;
      const cRows = PD.camps; const cT = PD.tot;
      const campTable = `<div class="card" style="margin-bottom:18px"><div class="card-h"><h3>${icon('megaphone', 17)} Resultado por campanha</h3><button class="btn btn-ghost btn-sm" data-act="rp-csv" data-t="camp">${icon('download', 14)} Exportar CSV</button></div><div class="table-wrap"><table class="t"><thead><tr><th>Campanha</th><th>Entrada</th><th class="ad-num">Inscritos</th><th class="ad-num">Participantes ativos</th><th class="ad-num">Cupons</th><th class="ad-num">Pedidos</th><th class="ad-num">Vendas</th><th class="ad-num">Comissão</th></tr></thead><tbody>
        ${cRows.map((c) => `<tr><td><b>${esc(c.name)}</b></td><td class="small">${esc(c.join)}</td><td class="ad-num">${c.inscritos == null ? '—' : fmt(c.inscritos)}</td><td class="ad-num">${fmt(c.ativos)}</td><td class="ad-num">${fmt(c.cupons)}</td><td class="ad-num">${fmt(c.orders)}</td><td class="ad-num">${brl0(c.sales)}</td><td class="ad-num">${brl0(c.comm)}</td></tr>`).join('')}
        </tbody><tfoot><tr><td colspan="5"><b>Total do período</b></td><td class="ad-num"><b>${fmt(cT.orders)}</b></td><td class="ad-num"><b>${brl0(cT.sales)}</b></td><td class="ad-num"><b>${brl0(cT.comm)}</b></td></tr></tfoot></table></div><div class="card-b small muted">Inscritos incluem pedidos de entrada ainda em análise. Cupons são os emitidos pela campanha. As vendas do cupom permanente ficam na última linha. A coluna de cupons por criador abaixo é uma amostra ilustrativa; a lista oficial de participantes está no detalhe de cada campanha.</div></div>`;
      const criTable = `<div class="card" style="margin-bottom:18px"><div class="card-h"><h3>${icon('users', 17)} Por criador: top 50 em vendas</h3><button class="btn btn-ghost btn-sm" data-act="rp-csv" data-t="cri">${icon('download', 14)} Exportar CSV</button></div>${PD.list.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>#</th><th>Criador</th><th>Cupons (amostra)</th><th class="ad-num">Pedidos</th><th class="ad-num">Vendas</th><th class="ad-num">Comissão</th></tr></thead><tbody>
        ${PD.list.slice(0, 50).map((x, i) => `<tr class="${x.r.c.me ? 'sel' : ''}"><td>${i + 1}</td><td><div class="row">${avatar(x.r.c.name, 'sm')}<div><b style="font-size:13px">${esc(x.r.c.name)}</b><div class="small muted">${esc(x.r.c.handle)} · ${esc(x.r.c.city)}</div></div></div></td><td class="small">${couponsOf(x.r.c, per).map((cp) => '<code>' + esc(cp) + '</code>').join(' ')}</td><td class="ad-num">${fmt(x.orders)}</td><td class="ad-num">${brl0(x.sales)}</td><td class="ad-num">${brl0(x.comm)}</td></tr>`).join('')}
        </tbody></table></div>` : '<div class="card-b small muted">Sem vendas no período.</div>'}<div class="card-b small muted">Linhas da amostra da base, ordenadas por vendas líquidas. Os totais acima consideram toda a base.</div></div>`;
      body = `${perChips}<div class="kpis">${kpi('Cadastros', fmt(VC.total), 'desde o lançamento na convenção', 'users')}${kpi('Criadores vendendo', fmt(PD.sellers), pct(PD.sellers, VC.total) + ' da base', 'userCheck')}${kpi('Vendas líquidas', brl0(PD.tot.sales), fmt(PD.tot.orders) + ' pedidos com cupom · ' + esc(perLbl), 'cart')}${kpi('Comissão do período', brl0(PD.tot.comm), 'taxa média de ' + dec(PD.tot.sales ? PD.tot.comm / PD.tot.sales * 100 : 0) + '%', 'wallet')}</div>
      <div class="cols-2" style="margin-bottom:18px">
        <div class="card"><div class="card-h"><h3>Cadastros por semana</h3></div><div class="card-b">${bars(wk.map((v, i) => ['S' + (i + 1), v]), { values: true, label: 'Cadastros por semana' })}</div></div>
        <div class="card"><div class="card-h"><h3>Vendas líquidas por mês</h3></div><div class="card-b">${bars([['Fev', FEB.sales], ['Mar', Math.round(T.net), 'var(--leaf)']], { values: true, label: 'Vendas por mês' })}<p class="small muted">Fevereiro já foi pago. Março considera os cancelamentos descontados.</p></div></div>
        <div class="card"><div class="card-h"><h3>Vendas por categoria</h3></div><div class="card-b bars">${cats.map(([n, v]) => `<div class="bar-row" style="grid-template-columns:150px 1fr 70px"><span>${esc(n)}</span><div class="progress teal"><i style="width:${cats[0][1] ? v / cats[0][1] * 100 : 0}%"></i></div><b>${brl0(v)}</b></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Vendas por praça</h3></div><div class="card-b bars">${Object.keys(byUf).sort((a, b) => byUf[b] - byUf[a]).map((u) => `<div class="bar-row" style="grid-template-columns:130px 1fr 70px"><span>${esc((VC.UF[u] || { n: u }).n)}</span><div class="progress leaf"><i style="width:${byUf[u] / Math.max.apply(null, Object.values(byUf).concat([1])) * 100}%"></i></div><b>${brl0(byUf[u])}</b></div>`).join('')}</div></div>
        <div class="card"><div class="card-h"><h3>Criadores que mais venderam</h3></div><div class="card-b">${topR.map((x, i) => `<div class="rank-row"><span class="pos">${i + 1}</span><div class="row" style="gap:10px">${avatar(x.r.c.name, 'sm')}<b style="font-size:13px">${esc(x.r.c.name)}</b></div><span class="small strong money">${brl0(x.sales)}</span></div>`).join('')}</div></div>
      </div>
      ${campTable}${criTable}`;
    } else {
      const sc = SCEN.map((x) => Object.assign({ sc: x }, project(F, x)));
      const fx = F.fixed;
      const line = (lbl, v, note) => `<tr><td>${lbl}${note ? '<div class="small muted">' + note + '</div>' : ''}</td><td class="ad-num">${brl0(v)}</td><td class="ad-num">${brl0(v * 12)}</td></tr>`;
      body = `<div class="exec" data-tour="ad-exec">
        <div class="card exec-hero"><div><div class="small" style="opacity:.85">Nissei Creators · março/2027 · cenário simulado</div><h2>Quanto custa o programa e quanto ele devolve</h2><p>Custo mensal e anual, receita pelos cupons, retorno sobre o investimento e a projeção de 2027 com ${fmt(+s.exec.reg || 0)} cadastros. A comissão varia com as vendas: só se paga quando o cupom vende.</p></div></div>
        <h3 class="exec-h">1. Quanto custa</h3>
        <div class="kpis">${kpi('Custo por mês', brl0(F.cost), (fx.fee ? 'mensalidade + comissões + prêmios' : 'sem a mensalidade da plataforma'), 'wallet')}${kpi('Custo por ano', brl0(F.year), '12 meses no ritmo de março', 'calendar')}${kpi('Parte variável', pct(F.cost - fx.fee, F.cost), 'só paga se o cupom vender', 'percent')}${kpi('Custo a cada R$ 100 vendidos', brl(F.per100), brl(F.perOrder) + ' por pedido', 'tag')}</div>
        <div class="cols" style="margin-bottom:18px"><div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Item de custo</th><th class="ad-num">Por mês</th><th class="ad-num">Por ano</th></tr></thead><tbody>
          ${fx.fee ? line('Mensalidade da plataforma', fx.fee, 'Valor digitado pelo time comercial. Conforme a proposta.') : '<tr><td>Mensalidade da plataforma<div class="small muted">A definir na proposta comercial</div></td><td class="ad-num" colspan="2">a definir na proposta</td></tr>'}${line('Comissões dos criadores', F.comm, 'Vendas líquidas de março × taxas por categoria + bônus de nível')}${line('Prêmios do top 3', fx.prizes)}${line('Desafios relâmpago', fx.challenges)}${line('Produtos da permuta', fx.permuta, 'Kits da campanha de marca própria (' + brl0(KIT_COST) + ' por kit)')}
          <tr><td><b>Total</b></td><td class="ad-num"><b>${brl0(F.cost)}</b></td><td class="ad-num"><b>${brl0(F.year)}</b></td></tr></tbody></table></div></div>
          <div class="card card-pad stack"><b>Premissas editáveis</b><div class="field"><label>Mensalidade da plataforma (R$)</label><input class="input" type="number" min="0" step="100" value="${+s.exec.fee || 0}" data-change="exec-set" data-k="fee"></div><div class="field"><label>Margem bruta sobre as vendas (%)</label><input class="input" type="number" min="0" max="100" step="1" value="${+s.exec.margin || 0}" data-change="exec-set" data-k="margin"><span class="hint">Usada no cálculo do ROI. Dado da Nissei.</span></div><div class="field"><label>Cadastros esperados em 2027</label><input class="input" type="number" min="0" step="500" value="${+s.exec.reg || 0}" data-change="exec-set" data-k="reg"></div></div></div>
        <h3 class="exec-h">2. Quanto retorna</h3>
        <div class="kpis">${kpi('Receita pelos cupons', brl0(F.revenue), fmt(F.orders) + ' pedidos · ticket de ' + brl0(F.ticket), 'cart')}${kpi('Receita por R$ 1 investido', 'R$ ' + dec(F.roas), 'receita ÷ custo do mês', 'trend')}${kpi('ROI sobre a margem', dec(F.roi) + '%', 'margem de ' + dec(F.margin * 100) + '% sobre as vendas' + (fx.fee ? '' : ', sem a mensalidade da plataforma'), 'chart')}${kpi('Criadores vendendo', fmt(T.sellers), pct(T.sellers, VC.total) + ' dos ' + fmt(VC.total) + ' cadastros', 'users')}</div>
        <h3 class="exec-h">3. Projeção para 2027 com ${fmt(sc[0].reg)} cadastros</h3>
        <div class="card"><div class="table-wrap"><table class="t"><thead><tr><th>Indicador (ano cheio)</th>${sc.map((x) => '<th class="ad-num">' + x.sc.name + '</th>').join('')}</tr></thead><tbody>
          <tr><td>Premissa<div class="small muted">Base de comparação: março, com a mesma taxa média de comissão</div></td>${sc.map((x) => '<td class="ad-num small">' + esc(x.sc.note) + '</td>').join('')}</tr>
          <tr><td>Criadores vendendo por mês</td>${sc.map((x) => '<td class="ad-num">' + fmt(x.sellers) + '</td>').join('')}</tr>
          <tr><td>Receita pelos cupons</td>${sc.map((x) => '<td class="ad-num"><b>' + brl0(x.revYear) + '</b></td>').join('')}</tr>
          <tr><td>Custo total (plataforma, comissões e prêmios)</td>${sc.map((x) => '<td class="ad-num">' + brl0(x.costYear) + '</td>').join('')}</tr>
          <tr><td>Receita por R$ 1 investido</td>${sc.map((x) => '<td class="ad-num">R$ ' + dec(x.roas) + '</td>').join('')}</tr>
          <tr><td>ROI sobre a margem</td>${sc.map((x) => '<td class="ad-num"><b>' + dec(x.roi) + '%</b></td>').join('')}</tr></tbody></table></div></div>
        <div class="notice sun" style="margin-top:14px">${icon('alert', 18)}<div><b>Compliance.</b> Medicamentos ficam fora da comissão e todo conteúdo exige #publi. Falta validar a política com o jurídico da Nissei.</div></div>
        <p class="small muted" style="margin-top:14px">${icon('info', 13)} Números ilustrativos do mockup, calculados a partir das vendas simuladas de março. Use "Exportar PDF" para levar à convenção.</p></div>`;
    }
    return `<div class="page">${pageH('Relatórios', tab === 'exec' ? 'Resumo para apresentar na convenção: custo, receita, retorno e projeção.' : 'Números consolidados do programa. Use o período para comparar fevereiro, março e o acumulado.', right)}${tabs}${body}</div>`;
  });

  // ============================================================ /admin/integracoes
  const PERM_COLS = ['Ver painel', 'Aprovar cadastros', 'Aprovar comissões', 'Pagar', 'Editar taxas', 'Integrações'];
  const PERM_ROWS = [['Marketing Nissei', [1, 1, 1, 0, 1, 0]], ['Financeiro Nissei', [1, 0, 1, 1, 0, 0]], ['TrendsOn', [1, 1, 0, 0, 0, 1]]];
  const API_ITEMS = [
    ['campos', 'Campos do pedido', 'Código do cupom, número do pedido, data, valor líquido, categoria ou SKU e status do pedido.'],
    ['freq', 'Frequência da leitura', 'Diária ou a cada hora. Quanto mais frequente, mais atual fica o extrato do criador.'],
    ['auth', 'Autenticação', 'Token de acesso da API, com validade e forma de renovação.'],
    ['resp', 'Responsável técnico na Nissei', 'Pessoa do time de tecnologia para tirar dúvidas e liberar o acesso.'],
    ['janela', 'Janela de atribuição e de devolução', 'Por quantos dias a venda vale para o cupom e até quando uma devolução desconta a comissão (a simulação usa 7 dias).'],
  ];
  route('/admin/integracoes', Object.assign({ title: 'Integrações e regras' }, A), () => {
    const s = ensure();
    const log = logRows().concat([{ at: 'Ontem 06:00', who: 'Sincronização automática', what: 'Pedidos com cupom atualizados' }]).slice(0, 6);
    const M = buildModel(true);
    const activeCoupons = Math.round(VC.creators.reduce((a, c) => a + (c.status === 'ativo' ? wOf(c) : 0), 0));
    const last = log[0];
    on('sync', () => { const t = ecomSync('Sincronização manual'); save(); render(); toast('Sincronizado: ' + fmt(t.orders) + ' pedidos com cupom', 'refresh'); });
    on('tg', (el) => { const key = el.dataset.k; s.integr[key] = !s.integr[key]; save(); render(); toast((key === 'instagram' ? 'Login com Instagram' : 'Login com TikTok') + (s.integr[key] ? ' ativado' : ' desativado'), s.integr[key] ? 'checkCircle' : 'x'); });
    on('rule-publi', () => { s.rules.publi = !s.rules.publi; save(); render(); toast(s.rules.publi ? '#publi obrigatório em todos os conteúdos' : '#publi deixou de ser exigido (não recomendado)', s.rules.publi ? 'shield' : 'alert'); });
    on('tpl-test', (el) => { const t = WA_TPL.find((x) => x[0] === el.dataset.id); if (!t) return; addWa('Teste interno', t[0], t[2].replace(/\{\{(\w+)\}\}/g, (m, k2) => ({ nome: 'Daniel', campanha: 'Lançamento marca própria', cupom: 'DANIEL10', data: '18/03', motivo: 'incluir #publi', mes: 'março', valor: 'R$ 100,00' }[k2] || m))); save(); render(); toast('Mensagem de teste enviada ao WhatsApp do time', 'whatsapp'); });
    on('api-chk', (el) => { s.apiCheck[el.dataset.k] = !s.apiCheck[el.dataset.k]; save(); render(); });
    on('api-send', () => toast('Lista enviada ao time de tecnologia da Nissei por e-mail, com cópia para a TrendsOn', 'send'));
    on('jur', () => toast('Solicitação enviada ao jurídico da Nissei para revisar a política de categorias', 'send'));
    on('fin-layout', () => { download('layout-pagamentos-nissei-creators.csv', ['Criador', 'Instagram', 'Cupom', 'Chave Pix', 'Tipo de recebimento', 'Nível', 'Pedidos', 'Vendas líquidas (R$)', 'Comissão base (R$)', 'Bônus do nível (R$)', 'Total a pagar (R$)'].map(csvCell).join(';') + '\r\n'); toast('Layout do arquivo baixado. O fechamento mensal gera o arquivo completo', 'download'); });
    on('inv', () => modal(modalH('Convidar usuário', 'A pessoa recebe um link de acesso por e-mail.') + `<div class="modal-b stack"><div class="field"><label>Nome</label><input class="input" id="iv-name" maxlength="60"></div><div class="field"><label>E-mail</label><input class="input" id="iv-mail" type="email" maxlength="80"></div><div class="field"><label>Perfil</label><select class="select" id="iv-role">${PERM_ROWS.map((r) => '<option>' + esc(r[0]) + '</option>').join('')}</select></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="inv-ok">Enviar convite</button></div>`));
    on('inv-ok', () => { const n = document.getElementById('iv-name'); const m = document.getElementById('iv-mail'); let bad = false; if (!n.value.trim()) { n.classList.add('err'); bad = true; } if (!/^\S+@\S+\.\S+$/.test(m.value.trim())) { m.classList.add('err'); bad = true; } if (bad) return;
      s.access.push({ name: n.value.trim(), email: m.value.trim(), perfil: document.getElementById('iv-role').value }); save(); closeModal(); render(); toast('Convite enviado para ' + m.value.trim(), 'mail'); });

    const blocked = s.categories.filter((c) => c.blocked);
    return `<div class="page">${pageH('Integrações e regras', 'Como a plataforma conversa com o e-commerce, o WhatsApp e o financeiro da Nissei, e quais regras de compliance valem.')}
      <div class="cols">
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('cart', 17)} E-commerce da Nissei: API de cupons</h3><div class="row"><span class="tag leaf">${icon('checkCircle', 12)} Conectado</span><button class="btn btn-soft btn-sm" data-act="sync">${icon('refresh', 14)} Sincronizar agora</button></div></div><div class="card-b stack">
            <p class="small muted">O e-commerce já mede o uso de cada cupom. A plataforma lê esses pedidos pela API, com o time de tecnologia da Nissei, e calcula a comissão. Última sincronização: <b>${esc(last.at)}</b>.</p>
            <div class="grid3"><div><div class="small muted">Cupons ativos</div><b>${fmt(activeCoupons)}</b></div><div><div class="small muted">Pedidos com cupom em março</div><b>${fmt(M.T.orders)}</b></div><div><div class="small muted">Atualização</div><b>Diária ou a cada hora</b> <span class="tag sun">A confirmar</span></div></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Cupom</th><th></th><th>Criador</th><th class="ad-num">Pedidos</th></tr></thead><tbody>${M.rows.slice(0, 6).map((r) => `<tr><td><code>${esc(r.c.coupon || '')}</code></td><td>${icon('arrow', 14, 'muted')}</td><td>${esc(r.c.name)}</td><td class="ad-num">${fmt(r.orders)}</td></tr>`).join('')}</tbody></table></div>
            <div><b class="small">Últimos eventos</b><div class="sync-log" style="margin-top:8px">${log.map((l) => `<div><span class="ok">✓</span> ${esc(l.at)} · ${esc(l.who)}${l.what ? ' · ' + esc(l.what) : ''}</div>`).join('')}</div></div></div></div>
          <div class="card"><div class="card-h"><h3>${icon('list', 17)} Itens para alinhar com o time de tecnologia</h3><span class="tag sun">${API_ITEMS.filter((x) => !s.apiCheck[x[0]]).length} a confirmar</span></div><div class="card-b stack-sm">
            ${API_ITEMS.map((x) => `<div class="row-between" style="gap:12px;align-items:flex-start"><div><b class="small">${x[1]}</b> ${s.apiCheck[x[0]] ? '<span class="tag leaf">Alinhado</span>' : '<span class="tag sun">A confirmar</span>'}<div class="small muted">${x[2]}</div></div><label class="switch ${s.apiCheck[x[0]] ? 'on' : ''}" data-act="api-chk" data-k="${x[0]}" style="color:var(--ink-2)"><i></i><span class="lbl-hide">${s.apiCheck[x[0]] ? 'Sim' : 'Não'}</span></label></div>`).join('')}
            <div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-act="api-send">${icon('send', 14)} Enviar lista ao time de tecnologia</button></div></div></div>
          <div class="card"><div class="card-h"><h3>${icon('whatsapp', 17)} WhatsApp Business API (Meta)</h3><span class="tag leaf">${fmt(s.waLog.length)} mensagens no log</span></div><div class="table-wrap"><table class="t"><thead><tr><th>Modelo de mensagem</th><th>Prévia</th><th></th></tr></thead><tbody>${WA_TPL.map((t) => `<tr><td><b>${esc(t[1])}</b><div class="small"><code>${esc(t[0])}</code> <span class="tag leaf">Aprovado</span></div></td><td class="small muted">${esc(t[2])}</td><td><button class="btn btn-ghost btn-sm" data-act="tpl-test" data-id="${esc(t[0])}">Enviar teste</button></td></tr>`).join('')}</tbody></table></div></div>
          <div class="card"><div class="card-h"><h3>${icon('instagram', 17)} Login e métricas das redes ${App.phase(2)}</h3></div><div class="card-b stack-sm">
            ${[['instagram', 'Instagram', 'instagram', 'Login do criador e captação de métricas (aprovação do app na Meta pendente)'], ['tiktok', 'TikTok', 'tiktok', 'Login do criador com a conta do TikTok']].map(([key, n, ic, d]) => `<div class="row-between" style="gap:12px"><div class="row" style="gap:10px">${icon(ic, 20)}<div><b>${n}</b><div class="small muted">${d}</div></div></div><label class="switch ${s.integr[key] ? 'on' : ''}" data-act="tg" data-k="${key}" style="color:var(--ink-2)"><i></i><span>${s.integr[key] ? 'Ativo' : 'Inativo'}</span></label></div>`).join('')}</div></div>
          <div class="card"><div class="card-h"><h3>${icon('wallet', 17)} Financeiro: pagamento das comissões</h3></div><div class="card-b stack"><p class="small muted">Todo mês o fechamento gera o lote de pagamentos. A Nissei escolhe entre Pix em lote pelo banco ou arquivo CSV para o financeiro processar.</p><div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-sm" data-go="/admin/comissoes">${icon('wallet', 14)} Ir para o fechamento</button><button class="btn btn-ghost btn-sm" data-act="fin-layout">${icon('download', 14)} Baixar layout do arquivo</button></div></div></div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('shield', 17)} Regras de compliance</h3></div><div class="card-b stack-sm small">
            <div><b>Categorias fora da comissão</b><div class="chips" style="margin-top:6px">${blocked.map((c) => '<span class="tag coral">' + icon('lock', 11) + ' ' + esc(c.name) + '</span>').join('') || '<span class="muted">Nenhuma</span>'}</div><p class="muted" style="margin-top:6px">Publicidade regulada pela ANVISA (RDC 96/2008) e pelo CONAR. O cupom não vale para esses itens.</p><button class="link small" data-act="jur">Pedir revisão ao jurídico</button></div>
            <div class="divider"></div>
            <div class="row-between"><div><b>#publi obrigatório</b><div class="muted">A IA alerta conteúdos sem a sinalização</div></div><label class="switch ${s.rules.publi ? 'on' : ''}" data-act="rule-publi" style="color:var(--ink-2)"><i></i><span>${s.rules.publi ? 'Sim' : 'Não'}</span></label></div>
            <div class="divider"></div>
            <div class="row-between"><span>Termos aceitos no cadastro</span><b>100%</b></div><div class="row-between"><span>Versão dos termos</span><span class="tag leaf">v1.0 vigente</span></div></div></div>
          <div class="card"><div class="card-h"><h3>${icon('lock', 17)} LGPD</h3></div><div class="card-b stack-sm small"><div class="row-between"><span>Aceitam contato por WhatsApp</span><b>${s.rules.whatsappOptin ? '94%' : '0%'}</b></div><div class="row-between"><span>Aceitam e-mail</span><b>88%</b></div><div class="row-between"><span>Solicitações de titulares (30 dias)</span><b>2</b></div><p class="muted">Base legal e textos dos termos precisam de validação do jurídico da Nissei antes do lançamento. A plataforma é da Nissei, então os dados ficam sob controle dela.</p></div></div>
          <div class="card"><div class="card-h"><h3>${icon('users', 17)} Perfis de acesso</h3><button class="btn btn-soft btn-sm" data-act="inv">${icon('plus', 13)} Convidar</button></div><div class="card-b stack">
            <div class="table-wrap"><table class="t"><thead><tr><th>Perfil</th>${PERM_COLS.map((c) => '<th style="text-align:center;padding:10px 6px" title="' + esc(c) + '">' + esc(c.split(' ')[0]) + '</th>').join('')}</tr></thead><tbody>${PERM_ROWS.map((r) => `<tr><td><b>${esc(r[0])}</b></td>${r[1].map((v) => '<td style="text-align:center;padding:11px 6px">' + (v ? icon('check', 14, 'muted') : '<span class="muted">·</span>') + '</td>').join('')}</tr>`).join('')}</tbody></table></div>
            <div class="small muted">Colunas: ${PERM_COLS.map(esc).join(', ')}.</div>
            ${s.access.map((u) => `<div class="row">${avatar(u.name, 'sm')}<div><b class="small">${esc(u.name)}</b><div class="small muted">${esc(u.perfil)} · ${esc(u.email)}</div></div></div>`).join('')}</div></div>
        </div></div></div>`;
  });
})();
