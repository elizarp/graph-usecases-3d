/* Supply Chain: fornecedores, fábricas, centros de distribuição e lojas; uma falha propagando pela rede */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var stores = ['s1', 's2', 's3', 's4', 's5'];

  var ds = {
    title: t('Supply chain: uma falha, toda a cadeia', 'Supply chain: one failure, the whole chain', 'Cadena de suministro: una falla, toda la cadena'),
    background: {
      scenario: t('Uma fabricante compra de fornecedores, produz em fábricas e entrega por centros de distribuição até as lojas.', 'A manufacturer buys from suppliers, produces in factories and delivers through distribution centers to stores.', 'Una fabricante compra a proveedores, produce en fábricas y entrega por centros de distribución hasta las tiendas.'),
      problem: t('Quando um fornecedor para, ninguém enxerga rápido quais fábricas, centros e lojas ficam sem produto.', 'When a supplier stops, nobody quickly sees which factories, centers and stores will run out of product.', 'Cuando un proveedor se detiene, nadie ve rápido qué fábricas, centros y tiendas se quedarán sin producto.'),
      reveal: t('No grafo, a greve de um único fornecedor de chips se propaga por duas fábricas, dois centros e cinco lojas.', 'In the graph, one chip supplier\'s strike spreads through two factories, two centers and five stores.', 'En el grafo, la huelga de un único proveedor de chips se propaga por dos fábricas, dos centros y cinco tiendas.'),
      result: t('A empresa ativa o plano B antes da prateleira esvaziar.', 'The company activates plan B before the shelves go empty.', 'La empresa activa el plan B antes de que se vacíen los estantes.')
    },
    problem: t('Cadeias de suprimento são redes enormes e sensíveis. Uma falha pequena no começo vira ruptura de estoque no fim.', 'Supply chains are huge, sensitive networks. A small failure at the start becomes a stock-out at the end.', 'Las cadenas de suministro son redes enormes y sensibles. Una falla pequeña al inicio se vuelve quiebre de stock al final.'),
    why: t('O grafo segue o produto de ponta a ponta, mostra o efeito de qualquer falha e já aponta alternativas.', 'The graph follows the product end to end, shows the effect of any failure and points to alternatives.', 'El grafo sigue el producto de punta a punta, muestra el efecto de cualquier falla y apunta alternativas.'),
    nodes: [
      n('sup1', 'Supplier', 'ChipCo', { city: 'Hsinchu' }, 0.9), n('sup2', 'Supplier', 'MetalSul', { city: 'Porto Alegre' }),
      n('sup3', 'Supplier', t('Plásticos Norte', 'North Plastics', 'Plásticos Norte'), { city: 'Manaus' }),
      n('sup4', 'Supplier', 'AltChip', { city: 'Austin' }),
      n('fac1', 'Factory', t('Fábrica Manaus', 'Manaus Factory', 'Fábrica Manaos'), { city: 'Manaus' }), n('fac2', 'Factory', t('Fábrica Curitiba', 'Curitiba Factory', 'Fábrica Curitiba'), { city: 'Curitiba' }),
      n('wh1', 'Warehouse', t('CD São Paulo', 'São Paulo DC', 'CD São Paulo'), { city: 'São Paulo' }), n('wh2', 'Warehouse', t('CD Recife', 'Recife DC', 'CD Recife'), { city: 'Recife' }),
      n('s1', 'Store', t('Loja Centro', 'Downtown store', 'Tienda Centro')), n('s2', 'Store', t('Loja Paulista', 'Paulista store', 'Tienda Paulista')),
      n('s3', 'Store', t('Loja Campinas', 'Campinas store', 'Tienda Campinas')), n('s4', 'Store', t('Loja Boa Viagem', 'Boa Viagem store', 'Tienda Boa Viagem')),
      n('s5', 'Store', t('Loja Olinda', 'Olinda store', 'Tienda Olinda'))
    ],
    links: [
      l('sup1', 'fac1', 'SUPPLIES'), l('sup1', 'fac2', 'SUPPLIES'), l('sup2', 'fac2', 'SUPPLIES'), l('sup3', 'fac1', 'SUPPLIES'),
      l('sup4', 'fac1', 'SUPPLIES', { role: 'backup' }), l('sup4', 'fac2', 'SUPPLIES', { role: 'backup' }),
      l('fac1', 'wh1', 'SHIPS_TO'), l('fac1', 'wh2', 'SHIPS_TO'), l('fac2', 'wh1', 'SHIPS_TO'),
      l('wh1', 's1', 'SHIPS_TO'), l('wh1', 's2', 'SHIPS_TO'), l('wh1', 's3', 'SHIPS_TO'), l('wh2', 's4', 'SHIPS_TO'), l('wh2', 's5', 'SHIPS_TO')
    ],
    steps: [
      { title: t('A rede de ponta a ponta', 'The network end to end', 'La red de punta a punta'),
        text: t('Fornecedores abastecem fábricas, que abastecem centros e lojas.', 'Suppliers feed factories, which feed centers and stores.', 'Los proveedores abastecen fábricas, que abastecen centros y tiendas.'),
        highlight: ['sup1', 'sup2', 'sup3', 'fac1', 'fac2', 'wh1', 'wh2'].concat(stores),
        cypher: "MATCH p = (:Supplier)-[:SUPPLIES]->(:Factory)-[:SHIPS_TO]->(:Warehouse)-[:SHIPS_TO]->(:Store)\nRETURN p" },
      { title: t('O fornecedor de chips para', 'The chip supplier stops', 'El proveedor de chips se detiene'),
        text: t('Uma greve na ChipCo é o início do problema.', 'A strike at ChipCo is where the problem starts.', 'Una huelga en ChipCo es el inicio del problema.'),
        highlight: ['sup1'],
        cypher: "MATCH (s:Supplier {name: 'ChipCo'})\nSET s.status = 'STRIKE'\nRETURN s" },
      { title: t('As duas fábricas dependem dele', 'Both factories depend on it', 'Las dos fábricas dependen de él'),
        text: t('Manaus e Curitiba usam os chips da ChipCo.', 'Manaus and Curitiba use ChipCo chips.', 'Manaos y Curitiba usan los chips de ChipCo.'),
        highlight: ['sup1', 'fac1', 'fac2'],
        cypher: "MATCH (:Supplier {name: 'ChipCo'})-[:SUPPLIES]->(f:Factory)\nRETURN f" },
      { title: t('A falta chega às lojas', 'The shortage reaches the stores', 'La falta llega a las tiendas'),
        text: t('Dois centros e cinco lojas ficam sem produto: o grafo conta e lista todos.', 'Two centers and five stores run out of product: the graph counts and lists them all.', 'Dos centros y cinco tiendas se quedan sin producto: el grafo los cuenta y lista todos.'),
        highlight: ['sup1', 'fac1', 'fac2', 'wh1', 'wh2'].concat(stores),
        cypher: "MATCH p = (:Supplier {name: 'ChipCo'})-[:SUPPLIES|SHIPS_TO*1..4]->(s:Store)\nRETURN DISTINCT s.name" },
      { title: t('Plano B: o fornecedor alternativo', 'Plan B: the backup supplier', 'Plan B: el proveedor alternativo'),
        text: t('O grafo já mostra que a AltChip abastece as mesmas duas fábricas.', 'The graph already shows AltChip can feed the same two factories.', 'El grafo ya muestra que AltChip puede abastecer las mismas dos fábricas.'),
        highlight: ['sup4', 'fac1', 'fac2'],
        cypher: "MATCH (alt:Supplier)-[:SUPPLIES]->(f:Factory)<-[:SUPPLIES]-(:Supplier {name: 'ChipCo'})\nWHERE alt.name <> 'ChipCo'\nRETURN alt, collect(f)" }
    ],
    compare: {
      without: t('Planilhas separadas por área: ninguém vê a cadeia inteira.', 'Spreadsheets by area: nobody sees the whole chain.', 'Hojas separadas por área: nadie ve la cadena completa.'),
      with: t('Uma só rede: a falha e as alternativas aparecem juntas.', 'A single network: the failure and the alternatives show up together.', 'Una sola red: la falla y las alternativas aparecen juntas.'),
      table: {
        cols: [t('Fornecedor', 'Supplier', 'Proveedor'), t('Fábrica', 'Factory', 'Fábrica'), t('Centro', 'Center', 'Centro')],
        rows: [['ChipCo', t('Fábrica Manaus', 'Manaus Factory', 'Fábrica Manaos'), 'CD São Paulo / CD Recife'], ['ChipCo', t('Fábrica Curitiba', 'Curitiba Factory', 'Fábrica Curitiba'), 'CD São Paulo'],
          ['MetalSul', t('Fábrica Curitiba', 'Curitiba Factory', 'Fábrica Curitiba'), 'CD São Paulo'], [t('Plásticos Norte', 'North Plastics', 'Plásticos Norte'), t('Fábrica Manaus', 'Manaus Factory', 'Fábrica Manaos'), 'CD São Paulo / CD Recife']]
      },
      focus: ['sup1', 'sup4', 'fac1', 'fac2', 'wh1', 'wh2'].concat(stores)
    }
  };

  DSL.noise(ds, 81, [
    { label: 'Factory', count: 3, prefix: 'Fáb ', start: 10 },
    { label: 'Supplier', count: 6, prefix: 'For ', start: 10, links: [{ type: 'SUPPLIES', pool: DSL.ids(0, 3) }] },
    { label: 'Warehouse', count: 5, prefix: 'CD ', start: 10, links: [{ type: 'SHIPS_TO', pool: DSL.ids(0, 3), dir: 'in' }] },
    { label: 'Store', count: 38, prefix: 'Lj ', start: 100, links: [{ type: 'SHIPS_TO', pool: DSL.ids(2, 5), dir: 'in' }] }
  ]);
  DSL.register('supply', ds);
})();
