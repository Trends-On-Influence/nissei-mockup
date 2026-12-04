/* Painel Nissei (admin): visão geral, triagem, criadores e campanhas */
(function () {
  'use strict';
  const { route, on, esc, fmt, k, avatar, toast, modal, modalH, closeModal, drawer, closeDrawer, go, save, render, estimate, level, rateOf, catName, brl, brl0, commOf } = App;
  const VC = window.VC;
  const S = () => App.S;
  const A = { shell: 'admin' };

  // estado opcional sempre com guarda
  const ensure = () => {
    const s = S();
    s.decisions = s.decisions || {}; s.disabled = s.disabled || []; s.coupons = s.coupons || {}; s.reengaged = s.reengaged || {};
    s.merged = s.merged || {}; s.invites = s.invites || {}; s.campaigns = s.campaigns || []; s.categories = s.categories || App.clone(VC.CATEGORIES);
    s.joined = s.joined || []; s.deliveries = s.deliveries || []; s.orders = s.orders || [];
    return s;
  };

  // CSS local (prefixo ad-)
  if (!document.getElementById('ad-style')) {
    const st = document.createElement('style'); st.id = 'ad-style';
    st.textContent = '.ad-gap{background:var(--sun-100)!important;box-shadow:inset 0 0 0 2px var(--sun)}.ad-gap b{color:#8a5a0a!important}.ad-sc{display:inline-block;min-width:34px;text-align:center;font-weight:800;border-radius:8px;padding:2px 6px;font-size:12.5px}.ad-sc.hi{background:var(--leaf-100);color:#145f30}.ad-sc.md{background:var(--sun-100);color:#6b430c}.ad-sc.lo{background:#fde7e4;color:#9a2f27}.ad-trow{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line-2)}.ad-trow:last-child{border-bottom:0}.ad-tiles{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:420px;margin:0 auto}.ad-tiles .tile{aspect-ratio:1/1;padding:6px;text-align:center}.ad-tiles .tile b{font-size:20px}.ad-tiles .tile small{font-size:11px}.ad-link{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ad-link input{flex:1;min-width:200px}';
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------ helpers
  const pageH = (title, sub, right, crumbs) => `<div class="page-h"><div>${crumbs ? '<div class="crumbs">' + crumbs + '</div>' : ''}<h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${right ? '<div class="row" style="flex-wrap:wrap">' + right + '</div>' : ''}</div>`;
  const kpi = (lbl, val, delta, ic, down) => `<div class="card kpi"><div class="lbl">${icon(ic, 15)} ${lbl}</div><div class="val">${val}</div>${delta ? '<div class="delta ' + (down ? 'down' : '') + '">' + delta + '</div>' : ''}</div>`;
  const pct = (a, b) => (b ? Math.round(a / b * 100) : 0);
  const qs = (q) => { const p = new URLSearchParams(); Object.keys(q).forEach((key) => { if (q[key]) p.set(key, q[key]); }); const s = p.toString(); return s ? '?' + s : ''; };
  const hash = (s) => { let x = 0; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
  const copyText = (t, msg) => { const done = () => toast(msg || 'Copiado', 'copy'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, done); else done(); };
  const downloadCsv = (name, rows) => {
    const csv = '﻿' + rows.map((r) => r.map((c) => { let v = String(c == null ? '' : c); if (typeof c === 'string' && /^[=+\-@\t\r]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(';')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  };

  // escala da amostra para a base (por UF)
  const ufCount = {}; VC.creators.forEach((c) => { ufCount[c.uf] = (ufCount[c.uf] || 0) + 1; });
  const wOf = (c) => (VC.UF[c.uf] && ufCount[c.uf] ? VC.UF[c.uf].total / ufCount[c.uf] : VC.scale);
  const sumW = (list, fn) => list.reduce((a, c) => a + fn(c) * wOf(c), 0);

  // comissão: taxa média das categorias (mix de venda) + bônus do nível. Taxas sempre de S().categories
  const MIX = { dermo: 0.28, beleza: 0.2, mp: 0.14, higiene: 0.12, infantil: 0.08, saude: 0.1, mercearia: 0.08 };
  const mixRate = () => Object.keys(MIX).reduce((a, id) => a + MIX[id] * rateOf(id), 0);
  const commRate = (c) => mixRate() + level(c.lifetime || 0).bonus;
  const commOfC = (c) => (c.sales || 0) * commRate(c) / 100;
  const avgCatRate = (cats) => { const l = (cats || []).filter((id) => rateOf(id) > 0); return l.length ? l.reduce((a, id) => a + rateOf(id), 0) / l.length : 0; };
  App.adminCalc = { mixRate, commOfCreator: commOfC, sumW };

  // custos do programa (estimativas do mockup)
  const MEAL = { jantar: 220, almoco: 140 }; const KIT_COST = 85;
  const prizeList = () => (Array.isArray(S().prizes) && S().prizes.length ? S().prizes : VC.PRIZES);
  const prizeCost = () => prizeList().reduce((a, p) => { const t = String(p.title || ''); const m = t.match(/R\$\s?(\d+)/); return a + (m ? +m[1] : 0) + (/jantar/i.test(t) ? MEAL.jantar : /almo/i.test(t) ? MEAL.almoco : 0); }, 0);

  // status efetivo (decisões da triagem e desabilitados)
  const stOf = (c) => { const s = ensure(); if (s.disabled.includes(c.id)) return 'desabilitado'; const d = s.decisions[c.id]; if (c.status === 'pendente' && d) return d === 'aprovado' ? 'ativo' : 'reprovado'; return c.status; };
  const couponOf = (c) => c.coupon || ensure().coupons[c.id] || '';
  const genCoupon = (c) => {
    const s = ensure(); const used = new Set(VC.creators.map((x) => x.coupon).filter(Boolean).concat(Object.values(s.coupons)));
    const base = norm(c.first || c.name.split(' ')[0]).toUpperCase().replace(/[^A-Z]/g, '');
    let n = 10; let code = base + n; while (used.has(code)) { n += 5; code = base + n; }
    s.coupons[c.id] = code; return code;
  };
  const stTag = (st) => ({ ativo: '<span class="tag leaf">Ativo</span>', pendente: '<span class="tag sun">Pendente</span>', reprovado: '<span class="tag coral">Reprovado</span>', inativo: '<span class="tag">Inativo</span>', desabilitado: '<span class="tag coral">Desabilitado</span>' }[st] || '<span class="tag">' + esc(st) + '</span>');
  const typeLabel = (t) => ({ afiliado: 'Afiliado', permutado: 'Permutado', ugc: 'UGC' }[t] || t);
  const campType = (t) => ({ comissao: 'Comissão', permuta: 'Permuta', ambos: 'Comissão + produto' }[t] || t);
  const campTag = (st) => st === 'ativa' ? '<span class="tag leaf">Ativa</span>' : st === 'rascunho' ? '<span class="tag sun">Rascunho</span>' : '<span class="tag">Encerrada</span>';
  const scoreCell = (n) => `<span class="ad-sc ${n >= 70 ? 'hi' : n >= 50 ? 'md' : 'lo'}">${n}</span>`;
  const eng = (n) => String(n).replace('.', ',') + '%';

  const dupMap = {}; VC.creators.forEach((c) => { (dupMap[c.handle] = dupMap[c.handle] || []).push(c); });
  const isDup = (c) => (dupMap[c.handle] || []).length > 1 && !ensure().merged[c.handle];
  const outside = (c) => VC.UF[c.uf] && VC.UF[c.uf].cities.indexOf(c.city) > 2 && c.id % 3 === 0;
  const alertsOf = (c) => {
    const a = [];
    if (c.flag || c.id % 13 === 0) a.push(['coral', 'Perfil privado']);
    if (isDup(c)) a.push(['sun', 'Possível duplicado']);
    if (outside(c)) a.push(['violet', 'Fora da praça']);
    if (c.engagement < 2.5) a.push(['sun', 'Engajamento baixo']);
    return a;
  };
  const alertTags = (c) => alertsOf(c).map((x) => `<span class="tag ${x[0]}" ${c.flag && x[1] === 'Perfil privado' ? 'title="' + esc(c.flag) + '"' : ''}>${x[1]}</span>`).join(' ') || '<span class="small muted">Sem alertas</span>';
  const byId = (id) => VC.creators.find((c) => c.id === +id);
  const sel = new Set();
  let lastHash = null; // a seleção é compartilhada entre rotas: limpa a cada navegação (render sem mudar a rota preserva)
  const resetSel = () => { if (lastHash !== location.hash) { sel.clear(); lastHash = location.hash; } };
  const nameOf = (c) => (c.me && S().me && S().me.name) || c.name;
  // operações separadas (requisito 12): S().op = afiliados | permutados | ugc
  const OPL = { afiliados: 'Afiliados', permutados: 'Permutados', ugc: 'UGC' };
  const opOf = () => (OPL[S().op] ? S().op : 'afiliados');
  const inOp = (c) => { const o = opOf(); return o === 'permutados' ? c.type === 'permutado' : o === 'ugc' ? c.type === 'ugc' : c.type === 'afiliado'; };
  const opBanner = (note) => opOf() === 'afiliados'
    ? '<div class="notice" style="margin-bottom:16px">' + icon('layers', 18) + '<div style="flex:1">Operação: Afiliados' + (note ? ' · ' + note : '') + '</div></div>'
    : '<div class="notice sun" style="margin-bottom:16px">' + icon('layers', 18) + '<div style="flex:1"><b>Operação: ' + OPL[opOf()] + '</b> · os números abaixo são só desta operação</div><button class="btn btn-soft btn-sm" data-act="set-op" data-op="afiliados">Voltar para Afiliados</button></div>';

  // decisões da triagem
  const decide = (ids, val) => {
    const s = ensure(); let coupons = []; let n = 0;
    ids.forEach((id) => { const c = byId(id); if (!c || c.status !== 'pendente') return; s.decisions[c.id] = val; n++; if (val === 'aprovado' && !couponOf(c)) coupons.push(genCoupon(c)); });
    sel.clear(); save();
    return { n, coupons };
  };

  // ------------------------------------------------------------ drawer do criador (compartilhado)
  const creatorDrawer = (id) => {
    const c = byId(id); if (!c) return;
    const s = ensure(); const st = stOf(c); const lv = level(c.lifetime || 0); const coupon = couponOf(c);
    let sales = c.sales || 0; let orders = c.orders || 0; let comm = commOfC(c); let rateTxt = 'taxa média ' + mixRate().toFixed(1).replace('.', ',') + '% + bônus ' + lv.bonus + ' p.p.';
    if (c.me) { const ok = s.orders.filter((o) => o.st !== 'cancelada'); sales = ok.reduce((a, o) => a + o.value, 0); orders = ok.length; comm = ok.reduce((a, o) => a + commOf(o, lv.bonus), 0); rateTxt = 'calculada pedido a pedido pela categoria'; }
    const posts = VC.POSTS.filter((p) => p.handle === c.handle);
    const campCoupons = []; // cupom do criador em cada campanha em que participa
    s.campaigns.forEach((cp) => {
      if (c.me) { const code = (s.campCoupons || {})[cp.id]; if (code && s.joined.includes(cp.id)) campCoupons.push([cp.title, code]); return; }
      if (cp.status === 'rascunho' || !prefixOf(cp)) return;
      if (participantsOf(cp).rows.some((r) => r.cr === c)) campCoupons.push([cp.title, campCouponOf(cp, c)]);
    });
    const hist = [];
    if (c.status === 'pendente') hist.push(['clock', 'Cadastro recebido e aguardando triagem']);
    else if (c.status === 'reprovado') hist.push(['x', 'Cadastro reprovado na triagem']);
    else { hist.push(['userCheck', 'Aprovado e cupom ' + (coupon || 'gerado') + ' enviado no WhatsApp em ' + c.joined]); if (c.posts) hist.push(['video', c.posts + ' conteúdos publicados com a hashtag da campanha']); if (c.orders) hist.push(['cart', '1ª venda registrada pelo cupom · ' + fmt(c.orders) + ' pedidos no mês']); if (c.status === 'inativo') hist.push(['alert', 'Sem vendas e sem posts há mais de 30 dias']); }
    if (s.decisions[c.id]) hist.push(['userCheck', 'Decisão da triagem: ' + s.decisions[c.id] + ' (Daniel)']);
    if (s.disabled.includes(c.id)) hist.push(['lock', 'Desabilitado: cupom suspenso e criador avisado']);
    if (s.reengaged[c.id]) hist.push(['whatsapp', 'Mensagem de reengajamento enviada pelo WhatsApp']);
    const pendingNow = c.status === 'pendente' && !s.decisions[c.id];
    drawer(`<div class="row-between" style="padding:18px 20px;border-bottom:1px solid var(--line)"><b>Perfil do criador</b><button class="iconbtn" data-act="close-drawer" aria-label="Fechar">${icon('x')}</button></div>
      <div style="padding:22px 20px" class="stack">
        <div class="row" style="gap:14px">${avatar(nameOf(c), 'lg')}<div style="min-width:0"><h2 style="font-size:20px">${esc(nameOf(c))}</h2><div class="small muted">${esc(c.handle)} · ${esc(c.city)}/${esc(c.uf)}</div><div class="row" style="margin-top:8px;flex-wrap:wrap">${stTag(st)}<span class="tag teal">${typeLabel(c.type)}</span><span class="tag violet">${icon('award', 12)} ${lv.name}</span></div></div></div>
        <dl class="kv"><dt>Nichos</dt><dd>${c.niches.map(esc).join(', ')}</dd><dt>Redes</dt><dd>${esc(c.net)}</dd><dt>Seguidores</dt><dd>${k(c.followers)}</dd><dt>Engajamento</dt><dd>${eng(c.engagement)}</dd><dt>Nota de aderência</dt><dd>${scoreCell(c.score)}</dd><dt>Entrou em</dt><dd>${esc(c.joined)}</dd></dl>
        <div class="card card-pad"><div class="row-between"><b class="row">${icon('tag', 16)} Cupom</b>${coupon ? '<span class="tag leaf">Ativo no e-commerce</span>' : '<span class="tag">Ainda não gerado</span>'}</div>
          <div style="margin-top:10px;font-weight:900;font-size:20px;letter-spacing:.08em;color:var(--teal)">${coupon ? esc(coupon) : '—'}</div></div>
        ${campCoupons.length ? `<div class="card card-pad"><b class="row">${icon('megaphone', 16)} Cupons por campanha</b><div class="stack-sm" style="margin-top:10px">${campCoupons.map(([t, code]) => `<div class="row-between"><span class="small">${esc(t)}</span><code>${esc(code)}</code></div>`).join('')}</div></div>` : ''}
        <div class="card card-pad"><b class="row">${icon('wallet', 16)} Vendas e comissão no mês</b>
          <div class="grid3" style="margin-top:12px;gap:8px"><div><div class="small muted">Pedidos</div><b>${fmt(orders)}</b></div><div><div class="small muted">Vendas</div><b>${brl0(sales)}</b></div><div><div class="small muted">Comissão</div><b>${brl(comm)}</b></div></div>
          <div class="small muted" style="margin-top:8px">${rateTxt}</div></div>
        <div><b>Vídeos da campanha</b>${posts.length ? `<div class="stack-sm" style="margin-top:10px">${posts.map((p) => { const cp = App.campaign(p.campaign); return `<div class="row" style="gap:12px"><div class="thumb ${p.tone === 'blue' ? 'teal' : p.tone}" style="width:54px;height:54px;flex:none">${icon('play', 18)}</div><div style="min-width:0"><b style="font-size:13.5px">${esc(p.type)} · ${esc(p.net)}</b><div class="small muted">${esc(cp ? cp.title : p.campaign)} · ${k(p.views)} views · ${brl0(p.sales)} em vendas</div></div></div>`; }).join('')}</div>` : '<div class="small muted" style="margin-top:8px">Nenhum vídeo captado ainda para este criador.</div>'}</div>
        <div><b>Histórico</b><div class="stack-sm small" style="margin-top:10px">${hist.map((h) => `<div class="row" style="align-items:flex-start">${icon(h[0], 14, 'muted')}<span>${esc(h[1])}</span></div>`).join('')}</div></div>
        <div class="row" style="flex-wrap:wrap">
          ${pendingNow ? `<button class="btn btn-leaf btn-sm" data-act="dr-approve" data-id="${c.id}">${icon('check', 14)} Aprovar</button><button class="btn btn-ghost btn-sm" data-act="dr-reject" data-id="${c.id}">${icon('x', 14)} Reprovar</button>` : ''}
          <button class="btn btn-ghost btn-sm" data-act="dr-wpp" data-id="${c.id}">${icon('whatsapp', 14)} Falar no WhatsApp</button>
          ${c.me ? '<span class="small muted">Persona da demonstração: não pode ser desabilitada.</span>' : st === 'desabilitado' ? `<button class="btn btn-soft btn-sm" data-act="dr-enable" data-id="${c.id}">${icon('refresh', 14)} Reabilitar</button>` : (c.status === 'ativo' || c.status === 'inativo') ? `<button class="btn btn-danger btn-sm" data-act="dr-disable" data-id="${c.id}">${icon('lock', 14)} Desabilitar</button>` : ''}
        </div>
      </div>`);
  };
  // ações do drawer e dos botões "abrir perfil"
  const bindCommon = () => {
    on('open', (el) => creatorDrawer(+el.dataset.id));
    on('dr-wpp', (el) => { const c = byId(el.dataset.id); toast('Conversa aberta no WhatsApp Business com ' + (c ? c.handle : 'o criador'), 'whatsapp'); });
    on('dr-approve', (el) => { const r = decide([+el.dataset.id], 'aprovado'); closeDrawer(); render(); if (r.n) toast('Cupom ' + (r.coupons[0] || couponOf(byId(el.dataset.id))) + ' gerado e enviado no WhatsApp', 'userCheck'); });
    on('dr-reject', (el) => { decide([+el.dataset.id], 'reprovado'); closeDrawer(); render(); toast('Cadastro reprovado. O criador recebe um aviso por e-mail', 'x'); });
    on('dr-disable', (el) => {
      const c = byId(el.dataset.id); if (!c) return;
      modal(modalH('Desabilitar ' + esc(c.name), 'O cupom ' + esc(couponOf(c) || '') + ' deixa de valer e novas vendas não geram comissão. Você pode reabilitar depois.') + `<div class="modal-b stack"><div class="field"><label>Motivo</label><select class="select" id="dis-r"><option>Descumprimento das regras de publicidade</option><option>Divulgação de medicamentos</option><option>Cadastro duplicado ou falso</option><option>Pedido do próprio criador</option><option>Outro motivo</option></select></div><div class="notice sun">${icon('info', 18)}<div>Comissões já aprovadas continuam no fechamento do mês. As pendentes ficam retidas até a revisão.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="dr-disable-ok" data-id="${c.id}">${icon('lock', 15)} Desabilitar criador</button></div>`, { nofocus: true });
    });
    on('dr-disable-ok', (el) => { const s = ensure(); const id = +el.dataset.id; if (!s.disabled.includes(id)) s.disabled.push(id); save(); closeModal(); closeDrawer(); render(); toast('Criador desabilitado e cupom suspenso. Aviso enviado no WhatsApp', 'lock'); });
    on('dr-enable', (el) => { const s = ensure(); s.disabled = s.disabled.filter((x) => x !== +el.dataset.id); save(); closeDrawer(); render(); toast('Criador reabilitado e cupom reativado', 'refresh'); });
  };

  // ------------------------------------------------------------ visão geral
  route('/admin', Object.assign({ title: 'Visão geral' }, A), () => {
    const s = ensure(); bindCommon(); resetSel();
    const opm = opOf(); const all = VC.creators.filter(inOp); const live = all.filter((c) => !['pendente', 'reprovado'].includes(stOf(c)));
    const act = all.filter((c) => stOf(c) === 'ativo');
    const pendQ = all.filter((c) => c.status === 'pendente' && !s.decisions[c.id]);
    const posted = live.filter((c) => c.posts > 0 && stOf(c) === 'ativo'); const sold = posted.filter((c) => c.orders > 0); const recurring = sold.filter((c) => c.orders >= 10);
    const fun = [['Cadastrados', estimate(all), 'pelo link do Instagram'], ['Aprovados', estimate(live), ''], ['Fizeram o 1º post', estimate(posted), ''], ['Fizeram a 1ª venda', estimate(sold), ''], ['Vendendo todo mês', estimate(recurring), '10+ pedidos no mês']];
    let gap = 1; let low = 101; fun.forEach((f, i) => { if (i) { const p = pct(f[1], fun[i - 1][1]); if (p < low) { low = p; gap = i; } } });
    const sales = sumW(act, (c) => c.sales); const orders = sumW(act, (c) => c.orders); const comm = sumW(act, commOfC);
    const permPart = s.campaigns.filter((c) => c.type === 'permuta' && c.status === 'ativa').reduce((a, c) => a + (c.participants || 0), 0);
    const permCost = permPart * KIT_COST; const prizes = prizeCost(); const cost = comm + prizes + permCost;
    // fonte única com o relatório da convenção e o fechamento (views-admin-ops.js)
    const F = App.finance ? App.finance() : null;
    // afiliados: dinheiro consolidado (App.finance, todos os criadores); permutados/UGC: números da própria operação
    const consolidated = opm === 'afiliados' && !!F;
    const opCost = comm + (opm === 'permutados' ? permCost : 0);
    const kSales = consolidated ? F.revenue : sales; const kOrders = consolidated ? F.orders : orders; const kGen = consolidated ? F.comm : comm; const kCost = consolidated ? F.cost : opCost;
    const kComm = consolidated && F.T && F.T.payable != null ? F.T.payable : kGen;
    const top = act.slice().sort((a, b) => b.sales - a.sales).slice(0, 5);
    const perUf = Object.keys(VC.UF).map((u) => [u, sumW(act.filter((c) => c.uf === u), (c) => c.sales)]).sort((a, b) => b[1] - a[1]);
    const actCamps = s.campaigns.filter((c) => c.status === 'ativa');
    const stages = ['Ainda não começou', 'Parou depois do vídeo', 'Parou depois do perfil', 'Parou depois do 1º post', 'Concluiu os 4 passos'];
    const onb = stages.map((_, i) => estimate(act.filter((c) => c.onboarding === i)));
    const inRev = s.deliveries.filter((d) => d.stage === 'Em revisão').length;
    on('nudge', () => toast('Lembrete com vídeo e roteiro enviado por WhatsApp para ≈ ' + fmt(fun[3][1] - fun[4][1]) + ' criadores com 1ª venda e baixa recorrência', 'whatsapp'));

    return `<div class="page">${opBanner('os valores em R$ são consolidados do programa (todos os tipos de criador); contagens, funil e rankings mostram só afiliados')}${pageH('Olá, Daniel', 'Programa Nissei Creators em março/2027, cerca de 6 semanas após o lançamento na convenção.', '<button class="btn btn-ghost" data-go="/admin/relatorios?tab=exec">' + icon('download', 15) + ' Resumo para a convenção</button><button class="btn btn-primary" data-go="/admin/cadastros">' + icon('userCheck', 15) + ' Abrir triagem</button>')}
      <div class="kpis">
        ${kpi('Criadores cadastrados', fmt(estimate(all)), '+' + fmt(estimate(pendQ)) + ' aguardando triagem', 'users')}
        ${kpi('Criadores ativos', fmt(estimate(act)), pct(estimate(act), estimate(all)) + '% da base', 'userCheck')}
        ${kpi('Vendas pelos cupons no mês', brl0(kSales), fmt(kOrders) + ' pedidos em março', 'cart')}
        ${kpi('Comissão a pagar', brl0(kComm), 'apuração de março, pagamento previsto 10/04' + (consolidated && kGen !== kComm ? ' · gerada no mês: ' + brl0(kGen) : ''), 'wallet')}
        ${kpi('Retorno do programa', (kCost ? (kSales / kCost).toFixed(1).replace('.', ',') : '0') + 'x', 'R$ ' + (kCost ? (kSales / kCost).toFixed(2).replace('.', ',') : '0') + ' vendidos por R$ 1 investido' + (consolidated ? ' (com mensalidade)' : ' (só comissão' + (opm === 'permutados' ? ' e produtos' : '') + ' desta operação)'), 'trend')}
      </div>
      <div class="card" style="margin-bottom:18px" data-tour="ad-funnel"><div class="card-h"><h3>${icon('filter', 17)} Funil dos criadores</h3><span class="small muted">Do cadastro até a venda recorrente</span></div><div class="card-b">
        <div class="funnel">${fun.map((f, i) => `<div class="f ${i === gap ? 'ad-gap' : ''}"><span>${f[0]}</span><b>${fmt(f[1])}</b><span>${i ? pct(f[1], fun[i - 1][1]) + '% da etapa anterior' : (f[2] || '100%')}</span>${i === gap ? '<div class="tag sun" style="margin-top:6px">' + icon('flame', 12) + ' Gargalo</div>' : ''}</div>`).join('')}</div>
        <div class="notice sun" style="margin-top:14px">${icon('alert', 18)}<div style="flex:1"><b>Gargalo: ${esc(fun[gap][0].toLowerCase())}.</b> Só ${low}% dos criadores da etapa anterior chegam aqui. ${gap >= 3 ? 'Quem vende uma vez costuma parar sem um empurrão: vídeo curto, roteiro e acompanhamento por WhatsApp.' : 'Vale reforçar o onboarding e o acompanhamento pelo WhatsApp.'}</div><button class="btn btn-soft btn-sm" data-act="nudge">${icon('whatsapp', 14)} Enviar lembrete</button></div>
        <div style="margin-top:16px"><b class="small">Onde os criadores ativos travam no onboarding</b><div class="bars" style="margin-top:6px">${stages.map((l, i) => `<div class="bar-row" style="grid-template-columns:190px 1fr 60px;cursor:default"><span>${l}</span><div class="progress ${i === 4 ? '' : 'sun'}"><i style="width:${pct(onb[i], Math.max(...onb))}%"></i></div><b>${fmt(onb[i])}</b></div>`).join('')}</div></div>
      </div></div>
      <div class="cols">
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('trophy', 17)} Top criadores do mês</h3><a class="link small" data-go="/admin/gamificacao">Ranking completo</a></div><div class="table-wrap"><table class="t"><thead><tr><th>#</th><th>Criador</th><th>Cupom</th><th>Pedidos</th><th>Vendas</th><th>Comissão</th></tr></thead><tbody>
            ${top.map((c, i) => `<tr><td><b>${i + 1}</b></td><td><button class="who" data-act="open" data-id="${c.id}" style="text-align:left">${avatar(c.name, 'sm')}<div><b>${esc(c.name)}</b><span>${esc(c.city)}/${esc(c.uf)} · ${level(c.lifetime || 0).name}</span></div></button></td><td><code>${esc(couponOf(c))}</code></td><td>${fmt(c.orders)}</td><td>${brl0(c.sales)}</td><td>${brl0(commOfC(c))}</td></tr>`).join('') || '<tr><td colspan="6"><div class="empty">Sem vendas no período.</div></td></tr>'}
          </tbody></table></div></div>
          <div class="card"><div class="card-h"><h3>${icon('map', 17)} Vendas por praça</h3><a class="link small" data-go="/admin/criadores">Ver criadores por praça</a></div><div class="card-b bars">${perUf.map(([u, v]) => `<div class="bar-row" data-go="/admin/criadores?uf=${u}" style="grid-template-columns:130px 1fr 90px"><span>${esc(VC.UF[u].n)}</span><div class="progress teal"><i style="width:${pct(v, perUf[0][1])}%"></i></div><b>${brl0(v)}</b></div>`).join('')}</div></div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('megaphone', 17)} Campanhas ativas</h3><a class="link small" data-go="/admin/campanhas">Ver todas</a></div><div class="card-b stack-sm">
            ${actCamps.map((c) => `<div class="ad-trow" style="cursor:pointer" data-go="/admin/campanhas/${esc(c.id)}"><div style="min-width:0"><b style="font-size:13.5px">${esc(c.title)}</b><div class="small muted">${campType(c.type)} · até ${esc(c.ends)} · ${fmt(c.participants || 0)} criadores</div></div><b>${brl0(c.sales || 0)}</b></div>`).join('') || '<div class="small muted">Nenhuma campanha ativa. Crie a primeira em Campanhas.</div>'}
          </div></div>
          <div class="card"><div class="card-h"><h3>${icon('wallet', 17)} Custo do programa no mês</h3></div><div class="card-b stack-sm small">
            ${consolidated ? [['Mensalidade da plataforma', F.fixed.fee], ['Comissões', F.comm], ['Prêmios do ranking (top 3)', F.fixed.prizes], ['Desafios relâmpago', F.fixed.challenges], ['Produtos de permuta', F.fixed.permuta]].map(([l, v]) => `<div class="row-between"><span>${l}</span><b>${brl0(v)}</b></div>`).join('') : `<div class="row-between"><span>Comissões geradas</span><b>${brl0(comm)}</b></div>${opm === 'permutados' ? '<div class="row-between"><span>Produtos de permuta</span><b>' + brl0(permCost) + '</b></div>' : ''}`}
            <div class="divider"></div>
            <div class="row-between"><b>Total</b><b style="font-size:16px">${brl0(kCost)}</b></div>
            <div class="small muted">${consolidated ? 'Mesmos números do resumo para a convenção. Mensalidade ilustrativa, conforme a proposta comercial.' : 'Só os custos desta operação. Mensalidade e prêmios do ranking ficam no consolidado de Afiliados.'}</div>
          </div></div>
          <div class="card"><div class="card-h"><h3>${icon('bell', 17)} Pendências</h3></div><div class="card-b stack-sm">
            <button class="row btn-ghost" style="padding:10px 12px;border-radius:12px;width:100%;text-align:left" data-go="/admin/cadastros">${icon('userCheck', 16, 'muted')}<span style="flex:1;font-size:13.5px"><b>${fmt(estimate(pendQ))}</b> cadastros na fila de triagem</span>${icon('right', 15, 'muted')}</button>
            <button class="row btn-ghost" style="padding:10px 12px;border-radius:12px;width:100%;text-align:left" data-go="/admin/comissoes">${icon('wallet', 16, 'muted')}<span style="flex:1;font-size:13.5px">Fechamento de março em apuração</span>${icon('right', 15, 'muted')}</button>
            <button class="row btn-ghost" style="padding:10px 12px;border-radius:12px;width:100%;text-align:left" data-go="/admin/entregas">${icon('kanban', 16, 'muted')}<span style="flex:1;font-size:13.5px"><b>${inRev}</b> entregas em revisão</span>${icon('right', 15, 'muted')}</button>
          </div></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ triagem
  route('/admin/cadastros', Object.assign({ title: 'Triagem de cadastros' }, A), (p, q) => {
    const s = ensure(); bindCommon(); resetSel();
    const tab = q.tab === 'higiene' ? 'higiene' : 'fila';
    const pendAll = VC.creators.filter((c) => c.status === 'pendente');
    const pendOpen = pendAll.filter((c) => !s.decisions[c.id]);
    const setQ = (patch) => { sel.clear(); go('/admin/cadastros' + qs(Object.assign({}, q, patch))); };
    const tabs = `<div class="tabs"><button class="${tab === 'fila' ? 'on' : ''}" data-go="/admin/cadastros">Fila de triagem</button><button class="${tab === 'higiene' ? 'on' : ''}" data-go="/admin/cadastros?tab=higiene">Higiene da base</button></div>`;

    if (tab === 'higiene') {
      const dupGroups = Object.keys(dupMap).filter((h) => dupMap[h].length > 1 && !s.merged[h]);
      const dupEst = Math.round(dupGroups.reduce((a, h) => a + wOf(dupMap[h][0]), 0));
      const inat = VC.creators.filter((c) => stOf(c) === 'inativo');
      const semVenda = VC.creators.filter((c) => stOf(c) === 'ativo' && !c.orders);
      const sent = (c) => s.reengaged[c.id] ? '<span class="tag leaf">' + icon('check', 12) + ' Enviado</span>' : `<button class="btn btn-soft btn-sm" data-act="hg-wpp" data-ids="${c.id}">${icon('whatsapp', 14)} Reengajar</button>`;
      const reRows = (list) => list.slice(0, 8).map((c) => `<div class="ad-trow"><button class="who" data-act="open" data-id="${c.id}" style="text-align:left">${avatar(c.name, 'sm')}<div><b>${esc(c.name)}</b><span>${esc(c.handle)} · ${esc(c.city)}/${esc(c.uf)} · entrou em ${esc(c.joined)}</span></div></button>${sent(c)}</div>`).join('') || '<div class="empty">Nada por aqui.</div>';
      on('hg-merge', (el) => { s.merged[el.dataset.h] = true; save(); render(); toast('Cadastros mesclados: o criador mantém um só cupom e o histórico', 'copy'); });
      on('hg-merge-all', () => { dupGroups.forEach((h) => { s.merged[h] = true; }); save(); render(); toast(fmt(dupEst) + ' duplicados mesclados na base', 'copy'); });
      on('hg-wpp', (el) => {
        const ids = String(el.dataset.ids).split(',').map(Number); const first = byId(ids[0]);
        modal(modalH('Reengajar por WhatsApp', fmt(ids.length) + ' criador' + (ids.length > 1 ? 'es' : '') + ' na amostra (≈ ' + fmt(estimate(ids.map(byId).filter(Boolean))) + ' na base).') + `<div class="modal-b stack"><div class="field"><label>Mensagem (modelo aprovado na API da Meta)</label><div class="card card-pad" style="background:#e9f6ec;font-size:13.5px">Oi, ${esc(first ? first.first : 'tudo bem')}! Faz um tempinho que não vemos suas indicações do cupom ${esc(first ? couponOf(first) || 'Nissei' : 'Nissei')}. Que tal um roteiro pronto de 30 segundos para gravar hoje? Responda <b>QUERO</b> e enviamos.</div></div><div class="notice">${icon('info', 18)}<div>Só recebem criadores que aceitaram contato por WhatsApp no cadastro.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="hg-send" data-ids="${ids.join(',')}">${icon('send', 15)} Enviar mensagem</button></div>`, { nofocus: true });
      });
      on('hg-send', (el) => { const ids = String(el.dataset.ids).split(',').map(Number); ids.forEach((id) => { s.reengaged[id] = true; }); save(); closeModal(); render(); toast('Mensagem enviada para ' + fmt(ids.length) + ' criador' + (ids.length > 1 ? 'es' : '') + ' pelo WhatsApp', 'whatsapp'); });
      return `<div class="page">${pageH('Triagem de cadastros', 'Limpe a base: cadastros duplicados, criadores parados e quem nunca vendeu.', '')}${tabs}
        <div class="kpis">${kpi('Cadastros duplicados', fmt(dupEst), 'mesmo @ em mais de um cadastro', 'copy', dupEst > 0)}${kpi('Inativos há 30 dias', fmt(estimate(inat)), 'sem posts e sem vendas', 'clock', true)}${kpi('Sem 1ª venda', fmt(estimate(semVenda)), 'aprovados, mas sem pedidos', 'cart', true)}${kpi('Reengajados', fmt(Object.keys(s.reengaged).length), 'mensagens enviadas (amostra)', 'whatsapp')}</div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('copy', 17)} Cadastros duplicados</h3>${dupGroups.length ? '<button class="btn btn-ghost btn-sm" data-act="hg-merge-all">Mesclar todos</button>' : ''}</div><div class="table-wrap"><table class="t"><thead><tr><th>Perfil</th><th>Cadastros</th><th></th></tr></thead><tbody>
            ${dupGroups.slice(0, 8).map((h) => `<tr><td><b>${esc(h)}</b></td><td class="small">${dupMap[h].map((c) => esc(c.name) + ' · ' + esc(c.city) + '/' + esc(c.uf) + ' (' + esc(c.status) + ')').join('<br>')}</td><td><button class="btn btn-soft btn-sm" data-act="hg-merge" data-h="${esc(h)}">Mesclar</button></td></tr>`).join('') || '<tr><td colspan="3"><div class="empty">Nenhum duplicado pendente. Base limpa.</div></td></tr>'}
          </tbody></table></div>${dupGroups.length > 8 ? '<div class="small muted" style="padding:12px 16px">Mostrando 8 de ' + dupGroups.length + ' na amostra.</div>' : ''}</div>
          <div class="cols-2">
            <div class="card"><div class="card-h"><h3>${icon('clock', 17)} Inativos há 30 dias</h3>${inat.some((c) => !s.reengaged[c.id]) ? `<button class="btn btn-ghost btn-sm" data-act="hg-wpp" data-ids="${inat.filter((c) => !s.reengaged[c.id]).map((c) => c.id).join(',')}">Reengajar todos</button>` : ''}</div><div class="card-b">${reRows(inat)}</div></div>
            <div class="card"><div class="card-h"><h3>${icon('cart', 17)} Aprovados sem 1ª venda</h3>${semVenda.some((c) => !s.reengaged[c.id]) ? `<button class="btn btn-ghost btn-sm" data-act="hg-wpp" data-ids="${semVenda.filter((c) => !s.reengaged[c.id]).map((c) => c.id).join(',')}">Reengajar todos</button>` : ''}</div><div class="card-b">${reRows(semVenda)}</div></div>
          </div>
        </div></div>`;
    }

    // fila
    const scope = q.sc || 'pend';
    const list = VC.creators.filter((c) => {
      const pend = c.status === 'pendente'; const dec = s.decisions[c.id];
      if (scope === 'pend' && !(pend && !dec)) return false;
      if (scope === 'dec' && !(pend && dec)) return false;
      if (q.uf && c.uf !== q.uf) return false;
      if (q.niche && !c.niches.includes(q.niche)) return false;
      if (q.net && c.net.indexOf(q.net) < 0) return false;
      if (q.score === 'alta' && c.score < 70) return false;
      if (q.score === 'media' && (c.score < 50 || c.score >= 70)) return false;
      if (q.score === 'baixa' && c.score >= 50) return false;
      if (q.al === '1' && !alertsOf(c).length) return false;
      if (q.s) { const t = q.s.toLowerCase(); if (![c.name, c.handle, c.city].join(' ').toLowerCase().includes(t)) return false; }
      return true;
    }).sort((a, b) => b.score - a.score);
    const shown = list.slice(0, 30); const canSel = (c) => c.status === 'pendente' && !s.decisions[c.id];
    const selList = shown.filter(canSel); const sugg = list.filter((c) => canSel(c) && c.score >= 70 && !alertsOf(c).length);
    const anyFilter = ['uf', 'niche', 'net', 'score', 'al', 's'].some((key) => q[key]);

    on('flt', (el) => setQ({ [el.name]: el.value }));
    on('flt-search', (el) => { clearTimeout(App._t); App._t = setTimeout(() => setQ({ s: el.value }), 350); });
    on('clear', () => { sel.clear(); go('/admin/cadastros'); });
    on('pick', (el) => { const id = +el.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id); render(); });
    on('pick-all', (el) => { if (el.checked) selList.forEach((c) => sel.add(c.id)); else sel.clear(); render(); });
    on('sel-clear', () => { sel.clear(); render(); });
    const afterDecide = (r, val) => { render(); if (!r.n) return; if (val === 'aprovado') toast(fmt(r.n) + (r.n > 1 ? ' criadores aprovados: cupons gerados e enviados' : ' criador aprovado: cupom ' + (r.coupons[0] || '') + ' gerado e enviado') + ' no WhatsApp', 'userCheck'); else toast(fmt(r.n) + ' cadastro' + (r.n > 1 ? 's reprovados' : ' reprovado') + '. Aviso enviado por e-mail', 'x'); };
    on('ok', (el) => afterDecide(decide([+el.dataset.id], 'aprovado'), 'aprovado'));
    on('no', (el) => afterDecide(decide([+el.dataset.id], 'reprovado'), 'reprovado'));
    on('undo', (el) => { delete s.decisions[+el.dataset.id]; save(); render(); toast('Decisão desfeita: o cadastro voltou para a fila', 'refresh'); });
    on('bulk-ok', () => afterDecide(decide(Array.from(sel), 'aprovado'), 'aprovado'));
    on('bulk-no', () => afterDecide(decide(Array.from(sel), 'reprovado'), 'reprovado'));
    on('ai-ok', () => { const n = sugg.length; const r = decide(sugg.map((c) => c.id), 'aprovado'); render(); toast(fmt(r.n) + ' aprovados pela sugestão (≈ ' + fmt(estimate(sugg)) + ' na base): cupons gerados e enviados no WhatsApp', 'sparkles'); return n; });

    return `<div class="page">${pageH('Triagem de cadastros', 'Aprove ou reprove quem se cadastrou pelo link do Instagram. Ao aprovar, o cupom é gerado e enviado no WhatsApp.', `<span class="tag sun">≈ ${fmt(estimate(pendOpen))} na fila</span>${sugg.length ? '<button class="btn btn-leaf" data-act="ai-ok">' + icon('sparkles', 15) + ' Aprovar sugeridos (' + sugg.length + ')</button>' : ''}`)}${tabs}
      <div class="card card-pad" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap;gap:10px">
        <div class="input-icon" style="flex:1;min-width:200px">${icon('search', 16)}<input class="input" placeholder="Nome, @ ou cidade" value="${esc(q.s || '')}" data-input="flt-search"></div>
        <select class="select" name="sc" data-change="flt" style="width:auto"><option value="">Pendentes de decisão</option><option value="dec" ${scope === 'dec' ? 'selected' : ''}>Já decididos</option><option value="all" ${scope === 'all' ? 'selected' : ''}>Toda a amostra</option></select>
        <select class="select" name="uf" data-change="flt" style="width:auto"><option value="">Todas as praças</option>${Object.keys(VC.UF).map((u) => `<option value="${u}" ${q.uf === u ? 'selected' : ''}>${u} · ${esc(VC.UF[u].n)}</option>`).join('')}</select>
        <select class="select" name="niche" data-change="flt" style="width:auto"><option value="">Todos os nichos</option>${VC.NICHES.map((n) => `<option ${q.niche === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <select class="select" name="net" data-change="flt" style="width:auto"><option value="">Todas as redes</option><option ${q.net === 'Instagram' ? 'selected' : ''}>Instagram</option><option ${q.net === 'TikTok' ? 'selected' : ''}>TikTok</option></select>
        <select class="select" name="score" data-change="flt" style="width:auto"><option value="">Qualquer nota</option><option value="alta" ${q.score === 'alta' ? 'selected' : ''}>Nota alta (70+)</option><option value="media" ${q.score === 'media' ? 'selected' : ''}>Nota média (50 a 69)</option><option value="baixa" ${q.score === 'baixa' ? 'selected' : ''}>Nota baixa (abaixo de 50)</option></select>
        <select class="select" name="al" data-change="flt" style="width:auto"><option value="">Com ou sem alertas</option><option value="1" ${q.al === '1' ? 'selected' : ''}>Só com alertas</option></select>
        ${anyFilter || scope !== 'pend' ? '<button class="link small" data-act="clear">Limpar filtros</button>' : ''}
      </div></div>
      <div class="card" data-tour="ad-triage"><div class="card-h"><h3>${icon('userCheck', 17)} ≈ ${fmt(estimate(list))} cadastros</h3><span class="small muted">Ordenados pela nota de aderência (seguidores, engajamento, nicho e praça)</span></div>
        <div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"><input type="checkbox" data-change="pick-all" ${selList.length && selList.every((c) => sel.has(c.id)) ? 'checked' : ''} aria-label="Selecionar a página"></th><th>Criador</th><th>Praça</th><th>Nicho</th><th>Rede</th><th>Nota</th><th>Alertas</th><th></th></tr></thead><tbody>
        ${shown.length ? shown.map((c) => { const d = s.decisions[c.id]; return `<tr class="${sel.has(c.id) ? 'sel' : ''}"><td>${canSel(c) ? `<input type="checkbox" ${sel.has(c.id) ? 'checked' : ''} data-change="pick" data-id="${c.id}" aria-label="Selecionar ${esc(c.name)}">` : ''}</td>
          <td><button class="who" data-act="open" data-id="${c.id}" style="text-align:left">${avatar(c.name, 'sm')}<div><b>${esc(c.name)}</b><span>${esc(c.handle)}</span></div></button></td>
          <td class="small">${esc(c.city)}/${esc(c.uf)}</td><td class="small">${c.niches.map(esc).join(', ')}</td>
          <td class="small">${esc(c.net)}<div class="muted">${k(c.followers)} seg. · ${eng(c.engagement)}</div></td><td>${scoreCell(c.score)}</td><td>${alertTags(c)}</td>
          <td style="white-space:nowrap">${canSel(c) ? `<button class="btn btn-leaf btn-sm" data-act="ok" data-id="${c.id}">${icon('check', 14)} Aprovar</button> <button class="btn btn-ghost btn-sm" data-act="no" data-id="${c.id}">Reprovar</button>` : d ? `${stTag(d === 'aprovado' ? 'ativo' : 'reprovado')} <button class="link small" data-act="undo" data-id="${c.id}">Desfazer</button>` : stTag(stOf(c))}</td></tr>`; }).join('') : `<tr><td colspan="8"><div class="empty">${icon('checkCircle', 28)}<p>${scope === 'pend' && !anyFilter ? 'Fila zerada. Todos os cadastros foram decididos.' : 'Nenhum cadastro com esses filtros.'}</p></div></td></tr>`}
        </tbody></table></div>
        ${list.length > shown.length ? `<div class="small muted" style="padding:12px 16px">Exibindo ${shown.length} de ${list.length} da amostra (≈ ${fmt(estimate(list))} na base)</div>` : ''}
      </div>
      ${sel.size ? `<div class="bulkbar"><b>${sel.size} selecionado${sel.size > 1 ? 's' : ''}</b><span style="width:8px"></span><button class="btn btn-leaf btn-sm" data-act="bulk-ok">${icon('check', 14)} Aprovar</button><button class="btn btn-ghost btn-sm" data-act="bulk-no">${icon('x', 14)} Reprovar</button><button class="iconbtn" style="color:#fff" data-act="sel-clear" aria-label="Limpar seleção">${icon('x', 16)}</button></div>` : ''}
    </div>`;
  });

  // ------------------------------------------------------------ criadores e praças
  route('/admin/criadores', Object.assign({ title: 'Criadores e praças' }, A), (p, q) => {
    const s = ensure(); bindCommon(); resetSel();
    if (q.uf && !VC.UF[q.uf]) { q.uf = ''; q.city = ''; }
    const filt = (ignoreUf) => VC.creators.filter((c) => {
      const st = stOf(c);
      if (!inOp(c)) return false;
      if (!ignoreUf && q.uf && c.uf !== q.uf) return false;
      if (!ignoreUf && q.city && c.city !== q.city) return false;
      if (q.niche && !c.niches.includes(q.niche)) return false;
      if (q.lvl && level(c.lifetime || 0).name !== q.lvl) return false;
      if (q.net && c.net.indexOf(q.net) < 0) return false;
      if (q.st && st !== q.st) return false;
      if (q.s) { const t = q.s.toLowerCase(); if (![c.name, c.handle, couponOf(c), c.city].join(' ').toLowerCase().includes(t)) return false; }
      return true;
    });
    const list = filt(false); const forMap = filt(true);
    const view = q.view === 'vendas' ? 'vendas' : 'criadores';
    const metric = (l) => view === 'vendas' ? sumW(l, (c) => c.sales || 0) : estimate(l);
    const showM = (v) => view === 'vendas' ? brl0(v) : fmt(v);
    const perUf = {}; Object.keys(VC.UF).forEach((u) => { perUf[u] = metric(forMap.filter((c) => c.uf === u)); });
    const maxUf = Math.max(1, ...Object.values(perUf));
    const shade = (v) => { const t = v / maxUf; if (!v) return ['#eef2f1', '#9aaba7']; if (t > .6) return ['#1d3f66', '#fff']; if (t > .3) return ['#005b8f', '#fff']; return ['#8fb2da', '#12304f']; };
    const sorted = list.slice().sort((a, b) => q.sort === 'followers' ? b.followers - a.followers : q.sort === 'name' ? a.name.localeCompare(b.name) : q.sort === 'eng' ? b.engagement - a.engagement : (b.sales || 0) - (a.sales || 0));
    const lim = Math.max(30, +q.n || 30); const shown = sorted.slice(0, lim);
    const setQ = (patch) => { sel.clear(); go('/admin/criadores' + qs(Object.assign({}, q, patch))); };
    const cities = q.uf ? VC.UF[q.uf].cities.map((c) => [c, metric(forMap.filter((x) => x.uf === q.uf && x.city === c))]).filter((c) => c[1] > 0).sort((a, b) => b[1] - a[1]) : [];
    const anyFilter = ['uf', 'city', 'niche', 'lvl', 'net', 'st', 's'].some((key) => q[key]);

    on('flt', (el) => { const patch = { [el.name]: el.value, n: '' }; if (el.name === 'uf') patch.city = ''; setQ(patch); });
    on('flt-search', (el) => { clearTimeout(App._t); App._t = setTimeout(() => setQ({ s: el.value, n: '' }), 350); });
    on('tile', (el) => setQ({ uf: q.uf === el.dataset.uf ? '' : el.dataset.uf, city: '', n: '' }));
    on('city', (el) => setQ({ city: q.city === el.dataset.city ? '' : el.dataset.city, n: '' }));
    on('more', () => setQ({ n: String(lim + 30) }));
    on('clear', () => { sel.clear(); go('/admin/criadores'); });
    on('pick', (el) => { const id = +el.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id); render(); });
    on('pick-all', (el) => { if (el.checked) shown.forEach((c) => sel.add(c.id)); else sel.clear(); render(); });
    on('sel-all', () => { list.forEach((c) => sel.add(c.id)); render(); });
    on('sel-clear', () => { sel.clear(); render(); });
    on('export', () => {
      const src = sel.size ? list.filter((c) => sel.has(c.id)) : list;
      downloadCsv('criadores-' + (q.city || q.uf || 'todas-as-pracas').toLowerCase().replace(/\s+/g, '-') + '.csv', [['Nome', '@', 'Cidade', 'UF', 'Nichos', 'Rede', 'Seguidores', 'Engajamento (%)', 'Tipo', 'Nível', 'Cupom', 'Pedidos no mês', 'Vendas no mês (R$)', 'Status']].concat(src.map((c) => [c.name, c.handle, c.city, c.uf, c.niches.join(' / '), c.net, c.followers, c.engagement, typeLabel(c.type), level(c.lifetime || 0).name, couponOf(c), c.orders || 0, c.sales || 0, stOf(c)])));
      toast('Planilha exportada com ' + fmt(src.length) + ' criadores (amostra do mockup)', 'download');
    });
    on('bulk-wpp', () => toast('Mensagem em massa na fila do WhatsApp: ' + fmt(sel.size) + ' criadores (só quem aceitou contato)', 'whatsapp'));
    on('bulk-camp', () => {
      const opts = s.campaigns.filter((c) => c.status !== 'encerrada');
      if (!opts.length) { toast('Crie uma campanha antes de convidar criadores', 'megaphone'); return; }
      modal(modalH('Convidar para campanha', fmt(sel.size) + ' criador' + (sel.size > 1 ? 'es' : '') + ' selecionado' + (sel.size > 1 ? 's' : '') + '.') + `<div class="modal-b stack"><div class="field"><label>Campanha</label><select class="select" id="bc-c">${opts.map((c) => `<option value="${esc(c.id)}">${esc(c.title)} (${campType(c.type)})</option>`).join('')}</select></div><div class="notice">${icon('whatsapp', 18)}<div>O convite com briefing e cupom sai no WhatsApp. O criador confirma a participação na área dele.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="bc-ok">${icon('send', 15)} Enviar convites</button></div>`, { nofocus: true });
    });
    on('bc-ok', () => {
      const sc = document.getElementById('bc-c'); const camp = App.campaign(sc ? sc.value : ''); if (!camp) return;
      const ids = Array.from(sel); s.invites[camp.id] = Array.from(new Set((s.invites[camp.id] || []).concat(ids)));
      camp.participants = (camp.participants || 0) + Math.round(ids.length * VC.scale); sel.clear(); save(); closeModal(); render(); toast(fmt(ids.length) + ' convites enviados para ' + camp.title, 'send');
    });

    return `<div class="page">${opBanner()}${pageH('Criadores e praças', 'A base de criadores por praça, com vendas, nível e cupom de cada um.', '<button class="btn btn-ghost" data-act="export">' + icon('download', 15) + ' Exportar CSV</button>')}
      <div class="card card-pad" style="margin-bottom:16px"><div class="row" style="flex-wrap:wrap;gap:10px">
        <div class="input-icon" style="flex:1;min-width:200px">${icon('search', 16)}<input class="input" placeholder="Nome, @, cupom ou cidade" value="${esc(q.s || '')}" data-input="flt-search"></div>
        <select class="select" name="uf" data-change="flt" style="width:auto"><option value="">Todas as praças</option>${Object.keys(VC.UF).map((u) => `<option value="${u}" ${q.uf === u ? 'selected' : ''}>${u} · ${esc(VC.UF[u].n)}</option>`).join('')}</select>
        <select class="select" name="city" data-change="flt" style="width:auto" ${q.uf ? '' : 'disabled'}><option value="">${q.uf ? 'Todas as cidades' : 'Cidade'}</option>${q.uf ? VC.UF[q.uf].cities.map((c) => `<option ${q.city === c ? 'selected' : ''}>${esc(c)}</option>`).join('') : ''}</select>
        <select class="select" name="niche" data-change="flt" style="width:auto"><option value="">Todos os nichos</option>${VC.NICHES.map((n) => `<option ${q.niche === n ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>
        <select class="select" name="lvl" data-change="flt" style="width:auto"><option value="">Todos os níveis</option>${App.LEVELS.map((l) => `<option ${q.lvl === l[0] ? 'selected' : ''}>${esc(l[0])}</option>`).join('')}</select>
        <select class="select" name="net" data-change="flt" style="width:auto"><option value="">Todas as redes</option><option ${q.net === 'Instagram' ? 'selected' : ''}>Instagram</option><option ${q.net === 'TikTok' ? 'selected' : ''}>TikTok</option></select>
        <select class="select" style="width:auto" disabled title="O tipo segue a operação escolhida no topo"><option>${OPL[opOf()]}</option></select>
        <select class="select" name="st" data-change="flt" style="width:auto"><option value="">Todos os status</option>${['ativo', 'inativo', 'pendente', 'reprovado', 'desabilitado'].map((x) => `<option value="${x}" ${q.st === x ? 'selected' : ''}>${x[0].toUpperCase() + x.slice(1)}</option>`).join('')}</select>
        ${anyFilter ? '<button class="link small" data-act="clear">Limpar filtros</button>' : ''}
      </div></div>
      <div class="cols cols-map">
        <div class="card" data-tour="ad-map"><div class="card-h"><h3>${icon('map', 17)} Praças</h3><div class="seg-mini"><button class="${view === 'criadores' ? 'on' : ''}" data-go="/admin/criadores${qs(Object.assign({}, q, { view: '' }))}">Criadores</button><button class="${view === 'vendas' ? 'on' : ''}" data-go="/admin/criadores${qs(Object.assign({}, q, { view: 'vendas' }))}">Vendas</button></div></div>
          <div class="card-b">
            <div class="ad-tiles">${['SP', 'PR', 'SC'].filter((u) => VC.UF[u]).concat(Object.keys(VC.UF).filter((u) => !['SP', 'PR', 'SC'].includes(u))).map((u) => { const [bg, fg] = shade(perUf[u]); return `<button class="tile ${q.uf === u ? 'on' : ''}" style="background:${bg};color:${fg}" data-act="tile" data-uf="${u}" title="${esc(VC.UF[u].n)}"><b>${u}</b><small>${showM(perUf[u])}</small><small>${esc(VC.UF[u].n)}</small></button>`; }).join('')}</div>
            <div class="legend">${view === 'vendas' ? 'Vendas pelos cupons no mês, por estado' : 'Criadores estimados por estado'}</div>
            ${q.uf ? `<div class="divider" style="margin:16px 0"></div><b>${esc(VC.UF[q.uf].n)} por cidade</b><div class="bars" style="margin-top:8px">${cities.map(([c, v]) => `<div class="bar-row" data-act="city" data-city="${esc(c)}" style="grid-template-columns:130px 1fr 80px;${q.city === c ? 'background:var(--teal-50)' : ''}"><span class="strong">${esc(c)}</span><div class="progress teal"><i style="width:${pct(v, cities[0][1])}%"></i></div><b>${showM(v)}</b></div>`).join('') || '<div class="small muted">Nenhum criador com esses filtros.</div>'}</div>` : '<p class="small muted" style="text-align:center;margin-top:10px">Clique em um estado para ver as cidades.</p>'}
          </div></div>
        <div class="card"><div class="card-h"><h3>${icon('users', 17)} ≈ ${fmt(estimate(list))} criadores</h3><select class="select" style="width:auto;height:34px" name="sort" data-change="flt"><option value="">Ordenar: vendas</option><option value="followers" ${q.sort === 'followers' ? 'selected' : ''}>Seguidores</option><option value="eng" ${q.sort === 'eng' ? 'selected' : ''}>Engajamento</option><option value="name" ${q.sort === 'name' ? 'selected' : ''}>Nome</option></select></div>
          ${sel.size && sel.size < list.length && sel.size >= shown.length ? `<div class="notice" style="border-radius:0">${sel.size} selecionados. <button class="link" data-act="sel-all">Selecionar os ${list.length} da amostra</button></div>` : ''}
          <div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"><input type="checkbox" data-change="pick-all" ${shown.length && shown.every((c) => sel.has(c.id)) ? 'checked' : ''} aria-label="Selecionar a página"></th><th>Criador</th><th>Praça</th><th>Rede</th><th>Nível</th><th>Cupom</th><th>Vendas</th><th>Status</th></tr></thead><tbody>
          ${shown.length ? shown.map((c) => { const lv = level(c.lifetime || 0).name; return `<tr class="${sel.has(c.id) ? 'sel' : ''}"><td><input type="checkbox" ${sel.has(c.id) ? 'checked' : ''} data-change="pick" data-id="${c.id}" aria-label="Selecionar ${esc(c.name)}"></td><td><button class="who" data-act="open" data-id="${c.id}" style="text-align:left">${avatar(c.name, 'sm')}<div><b>${esc(c.name)}</b><span>${esc(c.handle)} · ${typeLabel(c.type)}</span></div></button></td><td class="small">${esc(c.city)}/${esc(c.uf)}</td><td class="small">${k(c.followers)} seg.<div class="muted">${eng(c.engagement)} eng.</div></td><td><span class="tag violet">${lv}</span></td><td><code>${esc(couponOf(c) || '—')}</code></td><td>${c.sales ? brl0(c.sales) : '<span class="muted">—</span>'}</td><td>${stTag(stOf(c))}</td></tr>`; }).join('') : `<tr><td colspan="8"><div class="empty">${icon('search', 28)}<p>Nenhum criador com esses filtros.</p></div></td></tr>`}
          </tbody></table></div>
          ${list.length > shown.length ? `<div class="row-between" style="padding:12px 16px"><span class="small muted">Exibindo ${shown.length} de ${list.length} da amostra (≈ ${fmt(estimate(list))} na base)</span><button class="btn btn-ghost btn-sm" data-act="more">Mostrar mais 30</button></div>` : ''}
        </div>
      </div>
      ${sel.size ? `<div class="bulkbar"><b>${sel.size} selecionado${sel.size > 1 ? 's' : ''}</b><span style="width:8px"></span><button class="btn btn-leaf btn-sm" data-act="bulk-camp">${icon('megaphone', 14)} Convidar para campanha</button><button class="btn btn-ghost btn-sm" data-act="bulk-wpp">${icon('whatsapp', 14)} Mensagem no WhatsApp</button><button class="btn btn-ghost btn-sm" data-act="export">${icon('download', 14)} Exportar</button><button class="iconbtn" style="color:#fff" data-act="sel-clear" aria-label="Limpar seleção">${icon('x', 16)}</button></div>` : ''}
    </div>`;
  });

  // ------------------------------------------------------------ campanhas
  const enrollLink = (c) => 'nissei.trendsoninfluence.com/#/cadastro?campanha=' + encodeURIComponent(c.id);
  const dm = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7);
  const linkModal = (c) => modal(modalH('Link de inscrição pronto', esc(c.title)) + `<div class="modal-b stack"><div class="ad-link"><input class="input" id="lk-v" readonly value="${esc(enrollLink(c))}"><button class="btn btn-primary" data-act="lk-copy">${icon('copy', 15)} Copiar link</button></div><div class="notice">${icon('instagram', 18)}<div>Cole o link na bio, nos stories e no post da Nissei. O link leva a pessoa ao cadastro; depois de aprovada na triagem, a campanha fica disponível para ela na área do criador.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-leaf" data-act="lk-post">${icon('instagram', 15)} Agendar post no Instagram</button></div>`, { nofocus: true });
  const bindLink = (c) => {
    on('lk-copy', () => copyText(enrollLink(c), 'Link de inscrição copiado'));
    on('lk-post', () => { closeModal(); toast('Na versão real, o post sai agendado pela API da Meta no perfil da Nissei', 'instagram'); });
  };

  // ------------------------------------------------------------ modos de entrada, formulário de campanha e participantes
  const JOIN = { auto: 'Entrada direta', aprovacao: 'Com aprovação da Nissei', convite: 'Só convidados' };
  const joinOf = (c) => (JOIN[c.join] ? c.join : (c.open === false ? 'convite' : 'auto'));
  const JOIN_PH = { auto: 'entrada direta', aprovacao: 'entrada com aprovação da Nissei', convite: 'entrada só por convite' };
  const joinHint = (j) => ({ auto: 'Quem tem o link entra direto e já recebe o cupom da campanha.', aprovacao: 'O criador pede para entrar e a Nissei aprova ou recusa na aba Solicitações.', convite: 'Só entra quem recebeu convite da Nissei.' }[j]);
  const prefixOf = (c) => String(c.prefix || c.couponPrefix || '').toUpperCase();
  const firstCode = (x) => norm(x.first || String(x.name || '').split(' ')[0]).toUpperCase().replace(/[^A-Z0-9]/g, '');
  const campCouponOf = (c, x) => { // cupom do criador na campanha: persona vem do estado, demais prefixo-NOME
    if (x.me) { const cc = S().campCoupons || {}; if (cc[c.id]) return cc[c.id]; return ''; }
    const pre = (c.couponAt && c.couponAt[x.id]) || c.oldPrefix || prefixOf(c); // prefixo ativo quando o criador entrou
    return pre ? pre + '-' + firstCode(x) : '';
  };
  const decisionsOf = (c) => { const s = ensure(); s.partDecisions = s.partDecisions || {}; return (s.partDecisions[c.id] = s.partDecisions[c.id] || {}); };
  const removedOf = (c) => { const s = ensure(); s.partRemoved = s.partRemoved || {}; return (s.partRemoved[c.id] = s.partRemoved[c.id] || {}); };
  const toIso = (dm_) => { const m = String(dm_ || '').match(/(\d{2})\/(\d{2})/); return m ? '2027-' + m[2] + '-' + m[1] : ''; };

  const campModal = (c) => {
    const s = ensure(); const edit = !!c; const cats = s.categories.filter((x) => !x.blocked);
    const pm = edit ? String(c.period || '').match(/(\d{2}\/\d{2}) a (\d{2}\/\d{2})/) : null;
    const v = edit ? { title: c.title, type: c.type, join: joinOf(c), start: pm ? toIso(pm[1]) : '2027-03-15', end: pm ? toIso(pm[2]) : '2027-04-30', cats: c.cats || [], disc: c.discount || 0, prefix: prefixOf(c), tag: c.hashtag || '', brief: c.brief || '', prods: (c.products || []).join('\n'), kit: c.kit || '', prize: c.prize || '' }
      : { title: '', type: 'comissao', join: 'auto', start: '2027-03-15', end: '2027-04-30', cats: ['dermo', 'beleza'], disc: 10, prefix: '', tag: '', brief: '', prods: '', kit: '', prize: '' };
    const opt = (val, lbl, cur) => `<option value="${val}" ${cur === val ? 'selected' : ''}>${lbl}</option>`;
    return modalH(edit ? 'Editar campanha' : 'Nova campanha', edit ? 'As mudanças valem para a campanha inteira e aparecem na área dos criadores.' : 'A campanha aparece na área dos criadores assim que for publicada.') + `<div class="modal-b stack">
      <div class="field"><label>Nome da campanha</label><input class="input" id="nc-title" placeholder="Ex.: Dia das Mães · Presentes" value="${esc(v.title)}"></div>
      <div class="grid2"><div class="field"><label>Modelo</label><select class="select" id="nc-type">${opt('comissao', 'Comissão por venda', v.type)}${opt('permuta', 'Permuta (envio de produto)', v.type)}${opt('ambos', 'Comissão + produto', v.type)}</select></div>
        <div class="field"><label>Como o criador entra</label><select class="select" id="nc-join">${opt('auto', 'Entrada direta: quem tem o link entra', v.join)}${opt('aprovacao', 'Com aprovação da Nissei', v.join)}${opt('convite', 'Só convidados', v.join)}</select></div></div>
      <div class="grid2"><div class="field"><label>Início</label><input class="input" type="date" id="nc-start" value="${esc(v.start)}" ${edit ? '' : 'min="2027-03-13"'}></div><div class="field"><label>Fim</label><input class="input" type="date" id="nc-end" value="${esc(v.end)}"></div></div>
      <div class="field"><label>Categorias elegíveis</label><div class="chips" id="nc-cats">${cats.map((x) => `<span class="chip ${v.cats.includes(x.id) ? 'on' : ''}" data-act="nc-cat" data-cat="${esc(x.id)}" tabindex="0">${esc(x.name)} · ${x.rate}%</span>`).join('')}<span class="chip" data-act="nc-meds" style="opacity:.6;cursor:not-allowed">${icon('lock', 13)} Medicamentos</span></div>
        <div class="hint">Medicamentos ficam fora: publicidade regulada pela ANVISA (RDC 96/2008) e pelo CONAR. A validação final é com o jurídico da Nissei.</div></div>
      <div class="grid3"><div class="field"><label>Desconto do cupom (%)</label><input class="input" type="number" id="nc-disc" min="0" max="30" value="${esc(v.disc)}"></div><div class="field"><label>Prefixo do cupom</label><input class="input" id="nc-prefix" maxlength="12" placeholder="Ex.: MAES" value="${esc(v.prefix)}"><div class="hint">Cada criador recebe um cupom único da campanha: PREFIXO-NOME (ex.: VERAO-BRUNA)</div>${edit ? `<div class="hint" style="color:#8a5a0a">Se mudar o prefixo, quem já participa mantém o cupom com o prefixo antigo. Quem entrar depois usa o novo.</div>` : ''}</div><div class="field"><label>Hashtag</label><input class="input" id="nc-tag" placeholder="#NisseiMaes" value="${esc(v.tag)}"></div></div>
      <div class="field"><label>Briefing para o criador</label><textarea class="textarea" id="nc-brief" placeholder="O que gravar, o que mostrar e o tom. Lembre de sinalizar a parceria com #publi.">${esc(v.brief)}</textarea></div>
      <div class="grid2"><div class="field"><label>Produtos sugeridos (um por linha)</label><textarea class="textarea" id="nc-prods" placeholder="Hidratante corporal&#10;Protetor solar">${esc(v.prods)}</textarea></div><div class="field"><label>Produto ou kit enviado (permuta)</label><input class="input" id="nc-kit" placeholder="Ex.: Kit de presente marca própria" value="${esc(v.kit)}"><label style="margin-top:8px">Prêmio top 3 da campanha</label><input class="input" id="nc-prize" placeholder="Ex.: Kit Nissei de R$ 200" value="${esc(v.prize)}"></div></div>
      ${edit ? '' : `<label class="check"><input type="checkbox" id="nc-ig" checked> <span>Divulgar no Instagram da Nissei (gera o link de inscrição para copiar)</span></label>`}
    </div><div class="modal-f">${edit ? `<button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="nc-save" data-st="${esc(c.status)}">${icon('check', 15)} Salvar alterações</button>` : `<button class="btn btn-ghost" data-act="nc-save" data-st="rascunho">Salvar rascunho</button><button class="btn btn-primary" data-act="nc-save" data-st="ativa">${icon('megaphone', 15)} Criar e publicar</button>`}</div>`;
  };

  // registra os handlers do formulário (criar: edit = null; editar: edit = campanha)
  const bindCampForm = (edit) => {
    const s = ensure();
    on('nc-cat', (el) => el.classList.toggle('on'));
    on('nc-meds', () => toast('Medicamentos não entram em campanhas de comissão (ANVISA e CONAR). Falta validar com o jurídico', 'lock'));
    on('nc-save', (el) => {
      const g = (id) => { const e = document.getElementById(id); return e ? e.value.trim() : ''; };
      const title = g('nc-title'); const t = document.getElementById('nc-title');
      if (!title) { if (t) { t.classList.add('err'); t.focus(); } toast('Dê um nome à campanha', 'alert'); return; }
      const catIds = Array.from(document.querySelectorAll('#nc-cats .chip.on')).map((e) => e.dataset.cat).filter(Boolean);
      if (!catIds.length) { toast('Escolha ao menos uma categoria elegível', 'alert'); return; }
      const a = g('nc-start'); const b = g('nc-end');
      if (!a || !b || b < a) { toast('Confira as datas: o fim não pode ser antes do início', 'alert'); return; }
      const prefix = norm(g('nc-prefix')).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 12);
      if (prefix.length < 2) { const pe = document.getElementById('nc-prefix'); if (pe) { pe.classList.add('err'); pe.focus(); } toast('Informe o prefixo do cupom da campanha (ex.: MAES)', 'alert'); return; }
      if (s.campaigns.some((x) => x !== edit && prefixOf(x) === prefix)) { toast('Esse prefixo já é usado em outra campanha. Escolha outro', 'alert'); return; }
      const disc = Math.min(30, Math.max(0, +g('nc-disc') || 0));
      const type = g('nc-type') || 'comissao'; const join = JOIN[g('nc-join')] ? g('nc-join') : 'auto';
      let tag = g('nc-tag').replace(/\s+/g, ''); if (tag && tag[0] !== '#') tag = '#' + tag;
      const prods = g('nc-prods').split('\n').map((x) => x.trim()).filter(Boolean);
      const brief = g('nc-brief') || 'Mostre o produto no seu dia a dia, fale da sua experiência real e use o cupom na tela. Sinalize a parceria com #publi.';
      const fields = { title, type, period: dm(a) + ' a ' + dm(b), ends: dm(b), cats: catIds, discount: disc, hashtag: tag || '#NisseiCreators', join, open: join !== 'convite', brief, products: prods.length ? prods : catIds.map((id) => catName(id)), prefix, prize: g('nc-prize') };
      if (edit) {
        const oldPrefix = prefixOf(edit);
        Object.assign(edit, fields); delete edit.couponPrefix;
        if (oldPrefix && oldPrefix !== prefix) { edit.prefixHistory = [oldPrefix].concat(edit.prefixHistory || []); if (!edit.oldPrefix) edit.oldPrefix = oldPrefix; }
        if (edit.oldPrefix === prefix) delete edit.oldPrefix;
        if (g('nc-kit')) edit.kit = g('nc-kit'); else delete edit.kit;
        save(); closeModal(); render();
        toast(oldPrefix && oldPrefix !== prefix ? 'Campanha atualizada. Quem já participa mantém o cupom ' + oldPrefix + '-NOME e os novos usam ' + prefix + '-NOME' : 'Campanha atualizada', 'check');
        return;
      }
      const tones = ['blue', 'sun', 'violet', 'teal', 'coral'];
      const c = Object.assign({ id: 'c' + Date.now().toString(36), status: el.dataset.st, participants: 0, sales: 0, orders: 0, posts: 0, tone: tones[s.campaigns.length % tones.length] }, fields);
      if (g('nc-kit')) c.kit = g('nc-kit');
      const ig = !!(document.getElementById('nc-ig') || {}).checked;
      s.campaigns.unshift(c); save(); closeModal();
      if (c.status === 'ativa' && App.notify) App.notify({ icon: 'megaphone', tone: 'teal', title: 'Nova campanha: ' + c.title, text: campType(c.type) + ' · até ' + c.ends, go: '/app/campanhas/' + c.id });
      go('/admin/campanhas/' + c.id);
      toast(c.status === 'ativa' ? 'Campanha publicada. Já aparece para os criadores' : 'Rascunho salvo', 'megaphone');
      if (ig) { bindLink(c); linkModal(c); }
    });
  };

  route('/admin/campanhas', Object.assign({ title: 'Campanhas' }, A), (p, q) => {
    const s = ensure();
    const f = q.f || '';
    const list = s.campaigns.filter((c) => !f || c.status === f);
    const act = s.campaigns.filter((c) => c.status === 'ativa');
    const cats = s.categories.filter((c) => !c.blocked);
    const dkey = (d) => { const m = String(d || '').match(/(\d{2})\/(\d{2})/); return m ? +m[2] * 100 + +m[1] : 9999; }; // dd/mm, mesmo ano (2027)
    const nextEnd = (act.slice().sort((a, b) => dkey(a.ends) - dkey(b.ends))[0] || {}).ends;

    on('nc', () => modal(campModal(null), { wide: true }));
    bindCampForm(null);

    return `<div class="page">${pageH('Campanhas', 'Crie campanhas de comissão, permuta ou os dois. Os criadores entram pelo link ou por convite.', '<button class="btn btn-primary" data-act="nc" data-tour="ad-new-campaign">' + icon('plus', 16) + ' Nova campanha</button>')}
      <div class="kpis">${kpi('Campanhas ativas', fmt(act.length), 'prazo mais próximo: ' + esc(nextEnd || '—'), 'megaphone')}${kpi('Participações', fmt(act.reduce((a, c) => a + (c.participants || 0), 0)), 'criadores em campanhas ativas', 'users')}${kpi('Vendas das campanhas ativas', brl0(act.reduce((a, c) => a + (c.sales || 0), 0)), fmt(act.reduce((a, c) => a + (c.orders || 0), 0)) + ' pedidos', 'cart')}${kpi('Conteúdos captados', fmt(act.reduce((a, c) => a + (c.posts || 0), 0)), 'campanhas ativas, por hashtag e marcação', 'video')}</div>
      <div class="tabs">${[['', 'Todas'], ['ativa', 'Ativas'], ['rascunho', 'Rascunhos'], ['encerrada', 'Encerradas']].map(([v, l]) => `<button class="${f === v ? 'on' : ''}" data-go="/admin/campanhas${v ? '?f=' + v : ''}">${l} (${v ? s.campaigns.filter((c) => c.status === v).length : s.campaigns.length})</button>`).join('')}</div>
      <div class="stack">${list.map((c) => `<div class="card card-pad" style="cursor:pointer" data-go="/admin/campanhas/${esc(c.id)}">
        <div class="row-between" style="flex-wrap:wrap;gap:10px"><div class="row" style="gap:14px;min-width:0"><div class="thumb ${esc(c.tone || 'blue')}" style="width:54px;height:54px;flex:none">${icon('megaphone', 24)}</div><div style="min-width:0"><h3 style="font-size:17px">${esc(c.title)}</h3><div class="small muted">${campType(c.type)} · ${esc(c.period)} · ${esc(c.hashtag || '')} · ${JOIN[joinOf(c)]}${prefixOf(c) ? ' · cupom ' + esc(prefixOf(c)) + '-NOME' : ''}</div></div></div>${campTag(c.status)}</div>
        <div class="funnel" style="margin-top:14px;grid-template-columns:repeat(4,1fr)"><div class="f"><span>Criadores</span><b>${fmt(c.participants || 0)}</b></div><div class="f"><span>Vendas</span><b>${brl0(c.sales || 0)}</b></div><div class="f"><span>Pedidos</span><b>${fmt(c.orders || 0)}</b></div><div class="f"><span>Conteúdos</span><b>${fmt(c.posts || 0)}</b></div></div></div>`).join('') || `<div class="card"><div class="empty">${icon('megaphone', 28)}<p>Nenhuma campanha neste filtro.</p></div></div>`}</div></div>`;
  });

  // participantes (amostra) de uma campanha, com vendas rateadas a partir do total
  const participantsOf = (c) => {
    const s = ensure(); const P = c.participants || 0; let rows = [];
    if (c.id === 'k3') {
      const seen = {}; s.deliveries.filter((d) => d.campaign === c.id).forEach((d) => { if (seen[d.handle]) return; seen[d.handle] = 1; const f = VC.creators.find((x) => x.handle === d.handle); rows.push(f || { id: null, name: d.who, first: d.who.split(' ')[0], handle: d.handle, coupon: norm(d.who.split(' ')[0]).toUpperCase() + c.discount, lifetime: 0, sales: 0, orders: 0, uf: 'PR', city: 'Curitiba' }); });
    } else {
      const pool = VC.creators.filter((x) => !x.me && stOf(x) === 'ativo' && (c.type === 'permuta' ? x.type !== 'afiliado' : x.type === 'afiliado' || c.type === 'ambos'));
      const n = Math.min(pool.length, P ? Math.max(1, Math.round(P / VC.scale)) : 0);
      rows = pool.slice().sort((a, b) => hash(a.id + c.id) - hash(b.id + c.id)).slice(0, n);
    }
    const me = VC.creators[0]; if (me && s.joined.includes(c.id) && !rows.includes(me)) rows.unshift(me);
    (s.invites[c.id] || []).forEach((id) => { const x = byId(id); if (x && !rows.includes(x) && stOf(x) === 'ativo') rows.push(x); });
    const dec = (s.partDecisions && s.partDecisions[c.id]) || {}; const rem = (s.partRemoved && s.partRemoved[c.id]) || {};
    Object.keys(dec).forEach((id) => { const x = byId(id); if (dec[id] === 'aprovado' && x && !x.me && !rows.includes(x)) rows.push(x); });
    rows = rows.filter((x) => x.me || !(x.id != null && rem[x.id])); // persona: só vale S().joined
    const wt = (x) => (x.sales || 0) + 40 + (hash(x.handle || x.name) % 60);
    const tw = rows.reduce((a, x) => a + wt(x), 0) || 1; const frac = rows.length / Math.max(P, rows.length || 1);
    const rate = avgCatRate(c.cats);
    const out = rows.map((x) => {
      if (x.me && S().me) { // persona: pedidos reais da própria conta nas categorias da campanha, mesma conta da tela dela
        const bonus = level(S().me.lifetime || 0).bonus; const os = s.orders.filter((o) => o.st !== 'cancelada' && o.campaign === c.id);
        return { cr: x, sales: os.reduce((a, o) => a + o.value, 0), orders: os.length, comm: os.reduce((a, o) => a + commOf(o, bonus), 0) };
      }
      // demais: parcela estimada da campanha, limitada ao total que o criador vendeu no mês
      const cap = x.sales || 0; const sales = Math.min(cap, (c.sales || 0) * frac * wt(x) / tw);
      const orders = Math.min(x.orders || 0, Math.round((c.orders || 0) * frac * wt(x) / tw));
      return { cr: x, sales, orders: sales > 0 ? Math.max(1, orders) : 0, comm: App.adminCalc.commOfCreator({ sales, lifetime: x.lifetime || 0 }) };
    });
    return { rows: out.sort((a, b) => b.sales - a.sales), P: Math.max(P, rows.length) };
  };

  // solicitações de entrada (campanhas com aprovação): amostra determinística + a persona quando pendente
  const pendingOf = (c, activeRows) => {
    if (joinOf(c) !== 'aprovacao') return [];
    const s = ensure(); const dec = decisionsOf(c); const rem = removedOf(c);
    const taken = new Set(activeRows.map((r) => r.cr.id));
    const pool = VC.creators.filter((x) => !x.me && stOf(x) === 'ativo' && !taken.has(x.id) && !dec[x.id] && !rem[x.id] && (c.type === 'permuta' ? x.type !== 'afiliado' : x.type === 'afiliado' || c.type === 'ambos'));
    const list = pool.slice().sort((a, b) => hash(a.id + c.id + 'req') - hash(b.id + c.id + 'req')).slice(0, 6);
    const me = VC.creators[0];
    if (me && s.joinReq && s.joinReq[c.id] === 'pendente') list.unshift(me);
    return list;
  };
  const approveReq = (c, ids) => {
    const s = ensure(); const dec = decisionsOf(c); const codes = []; const pre = prefixOf(c);
    ids.forEach((id) => {
      const x = byId(id); if (!x) return;
      if (x.me ? (!s.joinReq || s.joinReq[c.id] !== 'pendente') : dec[x.id]) return;
      dec[x.id] = 'aprovado'; c.participants = (c.participants || 0) + 1;
      if (x.me) {
        s.joinReq[c.id] = 'aprovado';
        if (!s.joined.includes(c.id)) s.joined.push(c.id);
        s.campCoupons = s.campCoupons || {};
        if (!s.campCoupons[c.id]) s.campCoupons[c.id] = (pre ? pre + '-' : '') + (firstCode((S().me) || {}) || 'CRIADOR');
        codes.push(s.campCoupons[c.id]);
        if (App.notify) App.notify({ icon: 'userCheck', tone: 'leaf', title: 'Você entrou em ' + c.title, text: 'Seu cupom da campanha é ' + s.campCoupons[c.id] + '. O briefing foi enviado no WhatsApp.', go: '/app/campanhas/' + c.id });
      } else { c.couponAt = c.couponAt || {}; c.couponAt[x.id] = pre; codes.push(campCouponOf(c, x)); }
    });
    sel.clear(); save(); return codes;
  };
  const rejectReq = (c, ids) => {
    const s = ensure(); const dec = decisionsOf(c); let n = 0;
    ids.forEach((id) => {
      const x = byId(id); if (!x) return;
      if (x.me ? (!s.joinReq || s.joinReq[c.id] !== 'pendente') : dec[x.id]) return;
      dec[x.id] = 'recusado'; n++;
      if (x.me) { s.joinReq = s.joinReq || {}; s.joinReq[c.id] = 'recusado'; if (App.notify) App.notify({ icon: 'info', tone: 'sun', title: 'Pedido para ' + c.title, text: 'A Nissei não aprovou desta vez. Veja as outras campanhas abertas.', go: '/app/campanhas' }); }
    });
    sel.clear(); save(); return n;
  };

  route('/admin/campanhas/:id', Object.assign({ title: 'Campanha' }, A), (pr, q) => {
    const s = ensure(); bindCommon(); resetSel();
    const c = App.campaign(pr.id);
    if (!c) return `<div class="page">${pageH('Campanha não encontrada', 'Ela pode ter sido removida ou o link está incorreto.', '<button class="btn btn-primary" data-go="/admin/campanhas">Voltar para as campanhas</button>')}</div>`;
    const { rows, P } = participantsOf(c);
    const pt = q && q.pt === 'sol' ? 'sol' : 'ativos'; const pend = pendingOf(c, rows); const jm = joinOf(c);
    const mine = (Array.isArray(s.myPosts) ? s.myPosts : []).filter((x) => x.campaign === c.id);
    const rate = avgCatRate(c.cats); const comm = (c.sales || 0) * rate / 100;
    const posts = VC.POSTS.filter((x) => x.campaign === c.id);
    const cats = (c.cats || []);
    bindLink(c);
    on('link', () => linkModal(c));
    on('set-join', (el) => { const j = el.dataset.j; if (!JOIN[j]) return; c.join = j; c.open = j !== 'convite'; save(); render(); toast('Entrada alterada: ' + JOIN_PH[j].replace(/^entrada /, '') + '. ' + joinHint(j), 'link'); });
    on('edit', () => modal(campModal(c), { wide: true }));
    bindCampForm(c);
    on('pick', (el) => { const id = +el.dataset.id; if (sel.has(id)) sel.delete(id); else sel.add(id); render(); });
    on('pick-all', (el) => { if (el.checked) pend.forEach((x) => sel.add(x.id)); else sel.clear(); render(); });
    const afterApprove = (codes) => { render(); if (!codes.length) return; toast(codes.length === 1 ? 'Aprovado: cupom ' + codes[0] + ' enviado no WhatsApp' : codes.length + ' criadores aprovados. Cupons enviados no WhatsApp, ex.: ' + codes[0], 'userCheck'); };
    on('req-ok', (el) => afterApprove(approveReq(c, [+el.dataset.id])));
    on('req-no', (el) => { const n = rejectReq(c, [+el.dataset.id]); render(); if (n) toast('Pedido recusado. O criador recebe um aviso', 'x'); });
    on('req-bulk-ok', () => afterApprove(approveReq(c, Array.from(sel))));
    on('req-bulk-no', () => { const n = rejectReq(c, Array.from(sel)); render(); if (n) toast(n + ' pedidos recusados. Os criadores recebem um aviso', 'x'); });
    on('part-rm', (el) => { const x = byId(el.dataset.id); if (!x) return; modal(modalH('Remover da campanha', esc(nameOf(x)) + ' · ' + esc(c.title)) + `<div class="modal-b stack"><div class="field"><label>Motivo</label><select class="select" id="rm-r"><option>Descumprimento das regras de publicidade</option><option>Divulgação de medicamentos</option><option>Sem entregas no prazo</option><option>Pedido do próprio criador</option><option>Outro motivo</option></select></div><div class="notice sun">${icon('info', 18)}<div>O cupom da campanha deixa de valer para novas vendas. Pedidos já feitos continuam na comissão. O criador é avisado.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="part-rm-ok" data-id="${x.id}">Remover da campanha</button></div>`, { nofocus: true }); });
    on('part-rm-ok', (el) => {
      const x = byId(el.dataset.id); if (!x) return; const r = document.getElementById('rm-r');
      removedOf(c)[x.id] = { reason: r ? r.value : 'Outro motivo', date: '13/03' };
      c.participants = Math.max(0, (c.participants || 0) - 1);
      if (x.me) { s.joined = s.joined.filter((id) => id !== c.id); s.joinReq = s.joinReq || {}; s.joinReq[c.id] = 'removido'; if (s.campCoupons) delete s.campCoupons[c.id]; if (App.notify) App.notify({ icon: 'alert', tone: 'coral', title: 'Você foi removida de ' + c.title, text: 'Motivo: ' + (r ? r.value : 'outro motivo') + '. Fale com o suporte se tiver dúvidas.', go: '/app/campanhas' }); }
      save(); closeModal(); render(); toast('Criador removido da campanha. O aviso vai pelo WhatsApp', 'x');
    });
    const setPost = (id, patch) => { const x = (s.myPosts || []).find((y) => y.id === id); if (!x) return null; Object.assign(x, patch); if (patch.status === 'validado') delete x.note; save(); return x; };
    on('post-ok', (el) => { if (setPost(el.dataset.id, { status: 'validado' })) { if (App.notify) App.notify({ icon: 'check', tone: 'leaf', title: 'Conteúdo validado', text: 'A Nissei validou seu conteúdo em ' + c.title + '.', go: '/app/campanhas/' + c.id }); render(); toast('Conteúdo validado', 'check'); } });
    on('post-no', (el) => modal(modalH('Recusar conteúdo', esc(c.title)) + `<div class="modal-b stack"><div class="field"><label>Motivo para o criador</label><textarea class="textarea" id="pn-note" placeholder="Ex.: faltou a sinalização #publi na legenda"></textarea></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="post-no-ok" data-id="${esc(el.dataset.id)}">Recusar conteúdo</button></div>`, { nofocus: true }));
    on('post-no-ok', (el) => {
      const n = document.getElementById('pn-note'); const note = n ? n.value.trim() : '';
      if (!note) { if (n) { n.classList.add('err'); n.focus(); } toast('Explique o motivo para o criador ajustar', 'alert'); return; }
      if (setPost(el.dataset.id, { status: 'recusado', note })) { if (App.notify) App.notify({ icon: 'alert', tone: 'coral', title: 'Conteúdo recusado', text: note, go: '/app/campanhas/' + c.id }); closeModal(); render(); toast('Conteúdo recusado. O criador recebe o motivo', 'x'); }
    });
    on('publish', () => { c.status = 'ativa'; save(); if (App.notify) App.notify({ icon: 'megaphone', tone: 'teal', title: 'Nova campanha: ' + c.title, text: campType(c.type) + ' · até ' + c.ends, go: '/app/campanhas/' + c.id }); render(); toast('Campanha publicada para os criadores', 'megaphone'); });
    on('end', () => modal(modalH('Encerrar campanha', esc(c.title)) + `<div class="modal-b stack"><div class="notice sun">${icon('alert', 18)}<div>Os criadores deixam de ver a campanha como aberta e novas vendas dela não entram mais no ranking. Pedidos já feitos continuam valendo para a comissão.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="end-ok">Encerrar campanha</button></div>`, { nofocus: true }));
    on('end-ok', () => { c.status = 'encerrada'; save(); closeModal(); render(); toast('Campanha encerrada', 'check'); });
    on('csv', () => { downloadCsv('campanha-' + c.id + '-vendas.csv', [['Criador', '@', 'Cupom', 'Pedidos', 'Vendas (R$)', 'Comissão (R$)']].concat(rows.map((r) => [nameOf(r.cr), r.cr.handle, campCouponOf(c, r.cr), r.orders, r.sales.toFixed(2), r.comm.toFixed(2)]))); toast('Vendas por criador exportadas (amostra do mockup)', 'download'); });
    const actions = `<button class="btn btn-soft" data-act="edit">${icon('pencil', 15)} Editar campanha</button>` + (c.status === 'rascunho' ? `<button class="btn btn-primary" data-act="publish">${icon('megaphone', 15)} Publicar</button>` : '') + (c.status !== 'encerrada' ? `<button class="btn btn-ghost" data-act="end">Encerrar campanha</button>` : '');

    return `<div class="page">${pageH(esc(c.title), campType(c.type) + ' · ' + esc(c.period) + ' · ' + esc(c.hashtag || ''), campTag(c.status) + actions, '<a data-go="/admin/campanhas">Campanhas</a>' + icon('right', 12))}
      <div class="kpis">${kpi('Criadores', fmt(P), JOIN[jm], 'users')}${kpi('Vendas', brl0(c.sales || 0), fmt(c.orders || 0) + ' pedidos', 'cart')}${kpi('Ticket médio', brl(c.orders ? c.sales / c.orders : 0), 'cupom de ' + (c.discount || 0) + '% para o cliente', 'tag')}${kpi('Comissão estimada', brl0(comm), 'taxa média de ' + rate.toFixed(1).replace('.', ',') + '% das categorias, sem bônus de nível', 'wallet')}</div>
      <div class="cols">
        <div class="stack">
          <div class="card" id="ad-part"><div class="card-h"><h3>${icon('users', 17)} Participantes</h3><span class="small muted">${JOIN[jm]}</span></div>
            <div class="tabs" style="padding:0 16px">${[['ativos', 'Ativos', rows.length], ['sol', 'Solicitações', pend.length]].map(([v, l, n]) => `<button class="${pt === v ? 'on' : ''}" data-go="/admin/campanhas/${esc(c.id)}${v === 'sol' ? '?pt=sol' : ''}">${l} <span class="tag ${v === 'sol' && n ? 'sun' : ''}" style="margin-left:4px">${n}</span></button>`).join('')}</div>
            ${pt === 'sol' ? (jm !== 'aprovacao' ? `<div class="card-b"><div class="empty">${icon('userCheck', 28)}<p>Esta campanha tem ${JOIN_PH[jm]}, então não recebe solicitações. Para aprovar os pedidos um a um, mude para "Com aprovação da Nissei".</p></div></div>` : pend.length ? `<div class="table-wrap"><table class="t"><thead><tr><th style="width:36px"><input type="checkbox" data-change="pick-all" ${pend.every((x) => sel.has(x.id)) ? 'checked' : ''} aria-label="Selecionar todas as solicitações"></th><th>Criador</th><th>Praça</th><th>Nota</th><th>Seguidores</th><th></th></tr></thead><tbody>
              ${pend.map((x) => `<tr class="${sel.has(x.id) ? 'sel' : ''}"><td><input type="checkbox" ${sel.has(x.id) ? 'checked' : ''} data-change="pick" data-id="${x.id}" aria-label="Selecionar ${esc(nameOf(x))}"></td><td><button class="who" data-act="open" data-id="${x.id}" style="text-align:left">${avatar(nameOf(x), 'sm')}<div><b>${esc(nameOf(x))}${x.me ? ' <span class="tag teal">persona</span>' : ''}</b><span>${esc(x.handle)}</span></div></button></td><td class="small">${esc(x.city)}/${esc(x.uf)}</td><td>${scoreCell(x.score || 0)}</td><td class="small">${k(x.followers || 0)}</td><td><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="btn btn-leaf btn-sm" data-act="req-ok" data-id="${x.id}">${icon('check', 14)} Aprovar</button><button class="btn btn-ghost btn-sm" data-act="req-no" data-id="${x.id}" aria-label="Recusar ${esc(nameOf(x))}">${icon('x', 14)}</button></div></td></tr>`).join('')}
              </tbody></table></div>${sel.size ? `<div class="bulkbar"><b>${sel.size} selecionado${sel.size > 1 ? 's' : ''}</b><span style="width:8px"></span><button class="btn btn-leaf btn-sm" data-act="req-bulk-ok">${icon('check', 14)} Aprovar</button><button class="btn btn-ghost btn-sm" data-act="req-bulk-no">${icon('x', 14)} Recusar</button></div>` : ''}<div class="small muted" style="padding:12px 16px">Amostra das solicitações mais recentes. Ao aprovar, o criador recebe o cupom ${prefixOf(c) ? esc(prefixOf(c)) + '-NOME' : 'da campanha'} e o briefing no WhatsApp.</div>` : `<div class="card-b"><div class="empty">${icon('userCheck', 28)}<p>Nenhuma solicitação pendente. Quem pedir para entrar aparece aqui.</p></div></div>`)
            : rows.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Criador</th><th>Praça</th><th>Cupom da campanha</th><th></th></tr></thead><tbody>
              ${rows.slice(0, 10).map((r) => `<tr><td><button class="who" data-act="open" data-id="${r.cr.id}" style="text-align:left">${avatar(nameOf(r.cr), 'sm')}<div><b>${esc(nameOf(r.cr))}${r.cr.me ? ' <span class="tag teal">persona</span>' : ''}</b><span>${esc(r.cr.handle)}</span></div></button></td><td class="small">${esc(r.cr.city)}/${esc(r.cr.uf)}</td><td><code>${esc(campCouponOf(c, r.cr) || '—')}</code></td><td>${r.cr.id ? `<button class="btn btn-ghost btn-sm" data-act="part-rm" data-id="${r.cr.id}">Remover da campanha</button>` : ''}</td></tr>`).join('')}
              </tbody></table></div><div class="small muted" style="padding:12px 16px">Mostrando ${Math.min(10, rows.length)} de ${fmt(P)} participantes.${Object.keys(removedOf(c)).length ? ' ' + Object.keys(removedOf(c)).length + ' removido(s) desta campanha.' : ''}</div>` : `<div class="card-b"><div class="empty">${icon('users', 28)}<p>Ainda não há participantes ativos.</p></div></div>`}</div>
          <div class="card" data-tour="ad-campaign-sales"><div class="card-h"><h3>${icon('cart', 17)} Vendas por criador</h3><button class="btn btn-ghost btn-sm" data-act="csv">${icon('download', 14)} Exportar CSV</button></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Criador</th><th>Cupom da campanha</th><th>Pedidos</th><th>Vendas</th><th>Comissão</th></tr></thead><tbody>
            ${rows.slice(0, 15).map((r) => `<tr><td>${r.cr.id ? `<button class="who" data-act="open" data-id="${r.cr.id}" style="text-align:left">${avatar(nameOf(r.cr), 'sm')}<div><b>${esc(nameOf(r.cr))}${r.cr.me ? ' <span class="tag teal">persona</span>' : ''}</b><span>${esc(r.cr.handle)} · ${esc(r.cr.city)}/${esc(r.cr.uf)}</span></div></button>` : `<div class="who">${avatar(nameOf(r.cr), 'sm')}<div><b>${esc(nameOf(r.cr))}</b><span>${esc(r.cr.handle)}</span></div></div>`}</td><td><code>${esc(campCouponOf(c, r.cr) || '—')}</code></td><td>${fmt(r.orders)}</td><td>${brl0(r.sales)}</td><td>${brl0(r.comm)}</td></tr>`).join('') || `<tr><td colspan="5"><div class="empty">${icon('users', 28)}<p>Ainda não há participantes. Divulgue o link de inscrição.</p></div></td></tr>`}
            </tbody></table></div>
            ${rows.length ? `<div class="small muted" style="padding:12px 16px">Amostra de ${Math.min(15, rows.length)} criadores${P > rows.length ? ' (≈ ' + fmt(P) + ' participantes no total)' : ''}. Os totais da campanha estão nos indicadores acima.</div>` : ''}</div>
          <div class="card"><div class="card-h"><h3>${icon('video', 17)} Conteúdos da campanha</h3><span class="small muted">${fmt(c.posts || 0)} captados por hashtag</span></div><div class="card-b">${posts.length ? `<div class="grid3" style="gap:12px">${posts.map((x) => `<div class="card card-pad" style="padding:12px"><div class="thumb ${x.tone === 'blue' ? 'teal' : esc(x.tone)}" style="height:90px">${icon('play', 24)}</div><b style="display:block;margin-top:8px;font-size:13px">${esc(x.who)}</b><div class="small muted">${esc(x.type)} · ${esc(x.net)}</div><div class="small" style="margin-top:4px">${k(x.views)} views · <b>${brl0(x.sales)}</b></div></div>`).join('')}</div>` : `<div class="empty">${icon('video', 28)}<p>Nenhum conteúdo captado ainda para esta campanha.</p></div>`}</div></div>
          ${mine.length ? `<div class="card"><div class="card-h"><h3>${icon('link', 17)} Conteúdos registrados pelo criador</h3><span class="small muted">Bruna Takeda · ${mine.length}</span></div><div class="card-b stack-sm">
            <div class="notice">${icon('info', 18)}<div>Confira se a legenda traz <b>#publi</b> (ou #parceria) e se não cita medicamentos. Sem a sinalização, recuse e peça o ajuste.</div></div>
            ${mine.map((x) => `<div class="ad-trow"><div style="min-width:0"><b class="small">${esc(x.net)} · ${esc(x.format || '')} · ${esc(x.date || '')}</b><div class="small muted" style="overflow-wrap:anywhere">${/^https?:\/\//.test(x.url || '') ? `<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${esc(x.url)}</a>` : esc(x.url || '')}</div>${x.note ? `<div class="small" style="color:#9a2f27">Motivo: ${esc(x.note)}</div>` : ''}</div><div class="row" style="gap:6px;flex-wrap:wrap;justify-content:flex-end">${x.status === 'validado' ? '<span class="tag leaf">Validado</span>' : x.status === 'recusado' ? '<span class="tag coral">Recusado</span>' : '<span class="tag sun">Registrado</span>'}${x.status !== 'validado' ? `<button class="btn btn-leaf btn-sm" data-act="post-ok" data-id="${esc(x.id)}">Validar</button>` : ''}${x.status !== 'recusado' ? `<button class="btn btn-ghost btn-sm" data-act="post-no" data-id="${esc(x.id)}">Recusar</button>` : ''}</div></div>`).join('')}</div></div>` : ''}
        </div>
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('link', 17)} Link de inscrição</h3></div><div class="card-b stack-sm">
            <div class="ad-link"><input class="input" readonly value="${esc(enrollLink(c))}" aria-label="Link de inscrição"></div>
            <div class="row" style="flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-act="link">${icon('copy', 14)} Copiar e divulgar</button></div>
            <div class="seg-mini" role="group" aria-label="Como o criador entra" style="flex-wrap:wrap">${Object.keys(JOIN).map((j) => `<button class="${jm === j ? 'on' : ''}" data-act="set-join" data-j="${j}">${JOIN[j]}</button>`).join('')}</div>
            <div class="small muted">${joinHint(jm)}</div></div></div>
          <div class="card"><div class="card-h"><h3>Regras da campanha</h3></div><div class="card-b"><dl class="kv"><dt>Categorias</dt><dd>${cats.map((id) => esc(catName(id)) + ' (' + rateOf(id) + '%)').join(', ') || '—'}</dd><dt>Desconto do cupom</dt><dd>${c.discount || 0}%</dd><dt>Entrada</dt><dd>${JOIN[jm]}</dd>${prefixOf(c) ? '<dt>Prefixo do cupom</dt><dd><code>' + esc(prefixOf(c)) + '</code> · ex.: <code>' + esc(prefixOf(c)) + '-BRUNA</code></dd>' : ''}<dt>Hashtag</dt><dd>${esc(c.hashtag || '—')}</dd>${c.kit ? '<dt>Produto enviado</dt><dd>' + esc(c.kit) + '</dd>' : ''}${c.prize ? '<dt>Prêmio top 3</dt><dd>' + esc(c.prize) + '</dd>' : ''}<dt>Compliance</dt><dd>#publi obrigatório. Medicamentos fora.</dd></dl>
            <div class="divider" style="margin:14px 0"></div><b class="small">Briefing</b><p class="small muted" style="margin-top:6px">${esc(c.brief || '')}</p></div></div>
        </div>
      </div></div>`;
  });
})();
