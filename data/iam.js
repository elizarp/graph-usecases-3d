/* Identidade e Acesso: grupos aninhados, permissões herdadas, "quem acessa o quê e por quê" */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;

  var ds = {
    title: t('Identidade e acesso: por que ele enxerga isso?', 'Identity & access: why can they see that?', 'Identidad y acceso: ¿por qué puede ver esto?'),
    background: {
      scenario: t('Uma empresa com milhares de pessoas, grupos dentro de grupos e centenas de sistemas.', 'A company with thousands of people, groups inside groups and hundreds of systems.', 'Una empresa con miles de personas, grupos dentro de grupos y cientos de sistemas.'),
      problem: t('As permissões são herdadas por vários caminhos, e uma lista plana não explica quem acessa o quê.', 'Permissions are inherited through many paths, and a flat list does not explain who accesses what.', 'Los permisos se heredan por varios caminos, y una lista plana no explica quién accede a qué.'),
      reveal: t('O grafo mostra o caminho exato: um grupo de projeto esquecido dentro do Financeiro dá acesso à folha de pagamento.', 'The graph shows the exact path: a forgotten project group inside Finance grants access to payroll.', 'El grafo muestra el camino exacto: un grupo de proyecto olvidado dentro de Finanzas da acceso a la nómina.'),
      result: t('Auditoria em minutos e acessos indevidos removidos com segurança.', 'Audits in minutes and improper access removed safely.', 'Auditorías en minutos y accesos indebidos eliminados con seguridad.')
    },
    problem: t('Ninguém sabe dizer por que alguém tem acesso a um dado sensível. Auditorias levam semanas.', 'Nobody can say why someone has access to sensitive data. Audits take weeks.', 'Nadie sabe decir por qué alguien tiene acceso a un dato sensible. Las auditorías toman semanas.'),
    why: t('Acesso é um caminho: usuário, grupos, permissões e recursos. O grafo percorre e explica cada passo.', 'Access is a path: user, groups, permissions and resources. The graph walks and explains each step.', 'El acceso es un camino: usuario, grupos, permisos y recursos. El grafo recorre y explica cada paso.'),
    nodes: [
      n('u1', 'User', 'Lucas', { role: t('Desenvolvedor', 'Developer', 'Desarrollador') }, 0.4),
      n('u2', 'User', 'Marina', { role: t('Analista financeira', 'Finance analyst', 'Analista financiera') }),
      n('u3', 'User', 'Rafael', { role: t('Desenvolvedor', 'Developer', 'Desarrollador') }),
      n('gdev', 'Group', t('Time Dev', 'Dev Team', 'Equipo Dev')), n('geng', 'Group', t('Engenharia', 'Engineering', 'Ingeniería')),
      n('gall', 'Group', t('Todos os funcionários', 'All staff', 'Todo el personal')), n('gatl', 'Group', t('Projeto Atlas', 'Project Atlas', 'Proyecto Atlas'), {}, 0.5),
      n('gfin', 'Group', t('Financeiro', 'Finance', 'Finanzas')),
      n('rcode', 'Resource', t('Repositório de código', 'Code repository', 'Repositorio de código')),
      n('rdb', 'Resource', t('Banco de produção', 'Production database', 'Base de producción')),
      n('rwiki', 'Resource', t('Wiki interna', 'Internal wiki', 'Wiki interna')),
      n('rpay', 'Resource', t('Folha de pagamento', 'Payroll', 'Nómina'), {}, 0.9)
    ],
    links: [
      l('u1', 'gdev', 'MEMBER_OF'), l('u3', 'gdev', 'MEMBER_OF'), l('u1', 'gatl', 'MEMBER_OF'), l('u2', 'gfin', 'MEMBER_OF'),
      l('gdev', 'geng', 'PART_OF'), l('geng', 'gall', 'PART_OF'), l('gfin', 'gall', 'PART_OF'), l('gatl', 'gfin', 'PART_OF'),
      l('geng', 'rcode', 'CAN_ACCESS'), l('gdev', 'rdb', 'CAN_ACCESS'), l('gall', 'rwiki', 'CAN_ACCESS'), l('gfin', 'rpay', 'CAN_ACCESS')
    ],
    steps: [
      { title: t('Quem é o Lucas?', 'Who is Lucas?', '¿Quién es Lucas?'),
        text: t('Um desenvolvedor comum. Ele não deveria ver dados do financeiro.', 'An ordinary developer. He should not see finance data.', 'Un desarrollador común. No debería ver datos de finanzas.'),
        highlight: ['u1'],
        cypher: "MATCH (u:User {name: 'Lucas'})\nRETURN u" },
      { title: t('Os grupos dele', 'His groups', 'Sus grupos'),
        text: t('Lucas está no Time Dev e também no Projeto Atlas.', 'Lucas is in the Dev Team and also in Project Atlas.', 'Lucas está en el Equipo Dev y también en el Proyecto Atlas.'),
        highlight: ['u1', 'gdev', 'gatl'],
        cypher: "MATCH (u:User {name: 'Lucas'})-[:MEMBER_OF]->(g:Group)\nRETURN u, g" },
      { title: t('Permissões herdadas de cima', 'Permissions inherited from above', 'Permisos heredados desde arriba'),
        text: t('Os grupos herdam de grupos maiores: Lucas chega ao código, ao banco e à wiki.', 'Groups inherit from bigger groups: Lucas reaches the code, the database and the wiki.', 'Los grupos heredan de grupos mayores: Lucas llega al código, la base y la wiki.'),
        highlight: ['u1', 'gdev', 'geng', 'gall', 'rcode', 'rdb', 'rwiki'],
        cypher: "MATCH path = (u:User {name: 'Lucas'})-[:MEMBER_OF]->()-[:PART_OF*0..3]->(g:Group)-[:CAN_ACCESS]->(r:Resource)\nRETURN path" },
      { title: t('A surpresa: a folha de pagamento', 'The surprise: payroll', 'La sorpresa: la nómina'),
        text: t('O Projeto Atlas está dentro do Financeiro, e o Financeiro acessa a folha. É por isso que Lucas a vê.', 'Project Atlas sits inside Finance, and Finance accesses payroll. That is why Lucas sees it.', 'El Proyecto Atlas está dentro de Finanzas, y Finanzas accede a la nómina. Por eso Lucas la ve.'),
        highlight: ['u1', 'gatl', 'gfin', 'rpay'],
        cypher: "MATCH path = (u:User {name: 'Lucas'})-[:MEMBER_OF|PART_OF*1..4]->(g:Group)-[:CAN_ACCESS]->(r:Resource {name: 'Payroll'})\nRETURN path" },
      { title: t('Corrigir uma ligação resolve', 'Fixing one link solves it', 'Corregir un vínculo lo resuelve'),
        text: t('Basta remover a ligação Atlas → Financeiro; os demais acessos continuam intactos.', 'Just remove the Atlas → Finance link; every other access stays intact.', 'Basta quitar el vínculo Atlas → Finanzas; los demás accesos quedan intactos.'),
        highlight: ['gatl', 'gfin', 'u2', 'rpay'],
        cypher: "MATCH (:Group {name: 'Project Atlas'})-[r:PART_OF]->(:Group {name: 'Finance'})\nDELETE r" }
    ],
    compare: {
      without: t('Uma lista plana: "Lucas → Folha de pagamento". Mas por quê?', 'A flat list: "Lucas → Payroll". But why?', 'Una lista plana: "Lucas → Nómina". ¿Pero por qué?'),
      with: t('O caminho aparece desenhado, e a causa fica óbvia.', 'The path is drawn, and the cause is obvious.', 'El camino aparece dibujado, y la causa es obvia.'),
      table: {
        cols: [t('Usuário', 'User', 'Usuario'), t('Recurso', 'Resource', 'Recurso'), t('Motivo', 'Reason', 'Motivo')],
        rows: [['Lucas', t('Repositório de código', 'Code repository', 'Repositorio de código'), '?'], ['Lucas', t('Banco de produção', 'Production database', 'Base de producción'), '?'],
          ['Lucas', t('Wiki interna', 'Internal wiki', 'Wiki interna'), '?'], ['Lucas', t('Folha de pagamento', 'Payroll', 'Nómina'), '???'], ['Marina', t('Folha de pagamento', 'Payroll', 'Nómina'), '?']]
      },
      focus: ['u1', 'gatl', 'gfin', 'rpay', 'u2']
    }
  };

  DSL.noise(ds, 61, [
    { label: 'Group', count: 8, prefix: 'Grp ', start: 10, links: [{ type: 'PART_OF', pool: ['gall', 'geng', 'gfin'], p: 0.6 }] },
    { label: 'Resource', count: 8, prefix: 'Sis ', start: 10, links: [{ type: 'CAN_ACCESS', pool: DSL.ids(0, 8), dir: 'in' }] },
    { label: 'User', count: 48, prefix: 'Usr ', start: 100, links: [
      { type: 'MEMBER_OF', pool: DSL.ids(0, 8) }, { type: 'MEMBER_OF', pool: DSL.ids(0, 8), p: 0.4 }
    ] }
  ]);
  DSL.register('iam', ds);
})();
