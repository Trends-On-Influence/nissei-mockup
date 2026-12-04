/* Telas públicas: landing, cadastro em 5 passos, cadastro enviado e login */
(function () {
  'use strict';
  const { route, on, esc, toast, modal, modalH, closeModal, go, save, render, brl0 } = App;
  const VC = window.VC;
  const S = () => App.S;

  // Dia de pagamento (regra do programa), usado em mais de um texto desta tela
  const PAY_DAY = 10;
  const RETURN_DAYS = 7;

  // ------------------------------------------------------------ estilos locais
  if (!document.getElementById('pub-style')) {
    const st = document.createElement('style'); st.id = 'pub-style';
    st.textContent = `
    .pub-hero { display: grid; grid-template-columns: 1.1fr .9fr; gap: 48px; align-items: center; padding: 64px 0 72px; }
    .pub-hero h1 { font-family: var(--display); font-weight: 800; font-size: 50px; line-height: 1.06; letter-spacing: -.025em; margin: 18px 0; color: var(--teal-900); }
    .pub-hero h1 em { font-style: normal; color: var(--teal); background: linear-gradient(transparent 62%, #ffd20080 62%); }
    .pub-hero .lead { font-size: 18px; color: var(--ink-2); max-width: 540px; }
    .pub-hero .ctas { display: flex; gap: 12px; margin-top: 28px; flex-wrap: wrap; }
    .pub-hero .trust { display: flex; gap: 18px; margin-top: 24px; color: var(--muted); font-size: 13px; font-weight: 600; flex-wrap: wrap; }
    .pub-hero .trust span { display: inline-flex; gap: 6px; align-items: center; }
    .pub-hero .trust .ic { color: var(--leaf); }
    .pub-art { position: relative; padding: 18px 0 26px; }
    .pub-card { background: #fff; border-radius: 22px; box-shadow: var(--sh-3); padding: 22px; }
    .pub-calc { display: grid; gap: 8px; margin-top: 16px; padding: 14px; border-radius: 14px; background: var(--bg); font-size: 13.5px; }
    .pub-calc div { display: flex; justify-content: space-between; gap: 10px; }
    .pub-calc .tot { border-top: 1px dashed var(--line); padding-top: 8px; font-weight: 800; color: var(--leaf); font-size: 15px; }
    .pub-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 30px; }
    .pub-step { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 22px; position: relative; }
    .pub-step .n { width: 34px; height: 34px; border-radius: 50%; background: var(--teal); color: #fff; display: grid; place-items: center; font-weight: 800; margin-bottom: 14px; }
    .pub-step h3 { font-size: 16px; margin-bottom: 6px; }
    .pub-step p { color: var(--muted); font-size: 13.5px; }
    .pub-levels { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 22px; }
    .pub-level { background: #fff; border: 1px solid var(--line); border-radius: 16px; padding: 18px; text-align: center; }
    .pub-level b { display: block; font-size: 17px; }
    .pub-level .bonus { font-size: 24px; font-weight: 800; color: var(--teal); margin: 6px 0 2px; }
    .pub-prizes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-top: 28px; }
    .pub-prize { background: #fff; border: 1px solid var(--line); border-radius: 18px; padding: 22px; display: flex; gap: 14px; align-items: flex-start; }
    .pub-prize .pos { width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; flex-shrink: 0; background: var(--sun-100); color: #9a6212; }
    .pub-rates { background: #fff; border: 1px solid var(--line); border-radius: 18px; overflow: hidden; margin-top: 28px; }
    .pub-rates .blocked td { background: var(--coral-100); color: #8a2f28; }
    .pub-faq { display: grid; gap: 10px; margin-top: 26px; max-width: 820px; }
    .pub-faq details { background: #fff; border: 1px solid var(--line); border-radius: 14px; padding: 4px 18px; }
    .pub-faq summary { cursor: pointer; font-weight: 700; padding: 14px 0; list-style: none; display: flex; justify-content: space-between; gap: 12px; }
    .pub-faq summary::-webkit-details-marker { display: none; }
    .pub-faq summary::after { content: '+'; font-size: 20px; color: var(--teal); line-height: 1; }
    .pub-faq details[open] summary::after { content: '\\2212'; }
    .pub-faq details p { color: var(--ink-2); padding: 0 0 16px; }
    .pub-social { display: grid; gap: 10px; }
    .pub-social .btn { justify-content: flex-start; height: 52px; font-size: 15px; }
    .pub-social.err .btn { box-shadow: inset 0 0 0 1px var(--coral); }
    .pub-conn { display: flex; gap: 12px; align-items: center; padding: 14px 16px; border-radius: 14px; background: var(--leaf-50); border: 1px solid #bfe3c9; }
    .pub-opt { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; border-radius: 14px; border: 1px solid var(--line); background: #fff; cursor: pointer; }
    .pub-opt.on { border-color: var(--teal); background: var(--teal-50); }
    .pub-opt.err { border-color: var(--coral); }
    .pub-video { position: relative; border-radius: 16px; overflow: hidden; aspect-ratio: 16 / 9; display: grid; place-items: center; cursor: pointer; }
    .pub-video .play { width: 64px; height: 64px; border-radius: 50%; background: rgba(255,255,255,.95); color: var(--teal); display: grid; place-items: center; position: relative; z-index: 1; }
    .pub-time { display: grid; gap: 14px; text-align: left; }
    .pub-time .it { display: flex; gap: 12px; align-items: flex-start; }
    .pub-time .it .n { width: 28px; height: 28px; border-radius: 50%; background: var(--teal-50); color: var(--teal); display: grid; place-items: center; font-weight: 800; font-size: 13px; flex-shrink: 0; }
    @media (max-width: 900px) {
      .pub-hero { grid-template-columns: 1fr; padding: 36px 0; gap: 28px; }
      .pub-hero h1 { font-size: 36px; }
      .pub-steps, .pub-levels { grid-template-columns: repeat(2, 1fr); }
      .pub-prizes { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .pub-steps, .pub-levels { grid-template-columns: 1fr; }
      .pub-hero h1 { font-size: 31px; }
      .pub-rates table.t th, .pub-rates table.t td { padding: 10px; }
    }`;
    document.head.appendChild(st);
  }

  const brand = () => '<div class="brand-mark"><img class="bm-logo" src="assets/logo-nissei.png?v=2" alt="Nissei · mais que farmácia"><div><b class="bm-prog">Creators</b><span>Programa de afiliados</span></div></div>';
  const cats = () => App.S.categories || VC.CATEGORIES;

  const pubNav = () => `
    <header class="pub-nav"><div class="in">
      <a href="#/" data-go="/" aria-label="Nissei Creators">${brand()}</a>
      <nav><a href="#/" data-act="scroll" data-to="como">Como funciona</a><a href="#/" data-act="scroll" data-to="comissao">Comissões</a><a href="#/" data-act="scroll" data-to="premios">Prêmios</a><a href="#/" data-act="scroll" data-to="duvidas">Dúvidas</a></nav>
      <div class="right"><button class="btn btn-ghost" data-go="/entrar">Entrar</button><button class="btn btn-primary" data-act="new-signup">Quero ser Creator</button></div>
    </div></header>`;

  // ------------------------------------------------------------ landing
  route('/', { shell: null, group: 'public', title: 'Início' }, () => {
    on('scroll', (el) => { const t = document.getElementById(el.dataset.to); if (t) t.scrollIntoView({ behavior: 'smooth' }); });

    const list = cats();
    const open = list.filter((c) => !c.blocked);
    const rates = open.map((c) => c.rate);
    const minR = rates.length ? Math.min.apply(null, rates) : 0;
    const maxR = rates.length ? Math.max.apply(null, rates) : 0;
    const topBonus = App.LEVELS[App.LEVELS.length - 1][2];
    const dermo = list.find((c) => c.id === 'dermo') || open[0];
    const exSale = 200;
    const exRate = dermo ? App.rateOf(dermo.id) : 0;
    const exLevel = App.LEVELS[1] || App.LEVELS[0];
    const exComm = exSale * (exRate + exLevel[2]) / 100;

    return `<div class="landing">${pubNav()}
      <section class="wrap pub-hero">
        <div>
          <span class="eyebrow">${icon('megaphone', 14)} Campanhas abertas agora para novos creators</span>
          <h1>Ganhe <em>comissão</em> indicando produtos que você já usa.</h1>
          <p class="lead">Entre no programa de afiliados da Nissei, receba seu cupom de desconto e ganhe de ${minR}% a ${maxR}% sobre cada venda feita com ele, mais bônus conforme você cresce.</p>
          <div class="ctas">
            <button class="btn btn-primary btn-lg" data-act="new-signup" data-tour="pub-hero">Quero ser Creator ${icon('arrow', 16)}</button>
            <button class="btn btn-ghost btn-lg" data-go="/entrar">Já tenho cadastro</button>
          </div>
          <div class="trust"><span>${icon('checkCircle', 15)} Cadastro gratuito</span><span>${icon('wallet', 15)} Pagamento por Pix todo mês</span><span>${icon('tag', 15)} Cupom só seu</span></div>
        </div>
        <div class="pub-art">
          <div class="pub-card">
            <div class="row-between"><div class="row">${App.avatar('Bruna Takeda', 'sm')}<div><b style="font-size:13.5px">Exemplo de creator</b><div class="small muted">Nível ${esc(exLevel[0])}</div></div></div><span class="tag leaf">${icon('checkCircle', 12)} Cupom ativo</span></div>
            <div style="text-align:center;margin:18px 0 6px"><span class="coupon">${icon('tag', 20)} SEUNOME10</span></div>
            <p class="small muted" style="text-align:center">Seu seguidor ganha desconto. Você ganha comissão.</p>
            <div class="pub-calc">
              <div><span class="muted">Venda de ${esc(dermo ? dermo.name : 'produtos')}</span><b>${App.brl(exSale)}</b></div>
              <div><span class="muted">Taxa da categoria</span><b>${exRate}%</b></div>
              <div><span class="muted">Bônus do nível ${esc(exLevel[0])}</span><b>+${exLevel[2]} p.p.</b></div>
              <div class="tot"><span>Sua comissão</span><span>${App.brl(exComm)}</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section" id="como" style="background:#fff"><div class="wrap">
        <span class="eyebrow">Como funciona</span>
        <h2 class="big" style="margin-top:12px">Do cadastro ao Pix em 4 passos</h2>
        <div class="pub-steps">
          ${[['Cadastre-se', 'Entre com Instagram, TikTok ou e-mail e preencha seus dados em poucos minutos.'],
             ['Ganhe seu cupom', 'Depois da análise, você recebe um cupom de desconto só seu, pelo WhatsApp.'],
             ['Divulgue', 'Escolha as campanhas e os produtos que combinam com você e mostre o cupom nos seus conteúdos.'],
             ['Receba todo mês por Pix', 'Calculamos sua comissão sozinhos no fechamento do mês e pagamos por Pix.']]
            .map(([t, d], i) => `<div class="pub-step"><div class="n">${i + 1}</div><h3>${t}</h3><p>${d}</p></div>`).join('')}
        </div>
      </div></section>

      <section class="section" id="comissao"><div class="wrap">
        <span class="eyebrow">Comissões</span>
        <h2 class="big" style="margin-top:12px">Quanto você ganha em cada categoria</h2>
        <p class="muted" style="margin-top:10px;max-width:680px">A comissão final é a taxa da categoria somada ao bônus do seu nível. Quanto mais você vende, maior o bônus. Produtos da marca própria Nissei pagam mais.</p>
        <div class="pub-rates" data-tour="pub-rates"><div class="table-wrap"><table class="t">
          <thead><tr><th>Categoria</th><th>Comissão</th><th>Com bônus do nível ${esc(App.LEVELS[App.LEVELS.length - 1][0])}</th></tr></thead>
          <tbody>${list.map((c) => c.blocked
            ? `<tr class="blocked"><td><b>${icon('lock', 14)} ${esc(c.name)}</b></td><td colspan="2"><b>Fora do programa.</b> Publicidade regulada pela ANVISA (RDC 96/2008) e pelo CONAR.</td></tr>`
            : `<tr><td><b>${esc(c.name)}</b> ${c.own ? '<span class="tag sun">Margem maior</span>' : ''}</td><td><b>${c.rate}%</b></td><td>até <b>${c.rate + topBonus}%</b></td></tr>`).join('')}</tbody>
        </table></div></div>
        <p class="small muted" style="margin-top:12px">Valores sujeitos às regras da campanha. Vendas ficam pendentes por ${RETURN_DAYS} dias, prazo de devolução, antes de virarem comissão aprovada.</p>

        <h3 style="margin-top:44px;font-size:20px">Níveis e bônus</h3>
        <div class="pub-levels">${App.LEVELS.map((l) => `<div class="pub-level"><b>${esc(l[0])}</b><div class="bonus">${l[2] ? '+' + l[2] + ' p.p.' : 'Base'}</div><div class="small muted">${l[1] ? 'a partir de ' + brl0(l[1]) + ' em vendas' : 'ao entrar no programa'}</div></div>`).join('')}</div>
      </div></section>

      <section class="section" id="premios" style="background:#fff"><div class="wrap">
        <span class="eyebrow">${icon('trophy', 14)} Prêmios do mês</span>
        <h2 class="big" style="margin-top:12px">Quem mais vende, mais ganha</h2>
        <p class="muted" style="margin-top:10px;max-width:640px">Os 3 creators com mais vendas no mês entram no pódio e levam um brinde, além da comissão.</p>
        <div class="pub-prizes">${((S().prizes && S().prizes.length) ? S().prizes : VC.PRIZES).map((p) => `<div class="pub-prize"><span class="pos">${icon(p.icon, 22)}</span><div><b>${p.pos}º lugar</b><p class="muted" style="margin-top:4px">${esc(p.title)}</p></div></div>`).join('')}</div>
      </div></section>

      <section class="section" id="duvidas"><div class="wrap">
        <span class="eyebrow">Dúvidas frequentes</span>
        <h2 class="big" style="margin-top:12px">Antes de se cadastrar</h2>
        <div class="pub-faq">
          <details><summary>Quem pode participar?</summary><p>Criadores de conteúdo com perfil público no Instagram ou no TikTok, a partir de 1 mil seguidores, maiores de 18 anos, das praças onde a Nissei atua (hoje ${Object.keys(VC.UF).map((u) => esc(VC.UF[u].n)).join(', ')}). Todo cadastro passa por uma análise rápida.</p></details>
          <details><summary>Quando eu recebo?</summary><p>No fim de cada mês a plataforma calcula sua comissão automaticamente, a partir das vendas feitas com o seu cupom. As vendas ficam pendentes por ${RETURN_DAYS} dias por causa do prazo de devolução, e o pagamento sai por Pix até o dia ${PAY_DAY} do mês seguinte.</p></details>
          <details><summary>Preciso de CNPJ?</summary><p>Não. Você pode receber como pessoa física (RPA). Se já tem MEI, também pode receber emitindo nota fiscal. Você escolhe no cadastro.</p></details>
          <details><summary>Posso divulgar medicamentos?</summary><p>Não. Medicamentos ficam fora do programa, porque a publicidade deles é regulada pela ANVISA (RDC 96/2008) e pelo CONAR. Todo conteúdo precisa trazer a sinalização #publi.</p></details>
          <details><summary>Quanto custa participar?</summary><p>Nada. O cadastro e o cupom são gratuitos. Algumas campanhas também enviam produtos para quem for selecionado.</p></details>
          <details><summary>Como funciona o cupom?</summary><p>Cada creator recebe um cupom próprio. Quando alguém compra no e-commerce da Nissei usando o seu cupom, a venda é atribuída a você e vira comissão.</p></details>
        </div>
      </div></section>

      <section class="section" style="background:#fff;padding-top:48px"><div class="wrap">
        <div class="cta-band">
          <div><h2>Pronto para começar?</h2><p style="color:#cfe0f3;margin-top:6px">Leva poucos minutos e é gratuito.</p></div>
          <div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost btn-lg" data-go="/entrar">Entrar</button><button class="btn btn-leaf btn-lg" data-act="new-signup">Quero ser Creator ${icon('arrow', 16)}</button></div>
        </div>
        <footer class="pub-foot"><span>© 2027 Nissei · Programa Nissei Creators</span><span>Termos do programa · Política de privacidade · Regras de publicidade</span></footer>
      </div></section>
    </div>`;
  });

  // ------------------------------------------------------------ cadastro em 5 passos
  const STEPS = [
    { t: 'Entrar com sua rede', d: 'Conecte o Instagram ou o TikTok e preenchemos seu perfil sozinhos' },
    { t: 'Seus dados', d: 'Contato e localização' },
    { t: 'Redes e nichos', d: 'Para escolher as campanhas certas para você' },
    { t: 'Recebimento', d: 'Como você quer receber a comissão' },
    { t: 'Termos do programa', d: 'Regras de publicidade e privacidade' },
  ];
  const SOCIAL = {
    instagram: { name: 'Instagram', handle: '@gabiribeiro.skin', followers: 15600 },
    tiktok: { name: 'TikTok', handle: '@gabiribeiro', followers: 9400 },
  };
  const blank = () => ({ via: '', name: '', email: '', phone: '', cpf: '', uf: '', city: '', handle: '', followers: '', niches: [], video: '', pix: '', payType: '', rules: false, lgpd: false, wpp: false });
  const ensureSignup = () => {
    const s = S();
    if (!s.signup || s.signup.done) s.signup = { step: 0, done: false, data: blank() };
    s.signup.data = Object.assign(blank(), s.signup.data || {});
    s.signup.step = Math.min(Math.max(s.signup.step || 0, 0), STEPS.length - 1);
    return s.signup;
  };
  const digits = (v) => String(v || '').replace(/\D/g, '');
  const maskCpf = (v) => { const x = digits(v).slice(0, 11); return x.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
  const maskPhone = (v) => { const x = digits(v).slice(0, 11); if (x.length <= 2) return x ? '(' + x : ''; if (x.length <= 6) return '(' + x.slice(0, 2) + ') ' + x.slice(2); if (x.length <= 10) return '(' + x.slice(0, 2) + ') ' + x.slice(2, 6) + '-' + x.slice(6); return '(' + x.slice(0, 2) + ') ' + x.slice(2, 7) + '-' + x.slice(7); };
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());

  const REQ = [
    (d) => (d.via ? [] : ['via']),
    (d) => ['name', 'email', 'phone', 'cpf', 'uf', 'city'].filter((k) => {
      if (k === 'email') return !validEmail(d.email);
      if (k === 'phone') return digits(d.phone).length < 10;
      if (k === 'cpf') return digits(d.cpf).length !== 11;
      return !String(d[k] || '').trim();
    }),
    (d) => ['handle', 'followers', 'niches'].filter((k) => (k === 'niches' ? !d.niches.length : !String(d[k] || '').trim())),
    (d) => ['pix', 'payType'].filter((k) => !String(d[k] || '').trim()),
    (d) => ['rules', 'lgpd', 'wpp'].filter((k) => !d[k]),
  ];

  route('/cadastro', { shell: null, group: 'public', title: 'Cadastro' }, () => {
    const su = ensureSignup(); const d = su.data; const st = STEPS[su.step];
    const inp = (key, label, ph, type, hint) => `<div class="field"><label for="f-${key}">${label}</label><input id="f-${key}" class="input" type="${type || 'text'}" name="${key}" value="${esc(d[key] || '')}" placeholder="${esc(ph || '')}" data-input="sf" autocomplete="off">${hint ? '<span class="hint">' + hint + '</span>' : ''}</div>`;

    on('sf-social', (el) => {
      const p = el.dataset.p;
      d.via = p;
      if (SOCIAL[p]) {
        d.handle = SOCIAL[p].handle; d.followers = String(SOCIAL[p].followers);
        if (!d.name) d.name = 'Gabriela Ribeiro';
        toast('Conectado com ' + SOCIAL[p].name + ' (simulado). Preenchemos seu @ e seus seguidores.', 'checkCircle');
      } else {
        d.handle = ''; d.followers = '';
        toast('Vamos usar seu e-mail. Você informa o @ e os seguidores no passo 3.', 'mail');
      }
      save(); render();
    });
    on('sf-unlink', () => { d.via = ''; d.handle = ''; d.followers = ''; save(); render(); });
    on('sf-chip', (el) => { const v = el.dataset.v; const i = d.niches.indexOf(v); if (i >= 0) d.niches.splice(i, 1); else d.niches.push(v); save(); render(); });
    on('sf-pay', (el) => { d.payType = el.dataset.v; save(); render(); });
    on('sf-check', (el) => { d[el.name] = el.checked; save(); const c = el.closest('.check'); if (c) c.classList.remove('err'); });
    on('sf', (el) => {
      if (el.name === 'cpf') el.value = maskCpf(el.value);
      if (el.name === 'phone') el.value = maskPhone(el.value);
      if (el.name === 'followers') el.value = digits(el.value);
      d[el.name] = el.value; el.classList.remove('err');
      if (el.name === 'uf') { d.city = ''; save(); render(); } else save();
    });
    on('sf-back', () => { if (su.step > 0) { su.step--; save(); render(); } else go('/'); });
    on('sf-fill', () => {
      Object.assign(d, {
        via: d.via || 'instagram', name: 'Gabriela Ribeiro', email: 'gabriela.ribeiro@email.com', phone: '(41) 99871-3320', cpf: '392.481.077-05',
        uf: 'PR', city: 'Curitiba', handle: d.handle || SOCIAL.instagram.handle, followers: d.followers || String(SOCIAL.instagram.followers),
        niches: ['Skincare', 'Lifestyle'], video: 'instagram.com/gabiribeiro.skin/reels', pix: 'gabriela.ribeiro@email.com', payType: 'Pessoa física (RPA)', rules: true, lgpd: true, wpp: true,
      });
      save(); render(); toast('Exemplo preenchido. É só avançar.', 'sparkles');
    });
    on('sf-next', () => {
      const missing = REQ[su.step](d);
      if (missing.length) {
        missing.forEach((key) => {
          if (key === 'via') { const b = document.querySelector('.pub-social'); if (b) b.classList.add('err'); return; }
          const el = document.querySelector('[name="' + key + '"]');
          if (!el) return;
          el.classList.add('err');
          const c = el.closest('.check, .pub-opt'); if (c) c.classList.add('err');
        });
        toast(su.step === 0 ? 'Escolha como você quer entrar para continuar' : 'Revise os campos destacados para continuar', 'alert'); return;
      }
      if (su.step === 2 && Number(digits(d.followers)) < 1000) {
        const el = document.querySelector('[name="followers"]'); if (el) el.classList.add('err');
        toast('O programa começa em 1.000 seguidores. Informe o número atual do seu perfil principal.', 'alert'); return;
      }
      if (su.step < STEPS.length - 1) { su.step++; save(); render(); return; }
      su.done = true; save(); go('/cadastro/enviado');
    });

    let body = '';
    if (su.step === 0) {
      body = d.via
        ? `<div class="stack"><div class="pub-conn">${icon('checkCircle', 22)}<div style="flex:1;min-width:0"><b>${d.via === 'email' ? 'Cadastro por e-mail' : 'Conectado ao ' + esc(SOCIAL[d.via].name)}</b><div class="small muted">${d.via === 'email' ? 'Você informa seu perfil no passo 3.' : esc(d.handle) + ' · ' + App.fmt(Number(d.followers)) + ' seguidores'}</div></div><button class="link small" data-act="sf-unlink">Trocar</button></div>
          <div class="notice">${icon('shield', 18)}<div>Só lemos o seu @ e o número de seguidores. Nunca publicamos nada no seu nome.</div></div></div>`
        : `<div class="pub-social" data-tour="signup-social">
            <button class="btn btn-ghost" data-act="sf-social" data-p="instagram">${icon('instagram', 20)} Continuar com Instagram</button>
            <button class="btn btn-ghost" data-act="sf-social" data-p="tiktok">${icon('tiktok', 20)} Continuar com TikTok</button>
            <button class="btn btn-ghost" data-act="sf-social" data-p="email">${icon('mail', 20)} Continuar com e-mail</button>
          </div><p class="small muted" style="margin-top:14px">Ao conectar, preenchemos seu @ e seus seguidores automaticamente. Esta é uma simulação: nenhuma conta real é acessada.</p>`;
      if (d.via) body = body.replace('<div class="stack">', '<div class="stack" data-tour="signup-social">');
    }
    if (su.step === 1) body = `<div class="stack">
      ${inp('name', 'Nome completo', 'Como está no seu documento')}
      <div class="grid2">${inp('email', 'E-mail', 'voce@email.com', 'email')}${inp('phone', 'Celular (WhatsApp)', '(00) 00000-0000', 'tel', 'Enviamos seu cupom e os briefings por aqui.')}</div>
      ${inp('cpf', 'CPF', '000.000.000-00', 'text', 'Usado só para o pagamento. Aparece mascarado no painel.')}
      <div class="grid2">
        <div class="field"><label for="f-uf">Estado</label><select id="f-uf" class="select" name="uf" data-change="sf"><option value="">Selecione</option>${Object.keys(VC.UF).map((u) => `<option value="${u}" ${d.uf === u ? 'selected' : ''}>${esc(VC.UF[u].n)}</option>`).join('')}</select></div>
        <div class="field"><label for="f-city">Cidade</label><select id="f-city" class="select" name="city" data-change="sf" ${d.uf ? '' : 'disabled'}><option value="">${d.uf ? 'Selecione' : 'Escolha o estado primeiro'}</option>${d.uf ? VC.UF[d.uf].cities.map((c) => `<option ${d.city === c ? 'selected' : ''}>${esc(c)}</option>`).join('') : ''}</select></div>
      </div>
      <div class="notice">${icon('pin', 18)}<div>O programa começa nas praças onde a Nissei atua. Se a sua cidade ainda não aparece, avisamos assim que ela entrar.</div></div></div>`;
    if (su.step === 2) body = `<div class="stack">
      <div class="grid2">${inp('handle', 'Perfil principal (@)', '@seuperfil', 'text', d.via && d.via !== 'email' ? 'Veio da sua conta conectada.' : '')}${inp('followers', 'Seguidores', '0', 'text')}</div>
      <div class="field"><label>Seus nichos <span class="muted" style="font-weight:600">(escolha um ou mais)</span></label><div class="chips" name="niches">${VC.NICHES.map((n) => { const on_ = d.niches.includes(n); return `<span class="chip ${on_ ? 'on' : ''}" data-act="sf-chip" data-v="${esc(n)}" role="checkbox" aria-checked="${on_}" tabindex="0">${on_ ? icon('check', 13) : ''}${esc(n)}</span>`; }).join('')}</div></div>
      ${inp('video', 'Link de um vídeo seu (opcional)', 'https://', 'text', 'Ajuda o time a conhecer o seu estilo e acelera a aprovação.')}
      <div class="notice leaf">${icon('users', 18)}<div>O programa é voltado a nano e microinfluenciadores, ou seja, perfis a partir de 1 mil seguidores.</div></div></div>`;
    if (su.step === 3) body = `<div class="stack">
      ${inp('pix', 'Chave Pix', 'CPF, e-mail, celular ou chave aleatória', 'text', 'A comissão do mês cai nesta chave.')}
      <div class="field"><label>Como você vai receber?</label><div class="stack-sm" name="payType">
        ${[['Pessoa física (RPA)', 'Sem CNPJ. Emitimos o recibo de pagamento autônomo (RPA) e descontamos os impostos devidos.'], ['MEI ou empresa (nota fiscal)', 'Você emite uma nota fiscal para a Nissei a cada fechamento.']]
          .map(([v, t]) => `<div class="pub-opt ${d.payType === v ? 'on' : ''}" data-act="sf-pay" data-v="${esc(v)}" role="radio" aria-checked="${d.payType === v}" tabindex="0"><span style="margin-top:2px">${icon(d.payType === v ? 'checkCircle' : 'wallet', 18)}</span><div><b>${esc(v)}</b><div class="small muted">${esc(t)}</div></div></div>`).join('')}
      </div></div>
      <div class="notice">${icon('info', 18)}<div>O pagamento sai por Pix até o dia ${PAY_DAY} do mês seguinte. Vendas ficam pendentes por ${RETURN_DAYS} dias por causa do prazo de devolução. Confirmaremos a forma fiscal com o financeiro da Nissei.</div></div></div>`;
    if (su.step === 4) body = `<div class="stack">
      <div class="notice sun">${icon('alert', 18)}<div><b>Regras de publicidade.</b> Todo conteúdo precisa trazer a sinalização <b>#publi</b>. Medicamentos ficam fora do programa e não podem ser divulgados (ANVISA, RDC 96/2008, e CONAR).</div></div>
      <label class="check"><input type="checkbox" name="rules" ${d.rules ? 'checked' : ''} data-change="sf-check"> <span>Li e aceito as regras de publicidade do programa: uso de #publi e nenhuma divulgação de medicamentos. <b>(obrigatório)</b></span></label>
      <label class="check"><input type="checkbox" name="lgpd" ${d.lgpd ? 'checked' : ''} data-change="sf-check"> <span>Li e aceito os Termos do programa e a Política de privacidade (LGPD). <b>(obrigatório)</b></span></label>
      <label class="check"><input type="checkbox" name="wpp" ${d.wpp ? 'checked' : ''} data-change="sf-check"> <span>Autorizo a Nissei a falar comigo pelo WhatsApp sobre o cupom, as campanhas e os pagamentos. <b>(obrigatório)</b></span></label>
      <div class="notice">${icon('shield', 18)}<div>Você pode mudar essas escolhas ou pedir a exclusão dos seus dados quando quiser, em Meu perfil, aba Privacidade.</div></div></div>`;

    return `<div class="auth">
      <aside class="auth-side">
        <div style="background:#fff;padding:10px 14px;border-radius:12px;align-self:flex-start">${brand()}</div>
        <h2>Entre para o grupo de creators da Nissei.</h2>
        <div class="auth-steps">${STEPS.map((s, i) => `<div class="st ${i === su.step ? 'on' : i < su.step ? 'done' : ''}"><span class="n">${i < su.step ? icon('check', 14) : i + 1}</span><div>${s.t}</div></div>`).join('')}</div>
        <div class="small" style="margin-top:auto;color:#9db6d3">${icon('shield', 14)} Seus dados ficam protegidos e só são usados no programa.</div>
      </aside>
      <main class="auth-main" data-tour="signup-form">
        <div class="row-between"><span class="small muted strong">Passo ${su.step + 1} de ${STEPS.length}</span><button class="link small" data-act="sf-fill">${icon('sparkles', 14)} Preencher exemplo</button></div>
        <div class="progress" style="margin:10px 0 24px"><i style="width:${(su.step + 1) / STEPS.length * 100}%"></i></div>
        <h1>${st.t}</h1><p class="sub">${st.d}</p>
        ${body}
        <div class="form-foot"><button class="btn btn-ghost" data-act="sf-back">${icon('left', 16)} Voltar</button><button class="btn btn-primary" data-act="sf-next" data-tour="signup-next">${su.step === STEPS.length - 1 ? 'Enviar cadastro' : 'Continuar'} ${icon('right', 16)}</button></div>
        ${su.step === 0 ? '<p class="small muted" style="margin-top:16px">Já tem cadastro? <a class="link" data-go="/entrar">Entrar</a></p>' : ''}
      </main>
    </div>`;
  });

  // ------------------------------------------------------------ cadastro enviado
  route('/cadastro/enviado', { shell: null, group: 'public', title: 'Cadastro em análise' }, () => {
    const su = S().signup; const d = (su && su.data) || {};
    const first = String(d.name || 'Gabriela Ribeiro').trim().split(' ')[0];
    on('welcome-video', () => toast('Aqui toca o vídeo de boas-vindas de 2 minutos. No produto real, ele é gravado pelo time da Nissei.', 'play'));
    on('again', () => { S().signup = null; save(); go('/cadastro'); });
    return `<div style="min-height:calc(100vh - var(--demo-h));display:grid;grid-template-columns:minmax(0,1fr);place-items:center;padding:24px;background:var(--cream)">
      <div class="card" style="max-width:640px;width:100%;padding:clamp(18px,5vw,36px);text-align:center" data-tour="signup-sent">
        <div style="width:72px;height:72px;border-radius:50%;background:var(--sun-100);color:#9a6212;display:grid;place-items:center;margin:0 auto 16px">${icon('clock', 34)}</div>
        <span class="tag sun">Em análise</span>
        <h1 style="font-size:26px;font-weight:800;margin-top:10px">Cadastro em análise (até 48 h)</h1>
        <p class="muted" style="margin:8px 0 22px">${esc(first)}, recebemos o seu cadastro${d.handle ? ' de <b style="color:var(--ink)">' + esc(d.handle) + '</b>' : ''}${d.city ? ' em ' + esc(d.city) + '/' + esc(d.uf) : ''}. Veja o que acontece agora.</p>
        <div class="pub-time" style="background:var(--bg);border-radius:14px;padding:18px;margin-bottom:20px">
          <div class="it"><span class="n">1</span><div><b>Triagem</b><div class="small muted">O time da Nissei confere seu perfil, a praça e as regras de publicidade.</div></div></div>
          <div class="it"><span class="n">2</span><div><b>Aprovação pelo WhatsApp</b><div class="small muted">Você recebe o aviso no número que informou, junto com o seu cupom individual.</div></div></div>
          <div class="it"><span class="n">3</span><div><b>Escolha uma campanha</b><div class="small muted">Entre na área do criador, assista ao vídeo de início e participe da primeira campanha.</div></div></div>
        </div>
        <div class="pub-video thumb teal" data-act="welcome-video" role="button" tabindex="0" aria-label="Assistir ao vídeo de boas-vindas"><span class="play">${icon('play', 26)}</span><span style="position:absolute;left:14px;bottom:10px;z-index:1;font-weight:700;font-size:13px">Boas-vindas ao Nissei Creators · 2 min</span></div>
        <div class="stack-sm" style="margin-top:22px">
          <button class="btn btn-primary btn-lg btn-block" data-go="/app">Ver como fica a área do criador ${icon('arrow', 16)}</button>
          <button class="btn btn-ghost btn-block" data-go="/">Voltar ao início</button>
        </div>
      </div></div>`;
  });

  // ------------------------------------------------------------ login
  route('/entrar', { shell: null, group: 'public', title: 'Entrar' }, () => {
    on('login-social', (el) => { toast('Conectado com ' + el.dataset.n + ' (simulado)', 'checkCircle'); go('/app'); });
    on('magic', () => {
      const v = (document.getElementById('lg-email') || {}).value || '';
      if (!validEmail(v)) { const el = document.getElementById('lg-email'); if (el) el.classList.add('err'); toast('Informe um e-mail válido', 'alert'); return; }
      modal(modalH('Link enviado!', 'Enviamos um link de acesso para <b>' + esc(v) + '</b>. Ele vale por 15 minutos.') + '<div class="modal-f"><button class="btn btn-ghost" data-act="close-modal">Fechar</button><button class="btn btn-primary" data-act="magic-ok">Simular clique no link</button></div>', { nofocus: true });
    });
    on('magic-ok', () => { closeModal(); go('/app'); });
    const email = (S().me && S().me.email) || '';
    return `<div style="min-height:calc(100vh - var(--demo-h));display:grid;place-items:center;padding:24px;background:var(--cream)">
      <div class="card" style="max-width:420px;width:100%;padding:32px">
        <div style="display:flex;justify-content:center;margin-bottom:18px">${brand()}</div>
        <h1 style="font-size:22px;font-weight:800;text-align:center">Entrar na sua conta</h1>
        <p class="muted" style="text-align:center;margin:6px 0 22px">Área do criador Nissei Creators</p>
        <div class="stack">
          <button class="btn btn-ghost btn-block" data-act="login-social" data-n="Instagram">${icon('instagram', 18)} Entrar com Instagram</button>
          <button class="btn btn-ghost btn-block" data-act="login-social" data-n="TikTok">${icon('tiktok', 18)} Entrar com TikTok</button>
          <div class="row" style="gap:10px"><div class="divider" style="flex:1"></div><span class="small muted">ou</span><div class="divider" style="flex:1"></div></div>
          <div class="field"><label for="lg-email">E-mail</label><input id="lg-email" class="input" type="email" value="${esc(email)}" placeholder="voce@email.com"></div>
          <button class="btn btn-primary btn-block" data-act="magic">${icon('mail', 16)} Receber link de acesso por e-mail</button>
        </div>
        <p class="small muted" style="text-align:center;margin-top:18px">Ainda não tem conta? <a class="link" data-act="new-signup">Quero ser Creator</a></p>
      </div></div>`;
  });
})();
