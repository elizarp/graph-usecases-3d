/* Fraude · Seguro saúde: reembolsos de consultas emitidos por um médico que é sócio, na mesma empresa, dos beneficiários */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var bens = ['be1', 'be2'];
  var claims = ['cl1', 'cl2', 'cl3', 'cl4', 'cl5'];
  var money = 'R$ 3.800';
  var claimN = function (i) { return n('cl' + i, 'Reimbursement', t('Reembolso #' + (200 + i), 'Reimbursement #' + (200 + i), 'Reembolso #' + (200 + i)), { amount: money }, 0.7); };

  var ds = {
    title: t('Seguro saúde: o médico que é sócio do beneficiário', 'Health insurance: the doctor who is a partner of the member', 'Seguro de salud: el médico que es socio del beneficiario'),
    background: {
      scenario: t('Uma operadora de saúde reembolsa milhares de consultas por dia, a partir de recibos enviados pelos beneficiários.', 'A health insurer reimburses thousands of visits a day, based on receipts sent by its members.', 'Una aseguradora de salud reembolsa miles de consultas al día, a partir de recibos enviados por los beneficiarios.'),
      problem: t('Cada reembolso, visto sozinho, tem recibo, valor e médico normais.', 'Each reimbursement, seen alone, has a normal receipt, amount and doctor.', 'Cada reembolso, visto por separado, tiene recibo, valor y médico normales.'),
      reveal: t('Os recibos vêm sempre do mesmo médico, e ele é sócio de uma empresa junto com os beneficiários.', 'The receipts always come from the same doctor, and he is a partner in a company together with the members.', 'Los recibos vienen siempre del mismo médico, y él es socio de una empresa junto con los beneficiarios.'),
      result: t('A operadora trava os reembolsos antes de pagar e abre uma investigação.', 'The insurer holds the reimbursements before paying and opens an investigation.', 'La aseguradora detiene los reembolsos antes de pagar y abre una investigación.')
    },
    problem: t('Quando médico e beneficiário combinam recibos, cada reembolso parece legítimo. A relação entre eles não está em nenhuma tabela de sinistros.', 'When doctor and member agree on receipts, every reimbursement looks legitimate. The relationship between them is in no claims table.', 'Cuando médico y beneficiario acuerdan recibos, cada reembolso parece legítimo. La relación entre ellos no está en ninguna tabla de siniestros.'),
    why: t('O grafo liga o que as tabelas separam: reembolsos, médico e quadro societário. O conflito de interesse aparece como um caminho curto.', 'The graph links what tables keep apart: reimbursements, doctor and company ownership. The conflict of interest shows up as a short path.', 'El grafo une lo que las tablas separan: reembolsos, médico y cuadro societario. El conflicto de interés aparece como un camino corto.'),
    nodes: [
      n('be1', 'Beneficiary', 'Ana C.', {}, 0.6), n('be2', 'Beneficiary', 'Bruno F.', {}, 0.6), n('be3', 'Beneficiary', 'Clara D.'),
      n('dr1', 'Doctor', 'Dr. Alves', { role: t('Cardiologia', 'Cardiology', 'Cardiología') }, 0.8),
      n('dr2', 'Doctor', 'Dra. Prado', { role: t('Clínica geral', 'General practice', 'Medicina general') }),
      n('co1', 'Company', t('Vida Plena Serviços Médicos Ltda', 'Vida Plena Medical Services Ltd', 'Vida Plena Servicios Médicos S.L.'), {}, 0.9),
      n('co2', 'Company', t('Consultório Prado Ltda', 'Prado Practice Ltd', 'Consultorio Prado S.L.')),
      claimN(1), claimN(2), claimN(3), claimN(4), claimN(5),
      n('cl6', 'Reimbursement', t('Reembolso #206', 'Reimbursement #206', 'Reembolso #206'), { amount: 'R$ 280' })
    ],
    links: [
      l('be1', 'cl1', 'FILED'), l('be1', 'cl2', 'FILED'), l('be1', 'cl3', 'FILED'), l('be2', 'cl4', 'FILED'), l('be2', 'cl5', 'FILED'), l('be3', 'cl6', 'FILED'),
      l('cl1', 'dr1', 'ISSUED_BY'), l('cl2', 'dr1', 'ISSUED_BY'), l('cl3', 'dr1', 'ISSUED_BY'), l('cl4', 'dr1', 'ISSUED_BY'), l('cl5', 'dr1', 'ISSUED_BY'), l('cl6', 'dr2', 'ISSUED_BY'),
      l('dr1', 'co1', 'PARTNER_OF'), l('be1', 'co1', 'PARTNER_OF'), l('be2', 'co1', 'PARTNER_OF'), l('dr2', 'co2', 'PARTNER_OF')
    ],
    steps: [
      { title: t('Cinco reembolsos, todos plausíveis', 'Five reimbursements, all plausible', 'Cinco reembolsos, todos plausibles'),
        text: t('Cada pedido tem recibo e valor dentro do esperado; sozinho, passa na auditoria.', 'Each request has a receipt and an expected amount; alone, it passes audit.', 'Cada solicitud tiene recibo y valor esperado; por sí sola, pasa la auditoría.'),
        highlight: claims,
        cypher: "MATCH (r:Reimbursement)\nWHERE r.status = 'PENDING'\nRETURN r ORDER BY r.amount DESC" },
      { title: t('Os recibos vêm do mesmo médico', 'Receipts from the same doctor', 'Los recibos vienen del mismo médico'),
        text: t('Todos os reembolsos foram emitidos pelo Dr. Alves, de dois beneficiários diferentes.', 'All reimbursements were issued by Dr. Alves, for two different members.', 'Todos los reembolsos fueron emitidos por el Dr. Alves, de dos beneficiarios distintos.'),
        highlight: claims.concat(bens, ['dr1']),
        cypher: "MATCH (b:Beneficiary)-[:FILED]->(r:Reimbursement)-[:ISSUED_BY]->(d:Doctor)\nWITH d, collect(DISTINCT b) AS members, count(r) AS n\nWHERE n >= 4\nRETURN d, members, n" },
      { title: t('O médico é sócio dos beneficiários', 'The doctor is a partner of the members', 'El médico es socio de los beneficiarios'),
        text: t('Dr. Alves, Ana e Bruno são sócios da mesma empresa: há conflito de interesse.', 'Dr. Alves, Ana and Bruno are partners in the same company: a conflict of interest.', 'El Dr. Alves, Ana y Bruno son socios de la misma empresa: hay conflicto de interés.'),
        highlight: bens.concat(['dr1', 'co1']),
        cypher: "MATCH (b:Beneficiary)-[:PARTNER_OF]->(c:Company)<-[:PARTNER_OF]-(d:Doctor)\nRETURN b, c, d" },
      { title: t('O padrão completo', 'The full pattern', 'El patrón completo'),
        text: t('Beneficiário, reembolso, médico e empresa formam um ciclo que só aparece no grafo.', 'Member, reimbursement, doctor and company form a cycle that only shows up in the graph.', 'Beneficiario, reembolso, médico y empresa forman un ciclo que solo aparece en el grafo.'),
        highlight: bens.concat(claims, ['dr1', 'co1']),
        cypher: "MATCH (b:Beneficiary)-[:FILED]->(r:Reimbursement)-[:ISSUED_BY]->(d:Doctor)-[:PARTNER_OF]->(c:Company)<-[:PARTNER_OF]-(b)\nRETURN b, r, d, c" }
    ],
    compare: {
      without: t('Cada reembolso passa na auditoria isolada.', 'Each reimbursement passes the isolated audit.', 'Cada reembolso pasa la auditoría aislada.'),
      with: t('O grafo expõe a empresa em comum e o médico que emite todos os recibos.', 'The graph exposes the shared company and the doctor who issues every receipt.', 'El grafo expone la empresa en común y el médico que emite todos los recibos.'),
      table: {
        cols: [t('Reembolso', 'Reimbursement', 'Reembolso'), t('Beneficiário', 'Member', 'Beneficiario'), t('Emitido por', 'Issued by', 'Emitido por'), t('Valor', 'Amount', 'Valor')],
        rows: [1, 2, 3, 4, 5].map(function (i) {
          return ['#' + (200 + i), i <= 3 ? 'Ana C.' : 'Bruno F.', 'Dr. Alves', money];
        })
      },
      focus: bens.concat(claims, ['dr1', 'co1'])
    }
  };

  DSL.noise(ds, 21, [
    { label: 'Company', count: 6, prefix: 'Empresa ', start: 10 },
    { label: 'Doctor', count: 9, prefix: 'Dr ', start: 20, links: [{ type: 'PARTNER_OF', pool: DSL.ids(0, 6), p: 0.5 }] },
    { label: 'Beneficiary', count: 40, prefix: 'Benef ', start: 100, links: [
      { type: 'FILED', make: { label: 'Reimbursement', prefix: 'Reemb ' } }
    ] }
  ]);
  /* os reembolsos "ruído" têm recibo de algum médico qualquer */
  var rnd = DSL.rng(5);
  ds.nodes.filter(function (x) { return x.label === 'Reimbursement' && x.noise; }).forEach(function (c) {
    ds.links.push(l(c.id, DSL.ids(1, 9)[Math.floor(rnd() * 9)], 'ISSUED_BY'));
  });
  DSL.register('fraud_health', ds);
})();
