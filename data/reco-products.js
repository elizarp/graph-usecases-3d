/* Recomendação de produtos: características em comum + o que outros clientes compram junto */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;

  var ds = {
    title: t('Produtos: a próxima recomendação da Bia', 'Products: Bia\'s next recommendation', 'Productos: la próxima recomendación de Bia'),
    background: {
      scenario: t('Uma loja de artigos de aventura tem milhares de produtos e clientes com gostos diferentes.', 'An outdoor store has thousands of products and customers with different tastes.', 'Una tienda de aventura tiene miles de productos y clientes con gustos distintos.'),
      problem: t('Sugerir só os mais vendidos ignora o que a Bia realmente procura.', 'Suggesting only best sellers ignores what Bia is really looking for.', 'Sugerir solo los más vendidos ignora lo que Bia realmente busca.'),
      reveal: t('No grafo, o que a Bia viu e comprou aponta para características e para outros clientes parecidos.', 'In the graph, what Bia viewed and bought points to attributes and to similar customers.', 'En el grafo, lo que Bia vio y compró apunta a características y a otros clientes parecidos.'),
      result: t('A loja mostra poucos produtos certos, cada um com o motivo da sugestão.', 'The store shows a few right products, each with the reason for the suggestion.', 'La tienda muestra pocos productos correctos, cada uno con el motivo de la sugerencia.')
    },
    problem: t('Gostos mudam rápido e dependem do contexto. Uma lista fixa não sabe explicar por que um produto aparece.', 'Tastes change fast and depend on context. A fixed list cannot explain why a product shows up.', 'Los gustos cambian rápido y dependen del contexto. Una lista fija no sabe explicar por qué aparece un producto.'),
    why: t('O grafo combina o que o produto é com o que as pessoas fazem. Cada recomendação vem com o caminho que a justifica.', 'The graph combines what a product is with what people do. Each recommendation comes with the path that justifies it.', 'El grafo combina lo que el producto es con lo que la gente hace. Cada recomendación viene con el camino que la justifica.'),
    nodes: [
      n('bia', 'Customer', 'Bia'), n('caio', 'Customer', 'Caio'), n('duda', 'Customer', 'Duda'),
      n('p1', 'Product', t('Tênis de trilha', 'Trail shoes', 'Zapatillas de trail')), n('p2', 'Product', t('Mochila de hidratação', 'Hydration pack', 'Mochila de hidratación')),
      n('p3', 'Product', t('Jaqueta impermeável', 'Waterproof jacket', 'Chaqueta impermeable')), n('p4', 'Product', t('Boné com proteção UV', 'UV cap', 'Gorra con protección UV')),
      n('p5', 'Product', t('Bota de trilha', 'Hiking boots', 'Botas de trekking')), n('p6', 'Product', t('Garrafa térmica', 'Thermal bottle', 'Botella térmica')),
      n('a1', 'Attribute', t('Trilha', 'Trail', 'Trail')), n('a2', 'Attribute', t('Impermeável', 'Waterproof', 'Impermeable')),
      n('b1', 'Brand', 'Altura')
    ],
    links: [
      l('bia', 'p2', 'BOUGHT'), l('bia', 'p1', 'VIEWED'),
      l('p1', 'a1', 'HAS_ATTRIBUTE'), l('p1', 'a2', 'HAS_ATTRIBUTE'), l('p2', 'a1', 'HAS_ATTRIBUTE'),
      l('p3', 'a1', 'HAS_ATTRIBUTE'), l('p3', 'a2', 'HAS_ATTRIBUTE'), l('p5', 'a1', 'HAS_ATTRIBUTE'), l('p5', 'a2', 'HAS_ATTRIBUTE'),
      l('p1', 'b1', 'MADE_BY'), l('p3', 'b1', 'MADE_BY'),
      l('caio', 'p1', 'BOUGHT'), l('caio', 'p4', 'BOUGHT'), l('duda', 'p1', 'BOUGHT'), l('duda', 'p4', 'BOUGHT'), l('duda', 'p6', 'BOUGHT')
    ],
    steps: [
      { title: t('O que a Bia fez', 'What Bia did', 'Qué hizo Bia'),
        text: t('Ela comprou uma mochila de hidratação e olhou um tênis de trilha, sem comprar.', 'She bought a hydration pack and looked at trail shoes without buying.', 'Compró una mochila de hidratación y miró unas zapatillas de trail sin comprar.'),
        highlight: ['bia', 'p1', 'p2'],
        cypher: "MATCH (c:Customer {name: 'Bia'})-[r:BOUGHT|VIEWED]->(p:Product)\nRETURN c, r, p" },
      { title: t('O que ela parece gostar', 'What she seems to like', 'Qué parece gustarle'),
        text: t('Os dois produtos têm a característica "Trilha", e o tênis também é impermeável.', 'Both products have the "Trail" attribute, and the shoes are also waterproof.', 'Ambos productos tienen la característica "Trail", y las zapatillas también son impermeables.'),
        highlight: ['bia', 'p1', 'p2', 'a1', 'a2'],
        cypher: "MATCH (:Customer {name: 'Bia'})-[:BOUGHT|VIEWED]->(p:Product)-[:HAS_ATTRIBUTE]->(a:Attribute)\nRETURN a.name, count(*) AS weight ORDER BY weight DESC" },
      { title: t('Produtos com as mesmas características', 'Products with the same attributes', 'Productos con las mismas características'),
        text: t('A jaqueta impermeável e a bota de trilha repetem o que ela procura.', 'The waterproof jacket and the hiking boots repeat what she is looking for.', 'La chaqueta impermeable y las botas de trekking repiten lo que busca.'),
        highlight: ['p3', 'p5', 'a1', 'a2'],
        cypher: "MATCH (:Customer {name: 'Bia'})-[:BOUGHT|VIEWED]->(:Product)-[:HAS_ATTRIBUTE]->(a)<-[:HAS_ATTRIBUTE]-(rec:Product)\nWHERE NOT (:Customer {name: 'Bia'})-[:BOUGHT]->(rec)\nRETURN rec, count(DISTINCT a) AS shared ORDER BY shared DESC" },
      { title: t('O que outros clientes levam junto', 'What other customers take with it', 'Qué llevan juntos otros clientes'),
        text: t('Quem comprou o mesmo tênis também levou o boné com proteção UV.', 'Those who bought the same shoes also took the UV cap.', 'Quienes compraron las mismas zapatillas también llevaron la gorra con protección UV.'),
        highlight: ['p1', 'caio', 'duda', 'p4'],
        cypher: "MATCH (:Product {name: 'Tênis de trilha'})<-[:BOUGHT]-(o:Customer)-[:BOUGHT]->(rec:Product)\nWHERE rec.name <> 'Tênis de trilha'\nRETURN rec, count(o) AS together ORDER BY together DESC" },
      { title: t('A recomendação, com o motivo', 'The recommendation, with the reason', 'La recomendación, con el motivo'),
        text: t('A jaqueta e o boné entram na lista: um por característica, outro por compra conjunta.', 'The jacket and the cap make the list: one by attribute, the other by co-purchase.', 'La chaqueta y la gorra entran en la lista: una por característica, otra por compra conjunta.'),
        highlight: ['bia', 'p1', 'p3', 'p4', 'a1', 'a2', 'caio', 'duda'],
        cypher: "MATCH (me:Customer {name: 'Bia'})-[:BOUGHT|VIEWED]->(:Product)-[:HAS_ATTRIBUTE]->(a)<-[:HAS_ATTRIBUTE]-(rec:Product)\nWHERE NOT (me)-[:BOUGHT]->(rec)\nRETURN rec.name AS produto, collect(DISTINCT a.name) AS porque\nUNION\nMATCH (me:Customer {name: 'Bia'})-[:VIEWED]->(:Product)<-[:BOUGHT]-(:Customer)-[:BOUGHT]->(rec)\nRETURN rec.name AS produto, ['compra conjunta'] AS porque" }
    ],
    compare: {
      without: t('Todos veem os mesmos mais vendidos, sem relação com o que a Bia olhou.', 'Everyone sees the same best sellers, unrelated to what Bia looked at.', 'Todos ven los mismos más vendidos, sin relación con lo que Bia miró.'),
      with: t('O grafo sugere pela característica e pela compra conjunta, e mostra o motivo.', 'The graph suggests by attribute and co-purchase, and shows the reason.', 'El grafo sugiere por característica y por compra conjunta, y muestra el motivo.'),
      table: {
        cols: [t('Produto sugerido', 'Suggested product', 'Producto sugerido'), t('Motivo', 'Reason', 'Motivo')],
        rows: [
          [t('Jaqueta impermeável', 'Waterproof jacket', 'Chaqueta impermeable'), t('Trilha + impermeável', 'Trail + waterproof', 'Trail + impermeable')],
          [t('Bota de trilha', 'Hiking boots', 'Botas de trekking'), t('Trilha + impermeável', 'Trail + waterproof', 'Trail + impermeable')],
          [t('Boné com proteção UV', 'UV cap', 'Gorra con protección UV'), t('Comprado junto com o tênis', 'Bought together with the shoes', 'Comprado junto con las zapatillas')]
        ]
      },
      focus: ['bia', 'p1', 'p2', 'p3', 'p4', 'p5', 'a1', 'a2', 'caio', 'duda']
    }
  };

  DSL.noise(ds, 61, [
    { label: 'Attribute', count: 6, prefix: 'Caract ', start: 10 },
    { label: 'Brand', count: 4, prefix: 'Marca ', start: 20 },
    { label: 'Product', count: 14, prefix: 'Produto ', start: 30, links: [
      { type: 'HAS_ATTRIBUTE', pool: DSL.ids(0, 6) }, { type: 'HAS_ATTRIBUTE', pool: DSL.ids(0, 6), p: 0.5 }, { type: 'MADE_BY', pool: DSL.ids(1, 4) }
    ] },
    { label: 'Customer', count: 40, prefix: 'Cliente ', start: 100, links: [
      { type: 'BOUGHT', pool: DSL.ids(2, 14) }, { type: 'BOUGHT', pool: DSL.ids(2, 14), p: 0.6 }, { type: 'VIEWED', pool: DSL.ids(2, 14), p: 0.5 }
    ] }
  ]);
  DSL.register('reco_products', ds);
})();
