/* Entity resolution / Master Data: registros duplicados de sistemas diferentes unidos por atributos em comum */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var sysT = function (s) { return { system: s }; };
  var maria = ['r1', 'r2', 'r3', 'r4'];
  var joao = ['r5', 'r6', 'r7'];

  var ds = {
    title: t('Entity resolution: a mesma pessoa em quatro sistemas', 'Entity resolution: the same person in four systems', 'Entity resolution: la misma persona en cuatro sistemas'),
    background: {
      scenario: t('Uma empresa guarda clientes no CRM, no ERP, no app e no financeiro.', 'A company keeps customers in the CRM, ERP, app and billing.', 'Una empresa guarda clientes en el CRM, el ERP, la app y finanzas.'),
      problem: t('Cada sistema escreve o nome de um jeito, então a mesma pessoa vira quatro "clientes".', 'Each system spells the name differently, so the same person becomes four "customers".', 'Cada sistema escribe el nombre distinto, así que la misma persona se vuelve cuatro "clientes".'),
      reveal: t('Os registros dividem e-mail, telefone, documento e endereço, e o grafo os junta como uma pessoa só.', 'The records share email, phone, ID and address, and the graph merges them into one person.', 'Los registros comparten correo, teléfono, documento y dirección, y el grafo los une como una sola persona.'),
      result: t('Atendimento, marketing e risco passam a ver o mesmo cliente completo.', 'Support, marketing and risk see the same, complete customer.', 'Atención, marketing y riesgo pasan a ver el mismo cliente completo.')
    },
    problem: t('Dados duplicados geram ofertas repetidas, cobranças erradas e uma visão incompleta do cliente.', 'Duplicate data causes repeated offers, wrong bills and an incomplete view of the customer.', 'Los datos duplicados generan ofertas repetidas, cobros errados y una visión incompleta del cliente.'),
    why: t('O grafo conecta registros por atributos em comum, sem exigir um nome idêntico, e cria o registro único.', 'The graph connects records by shared attributes, without needing an identical name, and builds the single record.', 'El grafo conecta registros por atributos en común, sin exigir un nombre idéntico, y crea el registro único.'),
    nodes: [
      n('crm', 'System', 'CRM'), n('erp', 'System', 'ERP'), n('app', 'System', 'App'), n('bill', 'System', t('Financeiro', 'Billing', 'Finanzas')),
      n('r1', 'Record', 'Maria Silva', sysT('CRM')), n('r2', 'Record', 'M. da Silva Santos', sysT('ERP')),
      n('r3', 'Record', 'maria.s', sysT('App')), n('r4', 'Record', 'MARIA SILVA S.', sysT('Billing')),
      n('e1', 'Email', 'maria.silva@mail.com'), n('ph1', 'Phone', '+55 21 98888-0001'),
      n('doc1', 'Document', 'CPF ***.123.456-**'), n('ad1', 'Address', t('Rua Verde, 80 · RJ', '80 Green St · RJ', 'Calle Verde 80 · RJ')),
      n('r5', 'Record', 'João Pereira', sysT('CRM')), n('r6', 'Record', 'J. Pereira', sysT('ERP')), n('r7', 'Record', 'Joao P.', sysT('Billing')),
      n('e2', 'Email', 'joao.p@mail.com'), n('ph2', 'Phone', '+55 11 97777-0002'),
      n('g1', 'GoldenRecord', t('Registro único: Maria Silva', 'Golden record: Maria Silva', 'Registro único: Maria Silva'), {}, 0),
      n('g2', 'GoldenRecord', t('Registro único: João Pereira', 'Golden record: João Pereira', 'Registro único: João Pereira'), {}, 0)
    ],
    links: [
      l('r1', 'crm', 'IN_SYSTEM'), l('r2', 'erp', 'IN_SYSTEM'), l('r3', 'app', 'IN_SYSTEM'), l('r4', 'bill', 'IN_SYSTEM'),
      l('r1', 'e1', 'HAS_EMAIL'), l('r3', 'e1', 'HAS_EMAIL'), l('r1', 'ph1', 'HAS_PHONE'), l('r2', 'ph1', 'HAS_PHONE'), l('r4', 'ph1', 'HAS_PHONE'),
      l('r2', 'doc1', 'HAS_ID'), l('r4', 'doc1', 'HAS_ID'), l('r2', 'ad1', 'LIVES_AT'), l('r3', 'ad1', 'LIVES_AT'),
      l('r5', 'crm', 'IN_SYSTEM'), l('r6', 'erp', 'IN_SYSTEM'), l('r7', 'bill', 'IN_SYSTEM'),
      l('r5', 'e2', 'HAS_EMAIL'), l('r7', 'e2', 'HAS_EMAIL'), l('r5', 'ph2', 'HAS_PHONE'), l('r6', 'ph2', 'HAS_PHONE'),
      l('g1', 'r1', 'RESOLVED_FROM'), l('g1', 'r2', 'RESOLVED_FROM'), l('g1', 'r3', 'RESOLVED_FROM'), l('g1', 'r4', 'RESOLVED_FROM'),
      l('g2', 'r5', 'RESOLVED_FROM'), l('g2', 'r6', 'RESOLVED_FROM'), l('g2', 'r7', 'RESOLVED_FROM')
    ],
    steps: [
      { title: t('Quatro sistemas, quatro "Marias"', 'Four systems, four "Marias"', 'Cuatro sistemas, cuatro "Marías"'),
        text: t('Os nomes são diferentes, então nenhuma junção por nome encontra o par.', 'The names differ, so no join by name finds the match.', 'Los nombres son distintos, así que ninguna unión por nombre encuentra el par.'),
        highlight: maria.concat(['crm', 'erp', 'app', 'bill']),
        cypher: "MATCH (r:Record)-[:IN_SYSTEM]->(s:System)\nWHERE r.name CONTAINS 'Silva' OR r.name CONTAINS 'maria'\nRETURN r, s" },
      { title: t('Eles dividem e-mail e telefone', 'They share email and phone', 'Comparten correo y teléfono'),
        text: t('Três registros usam o mesmo telefone e dois o mesmo e-mail.', 'Three records use the same phone and two the same email.', 'Tres registros usan el mismo teléfono y dos el mismo correo.'),
        highlight: maria.concat(['e1', 'ph1']),
        cypher: "MATCH (a:Record)-[:HAS_EMAIL|HAS_PHONE]->(x)<-[:HAS_EMAIL|HAS_PHONE]-(b:Record)\nWHERE a <> b\nRETURN a, x, b" },
      { title: t('Documento e endereço fecham a prova', 'ID and address seal it', 'Documento y dirección lo confirman'),
        text: t('Mais atributos em comum dão confiança de que é a mesma pessoa.', 'More shared attributes give confidence it is the same person.', 'Más atributos en común dan confianza de que es la misma persona.'),
        highlight: maria.concat(['e1', 'ph1', 'doc1', 'ad1']),
        cypher: "MATCH (a:Record)-[r]->(x)<-[r2]-(b:Record)\nWHERE a <> b AND type(r) IN ['HAS_ID','HAS_EMAIL','HAS_PHONE','LIVES_AT']\nWITH a, b, count(DISTINCT x) AS shared\nWHERE shared >= 2\nRETURN a, b, shared" },
      { title: t('Nasce o registro único', 'The single record is born', 'Nace el registro único'),
        text: t('Um nó "Registro único" aponta para os quatro registros de origem.', 'A "Golden record" node points to the four source records.', 'Un nodo "Registro único" apunta a los cuatro registros de origen.'),
        highlight: ['g1'].concat(maria),
        cypher: "MERGE (g:GoldenRecord {id: $id})\nWITH g\nUNWIND $recordIds AS rid\nMATCH (r:Record {id: rid})\nMERGE (g)-[:RESOLVED_FROM]->(r)" },
      { title: t('Vale para todos os clientes', 'It works for every customer', 'Vale para todos los clientes'),
        text: t('O mesmo raciocínio unifica o João e qualquer outro cliente da base.', 'The same logic unifies João and any other customer in the base.', 'La misma lógica unifica a João y a cualquier otro cliente de la base.'),
        highlight: ['g2'].concat(joao, ['e2', 'ph2']),
        cypher: "MATCH (g:GoldenRecord)-[:RESOLVED_FROM]->(r:Record)\nRETURN g, collect(r) AS sources" }
    ],
    compare: {
      without: t('4 "clientes" diferentes para a mesma Maria.', '4 different "customers" for the same Maria.', '4 "clientes" distintos para la misma María.'),
      with: t('1 cliente, com tudo que cada sistema sabe.', '1 customer, with everything each system knows.', '1 cliente, con todo lo que sabe cada sistema.'),
      table: {
        cols: [t('Sistema', 'System', 'Sistema'), t('Nome', 'Name', 'Nombre'), t('Telefone', 'Phone', 'Teléfono'), t('E-mail', 'Email', 'Correo')],
        rows: [['CRM', 'Maria Silva', '+55 21 98888-0001', 'maria.silva@mail.com'], ['ERP', 'M. da Silva Santos', '+55 21 98888-0001', '—'],
          ['App', 'maria.s', '—', 'maria.silva@mail.com'], [t('Financeiro', 'Billing', 'Finanzas'), 'MARIA SILVA S.', '+55 21 98888-0001', '—']]
      },
      focus: maria.concat(['e1', 'ph1', 'doc1', 'ad1', 'g1'])
    }
  };

  DSL.noise(ds, 51, [
    { label: 'Record', count: 48, prefix: 'Reg ', start: 100, links: [
      { type: 'IN_SYSTEM', pool: ['crm', 'erp', 'app', 'bill'] },
      { type: 'HAS_EMAIL', make: { label: 'Email', prefix: 'mail' } },
      { type: 'HAS_PHONE', make: { label: 'Phone', prefix: 'tel' }, p: 0.7 }
    ] }
  ]);
  DSL.register('entity_resolution', ds);
})();
