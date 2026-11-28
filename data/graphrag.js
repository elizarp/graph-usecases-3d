/* IA e GraphRAG / Knowledge Graph: como o LLM busca contexto pelo grafo */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;

  var ds = {
    title: t('GraphRAG: a IA que segue as conexões', 'GraphRAG: the AI that follows connections', 'GraphRAG: la IA que sigue las conexiones'),
    background: {
      scenario: t('Uma empresa quer um assistente de IA que responda perguntas sobre contratos, manuais e fornecedores.', 'A company wants an AI assistant that answers questions about contracts, manuals and suppliers.', 'Una empresa quiere un asistente de IA que responda preguntas sobre contratos, manuales y proveedores.'),
      problem: t('A busca só por texto traz trechos soltos e o modelo inventa as ligações que faltam.', 'Text-only search brings loose snippets and the model invents the missing links.', 'La búsqueda solo por texto trae fragmentos sueltos y el modelo inventa los vínculos que faltan.'),
      reveal: t('No grafo, a pergunta leva à entidade, e a entidade leva a todos os documentos, pessoas e produtos ligados a ela.', 'In the graph, the question leads to the entity, and the entity leads to every document, person and product tied to it.', 'En el grafo, la pregunta lleva a la entidad, y la entidad lleva a todos los documentos, personas y productos ligados a ella.'),
      result: t('A resposta vem completa, com as fontes, e a IA para de alucinar.', 'The answer comes complete, with sources, and the AI stops hallucinating.', 'La respuesta llega completa, con las fuentes, y la IA deja de alucinar.')
    },
    problem: t('Modelos de linguagem não conhecem os dados da sua empresa e erram quando o contexto está incompleto.', 'Language models do not know your company data and err when context is incomplete.', 'Los modelos de lenguaje no conocen los datos de tu empresa y se equivocan cuando el contexto está incompleto.'),
    why: t('O grafo guarda quem se relaciona com quem, e entrega ao modelo o contexto certo, conectado e rastreável.', 'The graph stores who relates to whom, and hands the model the right, connected and traceable context.', 'El grafo guarda quién se relaciona con quién, y entrega al modelo el contexto correcto, conectado y rastreable.'),
    nodes: [
      n('q1', 'Question', t('Quais contratos dependem da Acme?', 'Which contracts depend on Acme?', '¿Qué contratos dependen de Acme?')),
      n('org1', 'Organization', 'Acme Ltda'), n('prod1', 'Product', 'Nimbus'), n('per1', 'Person', 'Maria Lopes', { role: t('Gerente de compras', 'Procurement lead', 'Gerente de compras') }),
      n('d1', 'Document', t('Contrato 2024-17', 'Contract 2024-17', 'Contrato 2024-17')), n('d2', 'Document', t('Contrato 2025-03', 'Contract 2025-03', 'Contrato 2025-03')),
      n('d3', 'Document', t('Manual do Nimbus', 'Nimbus manual', 'Manual de Nimbus')),
      n('k1', 'Chunk', t('Trecho 1 · cláusula de fornecimento', 'Chunk 1 · supply clause', 'Fragmento 1 · cláusula de suministro')),
      n('k2', 'Chunk', t('Trecho 2 · anexo técnico', 'Chunk 2 · technical annex', 'Fragmento 2 · anexo técnico')),
      n('k3', 'Chunk', t('Trecho 3 · especificação', 'Chunk 3 · specification', 'Fragmento 3 · especificación')),
      n('k4', 'Chunk', t('Trecho 4 · garantia', 'Chunk 4 · warranty', 'Fragmento 4 · garantía'))
    ],
    links: [
      l('q1', 'org1', 'ASKS_ABOUT'),
      l('k1', 'd1', 'PART_OF'), l('k2', 'd2', 'PART_OF'), l('k3', 'd3', 'PART_OF'), l('k4', 'd1', 'PART_OF'),
      l('k1', 'org1', 'MENTIONS'), l('k2', 'org1', 'MENTIONS'), l('k3', 'prod1', 'MENTIONS'), l('k4', 'prod1', 'MENTIONS'),
      l('org1', 'prod1', 'SUPPLIES'), l('per1', 'org1', 'WORKS_AT'), l('per1', 'd1', 'SIGNED')
    ],
    steps: [
      { title: t('A pergunta chega', 'The question arrives', 'Llega la pregunta'),
        text: t('Alguém pergunta: quais contratos dependem da Acme?', 'Someone asks: which contracts depend on Acme?', 'Alguien pregunta: ¿qué contratos dependen de Acme?'),
        highlight: ['q1'],
        cypher: "// the user question\nRETURN $question AS question" },
      { title: t('O modelo reconhece a entidade', 'The model recognizes the entity', 'El modelo reconoce la entidad'),
        text: t('"Acme" vira um ponto de partida dentro do grafo.', '"Acme" becomes a starting point inside the graph.', '"Acme" se vuelve un punto de partida dentro del grafo.'),
        highlight: ['q1', 'org1'],
        cypher: "CALL db.index.fulltext.queryNodes('entityNames', 'Acme') YIELD node, score\nRETURN node ORDER BY score DESC LIMIT 1" },
      { title: t('Anda pelas conexões', 'Walks the connections', 'Recorre las conexiones'),
        text: t('Da Acme chega aos trechos que a citam e aos contratos a que pertencem.', 'From Acme it reaches the chunks that cite it and the contracts they belong to.', 'Desde Acme llega a los fragmentos que la citan y a los contratos a los que pertenecen.'),
        highlight: ['org1', 'k1', 'k2', 'd1', 'd2'],
        cypher: "MATCH (o:Organization {name: 'Acme Ltda'})<-[:MENTIONS]-(k:Chunk)-[:PART_OF]->(d:Document)\nRETURN d, collect(k.text) AS evidence" },
      { title: t('Amplia o contexto', 'Widens the context', 'Amplía el contexto'),
        text: t('Também traz o produto fornecido, quem assinou e o manual relacionado.', 'It also brings the product supplied, who signed and the related manual.', 'También trae el producto suministrado, quién firmó y el manual relacionado.'),
        highlight: ['org1', 'prod1', 'per1', 'd1', 'd2', 'd3', 'k3', 'k4'],
        cypher: "MATCH (o:Organization {name: 'Acme Ltda'})-[*1..3]-(ctx)\nRETURN DISTINCT ctx" },
      { title: t('Resposta com fontes', 'Answer with sources', 'Respuesta con fuentes'),
        text: t('O modelo responde com os dois contratos e cita os trechos de onde tirou cada fato.', 'The model answers with the two contracts and cites the chunks behind each fact.', 'El modelo responde con los dos contratos y cita los fragmentos de donde sacó cada dato.'),
        highlight: ['q1', 'org1', 'd1', 'd2', 'k1', 'k2'],
        cypher: "MATCH (o:Organization {name: 'Acme Ltda'})<-[:MENTIONS]-(k:Chunk)-[:PART_OF]->(d:Document)\nRETURN d.title AS contract, k.text AS source" }
    ],
    compare: {
      without: t('Busca por texto: trechos soltos, ligações inventadas.', 'Text search: loose chunks, invented links.', 'Búsqueda por texto: fragmentos sueltos, vínculos inventados.'),
      with: t('Contexto conectado: resposta completa e rastreável.', 'Connected context: a complete, traceable answer.', 'Contexto conectado: respuesta completa y rastreable.'),
      table: {
        cols: [t('Trecho encontrado', 'Chunk found', 'Fragmento encontrado'), t('Documento', 'Document', 'Documento')],
        rows: [[t('Trecho 1 · cláusula de fornecimento', 'Chunk 1 · supply clause', 'Fragmento 1 · cláusula de suministro'), t('Contrato 2024-17', 'Contract 2024-17', 'Contrato 2024-17')],
          [t('Trecho 2 · anexo técnico', 'Chunk 2 · technical annex', 'Fragmento 2 · anexo técnico'), t('Contrato 2025-03', 'Contract 2025-03', 'Contrato 2025-03')],
          [t('Trecho 3 · especificação', 'Chunk 3 · specification', 'Fragmento 3 · especificación'), t('Manual do Nimbus', 'Nimbus manual', 'Manual de Nimbus')]]
      },
      focus: ['q1', 'org1', 'prod1', 'per1', 'd1', 'd2', 'd3', 'k1', 'k2', 'k3', 'k4']
    }
  };

  DSL.noise(ds, 91, [
    { label: 'Organization', count: 10, prefix: 'Org ', start: 10 },
    { label: 'Document', count: 22, prefix: 'Doc ', start: 100, links: [
      { type: 'PART_OF', make: { label: 'Chunk', prefix: 'Tr ' }, dir: 'in' }, { type: 'PART_OF', make: { label: 'Chunk', prefix: 'Tr2 ' }, dir: 'in' }
    ] }
  ]);
  var rnd = DSL.rng(9), orgs = DSL.ids(0, 10);
  ds.nodes.filter(function (x) { return x.label === 'Chunk' && x.noise; }).forEach(function (k) {
    ds.links.push(l(k.id, orgs[Math.floor(rnd() * orgs.length)], 'MENTIONS'));
  });
  DSL.register('graphrag', ds);
})();
