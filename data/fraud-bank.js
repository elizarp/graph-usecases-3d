/* Fraude · Banco: anel de identidades sintéticas, lavagem em cadeia até exchange cripto, mula recrutada */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var acc = function (id, num) { return n(id, 'Account', t('Conta ****' + num, 'Account ****' + num, 'Cuenta ****' + num)); };
  var ring = ['c1', 'c2', 'c3', 'c4', 'c5'];

  var ds = {
    title: t('Fraude bancária: o anel invisível', 'Bank fraud: the invisible ring', 'Fraude bancario: el anillo invisible'),
    background: {
      scenario: t('Um banco abre milhares de contas novas por semana.', 'A bank opens thousands of new accounts every week.', 'Un banco abre miles de cuentas nuevas cada semana.'),
      problem: t('Cada cliente parece legítimo sozinho, e regras isoladas não enxergam o que eles têm em comum.', 'Each customer looks legitimate alone, and isolated rules cannot see what they have in common.', 'Cada cliente parece legítimo por separado, y las reglas aisladas no ven lo que tienen en común.'),
      reveal: t('Cinco "clientes" dividem o mesmo telefone, aparelho e endereço, e o dinheiro deles escorre até uma exchange de cripto.', 'Five "customers" share the same phone, device and address, and their money trickles to a crypto exchange.', 'Cinco "clientes" comparten el mismo teléfono, dispositivo y dirección, y su dinero fluye hasta un exchange cripto.'),
      result: t('A equipe bloqueia o anel inteiro de uma vez, antes do prejuízo.', 'The team blocks the whole ring at once, before the loss.', 'El equipo bloquea todo el anillo de una vez, antes de la pérdida.')
    },
    problem: t('Fraudadores criam identidades falsas que passam sozinhas em qualquer checagem. O dinheiro some em poucas transferências.', 'Fraudsters create fake identities that each pass any check on their own. The money vanishes in a few transfers.', 'Los estafadores crean identidades falsas que pasan cualquier verificación por separado. El dinero desaparece en pocas transferencias.'),
    why: t('O grafo liga o que tabelas separam: telefone, aparelho, endereço e contas viram um desenho, e o anel salta aos olhos.', 'The graph links what tables keep apart: phone, device, address and accounts become a picture, and the ring jumps out.', 'El grafo une lo que las tablas separan: teléfono, dispositivo, dirección y cuentas se vuelven un dibujo, y el anillo salta a la vista.'),
    nodes: [
      n('c1', 'Customer', 'Cara P.', { city: 'São Paulo' }, 0.8), n('c2', 'Customer', 'Davi R.', { city: 'Campinas' }, 0.8),
      n('c3', 'Customer', 'Elisa M.', { city: 'Santos' }, 0.8), n('c4', 'Customer', 'Fábio S.', { city: 'Osasco' }, 0.8),
      n('c5', 'Customer', 'Gil T.', { city: 'Guarulhos' }, 0.8),
      n('p1', 'Phone', '+55 11 90000-1111'), n('p4', 'Phone', '+55 11 90000-4444'), n('p5', 'Phone', '+55 11 90000-5555'),
      n('d1', 'Device', 'Device 7F3A'), n('d2', 'Device', 'Device 21C9'), n('d3', 'Device', 'Device B804'),
      n('ad1', 'Address', t('Rua das Flores, 12', '12 Flower St', 'Calle Flores 12')), n('ad2', 'Address', t('Av. Central, 800', '800 Central Ave', 'Av. Central 800')),
      n('ad3', 'Address', t('Rua do Porto, 45', '45 Harbor St', 'Calle del Puerto 45')),
      acc('a1', '101'), acc('a2', '102'), acc('a3', '103'), acc('a4', '104'), acc('a5', '105'),
      n('m1', 'Customer', 'Hugo L.', { role: t('Mula recrutada', 'Recruited mule', 'Mula reclutada') }, 0.6),
      acc('a6', '606'), acc('a7', '777'), acc('a8', '888'),
      n('ex1', 'Exchange', 'CryptoX', {}, 0.9)
    ],
    links: [
      l('c1', 'p1', 'HAS_PHONE'), l('c2', 'p1', 'HAS_PHONE'), l('c3', 'p1', 'HAS_PHONE'), l('c4', 'p4', 'HAS_PHONE'), l('c5', 'p5', 'HAS_PHONE'),
      l('c2', 'd1', 'USES_DEVICE'), l('c3', 'd1', 'USES_DEVICE'), l('c4', 'd1', 'USES_DEVICE'), l('c1', 'd2', 'USES_DEVICE'), l('c5', 'd3', 'USES_DEVICE'),
      l('c1', 'ad1', 'LIVES_AT'), l('c4', 'ad1', 'LIVES_AT'), l('c5', 'ad1', 'LIVES_AT'), l('c2', 'ad2', 'LIVES_AT'), l('c3', 'ad3', 'LIVES_AT'),
      l('c1', 'a1', 'OWNS'), l('c2', 'a2', 'OWNS'), l('c3', 'a3', 'OWNS'), l('c4', 'a4', 'OWNS'), l('c5', 'a5', 'OWNS'),
      l('a1', 'a6', 'TRANSFERRED_TO', { amount: 'R$ 9.800' }), l('a2', 'a6', 'TRANSFERRED_TO', { amount: 'R$ 9.700' }),
      l('a3', 'a6', 'TRANSFERRED_TO', { amount: 'R$ 9.900' }), l('a4', 'a7', 'TRANSFERRED_TO', { amount: 'R$ 9.600' }),
      l('a6', 'a7', 'TRANSFERRED_TO', { amount: 'R$ 29.400' }), l('a7', 'a8', 'TRANSFERRED_TO', { amount: 'R$ 38.900' }),
      l('a8', 'ex1', 'TRANSFERRED_TO', { amount: 'R$ 38.500' }),
      l('m1', 'a6', 'OWNS'), l('c1', 'm1', 'RECRUITED')
    ],
    steps: [
      { title: t('Cinco clientes novos, todos "normais"', 'Five new customers, all "normal"', 'Cinco clientes nuevos, todos "normales"'),
        text: t('Cada um tem documentos válidos e uma conta nova: nenhuma regra dispara.', 'Each has valid documents and a new account: no rule fires.', 'Cada uno tiene documentos válidos y una cuenta nueva: ninguna regla se dispara.'),
        highlight: ring.concat(['a1', 'a2', 'a3', 'a4', 'a5']),
        cypher: "MATCH (c:Customer)-[:OWNS]->(a:Account)\nWHERE c.openedAt > date() - duration('P30D')\nRETURN c, a" },
      { title: t('Telefone, aparelho e endereço em comum', 'Phone, device and address in common', 'Teléfono, dispositivo y dirección en común'),
        text: t('Ao ligar os pontos, os cinco aparecem juntos: é uma identidade sintética em anel.', 'Once the dots are connected, all five show up together: a synthetic-identity ring.', 'Al unir los puntos, los cinco aparecen juntos: un anillo de identidades sintéticas.'),
        highlight: ring.concat(['p1', 'd1', 'ad1']),
        cypher: "MATCH (c:Customer)-[:HAS_PHONE|USES_DEVICE|LIVES_AT]->(x)\nWITH x, collect(c) AS ring\nWHERE size(ring) >= 3\nRETURN x, ring" },
      { title: t('O dinheiro anda em cadeia', 'The money moves in a chain', 'El dinero avanza en cadena'),
        text: t('Transferências abaixo do limite caem numa mesma conta e seguem até uma exchange de cripto.', 'Below-the-limit transfers land in one account and continue to a crypto exchange.', 'Transferencias bajo el límite caen en una misma cuenta y siguen hasta un exchange cripto.'),
        highlight: ['a1', 'a2', 'a3', 'a4', 'a6', 'a7', 'a8', 'ex1'],
        cypher: "MATCH path = (a:Account)-[:TRANSFERRED_TO*2..5]->(e:Exchange)\nRETURN path" },
      { title: t('A mula recrutada', 'The recruited mule', 'La mula reclutada'),
        text: t('Hugo recebe o dinheiro de três contas e foi recrutado por Cara: o elo humano da lavagem.', 'Hugo receives money from three accounts and was recruited by Cara: the human link of the laundering.', 'Hugo recibe dinero de tres cuentas y fue reclutado por Cara: el eslabón humano del lavado.'),
        highlight: ['c1', 'm1', 'a6', 'a1', 'a2', 'a3'],
        cypher: "MATCH (c:Customer)-[:RECRUITED]->(m:Customer)-[:OWNS]->(a:Account)\nMATCH (a)<-[:TRANSFERRED_TO]-(src:Account)\nRETURN c, m, a, src" },
      { title: t('O anel completo, de uma vez', 'The whole ring at once', 'El anillo completo, de una vez'),
        text: t('Em vez de bloquear uma conta por vez, o banco age sobre toda a rede.', 'Instead of blocking one account at a time, the bank acts on the whole network.', 'En lugar de bloquear una cuenta a la vez, el banco actúa sobre toda la red.'),
        highlight: ring.concat(['p1', 'd1', 'ad1', 'a1', 'a2', 'a3', 'a4', 'a5', 'm1', 'a6', 'a7', 'a8', 'ex1']),
        cypher: "MATCH (c:Customer)-[*1..2]-(x)\nWHERE c.id IN $ringIds\nRETURN DISTINCT x" }
    ],
    compare: {
      without: t('Regras isoladas pegam 42 de 87 fraudes.', 'Isolated rules catch 42 of 87 frauds.', 'Las reglas aisladas atrapan 42 de 87 fraudes.'),
      with: t('Com grafo, 83 a 85 nas 100 primeiras revisões.', 'With a graph, 83 to 85 in the first 100 reviews.', 'Con grafo, 83 a 85 en las primeras 100 revisiones.'),
      table: {
        cols: [t('Cliente', 'Customer', 'Cliente'), t('Telefone', 'Phone', 'Teléfono'), t('Dispositivo', 'Device', 'Dispositivo'), t('Endereço', 'Address', 'Dirección')],
        rows: [
          ['Cara P.', '+55 11 90000-1111', 'Device 21C9', t('Rua das Flores, 12', '12 Flower St', 'Calle Flores 12')],
          ['Davi R.', '+55 11 90000-1111', 'Device 7F3A', t('Av. Central, 800', '800 Central Ave', 'Av. Central 800')],
          ['Elisa M.', '+55 11 90000-1111', 'Device 7F3A', t('Rua do Porto, 45', '45 Harbor St', 'Calle del Puerto 45')],
          ['Fábio S.', '+55 11 90000-4444', 'Device 7F3A', t('Rua das Flores, 12', '12 Flower St', 'Calle Flores 12')],
          ['Gil T.', '+55 11 90000-5555', 'Device B804', t('Rua das Flores, 12', '12 Flower St', 'Calle Flores 12')]
        ]
      },
      focus: ring.concat(['p1', 'd1', 'ad1'])
    }
  };

  DSL.noise(ds, 11, [
    { label: 'Address', count: 14, prefix: 'Rua ', start: 200, props: null },
    { label: 'Device', count: 20, prefix: 'Dev ', start: 300 },
    { label: 'Customer', count: 55, prefix: 'Cli ', start: 100, links: [
      { type: 'HAS_PHONE', make: { label: 'Phone', prefix: 'Tel ' } },
      { type: 'OWNS', make: { label: 'Account', prefix: 'Cta ' } },
      { type: 'LIVES_AT', pool: DSL.ids(0, 14), p: 0.8 },
      { type: 'USES_DEVICE', pool: DSL.ids(1, 20), p: 0.6 }
    ] }
  ]);
  DSL.register('fraud_bank', ds);
})();
