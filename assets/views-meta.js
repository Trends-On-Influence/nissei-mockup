/* Escopo e fases (checklist de entregas) + jornadas guiadas */
(function () {
  'use strict';
  const { route, esc, on } = App;
  const VC = window.VC;
  const S = () => App.S;

  // Os 17 pontos da reunião de 04/12/2026 com Daniel e Carol (Marketing Nissei)
  const POINTS = [
    'Grupo de afiliados nano e micro, foco no comissionado, permutado como plus',
    'Criadores se cadastram sozinhos por um link no Instagram da Nissei',
    'Nissei disponibiliza campanhas e os criadores entram (produto, comissão ou os dois)',
    'Cupom de desconto próprio para cada criador; link parametrizado depois',
    'Ver o perfil do criador e os vídeos feitos para a campanha',
    'Cálculo e exibição automática da comissão ao fim do mês',
    'Uso de cada cupom medido pelo e-commerce, integração via API',
    'Comissão de 5 a 10%, talvez por categoria, com margem maior para marca própria',
    'Modelo "TikTok Shop": o criador escolhe o produto',
    'Cerca de 5 mil cadastros, triagem da base e expansão por praça',
    'Gamificação (top 3 com brinde) e onboarding com vídeo, suporte e acompanhamento',
    'Gestão operacional do modelo 1: campanhas, WhatsApp, calendário, kanban, revisão, funil, desabilitar, IA e operações separadas',
    'Itens da demo da Natura: login com Instagram, hashtag, métricas, ranking, IA de comentários, galeria e direito de imagem',
    'Custo por mês e por ano para apresentar na convenção',
    'Plataforma da Nissei, sob medida, com suporte contínuo e busca de permutados por região',
    'Acesso para navegar (o próprio mockup serve)',
    'Prazos: mockup e proposta até 15/12, tudo pronto até 20/12',
  ];

  // [fase, entrega, fala do cliente, tela (ou null), pontos da reunião]
  const SCOPE = [
    { g: 'Entrada dos criadores', items: [
      [1, 'Página pública do programa para divulgar no Instagram da Nissei', '“Estamos com campanha ativa, entrem lá”', '/', [2]],
      [1, 'Cadastro sozinho em 5 passos, com validação e consentimentos', 'Os criadores se cadastram por um link', '/cadastro', [2, 10]],
      [1, 'Entrada com Instagram ou TikTok, que já traz o @ e os seguidores', 'Demo da Natura: login com Instagram', '/entrar', [13]],
      [1, 'Triagem dos cadastros com score, alertas e aprovação em lote', '“Depois haverá triagem e higiene da base”', '/admin/cadastros', [10]],
      [1, 'Higiene da base: duplicados, inativos e reengajamento por WhatsApp', 'Higiene da base de cerca de 5 mil cadastros', '/admin/cadastros', [10]],
      [1, 'Mapa por praça (estado e cidade) para a expansão', 'Expandir para as praças onde a Nissei atua', '/admin/criadores', [10]],
    ] },
    { g: 'Campanhas e cupom', items: [
      [1, 'Cadastro de campanhas: comissão, permuta ou os dois, período e hashtag', '“A Nissei disponibiliza campanhas e os criadores entram”', '/admin/campanhas', [3, 12, 13]],
      [1, 'Inscrição automática por link divulgado no Instagram da Nissei', 'Modelo 1: inscrição automática por link', '/admin/campanhas', [2, 12]],
      [1, 'Criador vê as campanhas, o briefing e participa com um clique', 'Os criadores entram nas campanhas', '/app/campanhas', [3]],
      [1, 'Cupom individual para cada criador, com kit de divulgação', '“Cada criador recebe o próprio cupom”', '/app/cupom', [4]],
      [3, 'Link parametrizado (deep link de afiliado)', '“O link parametrizado fica para depois”', '/app/cupom', [4]],
      [1, 'Criador escolhe livremente os produtos que divulga; a comissão vale para qualquer item elegível vendido com o cupom', 'Modelo “TikTok Shop”', '/app/campanhas/k1', [9]],
      [3, 'Vitrine do criador: ele escolhe o produto, sem monitoramento da Nissei', 'Modelo “TikTok Shop”', '/app/campanhas/k1', [9]],
      [1, 'Cupom único por campanha (prefixo da campanha + nome do criador), além do cupom permanente do programa', 'Briefing de produto: um cupom por campanha para medir o resultado de cada uma', '/app/cupom', [4], true],
      [1, 'Entrada nas campanhas automática, com aprovação ou por convite, e fila de participantes para aprovar', 'Briefing de produto: entrada automática, com aprovação ou híbrida', '/admin/campanhas', [3], true],
      [1, 'Editar a campanha depois de criada: período, categorias, desconto e regra de entrada', 'Briefing de produto: ajustar a campanha em andamento', '/admin/campanhas', [3], true],
    ] },
    { g: 'Vendas e comissão', items: [
      [1, 'Vendas por cupom lidas da API do e-commerce, com mapeamento cupom e criador', '“O e-commerce já mede o uso de cada cupom”', '/admin/integracoes', [7]],
      [1, 'Fechamento do mês em 5 etapas, com cálculo automático da comissão', '“Ao fim do mês, calcular e mostrar a comissão”', '/admin/comissoes', [6]],
      [1, 'Pagamento por Pix ou exportação para o financeiro', 'Pagar a comissão gerada pelas vendas do cupom', '/admin/comissoes', [6]],
      [1, 'Notas fiscais de MEI e empresas (aprovar, recusar, cobrar) e contratação digital com termo aceito no cadastro', 'Briefing de produto: fim da contratação manual e controle das notas', '/admin/comissoes', [6], true],
      [1, 'Extrato do criador: pedidos, status, taxa e comissão', 'Mostrar a comissão para o criador', '/app/vendas', [6]],
      [1, 'Regras de comissão por categoria, com margem maior para marca própria', '“Entre 5 e 10%, talvez diferente por categoria”', '/admin/comissoes', [8]],
      [1, 'Bônus por nível de desempenho (Bronze a Diamante)', 'Incentivar o criador a crescer', '/admin/comissoes', [8, 11]],
      [2, 'Comissão por SKU calculada automaticamente a partir da API', 'Comissão por categoria e produto', '/admin/comissoes', [8]],
    ] },
    { g: 'Operação de permutados (modelo 1)', items: [
      [2, 'Briefing enviado pelo WhatsApp (API Meta)', '“O briefing vai pelo WhatsApp”', '/admin/integracoes', [12]],
      [2, 'Criador agenda a data e entrega o conteúdo pelo WhatsApp', 'Agendar e entregar pelo WhatsApp', '/app/entregas', [12]],
      [2, 'Kanban por conteúdo e calendário de entregas', 'Modelo 1: calendário e kanban', '/admin/entregas', [12]],
      [2, 'Pedir revisão, aprovar ou reprovar, com aviso no WhatsApp', 'Pedido de revisão, aprovar ou reprovar', '/admin/entregas', [12]],
      [2, 'Gargalos: tempo médio em cada etapa da entrega', 'Funil e gargalos', '/admin/entregas', [12]],
      [1, 'Funil do programa com o gargalo destacado', 'Funil e gargalos', '/admin', [12]],
      [1, 'Desabilitar criador', 'Poder desabilitar um criador', '/admin/criadores', [12]],
      [1, 'Operações separadas (afiliados, permutados e UGC) na mesma plataforma', 'Operações separadas na mesma plataforma', '/admin/entregas', [12]],
      [3, 'Operação UGC: compra de conteúdo e uso em anúncios', 'Operação UGC separada', '/admin/conteudos', [12]],
    ] },
    { g: 'Conteúdo e engajamento', items: [
      [1, 'Perfil do criador e vídeos feitos para cada campanha', '“Ver o perfil e os vídeos que ele criou”', '/admin/criadores', [5]],
      [1, 'Criador registra os links dos conteúdos publicados na campanha e a Nissei valida', 'Briefing de produto: a Nissei ver o que foi publicado em cada campanha', '/app/campanhas/k1', [5], true],
      [2, 'Galeria de conteúdos com etiquetas, filtros e favoritos', 'Demo da Natura: galeria com etiquetas', '/admin/conteudos', [13]],
      [2, 'Captação automática de métricas e vendas geradas por conteúdo', 'Demo da Natura: métricas automáticas', '/admin/conteudos', [5, 13]],
      [2, 'Análise de comentários por IA (sentimento e assuntos)', 'Demo da Natura: análise de comentários por IA', '/admin/conteudos', [13]],
      [2, 'Categorização por IA e alerta de #publi ausente', 'Categorização por IA', '/admin/conteudos', [12]],
      [2, 'Solicitação de direito de imagem', 'Demo da Natura: compra de direito de imagem', '/admin/conteudos', [13]],
      [2, 'Ranking do mês e prêmios para o top 3', '“Top 3 ganham brinde, almoço ou jantar”', '/app/ranking', [11, 13]],
      [2, 'Gestão da gamificação: prêmios, níveis e desafios relâmpago', 'O Daniel gostou da gamificação', '/admin/gamificacao', [11]],
      [1, 'Academia de onboarding e checklist de primeiros passos', 'Vídeo explicativo, suporte e acompanhamento', '/app/academia', [11]],
    ] },
    { g: 'Gestão, compliance e proposta', items: [
      [1, 'Visão geral do programa com indicadores e custo do mês', 'Acompanhar o programa', '/admin', [1, 14]],
      [1, 'Resumo para a convenção: custo por mês e por ano, ROI e projeção', '“Preciso apresentar quanto custa por mês e por ano”', '/admin/relatorios?tab=exec', [14]],
      [1, 'Relatórios por período, por campanha e por criador, com exportação em CSV', 'Briefing de produto: acompanhar resultados e exportar os dados', '/admin/relatorios', [], true],
      [1, 'Regras de compliance: medicamentos fora, #publi obrigatório', 'Publicidade regulada na farmácia (ANVISA e CONAR)', '/admin/integracoes', [8]],
      [1, 'LGPD, consentimentos e pedido de exclusão dos dados', 'Dados de milhares de criadores', '/app/perfil?tab=privacidade', [10]],
      [1, 'Perfis de acesso: Marketing Nissei, Financeiro Nissei e TrendsOn', 'Quem opera o painel', '/admin/integracoes', [15]],
      [1, 'Mockup navegável como acesso para explorar a plataforma', '“Free trial ou acesso para navegar”', null, [16]],
      [1, 'Cronograma: mockup e proposta até 15/12, tudo pronto até 20/12', 'Prazos combinados', null, [17]],
      [3, 'Serviço de busca de permutados por região', 'Suporte contínuo e busca de permutados', null, [15]],
    ] },
  ];

  const QUESTIONS = [
    'Qual é a plataforma do e-commerce da Nissei e ela tem API de cupons? Quem é o contato do time de tecnologia?',
    'Quem gera os cupons: a nossa plataforma via API ou o time da Nissei?',
    'Como a comissão será paga e qual o tratamento fiscal: RPA, MEI com nota fiscal, só Pix?',
    'Quais são as praças atuais e a ordem de expansão depois de Curitiba?',
    'Existe marca própria? Quais SKUs entram com margem maior?',
    'Qual a política para medicamentos? O jurídico da Nissei valida as regras de publicidade (ANVISA, CONAR)?',
    'Podemos receber os dados da campanha anterior dos 5 mil cadastros (contato com o Anderson)?',
    'Quais são os prêmios do top 3 e qual o orçamento mensal para prêmios?',
    'Quem opera o painel no dia a dia: Marketing, Financeiro, TrendsOn?',
    'Qual a meta de cadastros e de vendas por cupom para o primeiro semestre de 2027?',
    'Existe integração prevista com a plataforma Mimo? O que ela cobre hoje?',
    'Qual o orçamento de 2027 para a plataforma, para apresentarmos a proposta na convenção?',
    'Qual o modelo e a regra de comissão: percentual único ou por categoria, com margem maior para a marca própria, e qual o teto de 5 a 10%?',
    'Qual a janela de atribuição: a venda vale só no pedido em que o cupom foi usado ou também em compras seguintes do mesmo cliente?',
    'Como tratar cancelamentos e devoluções: qual o prazo (simulamos 7 dias) e o que acontece com a comissão que já foi paga?',
    'Existem limites de comissão ou de desconto por categoria, além da exclusão de medicamentos?',
    'Como será o processo de pagamento: data fixa (simulamos dia 10 do mês seguinte), valor mínimo e quem libera no financeiro?',
    'A entrada nas campanhas será automática, com aprovação ou híbrida (varia por campanha)?',
    'API do e-commerce: quais campos virão (cupom, pedido, data, valor líquido, categoria ou SKU, status), com que frequência, com qual autenticação e quem é o responsável técnico?',
    'O acesso para navegar (trial) deve durar 7 ou 30 dias?',
  ];

  const MATERIALS = [
    ['res', 'Resultados da ação regional anterior', 'Cadastros, triagem e quantos criadores ficaram ativos.'],
    ['camp', 'Exemplos do piloto', 'Campanhas, produtos e regras de comissão usados na ação anterior.'],
    ['api', 'Documentação ou contato técnico da API do e-commerce', 'Para confirmar campos, frequência, autenticação e janela de devolução.'],
    ['hist', 'Histórico com creators, afiliados e a plataforma Mimo', 'O que funcionou e o que não atende.'],
  ];

  route('/escopo', { shell: 'meta', group: 'meta', title: 'Escopo e fases' }, () => {
    const total = SCOPE.reduce((a, g) => a + g.items.length, 0);
    const byF = [1, 2, 3].map((f) => SCOPE.reduce((a, g) => a + g.items.filter((i) => i[0] === f).length, 0));
    const covered = POINTS.map((_, i) => SCOPE.reduce((a, g) => a + g.items.filter((it) => it[4].indexOf(i + 1) >= 0).length, 0));
    const fb = S().feedback || [];
    const mat = S().materials = S().materials && typeof S().materials === 'object' ? S().materials : {};
    on('mt-recv', (el) => { mat[el.dataset.k] = !mat[el.dataset.k]; App.save(); App.render(); App.toast(mat[el.dataset.k] ? 'Material marcado como recebido' : 'Material voltou para a lista de pendentes', 'check'); });
    return `<div style="background:var(--bg)"><div class="page" style="margin:0 auto">
      <div class="page-h"><div><div class="crumbs">Nissei Creators · Programa de afiliados</div><h1>Escopo e fases</h1><p>Tudo o que a Nissei pediu na reunião de 04/12, organizado em entregas. Cada item com tela tem um botão para abrir a tela correspondente no mockup.</p></div>
        <div class="row" style="flex-wrap:wrap"><button class="btn btn-ghost" data-act="journeys">${icon('route', 15)} Jornadas guiadas</button><button class="btn btn-primary" data-go="/admin">Abrir o painel ${icon('arrow', 15)}</button></div></div>
      <div class="kpis">
        <div class="card kpi"><div class="lbl">${icon('list', 15)} Entregas mapeadas</div><div class="val">${total}</div><div class="delta">cobrem ${covered.filter(Boolean).length} dos ${POINTS.length} pontos da reunião</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f1" style="display:inline-flex !important">F1</span> Lançamento na convenção</div><div class="val">${byF[0]}</div><div class="small muted">cadastro, cupom, comissão, painel e compliance</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f2" style="display:inline-flex !important">F2</span> Operação e engajamento</div><div class="val">${byF[1]}</div><div class="small muted">permutados, ranking, galeria e IA</div></div>
        <div class="card kpi"><div class="lbl"><span class="phase f3" style="display:inline-flex !important">F3</span> Evolução contínua</div><div class="val">${byF[2]}</div><div class="small muted">link parametrizado, UGC e vitrine</div></div>
      </div>
      <div class="cols">
        <div class="stack">${SCOPE.map((g) => `<div class="card"><div class="card-h"><h3>${esc(g.g)}</h3><span class="small muted">${g.items.length} itens</span></div>
          ${g.items.map(([f, t, src, link, pts, brief]) => `<div class="scope-item"><span class="ck">${icon('check', 14)}</span><div><b>${esc(t)}</b><div class="src">${esc(src)}${pts.length ? ' · ponto' + (pts.length > 1 ? 's' : '') + ' ' + pts.join(', ') : ''}${brief ? ' · Briefing de produto' : ''}</div></div><span class="phase f${f}" style="display:inline-flex !important">F${f}</span>${link ? `<button class="link small" data-go="${esc(link)}">Ver tela ${icon('right', 13)}</button>` : '<span class="small muted">Comercial</span>'}</div>`).join('')}</div>`).join('')}
          <div class="card"><div class="card-h"><h3>Os 17 pontos da reunião e onde cada um aparece</h3><span class="small muted">${covered.filter(Boolean).length} de ${POINTS.length} cobertos</span></div>
            ${POINTS.map((p, i) => `<div class="scope-item" style="grid-template-columns:26px 1fr auto"><span class="ck" style="${covered[i] ? '' : 'background:var(--coral)'}">${icon(covered[i] ? 'check' : 'x', 14)}</span><div><b>${i + 1}. ${esc(p)}</b></div><span class="small muted">${covered[i]} ${covered[i] === 1 ? 'entrega' : 'entregas'}</span></div>`).join('')}</div>
        </div>
        <div class="stack">
          <div class="card card-pad"><b>Como ler as fases</b><div class="stack-sm small" style="margin-top:12px">
            <div><span class="phase f1" style="display:inline-flex !important">F1</span> <b>Lançamento na convenção.</b> Cadastro, triagem, campanhas, cupom, vendas e comissão pela API, fechamento com pagamento, painel e compliance.</div>
            <div><span class="phase f2" style="display:inline-flex !important">F2</span> <b>Operação e engajamento.</b> Permutados com WhatsApp, kanban e revisão, ranking e prêmios, galeria, IA de comentários e direito de imagem.</div>
            <div><span class="phase f3" style="display:inline-flex !important">F3</span> <b>Evolução.</b> Link parametrizado, operação UGC e vitrine do criador.</div>
            <p class="muted">Use a chave “Fases” na barra superior para mostrar ou esconder as etiquetas nas telas.</p></div></div>
          <div class="card card-pad"><b>Para alinhar com a Nissei</b><ol class="small" style="margin:12px 0 0;padding-left:18px;display:flex;flex-direction:column;gap:8px">${QUESTIONS.map((x) => '<li>' + esc(x) + '</li>').join('')}</ol></div>
          <div class="card card-pad"><div class="row" style="justify-content:space-between"><b>${icon('file', 16)} Materiais a solicitar à Nissei</b><span class="tag">${MATERIALS.filter((m) => mat[m[0]]).length} de ${MATERIALS.length} recebidos</span></div><div class="stack-sm" style="margin-top:12px">${MATERIALS.map((m) => `<label class="row small" style="gap:10px;align-items:flex-start;cursor:pointer" data-act="mt-recv" data-k="${m[0]}"><span class="ck" style="${mat[m[0]] ? '' : 'background:var(--line-2);color:transparent'}">${icon('check', 14)}</span><span><b>${esc(m[1])}</b><span class="muted" style="display:block">${esc(m[2])}</span></span></label>`).join('')}</div></div>
          <div class="card card-pad own-card"><b>${icon('shield', 16)} A plataforma é da Nissei</b><ul class="small" style="margin:10px 0 0 16px;display:grid;gap:6px"><li>Construída sob medida e <b>não revendida</b> a outras marcas.</li><li>Base de criadores, cupons e dados pertencem à Nissei.</li><li>Suporte contínuo e evolução por fases, a partir do uso real.</li><li>Se precisarem, serviço de busca de permutados por região.</li></ul></div>
          <div class="card card-pad" data-tour="feedback-list"><div class="row" style="justify-content:space-between"><b>${icon('message', 16)} Comentários nas telas</b><span class="tag">${fb.length}</span></div>${fb.length ? `<div class="stack-sm" style="margin-top:12px">${fb.map((f) => `<div class="fb-item"><div class="small muted">${esc(f.who)} · ${esc(f.at)} · <a data-go="${esc(f.path)}">${esc(f.title || f.path)}</a></div><div class="small">${esc(f.text)}</div></div>`).join('')}</div><a class="btn btn-primary btn-sm" style="margin-top:12px;width:100%" href="mailto:?subject=${encodeURIComponent('Feedback do mockup Nissei Creators')}&body=${encodeURIComponent(fb.map((f) => '[' + (f.title || f.path) + '] ' + f.who + ': ' + f.text).join('\n\n'))}">${icon('mail', 15)} Enviar comentários por e-mail</a>` : `<p class="small muted" style="margin-top:8px">Use “Comentar tela” na barra superior em qualquer tela. Os comentários ficam salvos neste navegador e listados aqui, prontos para enviar à TrendsOn.</p>`}</div>
          <div class="card card-pad small muted"><b style="color:var(--ink)">Sobre este mockup</b><p style="margin-top:8px">Protótipo navegável para validar fluxo e interface. Nomes, números e perfis são fictícios; o painel simula o programa em março de 2027, cerca de seis semanas após o lançamento na convenção. Serve também como acesso para navegar, enquanto a proposta é preparada.</p></div>
        </div>
      </div></div></div>`;
  });

  // ------------------------------------------------------------ jornadas guiadas
  const T = (name) => '[data-tour="' + name + '"]';
  const joined = () => { const s = S(); s.joined = s.joined || []; return s; };

  App.journeys = [
    {
      id: 'primeira-comissao', icon: 'megaphone', bg: 'var(--teal-50)', fg: 'var(--teal)', who: 'Criador + Nissei',
      title: 'Do Instagram da Nissei à primeira comissão',
      desc: 'Do link divulgado no Instagram até o extrato com a comissão calculada pelo cupom.',
      steps: [
        { go: '/', sel: T('pub-hero'), title: 'O link do Instagram da Nissei', text: 'A Nissei divulga a página do programa no Instagram: “estamos com campanha ativa, entrem lá”. O criador entende o ganho em segundos e clica em “Quero ser Creator”.' },
        { go: '/cadastro', before() { const s = S(); s.signup = { step: 0, done: false, data: { via: '', name: '', email: '', phone: '', cpf: '', uf: '', city: '', handle: '', followers: '', niches: [], video: '', pix: '', payType: '', rules: false, lgpd: false, wpp: false } }; }, sel: T('signup-social'), title: 'Entrar com Instagram ou TikTok', text: 'Ao conectar a rede, o @ e os seguidores já vêm preenchidos. Menos digitação, menos abandono. Esta conexão é simulada.' },
        { go: '/cadastro', before() { const s = S(); const su = s.signup || (s.signup = { step: 0, done: false, data: {} }); Object.assign(su.data = su.data || {}, { via: 'instagram', name: 'Gabriela Ribeiro', email: 'gabriela.ribeiro@email.com', phone: '(41) 99871-3320', cpf: '392.481.077-05', uf: 'PR', city: 'Curitiba', handle: '@gabiribeiro.skin', followers: '15600', niches: ['Skincare', 'Lifestyle'], video: '', pix: '', payType: '' }); su.done = false; su.step = 1; }, sel: T('signup-form'), title: 'Cadastro em 5 passos', text: 'Dados pessoais, cidade limitada às praças da Nissei, nichos, forma de recebimento e termos (#publi e nada de medicamentos). O botão “Preencher exemplo” agiliza a demonstração.' },
        { go: '/cadastro/enviado', before() { const s = S(); const su = s.signup || (s.signup = { step: 4, done: true, data: {} }); su.done = true; su.data = Object.assign({ name: 'Gabriela Ribeiro', handle: '@gabiribeiro.skin', uf: 'PR', city: 'Curitiba' }, su.data || {}); }, sel: T('signup-sent'), title: 'Cadastro em análise', text: 'O criador sabe o que esperar: triagem em até 48 horas, aprovação e cupom pelo WhatsApp, e um vídeo de boas-vindas para não ficar perdido.' },
        { go: '/admin/cadastros', sel: T('ad-triage'), title: 'Triagem do time da Nissei', text: 'O cadastro cai numa fila com score de aderência, seguidores, engajamento, praça e alertas. O Daniel aprova ou reprova, individualmente ou em lote. Aprovar gera o cupom e envia pelo WhatsApp.' },
        { go: '/app', before() { const s = S(); s.decisions = s.decisions || {}; const g = VC.creators[5]; if (g && !s.decisions[g.id]) s.decisions[g.id] = 'aprovado'; s.coupons = s.coupons || {}; if (g) s.coupons[g.id] = 'GABRIELA10'; }, sel: T('cr-coupon'), title: 'O cupom do criador', text: 'Com a aprovação, o criador ganha o cupom individual. Aqui usamos a Bruna, que entrou há seis semanas, para mostrar o que ele vê: o cupom permanente, os cupons de cada campanha em que entrou (como VERAO-BRUNA), as vendas do mês e os primeiros passos.' },
        { go: '/app/campanhas/k2', before() { const s = joined(); if (s.joined.indexOf('k2') >= 0) { const k = (Array.isArray(s.campaigns) ? s.campaigns : []).find((x) => x.id === 'k2'); if (k) k.participants = Math.max(0, (Number(k.participants) || 0) - 1); } s.joined = s.joined.filter((id) => id !== 'k2'); s.joinReq = s.joinReq && typeof s.joinReq === 'object' ? s.joinReq : {}; delete s.joinReq.k2; if (s.campCoupons && typeof s.campCoupons === 'object') delete s.campCoupons.k2; const me = (VC.creators || []).find((c) => c.me); if (me) { if (s.partDecisions && s.partDecisions.k2) delete s.partDecisions.k2[me.id]; if (s.partRemoved && s.partRemoved.k2) delete s.partRemoved.k2[me.id]; } }, sel: T('cr-campaign-join'),
          title: 'Entrar numa campanha',
          get text() {
            const s = S(); const cc = s.campCoupons && s.campCoupons.k2; const rq = s.joinReq && s.joinReq.k2;
            if ((s.joined || []).indexOf('k2') >= 0) return 'Entrada confirmada. Esta campanha ganhou um cupom só dela' + (cc ? ': <b>' + esc(cc) + '</b>' : '') + ', além do cupom permanente ' + esc((s.me || {}).coupon || '') + '. Assim a Nissei mede o resultado de cada campanha.';
            if (rq === 'pendente') return 'Pedido enviado. Nesta campanha a entrada tem aprovação: a Nissei analisa e, ao aprovar, o criador recebe o cupom da campanha e o briefing no WhatsApp.';
            return 'A Nissei publica campanhas e algumas entram direto. Nesta, a entrada passa por aprovação: clique em “Solicitar participação”. Depois use o link “Simular aprovação da Nissei” para ver a resposta chegar: o criador ganha um cupom exclusivo da campanha e recebe o briefing no WhatsApp.';
          } },
        { go: '/app/vendas', sel: T('cr-earnings'), title: 'Vendas e comissão do mês', text: 'Cada venda feita com o cupom vem da API do e-commerce. A comissão é a taxa da categoria somada ao bônus do nível, calculada sozinha. Falta só o fechamento do mês.' },
      ],
    },
    {
      id: 'fechamento', icon: 'wallet', bg: 'var(--leaf-100)', fg: '#17763a', who: 'Marketing e Financeiro Nissei',
      title: 'Fechamento do mês',
      desc: 'Da sincronização com o e-commerce ao pagamento por Pix e ao extrato do criador.',
      steps: [
        { go: '/admin/comissoes', sel: T('ad-closing'), title: 'Fechar março', text: 'Fevereiro já foi pago em 10/03. Agora o time fecha março em cinco etapas guiadas, sem planilha e sem conferência manual.' },
        { go: '/admin/comissoes', sel: T('ad-closing'), title: 'Sincronizar com o e-commerce', text: 'A primeira etapa importa as vendas por cupom direto da API do e-commerce. Clique em importar e veja o registro da sincronização.' },
        { go: '/admin/comissoes', sel: T('ad-closing'), title: 'Cancelamentos e revisão', text: 'Cancelamentos e devoluções saem do cálculo. Depois o time revisa a comissão de cada criador em uma tabela só.' },
        { go: '/admin/comissoes', sel: T('ad-rates'), title: 'Regras por categoria', text: 'A taxa de cada categoria é editável e a margem da marca própria é maior. Medicamentos ficam bloqueados. Mudou aqui, muda na área do criador.' },
        { go: '/admin/comissoes', sel: T('ad-closing'), title: 'Aprovar e pagar', text: 'Com o lote aprovado, a plataforma gera o pagamento por Pix ou exporta o arquivo para o financeiro. O pagamento é feito pela Nissei.' },
        { go: '/app/vendas', sel: T('cr-statement'), title: 'O criador vê o extrato', text: 'Do outro lado, o criador acompanha pedido a pedido, o status de cada comissão e a previsão de pagamento. Menos perguntas para o suporte.' },
      ],
    },
    {
      id: 'permutados', icon: 'package', bg: 'var(--sun-100)', fg: '#9a6212', who: 'Marketing Nissei + Criador',
      title: 'Campanha com permutados',
      desc: 'Do cadastro da campanha à revisão pelo WhatsApp, à galeria com IA e ao direito de imagem.',
      steps: [
        { go: '/admin/campanhas', before() { S().op = 'permutados'; }, sel: T('ad-new-campaign'), title: 'Nova campanha', text: 'O time cadastra a campanha: tipo (comissão, permuta ou os dois), período, categorias, desconto do cupom, hashtag, briefing e prêmio. Também gera o link para divulgar no Instagram.' },
        { go: '/app/entregas', sel: T('cr-delivery'), title: 'O criador recebe o briefing', text: 'O briefing chega pelo WhatsApp (API Meta). O criador agenda a data de entrega e envia o conteúdo sem sair da conversa.' },
        { go: '/admin/entregas', before() { S().op = 'permutados'; }, sel: T('ad-kanban'), title: 'Kanban por conteúdo', text: 'Cada entrega é um cartão que anda pelas etapas, do briefing à publicação. O calendário e os gargalos mostram onde o processo trava.' },
        { go: '/admin/entregas', sel: T('ad-kanban'), title: 'Pedir revisão', text: 'No cartão em revisão, o time aprova ou pede ajustes com o motivo. O pedido segue para o criador no WhatsApp.' },
        { go: '/admin/conteudos', sel: T('ad-gallery'), title: 'Galeria de conteúdos', text: 'Os posts são captados pela hashtag e pela marcação, com métricas e as vendas geradas pelo cupom. Dá para filtrar, etiquetar e favoritar.' },
        { go: '/admin/conteudos', sel: T('ad-ai'), title: 'IA nos comentários', text: 'A IA resume o sentimento e os assuntos dos comentários e categoriza o conteúdo. Se faltar a sinalização #publi, o painel avisa.' },
        { go: '/admin/conteudos', sel: T('ad-gallery'), title: 'Direito de imagem', text: 'Gostou de um conteúdo? Solicite o direito de imagem direto na galeria, e o pedido fica registrado com o criador.' },
      ],
    },
    {
      id: 'gamificacao', icon: 'trophy', bg: 'var(--coral-100)', fg: '#b03e36', who: 'Marketing Nissei + Criador',
      title: 'Gamificação contra o abandono',
      desc: 'Achar o gargalo do funil, acompanhar o criador no início e premiar quem vende mais.',
      steps: [
        { go: '/admin', before() { S().op = 'afiliados'; }, sel: T('ad-funnel'), title: 'Onde os criadores param', text: 'O funil vai do cadastro até vender todo mês. O gargalo fica destacado: é onde mais gente abandona e onde vale agir.' },
        { go: '/app', sel: T('cr-onboarding'), title: 'Primeiros passos', text: 'Para o criador que para no meio do caminho, um checklist com barra de progresso: assistir ao vídeo, completar o perfil, publicar e fazer a primeira venda.' },
        { go: '/app/academia', sel: T('cr-academy'), title: 'Academia', text: 'Vídeos curtos de onboarding, com os obrigatórios marcados, e suporte do time pelo WhatsApp. É o acompanhamento que o Moisés sugeriu.' },
        { go: '/app/ranking', sel: T('cr-rank'), title: 'Ranking do mês', text: 'O criador vê a própria posição, o que falta para o top 3 e para o próximo nível. A disputa saudável mantém todo mundo ativo.' },
        { go: '/admin/gamificacao', sel: T('ad-prizes'), title: 'Prêmios do top 3', text: 'A Nissei define os prêmios do pódio, como brinde, almoço ou jantar, e pode lançar desafios relâmpago.' },
        { go: '/admin/relatorios?tab=exec', sel: T('ad-exec'), title: 'Resumo para a convenção', text: 'Fechando a conta: quanto custa por mês e por ano, receita via cupons, ROI e a projeção para 2027 com 5 mil cadastros.' },
      ],
    },
  ];
})();
