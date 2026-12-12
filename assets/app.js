/* ==========================================================================
   Nissei Creators — núcleo do mockup: estado, roteador, componentes e tour
   ========================================================================== */
(function () {
  'use strict';
  const VC = window.VC;
  const STORE_KEY = 'nissei-creators-mockup-v2';

  // ---------------------------------------------------------------- estado
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const defaults = () => ({
    phases: true,
    op: 'afiliados',
    me: {
      name: 'Bruna Takeda', first: 'Bruna', email: 'bruna.takeda@email.com', phone: '(41) 99634-2187', doc: '***.482.109-**',
      uf: 'PR', city: 'Curitiba', niches: ['Skincare', 'Beleza'], ig: '@bruna.takeda', tiktok: '@brunatakeda', igFollowers: 18400, ttFollowers: 32100,
      coupon: 'BRUNA10', pix: 'bruna.takeda@email.com', payType: 'Pix', points: 2380, lifetime: VC.creators[0].lifetime,
      consent: { email: true, whatsapp: true, partners: false },
    },
    joined: ['k1'],
    // cupom único por campanha (prefixo da campanha + nome); BRUNA10 é o cupom permanente do programa
    campCoupons: { k1: 'VERAO-BRUNA' },
    joinReq: {},            // { campanhaId: 'pendente' | 'aprovado' | 'recusado' } (campanhas com aprovação)
    myPosts: [               // links de conteúdo registrados pela criadora
      { id: 'p1', campaign: 'k1', url: 'https://instagram.com/reel/bruna-protetor', net: 'Instagram', format: 'Reels', date: '06/03', status: 'validado' },
      { id: 'p2', campaign: 'k1', url: 'https://tiktok.com/@brunatakeda/video/agua-micelar', net: 'TikTok', format: 'Vídeo', date: '10/03', status: 'registrado' },
    ],
    academy: { a1: true, a2: true, a3: true },
    onboarding: { video: true, firstPost: true, firstSale: true, profile: false },
    campaigns: clone(VC.CAMPAIGNS),
    orders: clone(VC.ORDERS),
    statements: clone(VC.STATEMENTS),
    deliveries: clone(VC.DELIVERIES),
    categories: clone(VC.CATEGORIES),
    decisions: {},
    closing: null,
    disabled: [], contentTags: {}, rights: [], favs: [],
    notifs: [
      { id: 'n1', icon: 'flame', tone: 'sun', title: 'Ranking de março atualizado', text: 'Top 3 do mês ganham jantar, almoço ou kit Nissei', go: '/app/ranking', unread: true },
      { id: 'n2', icon: 'checkCircle', tone: 'leaf', title: 'Comissão de fevereiro paga', text: 'R$ 168,40 via Pix em 10/03', go: '/app/vendas', unread: true },
      { id: 'n3', icon: 'megaphone', tone: 'teal', title: 'Nova campanha: Mês da Mulher', text: 'Comissão pelo cupom + kit para as 40 melhores', go: '/app/campanhas/k2', unread: false },
    ],
    ecomLog: [],
    signup: null,
  });

  let S;
  try { S = Object.assign(defaults(), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); } catch (e) { S = defaults(); }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* modo privado */ } };

  if (S.me) S.me.payType = 'Pix';
  (S.statements || []).forEach((st) => { if (st.status === 'aguardando NF') { st.status = 'aguardando pagamento'; st.paid = 'previsto 10/04 via Pix'; } });

  // ---------------------------------------------------------------- utils
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.round(n).toLocaleString('pt-BR');
  const k = (n) => n >= 1000 ? (n / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : fmt(n);
  const initials = (name) => name.replace(/^@/, '').split(/[ .]/).filter(Boolean).map((w) => w[0].toUpperCase()).slice(0, 2).join('');
  const brl = (n) => 'R$ ' + Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const brl0 = (n) => 'R$ ' + Math.round(n || 0).toLocaleString('pt-BR');
  const PALETTE = ['#005b8f', '#1f7a8c', '#c2850c', '#6d5bd0', '#d9584f', '#2f8f5b', '#04496f', '#8a5a9e'];
  const colorOf = (name) => { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; };
  const avatar = (name, size) => '<span class="avatar ' + (size || '') + '" style="background:' + colorOf(name) + '">' + esc(initials(name)) + '</span>';
  const phase = (f) => f ? '<span class="phase f' + f + '" title="Fase ' + f + ' do roadmap">F' + f + '</span>' : '';
  // Níveis por vendas acumuladas (R$): [nome, mínimo, bônus de comissão em p.p.]
  const LEVELS = VC.TIERS;
  const level = (sales) => {
    let i = 0; while (i < LEVELS.length - 1 && sales >= LEVELS[i + 1][1]) i++;
    const next = LEVELS[i + 1];
    return { name: LEVELS[i][0], bonus: LEVELS[i][2], next: next ? next[0] : null, toNext: next ? next[1] - sales : 0, pct: next ? Math.round((sales - LEVELS[i][1]) / (next[1] - LEVELS[i][1]) * 100) : 100 };
  };
  const completion = (m) => {
    const f = [m.name, m.email, m.phone, m.doc, m.city, m.niches && m.niches.length, m.ig || m.tiktok, m.pix, m.payType, m.address];
    return Math.round(f.filter(Boolean).length / f.length * 100);
  };
  // Comissão de um pedido: taxa da categoria + bônus do nível
  const rateOf = (catId) => { const c = (S.categories || VC.CATEGORIES).find((x) => x.id === catId); return c && !c.blocked ? c.rate : 0; };
  const commOf = (o, bonus) => o.st === 'cancelada' ? 0 : o.value * (rateOf(o.cat) + (bonus || 0)) / 100;
  const catName = (id) => ((S.categories || VC.CATEGORIES).find((x) => x.id === id) || { name: id }).name;

  // Estimativa do total na base a partir da amostra filtrada (proporcional por UF)
  const estimate = (list) => {
    const byUf = {}; list.forEach((n) => { byUf[n.uf] = (byUf[n.uf] || 0) + 1; });
    let t = 0; Object.keys(byUf).forEach((uf) => { const sample = VC.creators.filter((n) => n.uf === uf).length; t += VC.UF[uf].total * byUf[uf] / sample; });
    return Math.round(t);
  };

  // ---------------------------------------------------------------- roteador
  const routes = [];
  const route = (pattern, opts, fn) => {
    const keys = []; const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, key) => { keys.push(key); return '([^/]+)'; }) + '$');
    const previous = routes.findIndex((r) => r.pattern === pattern);
    const entry = { pattern, re, keys, opts, fn };
    if (previous >= 0) routes[previous] = entry; else routes.push(entry);
  };
  const parse = () => {
    const raw = (location.hash || '#/').slice(1);
    const [path, qs] = raw.split('?');
    const q = {}; new URLSearchParams(qs || '').forEach((v, key) => { q[key] = v; });
    return { path: path || '/', q };
  };
  const go = (path) => { closeModal(); closeDrawer(); if (('#' + path) === location.hash) render(); else location.hash = path; };

  // ---------------------------------------------------------------- ações (delegação)
  let acts = {};
  const on = (name, fn) => { acts[name] = fn; };
  document.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go]');
    if (g && !e.target.closest('[data-act]')) { e.preventDefault(); go(g.getAttribute('data-go')); return; }
    const a = e.target.closest('[data-act]');
    if (a && acts[a.dataset.act]) { e.preventDefault(); acts[a.dataset.act](a, e); }
    if (!e.target.closest('.dropdown') && !e.target.closest('[data-act="notifs"]')) closeDropdown();
  });
  ['input', 'change'].forEach((type) => document.addEventListener(type, (e) => {
    const a = e.target.closest('[data-' + type + ']');
    if (a && acts[a.getAttribute('data-' + type)]) acts[a.getAttribute('data-' + type)](a, e);
  }));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { closeModal(); closeDrawer(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[tabindex][data-act],[tabindex][data-go]')) { e.preventDefault(); e.target.click(); }
  });

  // ---------------------------------------------------------------- componentes
  const toast = (msg, ic) => {
    let box = document.querySelector('.toasts');
    if (!box) { box = document.createElement('div'); box.className = 'toasts'; document.body.appendChild(box); }
    const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = icon(ic || 'checkCircle') + '<span>' + esc(msg) + '</span>';
    while (box.children.length > 2) box.firstChild.remove();
    box.appendChild(t); setTimeout(() => { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(() => t.remove(), 300); }, 3200);
  };
  const modal = (html, opts) => {
    closeModal();
    const o = document.createElement('div'); o.className = 'overlay'; o.id = 'modal';
    o.innerHTML = '<div class="modal ' + ((opts && opts.wide) ? 'wide' : '') + '" role="dialog" aria-modal="true">' + html + '</div>';
    o.addEventListener('mousedown', (e) => { if (e.target === o) closeModal(); });
    document.body.appendChild(o);
    const f = o.querySelector('input,select,textarea'); if (f && !(opts && opts.nofocus)) f.focus();
  };
  const modalH = (title, sub) => '<div class="modal-h"><div><h2>' + title + '</h2>' + (sub ? '<p>' + sub + '</p>' : '') + '</div><button class="iconbtn" data-act="close-modal" aria-label="Fechar">' + icon('x') + '</button></div>';
  const closeModal = () => { const m = document.getElementById('modal'); if (m) m.remove(); };
  const drawer = (html) => {
    closeDrawer();
    const w = document.createElement('div'); w.className = 'drawer-wrap'; w.id = 'drawer';
    w.innerHTML = '<aside class="drawer">' + html + '</aside>';
    w.addEventListener('mousedown', (e) => { if (e.target === w) closeDrawer(); });
    document.body.appendChild(w);
  };
  const closeDrawer = () => { const d = document.getElementById('drawer'); if (d) d.remove(); };
  const closeDropdown = () => { document.querySelectorAll('.dropdown').forEach((d) => d.remove()); };
  // ações globais (não são resetadas por render)
  const globalActs = {
    'close-modal': closeModal,
    'close-drawer': closeDrawer,
  };

  // ---------------------------------------------------------------- shells
  const demobar = (group) => `
    <div class="demobar" role="banner">
      <div class="brand"><i class="dot"></i><span>Mockup interativo <small>· Nissei × TrendsOn</small></span></div>
      <div class="seg" role="tablist" aria-label="Trocar visão">
        <button class="${group === 'public' ? 'on' : ''}" data-go="/">${icon('smartphone', 15)}<span>Site público</span></button>
        <button class="${group === 'affiliate' ? 'on' : ''}" data-go="/afiliado">${icon('link', 15)}<span>Afiliado</span></button>
        <button class="${group === 'creator' ? 'on' : ''}" data-go="/app">${icon('user', 15)}<span>Criador</span></button>
        <button class="${group === 'admin' ? 'on' : ''}" data-go="/admin">${icon('dashboard', 15)}<span>Nissei</span></button>
      </div>
      <span class="scenario" title="Números simulam o programa 6 semanas após o lançamento na convenção (fev/2027)">${icon('clock', 13)}<span class="lbl-hide">Cenário simulado: mar/2027</span></span>
      <div class="spacer"></div>
      <button class="dbtn" data-act="feedback" title="Deixar um comentário sobre esta tela">${icon('message', 15)}<span class="lbl-hide">Comentar tela</span></button>
      <button class="dbtn primary" data-act="journeys">${icon('route', 15)}<span class="lbl-hide">Jornadas guiadas</span></button>
      <button class="dbtn ${group === 'meta' ? 'on' : ''}" data-go="/escopo">${icon('list', 15)}<span class="lbl-hide">Escopo e fases</span></button>
      <label class="switch ${S.phases ? 'on' : ''}" data-act="toggle-phases" title="Mostrar em qual fase cada módulo entra"><i></i><span class="lbl-hide">Fases</span></label>
      <button class="dbtn" data-act="reset" title="Recomeçar a demonstração">${icon('refresh', 15)}</button>
    </div>`;

  const navLink = (cur, path, ic, label, f, extra) => {
    const active = cur === path || (path !== '/app' && path !== '/admin' && cur.indexOf(path) === 0);
    return `<a href="#${path}" class="${active ? 'on' : ''}" data-go="${path}">${icon(ic)}<span>${label}</span>${extra || phase(f)}</a>`;
  };

  const brand = (sub) => `<div class="brand-mark"><img class="bm-logo" src="assets/logo-nissei.png?v=2" alt="Nissei · mais que farmácia"><div><b class="bm-prog">Creators</b>${sub ? '<span>' + sub + '</span>' : ''}</div></div>`;

  const creatorShell = (cur, body) => {
    const lv = level(S.me.lifetime);
    const unread = S.notifs.filter((n) => n.unread).length;
    return `
    <div class="shell">
      <aside class="side" id="side">
        <div class="logo">${brand('Programa de afiliados')}</div>
        <nav class="nav" aria-label="Menu do criador">
          ${navLink(cur, '/app', 'home', 'Início')}
          ${navLink(cur, '/app/campanhas', 'megaphone', 'Campanhas')}
          ${navLink(cur, '/app/cupom', 'tag', 'Meu cupom')}
          ${navLink(cur, '/app/vendas', 'wallet', 'Vendas e comissões')}
          ${navLink(cur, '/app/entregas', 'video', 'Minhas entregas', 2)}
          <div class="nav-g">Crescer</div>
          ${navLink(cur, '/app/ranking', 'trophy', 'Ranking e prêmios', 2)}
          ${navLink(cur, '/app/academia', 'cap', 'Academia')}
        </nav>
        <div class="foot">
          <a class="card card-pad" style="display:block;padding:14px" href="#/app/perfil" data-go="/app/perfil" data-tour="profile-card">
            <div class="row">${avatar(S.me.name, 'sm')}<div style="min-width:0"><b style="display:block;font-size:13px">${esc(S.me.name)}</b><span class="small muted">Nível ${lv.name}${lv.bonus ? ' · +' + lv.bonus + ' p.p.' : ''}</span></div></div>
            <div class="progress" style="margin-top:10px;height:6px"><i style="width:${completion(S.me)}%"></i></div>
            <div class="small muted" style="margin-top:6px">Perfil ${completion(S.me)}% completo</div>
          </a>
        </div>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="iconbtn menu-toggle" data-act="menu" aria-label="Abrir menu">${icon('menu')}</button>
          <div class="search input-icon">${icon('search', 16)}<input class="input" placeholder="Buscar campanhas e produtos…" data-input="creator-search" style="height:40px;background:#fff"></div>
          <div class="right">
            <a class="pts" href="#/app/cupom" data-go="/app/cupom" title="Seu cupom">${icon('tag', 15)} ${esc(S.me.coupon)}</a>
            <div style="position:relative">
              <button class="iconbtn" data-act="notifs" aria-label="Notificações">${icon('bell')}${unread ? '<i class="badge"></i>' : ''}</button>
            </div>
            <button class="row" data-go="/app/perfil" style="gap:8px">${avatar(S.me.name, 'sm')}</button>
          </div>
        </header>
        ${body}
      </div>
    </div>`;
  };

  const OPS = [['afiliados', 'Afiliados'], ['creators', 'Creators'], ['permutados', 'Permutas'], ['ugc', 'UGC']];
  const adminShell = (cur, body) => {
    const pend = estimate(VC.creators.filter((c) => c.status === 'pendente' && !S.decisions[c.id]));
    const review = S.deliveries.filter((d) => d.stage === 'Em revisão').length;
    return `
    <div class="shell">
      <aside class="side admin" id="side">
        <div class="logo">${brand('Painel Nissei')}</div>
        <nav class="nav" aria-label="Menu administrativo">
          ${navLink(cur, '/admin', 'dashboard', 'Visão geral')}
          ${navLink(cur, '/admin/participantes', 'users', 'Participantes e grupos')}
          ${navLink(cur, '/admin/regras', 'sliders', 'Regras comerciais')}
          ${navLink(cur, '/admin/atribuicao', 'link', 'Atribuição e conflitos')}
          ${navLink(cur, '/admin/catalogo', 'cart', 'Catálogo e ofertas')}
          ${navLink(cur, '/admin/cadastros', 'userCheck', 'Triagem de cadastros', 0, pend ? '<span class="count">' + pend + '</span>' : null)}
          ${navLink(cur, '/admin/criadores', 'users', 'Criadores e praças')}
          ${navLink(cur, '/admin/campanhas', 'megaphone', 'Campanhas')}
          ${navLink(cur, '/admin/comissoes', 'wallet', 'Vendas e comissões')}
          <div class="nav-g">Conteúdo e engajamento</div>
          ${navLink(cur, '/admin/creators', 'video', 'Operação Creators')}
          ${navLink(cur, '/admin/direitos', 'check', 'Direitos de uso')}
          ${navLink(cur, '/admin/entregas', 'kanban', 'Entregas (permutados)', 2, review ? '<span class="count">' + review + '</span>' : null)}
          ${navLink(cur, '/admin/conteudos', 'video', 'Conteúdos e IA', 2)}
          ${navLink(cur, '/admin/gamificacao', 'trophy', 'Ranking e prêmios', 2)}
          <div class="nav-g">Gestão</div>
          ${navLink(cur, '/admin/relatorios', 'chart', 'Relatórios')}
          ${navLink(cur, '/admin/integracoes', 'plug', 'Integrações e regras')}
        </nav>
        <div class="foot"><div class="row" style="padding:10px;border-radius:12px;background:rgba(255,255,255,.06)">${avatar('Daniel Nissei', 'sm')}<div><b style="color:#fff;font-size:13px;display:block">Daniel</b><span class="small" style="color:#a9bdd6">Marketing · Nissei</span></div></div></div>
      </aside>
      <div class="main">
        <header class="topbar">
          <button class="iconbtn menu-toggle" data-act="menu" aria-label="Abrir menu">${icon('menu')}</button>
          <div class="seg-mini ops" data-tour="ops" title="Operações separadas na mesma plataforma">${OPS.map(([v, l]) => `<button class="${S.op === v ? 'on' : ''}" data-act="set-op" data-op="${v}">${l}</button>`).join('')}</div>
          <div class="search input-icon">${icon('search', 16)}<input class="input" placeholder="Buscar criador, @, cupom ou cidade" data-input="admin-search" style="height:40px;background:#fff"></div>
          <div class="right">
            <span class="tag sun">${icon('info', 13)} Integrações simuladas</span>
          </div>
        </header>
        ${body}
      </div>
    </div>`;
  };

  // ---------------------------------------------------------------- render
  let current = null;
  let afterFns = [];
  const render = () => {
    const { path, q } = parse();
    let match = null; let params = {};
    for (const r of routes) { const m = path.match(r.re); if (m) { match = r; r.keys.forEach((key, i) => { try { params[key] = decodeURIComponent(m[i + 1]); } catch (e) { params[key] = m[i + 1]; } }); break; } }
    if (!match) { match = routes[0]; params = {}; }
    acts = Object.assign({}, globalActs, coreActs);
    afterFns = [];
    const body = match.fn(params, q) || '';
    const shell = match.opts.shell;
    let html = demobar(match.opts.group || shell);
    if (shell === 'affiliate' && App.affiliateShell) html += App.affiliateShell(path, body);
    else if (shell === 'creator') html += creatorShell(path, body);
    else if (shell === 'admin') html += adminShell(path, body);
    else html += body;
    const app = document.getElementById('app');
    const samePage = current === path;
    const y = window.scrollY;
    app.innerHTML = html;
    document.body.classList.toggle('no-phases', !S.phases);
    document.title = (match.opts.title ? match.opts.title + ' · ' : '') + 'Nissei Creators · Mockup';
    afterFns.forEach((f) => f());
    if (samePage) window.scrollTo(0, y); else window.scrollTo(0, 0);
    current = path;
    tour.reapply();
  };
  window.addEventListener('hashchange', render);

  // ---------------------------------------------------------------- tour guiado
  const tour = {
    j: null, i: 0,
    start(id) {
      const j = App.journeys.find((x) => x.id === id); if (!j) return;
      closeModal(); this.j = j; this.i = 0; this.show();
    },
    show() {
      const st = this.j.steps[this.i];
      if (st.before) st.before();
      save();
      const want = st.go;
      if (want && ('#' + want) !== location.hash) { location.hash = want; } else { render(); }
    },
    reapply() {
      document.querySelectorAll('.tour-target').forEach((el) => el.classList.remove('tour-target', 'tour-rel'));
      const c = document.getElementById('coach'); if (c) c.remove();
      if (!this.j) return;
      const st = this.j.steps[this.i];
      const el = st.sel ? document.querySelector(st.sel) : null;
      const box = document.createElement('div'); box.className = 'coach'; box.id = 'coach';
      const last = this.i === this.j.steps.length - 1;
      box.innerHTML = `<div class="step">${esc(this.j.title)} · ${this.i + 1}/${this.j.steps.length}</div><h4>${st.title}</h4><p>${st.text}</p>
        <div class="acts"><div class="dots">${this.j.steps.map((_, i) => '<i class="' + (i === this.i ? 'on' : '') + '"></i>').join('')}</div>
        <div class="row" style="gap:6px"><button class="btn btn-ghost btn-sm" data-act="tour-end">${last ? 'Fechar' : 'Sair'}</button>
        ${this.i > 0 ? '<button class="btn btn-ghost btn-sm" data-act="tour-prev">' + icon('left', 14) + '</button>' : ''}
        ${last ? '<button class="btn btn-leaf btn-sm" data-act="journeys">Outras jornadas</button>' : '<button class="btn btn-primary btn-sm" data-act="tour-next">Próximo ' + icon('right', 14) + '</button>'}</div></div>`;
      document.body.appendChild(box);
      const place = () => {
        if (!el) { box.style.left = '50%'; box.style.top = '50%'; box.style.transform = 'translate(-50%,-50%)'; return; }
        const r = el.getBoundingClientRect(); const bw = box.offsetWidth; const bh = box.offsetHeight;
        let top = r.bottom + 14; if (top + bh > window.innerHeight - 10) top = Math.max(60, r.top - bh - 14);
        if (top < 60) top = Math.min(window.innerHeight - bh - 12, 70);
        let left = Math.min(Math.max(12, r.left), window.innerWidth - bw - 12);
        box.style.top = top + 'px'; box.style.left = left + 'px';
      };
      if (el) {
        el.classList.add('tour-target');
        if (getComputedStyle(el).position === 'static') el.classList.add('tour-rel');
        const r = el.getBoundingClientRect();
        if (r.top < 110 || r.bottom > window.innerHeight - 40) { el.scrollIntoView({ block: 'center' }); }
        requestAnimationFrame(place);
      } else place();
    },
    next() { if (this.i < this.j.steps.length - 1) { this.i++; this.show(); } },
    prev() { if (this.i > 0) { this.i--; this.show(); } },
    end() { this.j = null; this.reapply(); },
  };
  window.addEventListener('resize', () => { if (tour.j) tour.reapply(); });

  // ---------------------------------------------------------------- ações centrais
  const coreActs = {
    'noop': () => {},
    'admin-search': (el) => { clearTimeout(window._ts); window._ts = setTimeout(() => go('/admin/criadores?s=' + encodeURIComponent(el.value)), 450); },
    'creator-search': (el) => { clearTimeout(window._ts); window._ts = setTimeout(() => go('/app/campanhas?q=' + encodeURIComponent(el.value)), 450); },
    'set-op': (el) => { S.op = el.dataset.op; save(); const lbl = OPS.find((o) => o[0] === S.op)[1]; if (S.op === 'creators') go('/admin/creators'); else if (S.op === 'permutados') go('/admin/entregas'); else if (S.op === 'ugc') go('/admin/conteudos'); else render(); toast('Operação: ' + lbl, 'layers'); },
    'new-signup': () => { S.signup = null; save(); go('/cadastro'); },
    'menu': () => { const s = document.getElementById('side'); if (s) s.classList.toggle('open'); },
    'toggle-phases': () => { S.phases = !S.phases; save(); render(); toast(S.phases ? 'Etiquetas de fase visíveis (F1 · F2 · F3)' : 'Etiquetas de fase ocultas', 'eye'); },
    'feedback': () => { const path = location.hash.slice(1) || '/'; modal(modalH('Comentar esta tela', 'Seu comentário fica salvo e aparece em Escopo e fases, para a TrendsOn ajustar a proposta.') + `<div class="modal-b stack"><div class="small muted">${icon('pin', 13)} Tela: <b>${esc(document.title.split(' · ')[0] || path)}</b> <code>${esc(path)}</code></div><div class="field"><label>Comentário</label><textarea class="textarea" id="fb-text" placeholder="Ex.: aqui queremos ver também a margem do produto"></textarea></div><div class="field"><label>Quem está comentando</label><input class="input" id="fb-who" value="${esc(S.fbWho || '')}" placeholder="Ex.: Daniel · Nissei"></div></div><div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Cancelar</button><button class="btn btn-primary" data-act="feedback-save" data-path="${esc(path)}">Salvar comentário</button></div>`); },
    'feedback-save': (el) => { const t = document.getElementById('fb-text'); if (!t.value.trim()) { t.classList.add('err'); return; } S.fbWho = document.getElementById('fb-who').value.trim(); S.feedback = S.feedback || []; S.feedback.unshift({ path: el.dataset.path, title: document.title.split(' · ')[0], text: t.value.trim(), who: S.fbWho || 'Visitante', at: new Date().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) }); save(); closeModal(); toast('Comentário salvo. Veja todos em Escopo e fases', 'message'); },
    'reset': () => { if (!confirm('Recomeçar a demonstração do zero? Os dados preenchidos serão apagados.')) return; localStorage.removeItem(STORE_KEY); S = defaults(); App.S = S; tour.end(); go('/'); toast('Demonstração reiniciada', 'refresh'); },
    'tour-next': () => tour.next(), 'tour-prev': () => tour.prev(), 'tour-end': () => tour.end(),
    'journey': (el) => tour.start(el.dataset.id),
    'journeys': () => {
      tour.end();
      modal(modalH('Jornadas guiadas', 'Roteiros prontos para apresentar a plataforma em poucos minutos. Cada um percorre telas reais do mockup.') +
        '<div class="modal-b stack-sm">' + App.journeys.map((j, i) => `
          <div class="journey" data-act="journey" data-id="${j.id}" tabindex="0">
            <span class="n" style="background:${j.bg};color:${j.fg}">${icon(j.icon)}</span>
            <div style="flex:1"><h4>${i + 1}. ${j.title}</h4><p>${j.desc}</p><div class="small muted" style="margin-top:6px">${j.steps.length} passos · ${j.who}</div></div>
            ${icon('right', 18, 'muted')}
          </div>`).join('') + '</div><div class="modal-f"><span class="small muted" style="margin-right:auto">Dica: dá para clicar livremente em tudo a qualquer momento.</span></div>', { nofocus: true });
    },
    'notifs': (el) => {
      if (document.querySelector('.dropdown')) { closeDropdown(); return; }
      const d = document.createElement('div'); d.className = 'dropdown';
      d.innerHTML = '<div class="row-between" style="padding:14px 16px;border-bottom:1px solid var(--line)"><b>Notificações</b><button class="link small" data-act="notifs-read">Marcar como lidas</button></div>' +
        S.notifs.map((n) => `<div class="notif ${n.unread ? 'unread' : ''}" data-go="${n.go}"><span class="ico tag ${n.tone}" style="padding:0;width:34px;height:34px;justify-content:center;border-radius:10px">${icon(n.icon, 16)}</span><div><b style="font-size:13.5px">${esc(n.title)}</b><div class="small muted">${esc(n.text)}</div></div></div>`).join('') +
        '<div style="padding:10px 16px" class="small muted">Também enviadas por WhatsApp e e-mail, conforme suas preferências.</div>';
      el.parentElement.appendChild(d);
    },
    'notifs-read': () => { S.notifs.forEach((n) => { n.unread = false; }); save(); render(); },
  };

  // ---------------------------------------------------------------- API pública
  window.App = {
    get S() { return S; }, set S(v) { S = v; },
    after(f) { afterFns.push(f); },
    save, render, go, route, on, parse, esc, fmt, k, avatar, phase, level, completion, estimate, colorOf,
    toast, modal, modalH, closeModal, drawer, closeDrawer, tour,
    notify(n) { S.notifs.unshift(Object.assign({ id: 'n' + Date.now(), unread: true }, n)); save(); },
    journeys: [], LEVELS, brl, brl0, rateOf, commOf, catName, clone,
    campaign(id) { return S.campaigns.find((c) => c.id === id); },
    myCreator() { return VC.creators[0]; },
  };
  document.addEventListener('DOMContentLoaded', render);
})();
