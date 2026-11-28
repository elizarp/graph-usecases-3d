/* Fraude · Seguro automotivo: mesma testemunha e mesma oficina em vários acidentes */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var N = 6;
  var ids = function (p) { var a = []; for (var i = 1; i <= N; i++) a.push(p + i); return a; };
  var claims = ids('sx'), drivers = ids('dv'), cars = ids('vh');

  var nodes = [
    n('wit1', 'Witness', 'Marcos T.', {}, 0.9),
    n('gar1', 'Garage', t('Oficina Central', 'Central Garage', 'Taller Central'), {}, 0.9)
  ];
  var links = [];
  var driverNames = ['Paulo A.', 'Renata B.', 'Sérgio C.', 'Tânia D.', 'Ulisses E.', 'Vera F.'];
  for (var i = 1; i <= N; i++) {
    nodes.push(n('sx' + i, 'Claim', t('Acidente #' + (500 + i), 'Accident #' + (500 + i), 'Accidente #' + (500 + i)), { amount: 'R$ ' + (7 + i) + '.500' }, 0.6));
    nodes.push(n('dv' + i, 'Driver', driverNames[i - 1]));
    nodes.push(n('vh' + i, 'Vehicle', t('Veículo ' + ['ABC-1A23', 'DEF-4B56', 'GHI-7C89', 'JKL-0D12', 'MNO-3E45', 'PQR-6F78'][i - 1], 'Vehicle ' + ['ABC-1A23', 'DEF-4B56', 'GHI-7C89', 'JKL-0D12', 'MNO-3E45', 'PQR-6F78'][i - 1], 'Vehículo ' + ['ABC-1A23', 'DEF-4B56', 'GHI-7C89', 'JKL-0D12', 'MNO-3E45', 'PQR-6F78'][i - 1])));
    links.push(l('dv' + i, 'sx' + i, 'FILED'), l('dv' + i, 'vh' + i, 'DROVE'), l('sx' + i, 'vh' + i, 'INVOLVES'),
      l('wit1', 'sx' + i, 'WITNESSED'), l('sx' + i, 'gar1', 'REPAIRED_AT'));
  }

  var ds = {
    title: t('Seguro auto: o acidente que se repete', 'Auto insurance: the accident that repeats', 'Seguro de autos: el accidente que se repite'),
    background: {
      scenario: t('Uma seguradora recebe milhares de sinistros por mês.', 'An insurer receives thousands of claims every month.', 'Una aseguradora recibe miles de siniestros al mes.'),
      problem: t('Cada sinistro parece normal sozinho, com motorista, carro e relato diferentes.', 'Each claim looks normal alone, with a different driver, car and story.', 'Cada siniestro parece normal por separado, con conductor, auto y relato distintos.'),
      reveal: t('A mesma testemunha e a mesma oficina aparecem em vários acidentes.', 'The same witness and the same garage show up in many accidents.', 'El mismo testigo y el mismo taller aparecen en varios accidentes.'),
      result: t('A seguradora investiga a rede, não só o sinistro, e corta o prejuízo.', 'The insurer investigates the network, not just the claim, and cuts the loss.', 'La aseguradora investiga la red, no solo el siniestro, y recorta la pérdida.')
    },
    problem: t('Acidentes combinados parecem acidentes de verdade quando olhados um a um. Os fraudadores trocam de motorista e de carro.', 'Staged accidents look real when viewed one by one. Fraudsters swap drivers and cars.', 'Los accidentes armados parecen reales vistos uno a uno. Los estafadores cambian de conductor y de auto.'),
    why: t('O grafo faz as repetições saltarem: o que muda é o motorista, o que fica é a testemunha e a oficina.', 'The graph makes repetitions jump out: the driver changes, the witness and garage stay.', 'El grafo hace saltar las repeticiones: cambia el conductor, quedan el testigo y el taller.'),
    nodes: nodes, links: links,
    steps: [
      { title: t('Seis acidentes, seis histórias', 'Six accidents, six stories', 'Seis accidentes, seis historias'),
        text: t('Motoristas e carros diferentes: nada chama atenção.', 'Different drivers and cars: nothing stands out.', 'Conductores y autos distintos: nada llama la atención.'),
        highlight: claims.concat(drivers, cars),
        cypher: "MATCH (d:Driver)-[:FILED]->(c:Claim)-[:INVOLVES]->(v:Vehicle)\nRETURN d, c, v" },
      { title: t('A mesma testemunha em todos', 'The same witness in all of them', 'El mismo testigo en todos'),
        text: t('Marcos T. presenciou os seis acidentes, em dias e bairros diferentes.', 'Marcos T. witnessed all six accidents, on different days and in different neighborhoods.', 'Marcos T. presenció los seis accidentes, en días y barrios distintos.'),
        highlight: claims.concat(['wit1']),
        cypher: "MATCH (w:Witness)-[:WITNESSED]->(c:Claim)\nWITH w, collect(c) AS claims\nWHERE size(claims) >= 3\nRETURN w, claims" },
      { title: t('A mesma oficina conserta tudo', 'The same garage fixes everything', 'El mismo taller lo arregla todo'),
        text: t('Os seis carros foram para a Oficina Central, com orçamentos parecidos.', 'All six cars went to Central Garage, with similar quotes.', 'Los seis autos fueron al Taller Central, con presupuestos parecidos.'),
        highlight: claims.concat(['gar1']),
        cypher: "MATCH (c:Claim)-[:REPAIRED_AT]->(g:Garage)\nWITH g, collect(c) AS claims, avg(c.amount) AS media\nWHERE size(claims) >= 3\nRETURN g, claims, media" },
      { title: t('Testemunha + oficina = rede', 'Witness + garage = network', 'Testigo + taller = red'),
        text: t('Juntos, os dois pontos em comum revelam um esquema organizado.', 'Together, the two common points reveal an organized scheme.', 'Juntos, los dos puntos en común revelan un esquema organizado.'),
        highlight: claims.concat(['wit1', 'gar1']),
        cypher: "MATCH (w:Witness)-[:WITNESSED]->(c:Claim)-[:REPAIRED_AT]->(g:Garage)\nWITH w, g, count(c) AS shared\nWHERE shared >= 3\nRETURN w, g, shared" }
    ],
    compare: {
      without: t('Seis sinistros independentes, cada um aprovado.', 'Six independent claims, each approved.', 'Seis siniestros independientes, cada uno aprobado.'),
      with: t('Uma rede: 1 testemunha e 1 oficina em 6 acidentes.', 'One network: 1 witness and 1 garage across 6 accidents.', 'Una red: 1 testigo y 1 taller en 6 accidentes.'),
      table: {
        cols: [t('Acidente', 'Accident', 'Accidente'), t('Motorista', 'Driver', 'Conductor'), t('Veículo', 'Vehicle', 'Vehículo'), t('Testemunha', 'Witness', 'Testigo'), t('Oficina', 'Garage', 'Taller')],
        rows: [1, 2, 3, 4, 5, 6].map(function (i) {
          return ['#' + (500 + i), driverNames[i - 1], ['ABC-1A23', 'DEF-4B56', 'GHI-7C89', 'JKL-0D12', 'MNO-3E45', 'PQR-6F78'][i - 1], 'Marcos T.', t('Oficina Central', 'Central Garage', 'Taller Central')];
        })
      },
      focus: claims.concat(['wit1', 'gar1'])
    }
  };

  DSL.noise(ds, 31, [
    { label: 'Garage', count: 6, prefix: 'Of ', start: 10 },
    { label: 'Witness', count: 22, prefix: 'Test ', start: 100 },
    { label: 'Claim', count: 40, prefix: 'Sin ', start: 100, links: [
      { type: 'FILED', make: { label: 'Driver', prefix: 'Mot ' }, dir: 'in' },
      { type: 'INVOLVES', make: { label: 'Vehicle', prefix: 'Veic ' } },
      { type: 'REPAIRED_AT', pool: DSL.ids(0, 6) },
      { type: 'WITNESSED', pool: DSL.ids(1, 22), dir: 'in', p: 0.7 }
    ] }
  ]);
  DSL.register('fraud_auto', ds);
})();
