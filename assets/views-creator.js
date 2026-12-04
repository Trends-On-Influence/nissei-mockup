/* Nissei Creators: área logada do criador (Bruna Takeda) */
(function () {
  'use strict';
  const { route, on, esc, fmt, avatar, toast, modal, modalH, closeModal, go, save, render, level, completion, brl, brl0, rateOf, commOf, catName } = App;
  const VC = window.VC;
  const S = () => App.S;
  const C = { shell: 'creator' };

  // ------------------------------------------------------------ estilos locais (prefixo cr-)
  if (!document.getElementById('cr-style')) {
    const st = document.createElement('style'); st.id = 'cr-style';
    st.textContent = `
    .cr-step{display:flex;gap:14px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line-2)}
    .cr-step:last-child{border-bottom:0}
    .cr-step .ck{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;flex-shrink:0;border:2px solid var(--line);color:var(--muted)}
    .cr-step.done .ck{background:var(--leaf);border-color:var(--leaf);color:#fff}
    .cr-step.done b{color:var(--muted);text-decoration:line-through}
    .cr-step > div{flex:1;min-width:0}
    .cr-qr{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;display:inline-block;line-height:0}
    .cr-art{aspect-ratio:9/12;border-radius:14px;padding:14px;display:flex;flex-direction:column;justify-content:space-between;color:#fff;position:relative;overflow:hidden}
    .cr-art b{font-size:18px;line-height:1.15}
    .cr-art .cp{background:rgba(255,255,255,.95);color:var(--teal-900);border-radius:8px;padding:5px 9px;font-weight:900;letter-spacing:.06em;font-size:13px;align-self:flex-start}
    .cr-art.teal{background:linear-gradient(150deg,#04496f,#0b6fa8)}
    .cr-art.sun{background:linear-gradient(150deg,#e39528,#f3c46b)}
    .cr-art.coral{background:linear-gradient(150deg,#cf4f47,#ee8a73)}
    .cr-art.leaf{background:linear-gradient(150deg,#1f8f43,#5cbf6d)}
    .cr-art-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
    .cr-cap{border:1px solid var(--line);border-radius:12px;padding:14px;background:#fff;display:flex;gap:12px;align-items:flex-start;justify-content:space-between}
    .cr-cap p{white-space:pre-line;font-size:13.5px;color:var(--ink-2)}
    .cr-wa{background:#e8efe6;border-radius:14px;padding:14px;display:flex;flex-direction:column;gap:8px}
    .cr-wa .m{max-width:88%;padding:8px 11px;border-radius:10px;font-size:13px;background:#fff;box-shadow:var(--sh-1)}
    .cr-wa .m.me{align-self:flex-end;background:#d9fdd3}
    .cr-wa .m small{display:block;text-align:right;color:var(--muted);font-size:10.5px;margin-top:2px}
    .cr-wa-h{display:flex;align-items:center;gap:10px;padding:10px 14px;background:#1f6f5a;color:#fff;border-radius:14px 14px 0 0;font-weight:700;font-size:13.5px}
    .cr-stages{display:flex;gap:4px;margin:10px 0}
    .cr-stages i{flex:1;height:6px;border-radius:99px;background:var(--line)}
    .cr-stages i.on{background:var(--leaf)}
    .cr-stages i.cur{background:var(--sun)}
    .cr-player{aspect-ratio:16/9;border-radius:14px;background:linear-gradient(135deg,#022a43,#005b8f);display:grid;place-items:center;color:#fff;position:relative}
    .cr-player .pl{width:64px;height:64px;border-radius:50%;background:rgba(255,255,255,.2);display:grid;place-items:center}
    .cr-lvl{display:grid;grid-template-columns:auto 1fr auto;gap:10px;align-items:center;padding:9px 12px;border-radius:10px;border:1px solid var(--line);font-size:13.5px}
    .cr-lvl.on{background:var(--leaf-50);border-color:#bfe3c9}
    .cr-pill-list{display:flex;flex-wrap:wrap;gap:6px}
    .cr-pos{font-family:var(--display);font-size:44px;font-weight:800;color:var(--teal);line-height:1}
    .cr-row-click{cursor:pointer}
    `;
    document.head.appendChild(st);
  }

  // ------------------------------------------------------------ helpers
  const pageH = (title, sub, right, crumbs) => `<div class="page-h"><div>${crumbs ? '<div class="crumbs">' + crumbs + '</div>' : ''}<h1>${title}</h1>${sub ? '<p>' + sub + '</p>' : ''}</div>${right || ''}</div>`;
  const banner = (f, text) => `<div class="phase-banner f${f}">${icon(f === 2 ? 'clock' : 'sparkles', 18)}<div><b>Fase ${f} do roadmap.</b> ${text}</div></div>`;
  const kpi = (lbl, val, delta, ic) => `<div class="card kpi"><div class="lbl">${icon(ic, 15)} ${lbl}</div><div class="val money">${val}</div>${delta ? '<div class="delta" style="color:var(--muted);font-weight:600">' + delta + '</div>' : ''}</div>`;
  const TONES = { teal: 'teal', blue: 'teal', leaf: 'leaf', sun: 'sun', coral: 'coral', violet: 'violet' };
  const toneOf = (c) => TONES[c && c.tone] || 'teal';
  const TYPE = { comissao: ['Comissão', 'teal'], permuta: ['Permuta', 'violet'], ambos: ['Comissão + produto', 'sun'] };
  const typeTag = (c) => { const t = TYPE[c.type] || ['Comissão', 'teal']; return '<span class="tag ' + t[1] + '">' + t[0] + '</span>'; };
  const copy = (text, msg) => { try { const p = navigator.clipboard && navigator.clipboard.writeText(text); if (p && p.catch) p.catch(() => {}); } catch (e) { /* sem acesso à área de transferência */ } toast(msg || 'Copiado', 'copy'); };
  const lifetime = () => Number(S().me && S().me.lifetime) || 0;
  const bonus = () => level(lifetime()).bonus;
  const camps = () => Array.isArray(S().campaigns) ? S().campaigns : [];
  const joined = () => Array.isArray(S().joined) ? S().joined : [];
  const isJoined = (id) => joined().indexOf(id) >= 0;
  // modo de entrada: 'auto' | 'aprovacao' | 'convite' (c.open é legado)
  const joinMode = (c) => (c && (c.join === 'auto' || c.join === 'aprovacao' || c.join === 'convite')) ? c.join : (c && c.open === false ? 'convite' : 'auto');
  const JOIN_LBL = { auto: ['Entrada direta', 'leaf'], aprovacao: ['Com aprovação', 'sun'], convite: ['Só convidados', 'violet'] };
  const joinTag = (c) => { const t = JOIN_LBL[joinMode(c)]; return '<span class="tag ' + t[1] + '">' + t[0] + '</span>'; };
  const noAccent = (s) => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '');
  const couponCodes = () => { S().campCoupons = S().campCoupons || {}; return S().campCoupons; };
  const campCoupon = (id) => couponCodes()[id] || '';
  const ensureCoupon = (c) => {
    if (!c) return '';
    const m = S().me || {}; const first = noAccent(m.first || String(m.name || 'CRIADOR').split(' ')[0]).toUpperCase().replace(/[^A-Z0-9]/g, '');
    const pre = noAccent(c.prefix || c.id || 'NISSEI').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!couponCodes()[c.id]) couponCodes()[c.id] = pre + '-' + first;
    return couponCodes()[c.id];
  };
  const joinReqs = () => { S().joinReq = S().joinReq || {}; return S().joinReq; };
  const myPosts = () => { if (!Array.isArray(S().myPosts)) S().myPosts = []; return S().myPosts; };
  const invoices = () => { S().invoices = S().invoices || {}; return S().invoices; };
  const isMei = () => !/^Pessoa f/i.test(String((S().me && S().me.payType) || ''));
  const clearDecision = (c) => {
    const id = App.myCreator && App.myCreator() ? App.myCreator().id : null; if (!id) return;
    if (S().partDecisions && S().partDecisions[c.id]) delete S().partDecisions[c.id][id];
    if (S().partRemoved && S().partRemoved[c.id]) delete S().partRemoved[c.id][id];
  };
  const enterCampaign = (c) => {
    clearDecision(c);
    if (!isJoined(c.id)) { S().joined = joined().concat([c.id]); c.participants = (Number(c.participants) || 0) + 1; }
    return ensureCoupon(c);
  };
  const ordersList = () => Array.isArray(S().orders) ? S().orders : [];
  const ob = () => { S().onboarding = S().onboarding || {}; return S().onboarding; };
  const academy = () => { S().academy = S().academy || {}; return S().academy; };
  const statuses = () => Array.isArray(S().statements) ? S().statements : [];
  // situação do fechamento de março, lida do extrato (o admin muda para 'paga' ao pagar)
  const marStmt = () => statuses().find((x) => /^Mar/.test(x.m)) || null;
  const marInfo = (mo) => {
    const st = marStmt(); const status = st && st.status ? st.status : 'em apuração';
    const wait = status === 'aguardando NF';
    const closed = status === 'paga' || status === 'acumulada' || wait;
    const dm = st && /\d{1,2}\/\d{2}/.exec(String(st.paid || '')); const when = dm ? dm[0] : '10/04';
    const comm = closed ? (Number(st.comm) || 0) + (Number(st.bonus) || 0) : mo.comm;
    return { st, status, closed, wait, paid: status === 'paga', acc: status === 'acumulada', when, comm };
  };
  const challenges = () => Array.isArray(S().challenges) ? S().challenges : [
    { id: 'ch-def1', title: 'Semana do protetor solar', desc: '3 vídeos na semana = +R$ 50 em produtos', reward: '+R$ 50 em produtos', winners: 0, joined: 0, ends: '', active: true },
    { id: 'ch-def2', title: 'Primeira venda em 7 dias', desc: 'Faça a primeira venda em 7 dias e ganhe o kit de amostras', reward: 'Kit de amostras', winners: 0, joined: 0, ends: '', active: true },
  ];

  // totais do mês em apuração, sempre calculados dos pedidos
  const month = () => {
    const b = bonus(); let sales = 0, n = 0, comm = 0, ok = 0, pend = 0, canc = 0, pendN = 0;
    ordersList().forEach((o) => {
      if (o.st === 'cancelada') { canc++; return; }
      const c = commOf(o, b); sales += o.value; n++; comm += c;
      if (o.st === 'aprovada') ok += c; else { pend += c; pendN++; }
    });
    return { sales, n, comm, ok, pend, canc, pendN, total: ordersList().length };
  };
  // data dd/mm + 7 dias (prazo de devolução), sem usar a data real
  const plus7 = (dm) => { const m = /^(\d{1,2})\/(\d{1,2})$/.exec(dm || ''); if (!m) return ''; const d = new Date(Date.UTC(2027, +m[2] - 1, +m[1] + 7)); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
  const isoToDm = (iso) => { const m = /^\d{4}-(\d{2})-(\d{2})$/.exec(iso || ''); return m ? m[2] + '/' + m[1] : ''; };
  const maxRate = (c) => { const r = (c.cats || []).map(rateOf); return r.length ? Math.max.apply(null, r) : 0; };
  const myDiscount = () => { const l = camps().filter((c) => isJoined(c.id) && c.status === 'ativa').map((c) => Number(c.discount) || 0); return l.length ? Math.max.apply(null, l) : (camps()[0] && Number(camps()[0].discount)) || 10; };
  const hashOf = (s) => { let h = 7; for (const ch of String(s)) h = (h * 33 + ch.charCodeAt(0)) >>> 0; return h; };
  const price = (name) => 24.9 + (hashOf(name) % 190) + (hashOf(name + 'x') % 10) / 10;

  const rankList = (uf) => {
    const dis = Array.isArray(S().disabled) ? S().disabled : [];
    const pool = VC.creators.filter((c) => c.status === 'ativo' && dis.indexOf(c.id) < 0 && (!uf || c.uf === uf));
    pool.sort((a, b) => (b.sales - a.sales) || (a.id - b.id));
    return pool.map((c, i) => ({ c, pos: i + 1, me: !!c.me }));
  };
  const myPos = (uf) => { const r = rankList(uf).find((x) => x.me); return r ? r.pos : null; };

  const prizes = () => (Array.isArray(S().prizes) && S().prizes.length ? S().prizes : VC.PRIZES);

  // ------------------------------------------------------------ convite de permuta (k3)
  const bindInvite = () => {
    on('invite', (el) => {
      const c = App.campaign(el.dataset.id); if (!c) return;
      const m = S().me || {};
      modal(modalH('Você foi convidada', esc(c.title)) + `
        <div class="modal-b stack">
          <div class="notice leaf">${icon('gift', 18)}<div>${esc(c.kit || 'Kit da campanha')}. Sem custo para você. Em troca, você entrega os vídeos combinados com #publi.</div></div>
          <div class="grid2"><div class="field"><label>CEP</label><input class="input" id="iv-cep" value="${esc(m.cep || '80010-000')}" inputmode="numeric"></div>
          <div class="field"><label>Data da entrega do 1º vídeo</label><input class="input" type="date" id="iv-date" value="2027-03-22" min="2027-03-13" max="2027-04-15"></div></div>
          <div class="field"><label>Endereço para envio do kit</label><input class="input" id="iv-addr" value="${esc(m.address || 'Rua XV de Novembro, 1200, Centro, Curitiba/PR')}"></div>
          <label class="check"><input type="checkbox" id="iv-ok"> Confirmo o endereço e me comprometo a sinalizar com #publi e não citar medicamentos.</label>
        </div>
        <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Agora não</button><button class="btn btn-primary" data-act="invite-ok" data-id="${esc(c.id)}">Aceitar convite</button></div>`);
    });
    on('invite-ok', (el) => {
      const c = App.campaign(el.dataset.id); if (!c) return;
      const addr = document.getElementById('iv-addr'); const dt = document.getElementById('iv-date'); const ok = document.getElementById('iv-ok'); const cep = document.getElementById('iv-cep');
      let bad = false;
      if (!addr.value.trim()) { addr.classList.add('err'); bad = true; } else addr.classList.remove('err');
      if (!isoToDm(dt.value)) { dt.classList.add('err'); bad = true; } else dt.classList.remove('err');
      if (!ok.checked) { ok.closest('.check').classList.add('err'); bad = true; } else ok.closest('.check').classList.remove('err');
      if (bad) { toast('Confirme o endereço, a data e o aceite das regras', 'alert'); return; }
      S().me.address = addr.value.trim(); S().me.cep = cep.value.trim();
      enterCampaign(c);
      S().deliveries = Array.isArray(S().deliveries) ? S().deliveries : [];
      const me = S().me; const due = isoToDm(dt.value);
      if (!S().deliveries.some((d) => d.mine && d.campaign === c.id)) {
        S().deliveries.push({ id: 'e-me1', who: me.name, handle: me.ig, what: 'Reels unboxing', stage: 'Data agendada', due, rev: 0, campaign: c.id, late: false, mine: true });
        S().deliveries.push({ id: 'e-me2', who: me.name, handle: me.ig, what: 'Reels de uso', stage: 'Briefing enviado', due: '-', rev: 0, campaign: c.id, late: false, mine: true });
      }
      App.notify({ icon: 'gift', tone: 'violet', title: 'Convite aceito: ' + c.title, text: 'Briefing enviado no seu WhatsApp', go: '/app/entregas' });
      save(); closeModal(); render();
      toast('Convite aceito. O briefing e o cupom também foram para o seu WhatsApp.', 'whatsapp');
    });
  };

  // ------------------------------------------------------------ cartão de campanha
  const campCard = (c) => {
    const j = isJoined(c.id); const draft = c.status === 'rascunho'; const ended = c.status === 'encerrada';
    const rate = c.type === 'permuta' ? 'Produto sem custo' : 'Comissão até ' + (maxRate(c) + bonus()) + '%';
    return `<article class="card c-card" data-go="/app/campanhas/${esc(c.id)}">
      <div class="thumb ${toneOf(c)}">${icon(c.type === 'permuta' ? 'gift' : 'megaphone', 34)}</div>
      <div class="bd"><div class="row-between" style="flex-wrap:wrap;gap:6px">${typeTag(c)}${j ? '<span class="tag leaf">' + icon('check', 12) + ' Você participa</span>' : ended ? '<span class="tag">Encerrada</span>' : draft ? '<span class="tag">Em breve</span>' : joinTag(c)}</div>
      <h4>${esc(c.title)}</h4>
      <div class="small muted">${esc(c.period)} · ${esc(c.hashtag || '')}</div>
      <div class="ft"><span>${rate}</span><span>${Number(c.discount) || 0}% para o cliente</span></div></div></article>`;
  };

  // ------------------------------------------------------------ início
  route('/app', Object.assign({ title: 'Início' }, C), () => {
    const me = S().me; const lv = level(lifetime()); const mo = month(); const comp = completion(me); const mi = marInfo(mo);
    const o = ob(); const open = camps().filter((c) => c.status === 'ativa' && joinMode(c) !== 'convite');
    const nCamp = joined().filter((id) => campCoupon(id)).length; const nPosts = myPosts().length; const nPostsOk = myPosts().filter((x) => x.status === 'validado').length;
    const pos = myPos(); const posUf = myPos(me.uf);
    const miss = [[me.name, 'nome'], [me.email, 'e-mail'], [me.phone, 'telefone'], [me.doc, 'CPF'], [me.city, 'cidade'], [me.niches && me.niches.length, 'nichos'], [me.ig || me.tiktok, 'rede social'], [me.pix, 'chave Pix'], [me.payType, 'modalidade de pagamento'], [me.address, 'endereço para envio de kits']].filter((x) => !x[0]).map((x) => x[1]);
    const steps = [
      { done: !!o.video, ic: 'play', t: 'Assistir ao vídeo de boas-vindas', d: '2 minutos: como o cupom funciona e o que pode divulgar.', btn: '<button class="btn btn-soft btn-sm" data-go="/app/academia">Assistir</button>' },
      { done: comp >= 100, ic: 'user', t: 'Completar o perfil', d: comp >= 100 ? 'Perfil completo.' : 'Seu perfil está ' + comp + '% completo. ' + (miss.length ? 'Falta: ' + miss.join(', ') + '.' : ''), btn: '<button class="btn btn-soft btn-sm" data-go="/app/perfil">Completar</button>' },
      { done: !!o.firstPost, ic: 'video', t: 'Publicar o primeiro conteúdo com o cupom', d: 'Reels, Stories ou TikTok, com #publi e o cupom visível.', btn: '<button class="btn btn-soft btn-sm" data-act="ob-post">Já publiquei</button>' },
      { done: !!o.firstSale || mo.n > 0, ic: 'cart', t: 'Fazer a primeira venda pelo cupom', d: 'Contamos sozinhos: cada pedido com o seu cupom aparece em Vendas.', btn: '<button class="btn btn-soft btn-sm" data-go="/app/vendas">Ver vendas</button>' },
    ];
    const nd = steps.filter((s) => s.done).length;
    on('copy-coupon', () => copy(me.coupon, 'Cupom ' + me.coupon + ' copiado'));
    on('ob-post', () => { ob().firstPost = true; save(); render(); toast('Ótimo! A Nissei confere o post pela hashtag e pela marcação.', 'video'); });
    return `<div class="page">
      <section class="welcome">
        <div style="position:relative;z-index:1"><h1>Olá, ${esc(me.first || me.name)}!</h1><p>${mi.paid ? 'A comissão de março foi paga em ' + mi.when + '. Cada pedido feito com o seu cupom vira comissão.' : mi.wait ? 'Comissão de março aprovada, aguardando aprovação da nota fiscal. O pagamento sai logo depois.' : mi.acc ? 'A comissão de março ficou acumulada para abril. Cada pedido feito com o seu cupom vira comissão.' : 'Março está em apuração. Cada pedido feito com o seu cupom vira comissão.'}</p>
          <div class="meta"><div><b>${brl(mi.comm)}</b><span>${mi.paid ? 'comissão de março, paga em ' + mi.when : mi.wait ? 'comissão de março, aguardando NF' : mi.acc ? 'comissão de março, acumulada' : 'comissão estimada em março'}</span></div><div><b>${lv.name}</b><span>${lv.next ? 'faltam ' + brl0(lv.toNext) + ' para ' + lv.next : 'nível máximo'}</span></div><div><b>${pos ? '#' + pos : '-'}</b><span>no ranking do Brasil</span></div></div></div>
        <button class="btn btn-leaf" data-go="/app/campanhas" style="position:relative;z-index:1">${icon('megaphone', 16)} Ver campanhas</button>
      </section>
      <div class="kpis" style="margin-top:20px">
        ${kpi('Vendas pelo cupom', brl0(mo.sales), 'em março, sem cancelados', 'cart')}
        ${kpi('Pedidos', fmt(mo.n), mo.canc ? mo.canc + ' cancelado' + (mo.canc > 1 ? 's' : '') : 'nenhum cancelado', 'package')}
        ${mi.closed ? kpi(mi.paid ? 'Comissão paga' : mi.wait ? 'Aguardando nota fiscal' : 'Comissão acumulada', brl(mi.comm), mi.paid ? 'paga em ' + mi.when + ' via Pix' : mi.wait ? 'aprovada, falta aprovar a nota' : 'acumulada para abril', 'wallet') : kpi('Comissão estimada', brl(mo.comm), brl(mo.ok) + ' liberada · ' + brl(mo.pend) + ' no prazo de devolução', 'wallet')}
        ${kpi('Posição no ranking', pos ? '#' + pos : '-', posUf ? '#' + posUf + ' em ' + esc(VC.UF[me.uf] ? VC.UF[me.uf].n : me.uf) : '', 'trophy')}
      </div>
      <div class="cols">
        <div class="stack">
          <div class="card" data-tour="cr-onboarding"><div class="card-h"><h3>${icon('target', 17)} Primeiros passos</h3><span class="small strong">${nd} de ${steps.length}</span></div>
            <div class="card-b"><div class="progress" style="margin-bottom:6px"><i style="width:${nd / steps.length * 100}%"></i></div>
            ${nd === steps.length ? '<div class="notice leaf" style="margin:10px 0">' + icon('award', 18) + '<div>Tudo pronto! Agora é divulgar o cupom e acompanhar as comissões.</div></div>' : ''}
            ${steps.map((s) => `<div class="cr-step ${s.done ? 'done' : ''}"><span class="ck">${s.done ? icon('check', 16) : icon(s.ic, 15)}</span><div><b>${s.t}</b><div class="small muted">${s.d}</div></div>${s.done ? '<span class="tag leaf">Feito</span>' : s.btn}</div>`).join('')}</div></div>
          <div><div class="row-between" style="margin-bottom:12px"><h3 style="font-size:17px">Campanhas abertas</h3><a class="link small" data-go="/app/campanhas">Ver todas ${icon('right', 14)}</a></div>
            ${open.length ? '<div class="content-grid">' + open.slice(0, 3).map(campCard).join('') + '</div>' : '<div class="card empty">' + icon('megaphone', 28) + '<p>Nenhuma campanha aberta agora. Avisamos você por WhatsApp quando abrir.</p></div>'}</div>
        </div>
        <div class="stack">
          <div class="card card-pad" data-tour="cr-coupon"><b class="row">${icon('tag', 17)} Seu cupom permanente</b><p class="small muted" style="margin:6px 0 12px">Vale fora das campanhas e gera comissão para você.${nCamp ? ' Você também tem <b>' + nCamp + '</b> cupom' + (nCamp > 1 ? 's' : '') + ' de campanha.' : ''}</p>
            <div class="coupon">${esc(me.coupon)}</div>
            <div class="small muted" style="margin-top:10px">${icon('video', 13)} ${nPosts} conteúdo${nPosts === 1 ? '' : 's'} registrado${nPosts === 1 ? '' : 's'} nas campanhas${nPostsOk ? ' · ' + nPostsOk + ' validado' + (nPostsOk > 1 ? 's' : '') : ''}</div>
            <div class="row" style="margin-top:14px;flex-wrap:wrap"><button class="btn btn-primary btn-sm" data-act="copy-coupon">${icon('copy', 15)} Copiar cupom</button><button class="btn btn-ghost btn-sm" data-go="/app/cupom">Kit de divulgação</button></div></div>
          <div class="card card-pad"><div class="row-between"><b class="row">${icon('award', 17)} Nível ${lv.name}</b>${lv.bonus ? '<span class="tag sun">+' + lv.bonus + ' p.p.</span>' : '<span class="tag">sem bônus</span>'}</div>
            <div class="progress sun" style="margin:12px 0 8px"><i style="width:${lv.pct}%"></i></div>
            <p class="small muted">${lv.next ? 'Faltam <b>' + brl0(lv.toNext) + '</b> em vendas acumuladas para o nível ' + lv.next + '.' : 'Você chegou ao nível máximo.'} O bônus entra em todas as suas comissões.</p>
            <a class="link small" data-go="/app/ranking" style="display:inline-block;margin-top:8px">Ver níveis e prêmios</a></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ campanhas (lista)
  route('/app/campanhas', Object.assign({ title: 'Campanhas' }, C), (p, q) => {
    const f = ['comissao', 'permuta', 'ambos', 'abertas', 'minhas'].includes(q.f) ? q.f : ''; const term = (q.q || '').trim().toLowerCase();
    const filters = [['', 'Todas'], ['comissao', 'Comissão'], ['permuta', 'Permuta'], ['ambos', 'Comissão + produto'], ['abertas', 'Abertas'], ['minhas', 'Minhas']];
    const url = (v) => '/app/campanhas?' + (v ? 'f=' + v : '') + (v && term ? '&' : '') + (term ? 'q=' + encodeURIComponent(q.q) : '');
    const list = camps().filter((c) => c.status !== 'rascunho').filter((c) => {
      if (term && (c.title + ' ' + (c.brief || '') + ' ' + (c.hashtag || '') + ' ' + (c.products || []).join(' ')).toLowerCase().indexOf(term) < 0) return false;
      if (f === 'abertas') return c.status === 'ativa' && joinMode(c) !== 'convite';
      if (f === 'minhas') return isJoined(c.id);
      if (f) return c.type === f;
      return true;
    }).sort((a, b) => (a.status === 'ativa' ? 0 : 1) - (b.status === 'ativa' ? 0 : 1));
    return `<div class="page">${pageH('Campanhas', 'Escolha a campanha, entre e divulgue com o seu cupom. Em campanhas de comissão, você escolhe o produto e a Nissei não precisa aprovar nada.')}
      <div class="chips" style="margin-bottom:${term ? 10 : 18}px">${filters.map(([v, l]) => `<span class="chip ${f === v ? 'on' : ''}" data-go="${esc(url(v))}">${l}</span>`).join('')}</div>
      ${term ? `<div class="small muted" style="margin-bottom:16px">Resultados para “${esc(q.q)}” · <a class="link" data-go="${f ? '/app/campanhas?f=' + esc(f) : '/app/campanhas'}">limpar busca</a></div>` : ''}
      ${list.length ? '<div class="content-grid">' + list.map(campCard).join('') + '</div>' : '<div class="card empty">' + icon('megaphone', 28) + '<p>Nenhuma campanha encontrada com esse filtro.</p><button class="btn btn-soft btn-sm" style="margin-top:10px" data-go="/app/campanhas">Ver todas</button></div>'}</div>`;
  });

  // ------------------------------------------------------------ conteúdos registrados
  const POST_ST = { registrado: ['Registrado', 'sun'], validado: ['Validado', 'leaf'], recusado: ['Recusado', 'coral'] };
  const postsCard = (c, posts) => {
    const safe = (u) => /^https?:\/\//i.test(u || '');
    const rows = posts.map((x) => { const t = POST_ST[x.status] || POST_ST.registrado; return `<tr><td>${esc(x.net)}</td><td>${esc(x.format)}</td><td>${esc(x.date)}</td><td><span class="tag ${t[1]}">${t[0]}</span>${x.status === 'recusado' && x.note ? '<div class="small" style="color:var(--coral);margin-top:3px">' + esc(x.note) + '</div>' : ''}</td><td>${safe(x.url) ? '<a class="link" href="' + esc(x.url) + '" target="_blank" rel="noopener noreferrer">Abrir</a>' : '-'}</td></tr>`; }).join('');
    return `<div class="card"><div class="card-h"><h3>${icon('video', 17)} Meus conteúdos nesta campanha</h3><span class="small muted">${posts.length} registrado${posts.length === 1 ? '' : 's'}</span></div>
      ${posts.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Rede</th><th>Formato</th><th>Data</th><th>Status</th><th>Link</th></tr></thead><tbody>${rows}</tbody></table></div>` : '<div class="card-b muted small">Você ainda não registrou nenhum link nesta campanha.</div>'}
      <div class="card-b stack"><div class="notice">${icon('info', 18)}<div class="small">A Nissei acompanha seus conteúdos. Posts sem #publi são sinalizados e podem ser recusados.</div></div>
        <b>Adicionar link</b>
        <div class="field"><label>Link do conteúdo</label><input class="input" id="cp-url" placeholder="https://www.instagram.com/reel/..." inputmode="url"></div>
        <div class="grid2"><div class="field"><label>Rede</label><select class="input" id="cp-net"><option>Instagram</option><option>TikTok</option><option>YouTube</option></select></div>
        <div class="field"><label>Formato</label><select class="input" id="cp-fmt"><option>Reels</option><option>Stories</option><option>Vídeo</option><option>Post</option></select></div></div>
        <div><button class="btn btn-primary btn-sm" data-act="add-post">${icon('link', 14)} Adicionar link</button></div></div></div>`;
  };

  // ------------------------------------------------------------ campanha (detalhe)
  route('/app/campanhas/:id', Object.assign({ title: 'Campanha' }, C), (p) => {
    const c = App.campaign(p.id);
    if (!c) return `<div class="page">${pageH('Campanha não encontrada', 'Ela pode ter sido removida.', '<button class="btn btn-primary" data-go="/app/campanhas">Ver campanhas</button>')}</div>`;
    const me = S().me; const j = isJoined(c.id); const b = bonus();
    const ended = c.status === 'encerrada'; const draft = c.status === 'rascunho'; const mode = joinMode(c); const invite = mode === 'convite'; const aprov = mode === 'aprovacao';
    if (j && !ended && !draft) ensureCoupon(c);
    const req = joinReqs()[c.id] || ''; const myCode = campCoupon(c.id);
    const posts = myPosts().filter((x) => x.campaign === c.id);
    const cats = (c.cats || []).filter((id) => (S().categories || []).some((x) => x.id === id));
    const prods = (c.products || []).map((name, i) => { const cat = cats.length ? cats[i % cats.length] : null; const pr = price(name); return { name, cat, pr, comm: cat ? pr * (rateOf(cat) + b) / 100 : 0 }; });
    bindInvite();
    on('join', () => {
      if (isJoined(c.id) || ended || draft || joinMode(c) !== 'auto') return;
      const code = enterCampaign(c);
      App.notify({ icon: 'megaphone', tone: 'teal', title: 'Você entrou em ' + c.title, text: 'Cupom ' + code + ' e briefing enviados no WhatsApp', go: '/app/campanhas/' + c.id });
      save(); render(); toast('Você entrou! Seu cupom ' + code + ' foi criado e enviado no WhatsApp, junto com o briefing.', 'whatsapp');
    });
    on('req-join', () => {
      if (isJoined(c.id) || ended || draft || joinMode(c) !== 'aprovacao' || joinReqs()[c.id] === 'pendente') return;
      clearDecision(c); joinReqs()[c.id] = 'pendente'; save(); render();
      toast('Pedido enviado. A Nissei responde em até 48 h e avisamos você por WhatsApp.', 'clock');
    });
    on('sim-approve', () => {
      if (isJoined(c.id) || joinReqs()[c.id] !== 'pendente') return;
      joinReqs()[c.id] = 'aprovado'; const code = enterCampaign(c);
      App.notify({ icon: 'checkCircle', tone: 'leaf', title: 'Participação aprovada: ' + c.title, text: 'Seu cupom ' + code + ' já está ativo', go: '/app/campanhas/' + c.id });
      save(); render(); toast('Aprovado pela Nissei. Seu cupom ' + code + ' foi criado e enviado no WhatsApp.', 'whatsapp');
    });
    on('req-again', () => { delete joinReqs()[c.id]; save(); render(); });
    on('leave', () => { S().joined = joined().filter((x) => x !== c.id); c.participants = Math.max(0, (Number(c.participants) || 0) - 1); delete joinReqs()[c.id]; save(); render(); toast('Você saiu da campanha. Pode entrar de novo quando quiser.', 'info'); });
    on('copy-coupon', () => copy(me.coupon, 'Cupom ' + me.coupon + ' copiado'));
    on('copy-camp-coupon', () => copy(myCode, 'Cupom ' + myCode + ' copiado'));
    on('add-post', () => {
      const u = document.getElementById('cp-url'); const nt = document.getElementById('cp-net'); const fm = document.getElementById('cp-fmt');
      const url = u ? u.value.trim() : '';
      let ok = /^https?:\/\/[^\s/$.?#][^\s]*\.[^\s]{2,}$/i.test(url);
      if (ok) { try { const pr = new URL(url).protocol; ok = pr === 'http:' || pr === 'https:'; } catch (e) { ok = false; } }
      if (!ok) { if (u) u.classList.add('err'); toast('Cole um link válido, começando com http:// ou https://', 'alert'); return; }
      myPosts().push({ id: 'p' + Date.now().toString(36), campaign: c.id, url, net: nt ? nt.value : 'Instagram', format: fm ? fm.value : 'Reels', date: '13/03', status: 'registrado' });
      save(); render(); toast('Link registrado. A Nissei confere o conteúdo em breve.', 'link');
    });
    on('copy-tag', () => copy(c.hashtag || '', 'Hashtag copiada'));
    const cta = ended ? '<button class="btn btn-ghost btn-block" disabled>Campanha encerrada</button>'
      : draft ? '<button class="btn btn-ghost btn-block" disabled>Abre em breve</button>'
      : j ? '<span class="tag leaf" style="align-self:flex-start">' + icon('checkCircle', 13) + ' Você participa</span>' + (req === 'aprovado' ? '<span class="small muted">Participação aprovada pela Nissei.</span>' : '')
      : invite ? `<button class="btn btn-primary btn-block" data-act="invite" data-id="${esc(c.id)}" data-tour="cr-campaign-join">${icon('gift', 16)} Aceitar convite</button>`
      : aprov && req === 'pendente' ? `<div class="notice" data-tour="cr-campaign-join">${icon('clock', 18)}<div><b>Aguardando aprovação da Nissei</b><div class="small" style="margin-top:4px">Seu pedido foi enviado. A equipe analisa o seu perfil e responde em até 48 h. Quando aprovar, o seu cupom desta campanha é criado e você recebe o aviso no WhatsApp.</div><div style="margin-top:8px"><button class="link small" data-act="sim-approve">Simular aprovação da Nissei (demonstração)</button></div></div></div>`
      : aprov && req === 'recusado' ? `<div class="notice coral" data-tour="cr-campaign-join">${icon('alert', 18)}<div><b>Pedido não aprovado desta vez</b><div class="small" style="margin-top:4px">A Nissei prioriza perfis alinhados ao tema da campanha. Você pode participar das campanhas de entrada direta e pedir de novo depois.</div><div style="margin-top:8px"><button class="btn btn-ghost btn-sm" data-act="req-again">Pedir novamente</button></div></div></div>`
      : aprov ? `<button class="btn btn-primary btn-block" data-act="req-join" data-tour="cr-campaign-join">${icon('userCheck', 16)} Solicitar participação</button><div class="small muted">A Nissei analisa o seu perfil antes de liberar o cupom desta campanha.</div>`
      : `<button class="btn btn-primary btn-block" data-act="join" data-tour="cr-campaign-join">${icon('check', 16)} Participar</button>`;
    return `<div class="page">${pageH(esc(c.title), esc(c.period) + (c.ends ? ' · termina em ' + esc(c.ends) : ''), '<div class="row" style="gap:6px;flex-wrap:wrap">' + typeTag(c) + joinTag(c) + '</div>','<a data-go="/app/campanhas">Campanhas</a>' + icon('right', 12))}
      ${invite && !j && !ended ? `<div class="notice" style="margin-bottom:18px;background:var(--violet-100);color:#4a3aa6">${icon('gift', 20)}<div><b>Você foi convidada.</b> Esta campanha é só por convite. Confirme o endereço e escolha a data de entrega para receber o kit.</div></div>` : ''}
      <div class="cols">
        <div class="stack">
          <div class="card"><div class="card-h"><h3>${icon('file', 17)} Briefing</h3></div><div class="card-b"><p>${esc(c.brief || 'O briefing completo chega no seu WhatsApp ao entrar.')}</p>
            ${c.kit ? '<div class="notice leaf" style="margin-top:14px">' + icon('gift', 18) + '<div><b>Kit:</b> ' + esc(c.kit) + '</div></div>' : ''}</div></div>
          ${c.type === 'permuta' ? '' : `<div class="card"><div class="card-h"><h3>${icon('percent', 17)} Comissão por categoria</h3><span class="small muted">taxa da categoria + bônus do nível ${esc(level(lifetime()).name)}</span></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Categoria</th><th>Taxa base</th><th>Seu bônus</th><th>Você ganha</th></tr></thead><tbody>
            ${cats.length ? cats.map((id) => `<tr><td><b>${esc(catName(id))}</b></td><td>${rateOf(id)}%</td><td>+${b} p.p.</td><td><b class="money" style="color:var(--leaf)">${rateOf(id) + b}%</b></td></tr>`).join('') : '<tr><td colspan="4" class="muted">Categorias a definir.</td></tr>'}
            </tbody></table></div></div>`}
          ${prods.length ? `<div class="card"><div class="card-h"><h3>${icon('package', 17)} Produtos sugeridos</h3><span class="small muted">preço de referência</span></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Produto</th><th>Categoria</th><th>Preço</th><th>${c.type === 'permuta' ? 'Entrega' : 'Comissão por venda'}</th></tr></thead><tbody>
            ${prods.map((x) => `<tr><td><b>${esc(x.name)}</b></td><td>${x.cat ? esc(catName(x.cat)) : '-'}</td><td class="money">${brl(x.pr)}</td><td class="money">${c.type === 'permuta' ? '<span class="tag violet">Kit sem custo</span>' : '<b>' + brl(x.comm) + '</b>'}</td></tr>`).join('')}
            </tbody></table></div><div class="card-b small muted">Valores de comissão são estimativas por unidade. Você pode divulgar qualquer produto das categorias elegíveis.</div></div>` : ''}
          ${j ? postsCard(c, posts) : ''}
          <div class="card"><div class="card-h"><h3>${icon('shield', 17)} Regras da campanha</h3></div><div class="card-b"><ul class="rules">
            <li>Sinalize toda publicação com <b>#publi</b> e deixe o cupom visível.</li>
            <li><b>Medicamentos ficam fora do programa.</b> Não cite nem indique remédios, nem prometa resultados de saúde.</li>
            <li>Use a hashtag <b>${esc(c.hashtag || '')}</b> para a Nissei encontrar o seu conteúdo.</li>
            <li>Conteúdo com informação enganosa pode ser removido e o cupom, desativado.</li></ul></div></div>
        </div>
        <div class="stack">
          <div class="card card-pad stack-sm">
            <div class="kv" style="grid-template-columns:120px 1fr"><dt>Desconto</dt><dd>${Number(c.discount) || 0}% para o seu seguidor</dd><dt>Hashtag</dt><dd>${esc(c.hashtag || '-')} <button class="link small" data-act="copy-tag">copiar</button></dd><dt>Período</dt><dd>${esc(c.period)}</dd><dt>Participantes</dt><dd>${fmt(Number(c.participants) || 0)}</dd><dt>Seu ganho</dt><dd>${c.type === 'permuta' ? 'Kit sem custo' : 'até ' + (maxRate(c) + b) + '% por venda'}</dd></div>
            ${cta}
            ${j ? `<div class="notice leaf">${icon('tag', 18)}<div>Seu cupom nesta campanha: <b>${esc(myCode || me.coupon)}</b><div class="small muted" style="margin-top:4px">O cupom permanente ${esc(me.coupon)} continua valendo fora da campanha.</div><div style="margin-top:8px"><button class="btn btn-soft btn-sm" data-act="copy-camp-coupon">${icon('copy', 14)} Copiar</button></div></div></div>
              ${c.type !== 'comissao' ? '<button class="btn btn-ghost btn-sm" data-go="/app/entregas">' + icon('video', 15) + ' Ver minhas entregas</button>' : ''}
              ${!ended && !invite ? '<button class="link small" data-act="leave" style="align-self:flex-start">Sair da campanha</button>' : ''}` : ''}
          </div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ cupom
  const qrSvg = (text) => {
    const n = 25; let h = hashOf(text); const cells = [];
    const finder = (x, y) => (x < 8 && y < 8) || (x >= n - 8 && y < 8) || (x < 8 && y >= n - 8);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let on_ = false;
      if (finder(x, y)) {
        const ox = x < 8 ? x : x - (n - 8); const oy = y < 8 ? y : y - (n - 8);
        on_ = ox < 7 && oy < 7 && (ox === 0 || ox === 6 || oy === 0 || oy === 6 || (ox >= 2 && ox <= 4 && oy >= 2 && oy <= 4));
      } else { h = (h * 1103515245 + 12345) >>> 0; on_ = (h >> 16) % 2 === 0; }
      if (on_) cells.push('<rect x="' + x + '" y="' + y + '" width="1" height="1"/>');
    }
    return '<svg viewBox="0 0 ' + n + ' ' + n + '" width="150" height="150" shape-rendering="crispEdges" fill="#022a43" role="img" aria-label="QR code do cupom">' + cells.join('') + '</svg>';
  };

  route('/app/cupom', Object.assign({ title: 'Meu cupom' }, C), () => {
    const me = S().me; const d = myDiscount();
    const myCampsAll = camps().filter((c) => isJoined(c.id));
    const myCamps = myCampsAll.filter((c) => c.status !== 'encerrada');
    const tags = myCamps.map((c) => c.hashtag).filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).slice(0, 2).join(' ');
    const caps = [
      'Minha rotina de cuidados com produtos que eu uso de verdade.\nUse o cupom ' + me.coupon + ' e ganhe ' + d + '% de desconto na Nissei.\n#publi ' + tags,
      'Pedido que chegou aqui e já virou favorito.\nQuer o mesmo? Cupom ' + me.coupon + ' com ' + d + '% de desconto no site da Nissei.\n#publi ' + tags,
      'Salva esse post: três achados da Nissei para a sua rotina.\nCom o cupom ' + me.coupon + ' você economiza ' + d + '%.\n#publi ' + tags,
    ];
    const arts = [['teal', 'Stories: use meu cupom'], ['sun', 'Feed: ' + d + '% de desconto'], ['coral', 'Reels: capa com cupom'], ['leaf', 'TikTok: fim de vídeo']];
    on('copy-coupon', () => copy(me.coupon, 'Cupom ' + me.coupon + ' copiado'));
    on('copy-code', (el) => copy(el.dataset.text, 'Cupom ' + el.dataset.text + ' copiado'));
    const myRows = myCamps.map((c) => ({ c, code: campCoupon(c.id) || ensureCoupon(c) }));
    const endedRows = myCampsAll.filter((c) => c.status === 'encerrada' && campCoupon(c.id)).map((c) => ({ c, code: campCoupon(c.id) }));
    on('copy-cap', (el) => copy(el.dataset.text, 'Legenda copiada'));
    on('dl-art', (el) => toast('Arte "' + el.dataset.name + '" baixada em alta resolução (no sistema real, com o seu cupom já aplicado).', 'download'));
    on('deep-soon', () => toast('O link parametrizado entra na Fase 3. Por enquanto, divulgue o cupom.', 'info'));
    return `<div class="page">${pageH('Meu cupom', 'Seu código individual. Toda compra com ele conta para a sua comissão.')}
      <div class="cols">
        <div class="stack">
          <div class="card card-pad" data-tour="cr-coupon" style="text-align:center;padding:30px 20px">
            <div class="small muted strong" style="letter-spacing:.08em">SEU CUPOM</div>
            <div class="coupon" style="font-size:38px;padding:16px 28px;margin:14px 0">${esc(me.coupon)}</div>
            <p class="muted">${d}% de desconto para quem comprar. Você ganha a comissão da categoria mais o bônus do seu nível.</p>
            <div class="row" style="justify-content:center;margin-top:16px;flex-wrap:wrap"><button class="btn btn-primary" data-act="copy-coupon">${icon('copy', 16)} Copiar cupom</button>
              <button class="btn btn-ghost" disabled title="Fase 3">${icon('link', 16)} Link parametrizado ${App.phase(3)}</button></div>
            <p class="small muted" style="margin-top:10px">O link com o cupom já aplicado entra na Fase 3. <button class="link" data-act="deep-soon">Saiba mais</button></p></div>
          <div class="card"><div class="card-h"><h3>${icon('tag', 17)} Meus cupons</h3><span class="small muted">${1 + myRows.length} ativo${myRows.length ? 's' : ''}</span></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Cupom</th><th>Onde vale</th><th>Desconto</th><th>Período</th><th></th></tr></thead><tbody>
            <tr><td><b class="money">${esc(me.coupon)}</b></td><td class="small">Cupom permanente: vale fora das campanhas</td><td>${d}%</td><td class="small">sempre ativo</td><td><button class="btn btn-soft btn-sm" data-act="copy-code" data-text="${esc(me.coupon)}">${icon('copy', 14)} Copiar</button></td></tr>
            ${myRows.map(({ c, code }) => `<tr><td><b class="money">${esc(code)}</b></td><td class="small">${esc(c.title)}</td><td>${Number(c.discount) || 0}%</td><td class="small">${esc(c.period)}</td><td><button class="btn btn-soft btn-sm" data-act="copy-code" data-text="${esc(code)}">${icon('copy', 14)} Copiar</button></td></tr>`).join('')}
            ${endedRows.map(({ c, code }) => `<tr style="opacity:.6"><td><b class="money">${esc(code)}</b></td><td class="small">${esc(c.title)}</td><td>${Number(c.discount) || 0}%</td><td class="small">${esc(c.period)}</td><td><span class="tag">Encerrada</span></td></tr>`).join('')}
            </tbody></table></div>
            ${myRows.length ? '' : '<div class="card-b small muted">Entre em uma campanha para ganhar um cupom exclusivo dela.</div>'}</div>
          <div class="card"><div class="card-h"><h3>${icon('copy', 17)} Kit de divulgação</h3></div><div class="card-b stack">
            <div class="cr-art-grid">${arts.map(([t, l]) => `<div><div class="cr-art ${t}"><b>${esc(l)}</b><span class="cp">${esc(me.coupon)}</span></div><button class="btn btn-ghost btn-sm btn-block" style="margin-top:8px" data-act="dl-art" data-name="${esc(l)}">${icon('download', 14)} Baixar arte</button></div>`).join('')}</div>
            <div class="stack-sm"><b>Legendas prontas</b>${caps.map((t, i) => `<div class="cr-cap"><p>${esc(t)}</p><button class="btn btn-soft btn-sm" data-act="copy-cap" data-text="${esc(t)}">${icon('copy', 14)} Copiar</button></div>`).join('')}</div>
          </div></div>
        </div>
        <div class="stack">
          <div class="card card-pad" style="text-align:center"><b class="row" style="justify-content:center">${icon('qr', 17)} QR do cupom</b><div class="cr-qr" style="margin:12px 0">${qrSvg(me.coupon)}</div><p class="small muted">Mostre no Stories ou no vídeo. No sistema real, o QR abre a loja com o cupom aplicado.</p></div>
          <div class="card card-pad"><b class="row">${icon('info', 17)} Regras do desconto</b><ul class="rules small">
            <li>Desconto de ${d}% para o cliente${myCamps.length > 1 ? ' (o maior entre as suas campanhas)' : ''}.</li>
            <li>Vale nas categorias elegíveis de cada campanha.</li>
            <li><b>Não vale para medicamentos.</b></li>
            <li>Não acumula com outros cupons.</li>
            <li>Pedidos com devolução em até 7 dias não geram comissão.</li></ul></div>
          <div class="card card-pad"><b>Por campanha</b><div class="stack-sm small" style="margin-top:10px">${myCamps.length ? myCamps.map((c) => `<div class="row-between"><span>${esc(c.title)}</span><span class="tag teal">${Number(c.discount) || 0}%</span></div>`).join('') : '<span class="muted">Entre em uma campanha para usar o cupom nela.</span>'}</div></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ vendas e comissões
  route('/app/vendas', Object.assign({ title: 'Vendas e comissões' }, C), (p, q) => {
    const me = S().me; const b = bonus(); const mo = month(); const lv = level(lifetime()); const mi = marInfo(mo);
    const st = ['pendente', 'aprovada', 'cancelada'].includes(q.st) ? q.st : '';
    const campIds = ordersList().map((o) => o.campaign || '-').filter((v, i, a) => a.indexOf(v) === i);
    const cfRaw = q.camp === 'fora' ? '-' : q.camp;
    const cf = campIds.includes(cfRaw) ? cfRaw : '';
    const rows = ordersList().filter((o) => (!st || o.st === st) && (!cf || (o.campaign || '-') === cf));
    const urlV = (s2, c2) => '/app/vendas' + (s2 || c2 ? '?' + [s2 ? 'st=' + s2 : '', c2 ? 'camp=' + encodeURIComponent(c2) : ''].filter(Boolean).join('&') : '');
    const campLbl = (id) => { if (id === '-') return 'Fora de campanha'; const k = App.campaign(id); return k ? k.title : id; };
    const sample = ordersList().find((o) => o.st !== 'cancelada');
    const rows2 = statuses().map((s) => s.status === 'em apuração' ? Object.assign({}, s, { orders: mo.n, sales: mo.sales, comm: mo.comm }) : s);
    const cur = rows2.find((s) => s.status === 'em apuração');
    const stTag = (s) => s === 'aprovada' ? '<span class="tag leaf">Aprovada</span>' : s === 'cancelada' ? '<span class="tag coral">Cancelada</span>' : '<span class="tag sun">' + icon('clock', 12) + ' Pendente</span>';
    on('edit-pix', () => go('/app/perfil?tab=recebimento'));
    const fiscal = statuses().map((s) => { const m = s.m; const closing = /^Mar/.test(m); const cur2 = closing ? marInfo(mo) : null; const val = closing ? cur2.comm : (Number(s.comm) || 0) + (Number(s.bonus) || 0); const rec = invoices()[m] || { status: closing ? 'pendente' : 'dispensada' }; return { m, val, rec, closing }; });
    on('nf-open', (el) => {
      const f = fiscal.find((x) => x.m === el.dataset.m); if (!f) return;
      if (f.closing && !mi.closed) { toast('A nota de março só pode ser enviada depois do fechamento (01/04).', 'info'); return; }
      modal(modalH('Enviar nota fiscal', esc(f.m)) + `<div class="modal-b stack">
        <div class="field"><label>Arquivo da nota (PDF ou XML)</label><input class="input" type="file" id="nf-file" accept=".pdf,.xml,application/pdf,text/xml"></div>
        <div class="grid2"><div class="field"><label>Número da nota</label><input class="input" id="nf-num" inputmode="numeric" placeholder="Ex.: 1042"></div>
        <div class="field"><label>Valor (R$)</label><input class="input" id="nf-val" value="${esc(f.val.toFixed(2).replace('.', ','))}"></div></div>
        <div class="notice">${icon('info', 18)}<div class="small">Emita no CNPJ do MEI ou da empresa, com a descrição do serviço: <b>divulgação de produtos Nissei (marketing de influência)</b>. O valor deve ser o da comissão do mês. O pagamento acontece só depois da aprovação da nota.</div></div></div>
        <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="nf-send" data-m="${esc(f.m)}">${icon('upload', 15)} Enviar nota</button></div>`);
    });
    on('nf-send', (el) => {
      if (/^Mar/.test(el.dataset.m) && !mi.closed) return;
      const fi = document.getElementById('nf-file'); const nu = document.getElementById('nf-num'); const va = document.getElementById('nf-val');
      const file = fi && fi.files && fi.files[0]; let bad = false;
      if (!file) { if (fi) fi.classList.add('err'); bad = true; } else fi.classList.remove('err');
      if (!nu || !nu.value.trim()) { if (nu) nu.classList.add('err'); bad = true; } else nu.classList.remove('err');
      if (bad) { toast('Escolha o arquivo e informe o número da nota', 'alert'); return; }
      invoices()[el.dataset.m] = { status: 'enviada', file: file.name, number: nu.value.trim(), value: va ? va.value.trim() : '' };
      App.notify({ icon: 'file', tone: 'teal', title: 'Nota fiscal enviada: ' + el.dataset.m, text: 'A Nissei analisa e libera o pagamento', go: '/app/vendas' });
      save(); closeModal(); render(); toast('Nota fiscal enviada. A Nissei confere e libera o pagamento.', 'upload');
    });
    const INV_ST = { pendente: ['Pendente', 'sun'], enviada: ['Enviada, em análise', 'teal'], aprovada: ['Aprovada', 'leaf'], recusada: ['Recusada', 'coral'], dispensada: ['Dispensada', ''] };
    const fiscalCard = `<div class="card"><div class="card-h"><h3>${icon('file', 17)} Documento fiscal</h3></div><div class="card-b stack">
      ${fiscal.map((f) => { const r = f.rec; const t = INV_ST[r.status] || INV_ST.pendente;
        if (!isMei()) return `<div class="row-between" style="flex-wrap:wrap;gap:8px"><div><b>${esc(f.m)}</b><div class="small muted">RPA emitido pela Nissei, nada a enviar.</div></div><span class="tag leaf">${icon('checkCircle', 12)} Sem pendência</span></div>`;
        if (f.closing && !mi.closed) return `<div class="row-between" style="flex-wrap:wrap;gap:8px"><div><b>${esc(f.m)}</b> <span class="tag">Aguardando fechamento (01/04)</span><div class="small muted">A nota fica disponível para envio depois do fechamento do mês.</div></div></div>`;
        return `<div class="row-between" style="flex-wrap:wrap;gap:8px"><div><b>${esc(f.m)}</b> <span class="tag ${t[1]}">${t[0]}</span><div class="small muted">Comissão do mês: ${brl(f.val)}${r.file ? ' · arquivo ' + esc(r.file) : ''}${r.note ? ' · ' + esc(r.note) : ''}</div></div>${r.status === 'pendente' || r.status === 'recusada' ? '<button class="btn btn-primary btn-sm" data-act="nf-open" data-m="' + esc(f.m) + '">' + icon('upload', 14) + ' Enviar nota fiscal</button>' : ''}</div>`; }).join('')}
      ${isMei() ? `<div class="notice">${icon('info', 18)}<div class="small"><b>Como emitir:</b> use o CNPJ do seu MEI ou da empresa, descreva o serviço como divulgação de produtos Nissei e informe o valor da comissão do mês. A Nissei só paga depois de aprovar a nota.</div></div>` : ''}
      <div class="small muted">${isMei() ? 'Prefere receber como pessoa física, com RPA emitido pela Nissei? Mude a modalidade em' : 'Tem MEI e prefere emitir nota fiscal? Troque a modalidade para MEI em'} <a class="link" data-go="/app/perfil?tab=recebimento">Perfil, Recebimento</a>.</div></div></div>`;
    on('export-ext', () => toast('Extrato de março enviado para o seu e-mail em PDF.', 'mail'));
    return `<div class="page">${pageH('Vendas e comissões', 'Tudo que o seu cupom vendeu, calculado a partir dos pedidos do e-commerce da Nissei.', '<button class="btn btn-ghost" data-act="export-ext">' + icon('download', 16) + ' Extrato em PDF</button>')}
      <div class="card card-pad" data-tour="cr-earnings" style="margin-bottom:18px;background:linear-gradient(120deg,var(--teal-900),var(--teal));color:#fff;border:0">
        <div class="row-between" style="flex-wrap:wrap;gap:16px"><div><div class="small" style="color:#cfe0f3">Março/2027 · ${mi.paid ? 'paga em ' + esc(mi.when) : mi.wait ? 'aguardando nota fiscal' : mi.acc ? 'acumulada para abril' : 'em apuração'}</div><div style="font-size:34px;font-weight:800;margin:4px 0" class="money">${brl(mi.comm)}</div><div class="small" style="color:#cfe0f3">${mi.paid ? 'comissão paga em ' + esc(mi.when) + ' via Pix' : mi.wait ? 'Comissão aprovada, aguardando aprovação da nota fiscal' : mi.acc ? 'comissão acumulada para o próximo pagamento' : 'comissão estimada · pagamento previsto ' + esc(cur && cur.paid ? String(cur.paid).replace(/^previsto\s*/, '') : '10/04') + ' via Pix'}</div></div>
          <div class="row" style="gap:26px;flex-wrap:wrap"><div><b style="font-size:20px" class="money">${brl0(mo.sales)}</b><div class="small" style="color:#cfe0f3">vendas pelo cupom</div></div><div><b style="font-size:20px">${fmt(mo.n)}</b><div class="small" style="color:#cfe0f3">pedidos válidos</div></div><div><b style="font-size:20px" class="money">${brl(mo.ok)}</b><div class="small" style="color:#cfe0f3">já liberada</div></div><div><b style="font-size:20px" class="money">${brl(mo.pend)}</b><div class="small" style="color:#cfe0f3">no prazo de devolução</div></div></div></div></div>
      <div class="cols">
        <div class="stack">
          <div class="card" data-tour="cr-statement"><div class="card-h"><h3>${icon('list', 17)} Extrato de pedidos</h3>
            <div class="chips">${[['', 'Todos'], ['pendente', 'Pendentes'], ['aprovada', 'Aprovadas'], ['cancelada', 'Canceladas']].map(([v, l]) => `<span class="chip ${st === v ? 'on' : ''}" data-go="${esc(urlV(v, cf))}">${l}</span>`).join('')}</div></div>
            <div class="card-b" style="padding-bottom:0"><div class="small muted" style="margin-bottom:6px">Campanha</div><div class="chips">${[''].concat(campIds).map((v) => `<span class="chip ${cf === v ? 'on' : ''}" data-go="${esc(urlV(st, v))}">${v ? esc(campLbl(v)) : 'Todas'}</span>`).join('')}</div></div>
            ${rows.length ? `<div class="table-wrap"><table class="t"><thead><tr><th>Pedido</th><th>Data</th><th>Campanha</th><th>Cupom</th><th>Categoria</th><th>Valor</th><th>Taxa</th><th>Comissão</th><th>Status</th></tr></thead><tbody>
            ${rows.map((o) => `<tr><td><b>${esc(o.id)}</b></td><td>${esc(o.date)}</td><td class="small">${o.campaign ? esc(campLbl(o.campaign)) : '<span class="muted">Fora de campanha</span>'}</td><td class="small money">${esc(o.coupon || '-')}</td><td>${esc(catName(o.cat))}</td><td class="money">${brl(o.value)}</td><td>${o.st === 'cancelada' ? '-' : (rateOf(o.cat) + b) + '%'}</td><td class="money"><b>${brl(commOf(o, b))}</b></td><td>${stTag(o.st)}${o.st === 'pendente' ? '<div class="small muted">libera em ' + plus7(o.date) + '</div>' : ''}</td></tr>`).join('')}
            </tbody></table></div>` : '<div class="empty">' + icon('cart', 28) + '<p>Nenhum pedido com esse filtro.</p></div>'}
            <div class="card-b small muted">Pedido pendente aguarda o prazo de devolução de 7 dias. Cancelado ou devolvido não gera comissão.</div></div>
          <div class="card"><div class="card-h"><h3>${icon('calendar', 17)} Histórico mensal</h3></div>
            <div class="table-wrap"><table class="t"><thead><tr><th>Mês</th><th>Pedidos</th><th>Vendas</th><th>Comissão</th><th>Status</th><th>Pagamento</th></tr></thead><tbody>
            ${rows2.length ? rows2.map((s) => `<tr><td><b>${esc(s.m)}</b></td><td>${fmt(s.orders || 0)}</td><td class="money">${brl0(s.sales)}</td><td class="money"><b>${brl(s.comm)}</b>${s.bonus ? '<div class="small muted">+ ' + brl(s.bonus) + ' em bônus</div>' : ''}</td><td><span class="tag ${s.status === 'paga' ? 'leaf' : 'sun'}">${esc(s.status)}</span></td><td class="small">${esc(s.paid || '')}</td></tr>`).join('') : '<tr><td colspan="6" class="muted">Sem fechamentos ainda.</td></tr>'}
            </tbody></table></div></div>
        </div>
        <div class="stack">
          ${fiscalCard}
          <div class="card card-pad"><b class="row">${icon('percent', 17)} Como a comissão é calculada</b>
            <p class="small muted" style="margin:8px 0 12px">Valor do pedido x (taxa da categoria + bônus do seu nível ${esc(lv.name)}${b ? ', +' + b + ' p.p.' : ''}).</p>
            ${sample ? `<div class="notice">${icon('info', 18)}<div class="small">Exemplo, pedido ${esc(sample.id)}: ${brl(sample.value)} em ${esc(catName(sample.cat))}<br>${brl(sample.value)} x (${rateOf(sample.cat)}% + ${b} p.p.) = <b>${brl(commOf(sample, b))}</b></div></div>` : ''}
            <div class="stack-sm small" style="margin-top:12px">${(S().categories || []).map((cat) => `<div class="row-between"><span>${esc(cat.name)}</span>${cat.blocked ? '<span class="tag coral">' + icon('lock', 11) + ' fora do programa</span>' : '<b>' + cat.rate + '% + ' + b + ' p.p.</b>'}</div>`).join('')}</div></div>
          <div class="card card-pad"><b class="row">${icon('wallet', 17)} Recebimento</b>
            <dl class="kv" style="grid-template-columns:90px 1fr;margin:12px 0"><dt>Chave Pix</dt><dd style="word-break:break-all">${esc(me.pix || 'não informada')}</dd><dt>Modalidade</dt><dd>${esc(me.payType || 'não informada')}</dd><dt>Prazo</dt><dd>Todo dia 10, com o mês anterior fechado</dd></dl>
            <button class="btn btn-ghost btn-sm" data-act="edit-pix">${icon('pencil', 14)} Alterar dados</button></div>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ entregas (permutados)
  const mine = () => (Array.isArray(S().deliveries) ? S().deliveries : []).filter((d) => d.mine || (S().me && d.handle === S().me.ig));
  const dueTxt = (d) => d.due && d.due !== '—' && d.due !== '-' ? d.due : 'a definir';
  route('/app/entregas', Object.assign({ title: 'Minhas entregas' }, C), () => {
    const list = mine(); const k3 = App.campaign('k3');
    bindInvite();
    const byId = (id) => (S().deliveries || []).find((d) => d.id === id);
    on('dl-sched', (el) => {
      const d = byId(el.dataset.id); if (!d) return;
      modal(modalH('Agendar entrega', esc(d.what)) + `<div class="modal-b stack"><div class="field"><label>Data em que você entrega o conteúdo</label><input class="input" type="date" id="dl-date" min="2027-03-13" max="2027-04-15"></div><p class="small muted">Você recebe um lembrete por WhatsApp dois dias antes.</p></div>
        <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="dl-sched-ok" data-id="${esc(d.id)}">Confirmar data</button></div>`);
    });
    on('dl-sched-ok', (el) => {
      const d = byId(el.dataset.id); const inp = document.getElementById('dl-date'); const dm = isoToDm(inp && inp.value);
      if (!d) return; if (!dm) { inp.classList.add('err'); toast('Escolha uma data', 'alert'); return; }
      d.due = dm; if (d.stage === 'Briefing enviado') d.stage = 'Data agendada'; save(); closeModal(); render(); toast('Entrega agendada para ' + dm + '. A Nissei foi avisada.', 'calendar');
    });
    const sendModal = (d, pub) => modal(modalH(pub ? 'Informar link do post publicado' : 'Enviar conteúdo', esc(d.what)) + `<div class="modal-b stack">
      <div class="field"><label>${pub ? 'Link do post publicado' : 'Link do vídeo (ou do rascunho)'}</label><input class="input" id="dl-link" placeholder="https://www.instagram.com/reel/..." value="${esc(d.link || '')}"></div>
      ${pub ? '' : `<div class="field"><label>Ou anexe o arquivo</label><input class="input" type="file" id="dl-file" accept="video/*,image/*" style="padding:8px"></div><p class="small muted">Pelo WhatsApp também vale: mande o vídeo na conversa e ele aparece aqui.</p>`}</div>
      <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="dl-send-ok" data-id="${esc(d.id)}" data-pub="${pub ? 1 : 0}">${pub ? 'Salvar link' : 'Enviar para revisão'}</button></div>`);
    on('dl-send', (el) => { const d = byId(el.dataset.id); if (d) sendModal(d, false); });
    on('dl-pub', (el) => { const d = byId(el.dataset.id); if (d) sendModal(d, true); });
    on('dl-send-ok', (el) => {
      const d = byId(el.dataset.id); if (!d) return; const pub = el.dataset.pub === '1';
      const link = document.getElementById('dl-link'); const f = document.getElementById('dl-file'); const fileName = f && f.files && f.files[0] ? f.files[0].name : '';
      const v = link.value.trim();
      if (!v && !fileName) { link.classList.add('err'); toast('Informe o link ou anexe o arquivo', 'alert'); return; }
      if (v && !/^https?:\/\/\S+$/i.test(v)) { link.classList.add('err'); toast('O link precisa começar com https://', 'alert'); return; }
      d.link = v; d.file = fileName; d.late = false;
      d.stage = pub ? 'Publicado' : 'Em revisão';
      save(); closeModal(); render();
      toast(pub ? 'Link salvo. Obrigado por publicar!' : 'Conteúdo enviado. A Nissei responde por WhatsApp em até 2 dias úteis.', pub ? 'checkCircle' : 'send');
    });
    on('wa-help', () => toast('Abrimos uma conversa com o suporte no seu WhatsApp (mock).', 'whatsapp'));
    const stages = VC.STAGES;
    const note = (d) => d.note || d.revNote || d.reason || 'Refazer o enquadramento do produto e incluir #publi na legenda.';
    const card = (d) => {
      const si = Math.max(0, stages.indexOf(d.stage)); const needFix = d.rev > 0 && (d.stage === 'Aguardando conteúdo' || d.stage === 'Data agendada');
      let acts = '';
      if (d.stage === 'Briefing enviado') acts = `<button class="btn btn-primary btn-sm" data-act="dl-sched" data-id="${esc(d.id)}">${icon('calendar', 15)} Agendar data</button>`;
      else if (d.stage === 'Data agendada' || d.stage === 'Aguardando conteúdo') acts = `<button class="btn btn-primary btn-sm" data-act="dl-send" data-id="${esc(d.id)}">${icon('upload', 15)} ${needFix ? 'Reenviar com ajustes' : 'Enviar conteúdo'}</button><button class="btn btn-ghost btn-sm" data-act="dl-sched" data-id="${esc(d.id)}">Alterar data</button>`;
      else if (d.stage === 'Em revisão') acts = '<span class="tag sun">' + icon('clock', 12) + ' A Nissei está revisando</span>';
      else if (d.stage === 'Aprovado') acts = `<button class="btn btn-leaf btn-sm" data-act="dl-pub" data-id="${esc(d.id)}">${icon('link', 15)} Informar link do post</button>`;
      else acts = '<span class="tag leaf">' + icon('checkCircle', 12) + ' Publicado</span>';
      return `<div class="card card-pad"><div class="row-between" style="flex-wrap:wrap;gap:8px"><div><b>${esc(d.what)}</b><div class="small muted">${esc(k3 ? k3.title : 'Campanha de permuta')} · entrega ${esc(dueTxt(d))}</div></div><span class="tag ${d.stage === 'Publicado' || d.stage === 'Aprovado' ? 'leaf' : d.stage === 'Em revisão' ? 'sun' : 'teal'}">${esc(d.stage)}</span></div>
        <div class="cr-stages" aria-hidden="true">${stages.map((_, i) => `<i class="${i < si ? 'on' : i === si ? 'cur' : ''}"></i>`).join('')}</div>
        ${needFix ? `<div class="notice sun" style="margin-bottom:12px">${icon('alert', 18)}<div><b>Pedido de revisão:</b> ${esc(note(d))}<div class="small muted" style="margin-top:2px">Enviado também no seu WhatsApp.</div></div></div>` : d.rev > 0 ? '<div class="small muted" style="margin-bottom:10px">' + d.rev + ' revisão' + (d.rev > 1 ? 'ões' : '') + ' pedida' + (d.rev > 1 ? 's' : '') + ' até agora.</div>' : ''}
        ${d.link ? '<div class="small" style="margin-bottom:10px">' + icon('link', 13) + ' ' + (/^https?:\/\//i.test(d.link) ? '<a class="link" href="' + esc(d.link) + '" target="_blank" rel="noopener">' + esc(d.link) + '</a>' : esc(d.link)) + '</div>' : ''}
        ${d.file ? '<div class="small" style="margin-bottom:10px">' + icon('file', 13) + ' ' + esc(d.file) + '</div>' : ''}
        <div class="row" style="flex-wrap:wrap">${acts}</div></div>`;
    };
    const first = list[0];
    const chat = `<div><div class="cr-wa-h">${icon('whatsapp', 18)} Nissei Creators</div><div class="cr-wa" style="border-radius:0 0 14px 14px">
      <div class="m"><b>Nissei Creators</b><br>Oi, ${esc((S().me || {}).first || '')}! Seu briefing da campanha ${esc(k3 ? k3.title : 'de permuta')} chegou. Precisamos de 1 Reels de unboxing e 1 de uso, com #publi e ${esc(k3 && k3.hashtag ? k3.hashtag : '#NisseiTem')}.<small>09:12</small></div>
      ${first ? `<div class="m">Qual data fica boa para a primeira entrega?<small>09:12</small></div><div class="m me">Consigo no dia ${esc(dueTxt(first))}.<small>09:30</small></div><div class="m">Combinado! Vamos lembrar você dois dias antes.<small>09:31</small></div>` : '<div class="m">Aceite o convite aqui na plataforma para receber o briefing completo e agendar a entrega.<small>09:13</small></div>'}
    </div></div>`;
    return `<div class="page">${pageH('Minhas entregas ' + App.phase(2), 'Para campanhas de permuta: você recebe o produto, agenda a data e entrega o conteúdo. O briefing chega pelo WhatsApp.', '<button class="btn btn-ghost" data-act="wa-help">' + icon('whatsapp', 16) + ' Falar com o time</button>')}
      ${banner(2, 'Permutados entram depois do lançamento. Aqui está a experiência proposta para validação.')}
      <div class="cols">
        <div class="stack" data-tour="cr-delivery">
          ${list.length ? list.map(card).join('') : `<div class="card card-pad" style="text-align:center;padding:32px 20px">${icon('gift', 32, 'muted')}<h3 style="margin:10px 0 6px">Você tem um convite de permuta</h3><p class="muted" style="max-width:420px;margin:0 auto 16px">${esc(k3 ? k3.title : 'Campanha de permuta')}: ${esc(k3 && k3.kit ? k3.kit : 'kit de produtos sem custo')}. Aceite para receber o briefing no WhatsApp e agendar suas entregas.</p><div class="row" style="justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" data-act="invite" data-id="k3">Aceitar convite</button><button class="btn btn-ghost" data-go="/app/campanhas/k3">Ver campanha</button></div></div>`}
        </div>
        <div class="stack">${chat}
          <div class="card card-pad"><b class="row">${icon('info', 17)} Como funciona</b><ol class="rules small"><li>O briefing chega no seu WhatsApp.</li><li>Você agenda a data e recebe o kit.</li><li>Envia o conteúdo por aqui ou pelo WhatsApp.</li><li>A Nissei aprova ou pede ajustes.</li><li>Você publica com #publi e informa o link.</li></ol></div></div>
      </div></div>`;
  });

  // ------------------------------------------------------------ ranking
  route('/app/ranking', Object.assign({ title: 'Ranking e prêmios' }, C), (p, q) => {
    const uf = VC.UF[q.uf] ? q.uf : ''; const list = rankList(uf); const me = list.find((r) => r.me);
    const lv = level(lifetime()); const top = list.slice(0, 3); const pz = prizes();
    const third = list[2]; const gap = me && third && me.pos > 3 ? Math.max(0, third.c.sales - me.c.sales) : 0;
    const tabs = [['', 'Brasil']].concat(Object.keys(VC.UF).map((u) => [u, VC.UF[u].n]));
    const prize = (pos) => pz.find((x) => x.pos === pos);
    const chs = challenges().filter((x) => x && x.active !== false);
    const chJ = () => Array.isArray(S().chJoined) ? S().chJoined : [];
    on('ch-join', (el) => {
      const id = el.dataset.id; const cur = chJ(); if (cur.indexOf(id) >= 0) return;
      S().chJoined = cur.concat([id]); save(); render(); toast('Você entrou no desafio. Avisamos por WhatsApp quando houver novidade.', 'checkCircle');
    });
    return `<div class="page">${pageH('Ranking e prêmios ' + App.phase(2), 'Os três primeiros do mês ganham prêmios. O ranking é por vendas pelo cupom.')}
      <div class="tabs">${tabs.map(([u, l]) => `<button class="${uf === u ? 'on' : ''}" data-go="/app/ranking${u ? '?uf=' + u : ''}">${esc(l)}</button>`).join('')}</div>
      <div class="cols"><div class="stack">
        ${top.length ? `<div class="card card-pad"><div class="podium">${[top[1], top[0], top[2]].filter(Boolean).map((r) => `<div class="p ${r.pos === 1 ? 'first' : ''}">${avatar(r.c.name, r.pos === 1 ? 'lg' : '')}<div style="font-weight:800;margin-top:8px">${r.pos}º</div><div class="small strong">${esc(r.me ? 'Você' : r.c.name)}</div><div class="small muted money">${brl0(r.c.sales)}</div></div>`).join('')}</div>
          ${list.slice(3, 10).map((r) => `<div class="rank-row ${r.me ? 'me' : ''}"><span class="pos">${r.pos}</span><div class="who">${avatar(r.c.name, 'sm')}<div><b>${esc(r.me ? 'Você' : r.c.name)}</b><span class="small muted" style="display:block">${esc(r.c.city)}/${esc(r.c.uf)}</span></div></div><b class="money">${brl0(r.c.sales)}</b></div>`).join('')}
          ${me && me.pos > 10 ? `<div class="small muted" style="text-align:center;padding:6px">···</div><div class="rank-row me"><span class="pos">${me.pos}</span><div class="who">${avatar(me.c.name, 'sm')}<div><b>Você</b><span class="small muted" style="display:block">${esc(me.c.city)}/${esc(me.c.uf)}</span></div></div><b class="money">${brl0(me.c.sales)}</b></div>` : ''}</div>`
        : '<div class="card empty">' + icon('trophy', 28) + '<p>Ainda não há vendas neste ranking.</p></div>'}
        <div class="card"><div class="card-h"><h3>${icon('target', 17)} Desafios relâmpago</h3><span class="small muted">${chs.length} ativo${chs.length === 1 ? '' : 's'}</span></div><div class="card-b stack-sm">
          ${chs.length ? chs.map((x) => { const j = chJ().indexOf(x.id) >= 0; return `<div class="row-between" style="gap:12px;flex-wrap:wrap"><div style="min-width:0;flex:1"><b>${esc(x.title)}</b><div class="small muted">${esc(x.desc || '')}${x.reward && !(x.desc || '').includes(x.reward) ? ' · Prêmio: ' + esc(x.reward) : ''}${x.ends ? ' · até ' + esc(x.ends) : ''}</div></div>${j ? '<span class="tag leaf">' + icon('check', 12) + ' Participando</span>' : '<button class="btn btn-soft btn-sm" data-act="ch-join" data-id="' + esc(x.id) + '">Participar</button>'}</div>`; }).join('') : '<p class="small muted">Nenhum desafio ativo agora.</p>'}</div></div>
        <div class="card"><div class="card-h"><h3>${icon('award', 17)} Níveis e bônus</h3><span class="small muted">vendas acumuladas</span></div><div class="card-b stack-sm">
          ${App.LEVELS.map((l) => `<div class="cr-lvl ${l[0] === lv.name ? 'on' : ''}"><b>${esc(l[0])}</b><span class="muted small">${l[1] ? 'a partir de ' + brl0(l[1]) : 'ao entrar'}</span><span class="tag ${l[2] ? 'sun' : ''}">${l[2] ? '+' + l[2] + ' p.p.' : 'sem bônus'}</span></div>`).join('')}
          <p class="small muted" style="margin-top:6px">${lv.next ? 'Você está em ' + esc(lv.name) + '. Faltam <b>' + brl0(lv.toNext) + '</b> para ' + esc(lv.next) + '.' : 'Você chegou ao nível máximo.'}</p></div></div>
      </div>
      <div class="stack">
        <div class="card card-pad" data-tour="cr-rank"><div class="small muted strong">${uf ? 'SUA POSIÇÃO EM ' + esc(VC.UF[uf].n).toUpperCase() : 'SUA POSIÇÃO NO BRASIL'}</div>
          <div class="cr-pos" style="margin:8px 0">${me ? '#' + me.pos : '-'}</div>
          <p class="small muted">${!me ? 'Você não aparece neste ranking.' : me.pos <= 3 ? 'Você está no pódio! Continue vendendo para manter o prêmio.' : 'Faltam <b>' + brl0(gap) + '</b> em vendas para o top 3.'}</p>
          <button class="btn btn-soft btn-sm" style="margin-top:10px" data-go="/app/academia">${icon('cap', 15)} Dicas para vender mais</button></div>
        <div class="card"><div class="card-h"><h3>${icon('gift', 17)} Prêmios do mês</h3></div><div class="card-b stack-sm">${[1, 2, 3].map((n) => { const x = prize(n); return x ? `<div class="row"><span class="tag sun" style="padding:0;width:38px;height:38px;justify-content:center;border-radius:12px">${icon(x.icon || 'trophy', 18)}</span><div><b>${n}º lugar</b><div class="small muted">${esc(x.title)}</div></div></div>` : ''; }).join('')}</div></div>
      </div></div></div>`;
  });

  // ------------------------------------------------------------ academia
  route('/app/academia', Object.assign({ title: 'Academia' }, C), () => {
    const ac = academy(); const list = VC.ACADEMY; const must = list.filter((v) => v.must);
    const mustDone = must.filter((v) => ac[v.id]).length; const done = list.filter((v) => ac[v.id]).length;
    const rem = !!S().liveRemind;
    on('watch', (el) => {
      const v = list.find((x) => x.id === el.dataset.id); if (!v) return;
      modal(modalH(esc(v.title), esc(v.dur) + (v.must ? ' · obrigatório' : '')) + `<div class="modal-b"><div class="cr-player"><span class="pl">${icon('play', 28)}</span></div><p class="small muted" style="margin-top:10px">Vídeo de demonstração. No sistema real, o player toca aqui.</p></div>
        <div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-primary" data-act="watched" data-id="${esc(v.id)}">${ac[v.id] ? 'Desmarcar como assistido' : 'Marcar como assistido'}</button></div>`, { nofocus: true });
    });
    on('watched', (el) => {
      const id = el.dataset.id; const a = academy(); a[id] = !a[id];
      if (id === 'a1') ob().video = !!a[id];
      save(); closeModal(); render(); toast(a[id] ? 'Aula marcada como assistida. Seus primeiros passos foram atualizados.' : 'Aula desmarcada.', a[id] ? 'checkCircle' : 'info');
    });
    on('wa-support', () => toast('Abrimos uma conversa com o time Nissei Creators no seu WhatsApp (mock).', 'whatsapp'));
    on('live-remind', () => { S().liveRemind = !S().liveRemind; save(); render(); toast(S().liveRemind ? 'Combinado! Avisamos você por WhatsApp uma hora antes.' : 'Lembrete removido.', 'bell'); });
    return `<div class="page">${pageH('Academia', 'Aulas curtas para começar a vender com o cupom. As obrigatórias liberam o seu primeiro pagamento.')}
      <div class="cols"><div class="card" data-tour="cr-academy"><div class="card-h"><h3>${icon('cap', 17)} Aulas</h3><span class="small strong">${done} de ${list.length} assistidas</span></div>
        <div class="card-b" style="padding-bottom:0"><div class="progress" style="margin-bottom:10px"><i style="width:${list.length ? done / list.length * 100 : 0}%"></i></div></div>
        ${list.map((v) => `<div class="lesson ${ac[v.id] ? 'done' : 'cur'}"><span class="st">${ac[v.id] ? icon('check', 14) : icon('play', 13)}</span><div style="flex:1;min-width:0"><b>${esc(v.title)}</b><div class="small muted">${esc(v.dur)} ${v.must ? '· <span class="tag coral" style="padding:1px 7px">Obrigatória</span>' : ''}</div></div><button class="btn ${ac[v.id] ? 'btn-ghost' : 'btn-primary'} btn-sm" data-act="watch" data-id="${esc(v.id)}">${ac[v.id] ? 'Rever' : icon('play', 13) + ' Assistir'}</button></div>`).join('')}</div>
        <div class="stack">
          <div class="card card-pad"><b>Aulas obrigatórias</b><div class="progress" style="margin:10px 0 6px"><i style="width:${must.length ? mustDone / must.length * 100 : 0}%"></i></div><p class="small muted">${mustDone} de ${must.length} concluídas. ${mustDone === must.length ? 'Tudo certo para receber.' : 'Conclua para liberar o pagamento.'}</p></div>
          <div class="card card-pad"><b class="row">${icon('calendar', 17)} Próxima live de dúvidas</b><p style="margin:8px 0 2px"><b>Quinta, 18/03, às 19h</b></p><p class="small muted">Com o time Nissei. Traga suas perguntas sobre cupom, comissão e conteúdo.</p>
            <button class="btn ${rem ? 'btn-ghost' : 'btn-primary'} btn-sm" style="margin-top:12px" data-act="live-remind">${icon('bell', 15)} ${rem ? 'Lembrete ativo' : 'Quero ser lembrada'}</button></div>
          <div class="card card-pad"><b class="row">${icon('whatsapp', 17)} Precisa de ajuda?</b><p class="small muted" style="margin:6px 0 12px">Fale com o time pelo WhatsApp. Respondemos em horário comercial.</p><button class="btn btn-leaf btn-sm" data-act="wa-support">${icon('whatsapp', 15)} Falar com o time</button></div>
        </div></div></div>`;
  });

  // ------------------------------------------------------------ perfil
  route('/app/perfil', Object.assign({ title: 'Perfil' }, C), (p, q) => {
    const tab = ['dados', 'redes', 'recebimento', 'privacidade'].indexOf(q.tab) >= 0 ? q.tab : 'dados';
    const me = S().me; me.consent = me.consent || {}; const comp = completion(me);
    const tabs = [['dados', 'Dados pessoais'], ['redes', 'Redes sociais'], ['recebimento', 'Recebimento'], ['privacidade', 'Privacidade']];
    const mark = (el, bad) => { el.classList.toggle('err', bad); return bad; };
    const finish = (msg) => { ob().profile = completion(S().me) >= 100; save(); render(); toast(msg, 'checkCircle'); };
    on('pf-uf', (el) => { const sel = document.getElementById('pf-city'); const u = VC.UF[el.value]; if (sel && u) sel.innerHTML = u.cities.map((c) => '<option>' + esc(c) + '</option>').join(''); });
    on('pf-niche', (el) => el.classList.toggle('on'));
    on('save-dados', () => {
      const g = (id) => document.getElementById(id);
      const name = g('pf-name').value.trim(); const email = g('pf-email').value.trim(); const phone = g('pf-phone').value.trim();
      let bad = false;
      bad = mark(g('pf-name'), name.length < 3) || bad;
      bad = mark(g('pf-email'), !/^\S+@\S+\.\S+$/.test(email)) || bad;
      bad = mark(g('pf-phone'), phone.replace(/\D/g, '').length < 10) || bad;
      if (bad) { toast('Confira os campos destacados', 'alert'); return; }
      const niches = Array.prototype.map.call(document.querySelectorAll('#pf-niches .chip.on'), (x) => x.dataset.n);
      Object.assign(S().me, { name, first: name.split(/\s+/)[0], email, phone, uf: g('pf-uf').value, city: g('pf-city').value, address: g('pf-addr').value.trim(), niches });
      finish('Dados salvos.');
    });
    on('toggle-net', (el) => { const k = el.dataset.net; S().me[k] = !S().me[k]; save(); render(); toast(S().me[k] ? 'Rede desconectada. Seu cupom continua valendo.' : 'Rede reconectada.', 'link'); });
    on('sync-net', () => toast('Métricas atualizadas pela API da rede (seguidores e engajamento).', 'refresh'));
    on('save-pay', () => {
      const pix = document.getElementById('pf-pix'); const v = pix.value.trim();
      if (mark(pix, v.length < 5)) { toast('Informe uma chave Pix válida', 'alert'); return; }
      Object.assign(S().me, { pix: v, payType: document.getElementById('pf-pay').value }); finish('Dados de recebimento salvos.');
    });
    on('consent', (el) => { S().me.consent[el.dataset.k] = el.checked; save(); toast('Preferência salva.', 'shield'); });
    on('export-data', () => toast('Enviamos uma cópia dos seus dados para ' + (me.email || 'o seu e-mail') + '.', 'mail'));
    on('ask-delete', () => modal(modalH('Excluir meus dados', 'Esta ação encerra sua participação no programa.') + `<div class="modal-b stack"><div class="notice sun">${icon('alert', 18)}<div>Seu cupom ${esc(me.coupon)} será desativado e comissões ainda não pagas podem ser perdidas. Os dados são apagados em até 15 dias, conforme a LGPD.</div></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-danger" data-act="delete-ok">Pedir exclusão</button></div>`));
    on('delete-ok', () => { S().me.deleteRequested = true; save(); closeModal(); render(); toast('Pedido registrado. Você recebe a confirmação por e-mail.', 'info'); });
    on('cancel-delete', () => { S().me.deleteRequested = false; save(); render(); toast('Pedido de exclusão cancelado.', 'info'); });
    const cities = (VC.UF[me.uf] || VC.UF.PR).cities;
    const body = {
      dados: `<div class="card card-pad stack">
        <div class="grid2"><div class="field"><label>Nome completo</label><input class="input" id="pf-name" value="${esc(me.name)}"></div><div class="field"><label>E-mail</label><input class="input" id="pf-email" value="${esc(me.email)}"></div></div>
        <div class="grid2"><div class="field"><label>Celular / WhatsApp</label><input class="input" id="pf-phone" value="${esc(me.phone)}"></div><div class="field"><label>CPF</label><input class="input" value="${esc(me.doc)}" disabled><span class="hint">Para alterar o CPF, fale com o suporte.</span></div></div>
        <div class="grid2"><div class="field"><label>Estado</label><select class="select" id="pf-uf" data-change="pf-uf">${Object.keys(VC.UF).map((u) => `<option value="${u}" ${u === me.uf ? 'selected' : ''}>${esc(VC.UF[u].n)}</option>`).join('')}</select></div>
          <div class="field"><label>Cidade</label><select class="select" id="pf-city">${cities.map((c) => `<option ${c === me.city ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div></div>
        <div class="field"><label>Endereço para envio de kits</label><input class="input" id="pf-addr" value="${esc(me.address || '')}" placeholder="Rua, número, bairro"><span class="hint">Usado só em campanhas de permuta.</span></div>
        <div class="field"><label>Nichos</label><div class="chips" id="pf-niches">${VC.NICHES.map((n) => `<span class="chip ${(me.niches || []).indexOf(n) >= 0 ? 'on' : ''}" data-act="pf-niche" data-n="${esc(n)}" tabindex="0">${esc(n)}</span>`).join('')}</div></div>
        <div class="form-foot row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="save-dados">Salvar dados</button></div></div>`,
      redes: `<div class="stack">${[['ig', 'instagram', 'Instagram', me.ig, me.igFollowers, 'igOff'], ['tiktok', 'tiktok', 'TikTok', me.tiktok, me.ttFollowers, 'ttOff']].map(([k, ic, nm, h, fl, off]) => `<div class="card card-pad row-between" style="flex-wrap:wrap;gap:12px"><div class="row">${icon(ic, 24)}<div><b>${nm}</b><div class="small muted">${h ? esc(h) + ' · ' + fmt(fl || 0) + ' seguidores' : 'Não conectado'}</div></div></div>
        <div class="row">${h && !me[off] ? '<span class="tag leaf">' + icon('checkCircle', 12) + ' Conectado</span>' : '<span class="tag">Desconectado</span>'}${h ? `<button class="btn btn-ghost btn-sm" data-act="toggle-net" data-net="${off}">${me[off] ? 'Reconectar' : 'Desconectar'}</button>` : ''}</div></div>`).join('')}
        <div class="notice">${icon('info', 18)}<div>Usamos a conexão só para ler seguidores, engajamento e os posts com a sua hashtag. Nunca publicamos nada por você. <button class="link" data-act="sync-net">Atualizar métricas agora</button></div></div></div>`,
      recebimento: `<div class="card card-pad stack"><div class="notice">${icon('wallet', 18)}<div>As comissões são pagas todo dia 10, por Pix, com o mês anterior já fechado.</div></div>
        <div class="grid2"><div class="field"><label>Chave Pix</label><input class="input" id="pf-pix" value="${esc(me.pix || '')}"></div>
        <div class="field"><label>Modalidade</label><select class="select" id="pf-pay">${['Pessoa física (RPA)', 'MEI ou empresa (nota fiscal)'].map((t) => `<option ${t === me.payType || (t.indexOf('MEI') === 0 && /^MEI/.test(me.payType || '')) ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
        <p class="small muted">Pessoa física recebe por RPA, com retenção de impostos. MEI emite nota fiscal para a Nissei.</p>
        <div class="row" style="justify-content:flex-end"><button class="btn btn-primary" data-act="save-pay">Salvar recebimento</button></div></div>`,
      privacidade: `<div class="stack"><div class="card card-pad stack">
        <label class="check"><input type="checkbox" data-change="consent" data-k="whatsapp" ${me.consent.whatsapp ? 'checked' : ''}><span><b>WhatsApp</b><br><span class="small muted">Briefing, cupom, lembretes de entrega e avisos de pagamento.</span></span></label>
        <label class="check"><input type="checkbox" data-change="consent" data-k="email" ${me.consent.email ? 'checked' : ''}><span><b>E-mail</b><br><span class="small muted">Extrato mensal, novidades do programa e campanhas.</span></span></label>
        <label class="check"><input type="checkbox" data-change="consent" data-k="partners" ${me.consent.partners ? 'checked' : ''}><span><b>Marcas parceiras</b><br><span class="small muted">Receber convites de outras marcas da rede. Desligado por padrão.</span></span></label></div>
        <div class="card card-pad row-between" style="flex-wrap:wrap;gap:12px"><div><b>Baixar meus dados</b><div class="small muted">Receba uma cópia por e-mail, como pede a LGPD.</div></div><button class="btn btn-ghost btn-sm" data-act="export-data">${icon('download', 15)} Pedir cópia</button></div>
        <div class="card card-pad row-between" style="flex-wrap:wrap;gap:12px"><div><b>Excluir meus dados</b><div class="small muted">${me.deleteRequested ? 'Pedido em andamento. Prazo de até 15 dias.' : 'Encerra a sua participação e apaga seus dados.'}</div></div>${me.deleteRequested ? '<button class="btn btn-ghost btn-sm" data-act="cancel-delete">Cancelar pedido</button>' : '<button class="btn btn-danger btn-sm" data-act="ask-delete">Pedir exclusão</button>'}</div></div>`,
    }[tab];
    return `<div class="page">${pageH('Meu perfil', 'Perfil ' + comp + '% completo. Perfil completo ajuda a Nissei a enviar campanhas certas para você.')}
      <div class="tabs">${tabs.map(([v, l]) => `<button class="${tab === v ? 'on' : ''}" data-go="/app/perfil?tab=${v}">${l}</button>`).join('')}</div>
      <div style="max-width:760px">${body}</div></div>`;
  });
})();
