/* Privacidade, risco e compliance: "onde estão os dados desta pessoa?" (LGPD/GDPR) */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var datas = ['d1', 'd2', 'd3', 'd4'];
  var systems = ['s1', 's2', 's3', 's4'];

  var ds = {
    title: t('Privacidade: onde estão os dados desta pessoa?', 'Privacy: where is this person\'s data?', 'Privacidad: ¿dónde están los datos de esta persona?'),
    background: {
      scenario: t('Maria pede à empresa que apague todos os seus dados, como a LGPD permite.', 'Maria asks the company to delete all her data, as privacy law allows.', 'María pide a la empresa que borre todos sus datos, como permite la ley de privacidad.'),
      problem: t('Os dados dela estão espalhados por sistemas que ninguém mapeou por completo.', 'Her data is spread across systems nobody has fully mapped.', 'Sus datos están repartidos en sistemas que nadie ha mapeado por completo.'),
      reveal: t('O grafo liga a pessoa aos dados, aos sistemas, aos fluxos entre eles e aos terceiros.', 'The graph links the person to the data, the systems, the flows between them and third parties.', 'El grafo une a la persona con los datos, los sistemas, los flujos entre ellos y los terceros.'),
      result: t('A empresa responde no prazo, apaga tudo e prova que não ficou nada para trás.', 'The company answers on time, deletes everything and proves nothing was left behind.', 'La empresa responde a tiempo, borra todo y demuestra que no quedó nada.')
    },
    problem: t('Quem tem de cumprir um pedido de exclusão não sabe por onde os dados passaram. Planilhas de inventário ficam velhas em semanas.', 'Whoever must honor a deletion request does not know where the data traveled. Inventory spreadsheets go stale within weeks.', 'Quien debe cumplir una solicitud de borrado no sabe por dónde pasaron los datos. Las hojas de inventario se quedan viejas en semanas.'),
    why: t('O grafo guarda os caminhos dos dados como relacionamentos. Basta seguir o caminho para saber o que apagar e quem avisar.', 'The graph keeps data paths as relationships. Follow the path to know what to delete and whom to notify.', 'El grafo guarda los caminos de los datos como relaciones. Basta seguir el camino para saber qué borrar y a quién avisar.'),
    nodes: [
      n('cu1', 'Customer', 'Maria S.', {}, 0.3),
      n('d1', 'Data', t('CPF', 'Tax ID', 'ID fiscal')), n('d2', 'Data', t('E-mail', 'Email', 'Correo')),
      n('d3', 'Data', t('Endereço', 'Address', 'Dirección')), n('d4', 'Data', t('Histórico de compras', 'Purchase history', 'Historial de compras')),
      n('s1', 'System', 'CRM', {}, 0.5), n('s2', 'System', t('Data warehouse', 'Data warehouse', 'Data warehouse'), {}, 0.5),
      n('s3', 'System', t('Plataforma de marketing', 'Marketing platform', 'Plataforma de marketing'), {}, 0.8), n('s4', 'System', t('Backup noturno', 'Nightly backup', 'Backup nocturno'), {}, 0.6),
      n('v1', 'Vendor', t('Agência de e-mail', 'Email agency', 'Agencia de correo'), {}, 0.9),
      n('pu1', 'Purpose', t('Atendimento', 'Customer support', 'Atención al cliente')), n('pu2', 'Purpose', 'Marketing', {}, 0.8)
    ],
    links: [
      l('cu1', 'd1', 'HAS_DATA'), l('cu1', 'd2', 'HAS_DATA'), l('cu1', 'd3', 'HAS_DATA'), l('cu1', 'd4', 'HAS_DATA'),
      l('d1', 's1', 'STORED_IN'), l('d1', 's2', 'STORED_IN'), l('d2', 's1', 'STORED_IN'), l('d2', 's3', 'STORED_IN'), l('d3', 's1', 'STORED_IN'), l('d4', 's2', 'STORED_IN'),
      l('s1', 's2', 'FLOWS_TO'), l('s1', 's3', 'FLOWS_TO'), l('s2', 's4', 'FLOWS_TO'), l('s3', 'v1', 'SHARED_WITH'),
      l('d1', 'pu1', 'USED_FOR'), l('d2', 'pu2', 'USED_FOR'), l('cu1', 'pu1', 'CONSENTED_TO')
    ],
    steps: [
      { title: t('Um pedido de exclusão', 'A deletion request', 'Una solicitud de borrado'),
        text: t('Maria tem quatro tipos de dado pessoal na empresa. Para apagar, é preciso saber onde cada um está.', 'Maria has four kinds of personal data at the company. To delete, you must know where each one lives.', 'María tiene cuatro tipos de dato personal en la empresa. Para borrar, hay que saber dónde está cada uno.'),
        highlight: ['cu1'].concat(datas),
        cypher: "MATCH (c:Customer {name: 'Maria S.'})-[:HAS_DATA]->(d:Data)\nRETURN c, d" },
      { title: t('Onde cada dado está guardado', 'Where each piece is stored', 'Dónde está guardado cada dato'),
        text: t('O CPF e o e-mail aparecem em mais de um sistema, e o histórico de compras está no data warehouse.', 'The tax ID and email appear in more than one system, and purchase history sits in the data warehouse.', 'El ID fiscal y el correo aparecen en más de un sistema, y el historial de compras está en el data warehouse.'),
        highlight: datas.concat(systems.slice(0, 3)),
        cypher: "MATCH (:Customer {name: 'Maria S.'})-[:HAS_DATA]->(d:Data)-[:STORED_IN]->(s:System)\nRETURN d, s" },
      { title: t('Para onde os dados foram depois', 'Where the data went next', 'A dónde fueron los datos después'),
        text: t('Dos sistemas, os dados seguem para o backup e para uma agência de e-mail, fora da empresa.', 'From the systems, data continues to the backup and to an email agency, outside the company.', 'De los sistemas, los datos siguen al backup y a una agencia de correo, fuera de la empresa.'),
        highlight: systems.concat(['v1']),
        cypher: "MATCH path = (:Customer {name: 'Maria S.'})-[:HAS_DATA]->(:Data)-[:STORED_IN]->(:System)-[:FLOWS_TO|SHARED_WITH*0..3]->(x)\nRETURN DISTINCT x" },
      { title: t('Uso sem consentimento', 'Use without consent', 'Uso sin consentimiento'),
        text: t('O e-mail dela alimenta o marketing, mas ela só consentiu com o atendimento: é um risco de compliance.', 'Her email feeds marketing, but she only consented to support: a compliance risk.', 'Su correo alimenta el marketing, pero solo consintió con la atención: es un riesgo de compliance.'),
        highlight: ['cu1', 'd2', 'pu1', 'pu2', 's3'],
        cypher: "MATCH (c:Customer)-[:HAS_DATA]->(d:Data)-[:USED_FOR]->(p:Purpose)\nWHERE NOT (c)-[:CONSENTED_TO]->(p)\nRETURN c, d, p" }
    ],
    compare: {
      without: t('Cada time lista os dados que conhece, e sempre falta algum.', 'Each team lists the data it knows about, and something is always missing.', 'Cada equipo lista los datos que conoce, y siempre falta alguno.'),
      with: t('O grafo mostra todos os caminhos dos dados e os usos sem base legal.', 'The graph shows every data path and every use without a legal basis.', 'El grafo muestra todos los caminos de los datos y los usos sin base legal.'),
      table: {
        cols: [t('Dado', 'Data', 'Dato'), t('Sistema', 'System', 'Sistema'), t('Finalidade', 'Purpose', 'Finalidad'), t('Consentimento', 'Consent', 'Consentimiento')],
        rows: [
          [t('CPF', 'Tax ID', 'ID fiscal'), 'CRM', t('Atendimento', 'Customer support', 'Atención al cliente'), t('Sim', 'Yes', 'Sí')],
          [t('E-mail', 'Email', 'Correo'), t('Plataforma de marketing', 'Marketing platform', 'Plataforma de marketing'), 'Marketing', t('Não', 'No', 'No')],
          [t('Endereço', 'Address', 'Dirección'), 'CRM', '—', '—'],
          [t('Histórico de compras', 'Purchase history', 'Historial de compras'), 'Data warehouse', '—', '—']
        ]
      },
      focus: ['cu1'].concat(datas, systems, ['v1', 'pu1', 'pu2'])
    }
  };

  DSL.noise(ds, 31, [
    { label: 'System', count: 8, prefix: 'Sistema ', start: 10, links: [{ type: 'FLOWS_TO', pool: 'self', p: 0.6 }] },
    { label: 'Vendor', count: 3, prefix: 'Terceiro ', start: 20 },
    { label: 'Customer', count: 40, prefix: 'Cliente ', start: 100, links: [
      { type: 'HAS_DATA', make: { label: 'Data', prefix: 'Dado ' } }
    ] }
  ]);
  var rnd = DSL.rng(9);
  ds.nodes.filter(function (x) { return x.label === 'Data' && x.noise; }).forEach(function (d) {
    ds.links.push(l(d.id, DSL.ids(0, 8)[Math.floor(rnd() * 8)], 'STORED_IN'));
  });
  DSL.ids(0, 8).forEach(function (s) { if (rnd() < 0.3) ds.links.push(l(s, DSL.ids(1, 3)[Math.floor(rnd() * 3)], 'SHARED_WITH')); });
  DSL.register('privacy', ds);
})();
