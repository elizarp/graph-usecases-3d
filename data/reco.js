/* Recomendação em tempo real: "quem comprou X também comprou Y" */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var buyers = ['bruno', 'carla', 'diego'];

  var ds = {
    title: t('Recomendação: quem comprou isto também comprou', 'Recommendations: people who bought this also bought', 'Recomendación: quien compró esto también compró'),
    background: {
      scenario: t('Uma loja online tem milhões de clientes e milhares de produtos.', 'An online store has millions of customers and thousands of products.', 'Una tienda online tiene millones de clientes y miles de productos.'),
      problem: t('Listas de "mais vendidos" são iguais para todos e não sabem o que combina com a compra de agora.', '"Best seller" lists are the same for everyone and do not know what goes with the current purchase.', 'Las listas de "más vendidos" son iguales para todos y no saben qué combina con la compra actual.'),
      reveal: t('No grafo, quem comprou o mesmo tênis também levou meias e um relógio GPS: o caminho vira a sugestão.', 'In the graph, those who bought the same shoes also took socks and a GPS watch: the path becomes the suggestion.', 'En el grafo, quienes compraron las mismas zapatillas también llevaron medias y un reloj GPS: el camino se vuelve la sugerencia.'),
      result: t('A sugestão aparece em milissegundos, enquanto o cliente ainda está no carrinho.', 'The suggestion shows up in milliseconds, while the customer is still in the cart.', 'La sugerencia aparece en milisegundos, mientras el cliente aún está en el carrito.')
    },
    problem: t('Sugerir o produto certo na hora da compra aumenta a venda, mas exige olhar o comportamento de muita gente ao mesmo tempo.', 'Suggesting the right product at checkout lifts sales, but requires looking at many people\'s behavior at once.', 'Sugerir el producto correcto al comprar aumenta la venta, pero exige mirar el comportamiento de mucha gente a la vez.'),
    why: t('O grafo anda de cliente em cliente e de produto em produto em poucos saltos, sem juntar tabelas gigantes.', 'The graph walks customer to customer and product to product in a few hops, without joining giant tables.', 'El grafo va de cliente en cliente y de producto en producto en pocos saltos, sin unir tablas gigantes.'),
    nodes: [
      n('ana', 'Customer', 'Ana'), n('bruno', 'Customer', 'Bruno'), n('carla', 'Customer', 'Carla'), n('diego', 'Customer', 'Diego'),
      n('shoe', 'Product', t('Tênis de corrida', 'Running shoes', 'Zapatillas de running'), { amount: 'R$ 399' }),
      n('socks', 'Product', t('Meias esportivas', 'Sport socks', 'Medias deportivas'), { amount: 'R$ 39' }),
      n('gps', 'Product', t('Relógio GPS', 'GPS watch', 'Reloj GPS'), { amount: 'R$ 899' }),
      n('bottle', 'Product', t('Garrafa térmica', 'Thermal bottle', 'Botella térmica'), { amount: 'R$ 79' }),
      n('sport', 'Category', t('Esporte', 'Sports', 'Deporte')), n('acc', 'Category', t('Acessórios', 'Accessories', 'Accesorios'))
    ],
    links: [
      l('ana', 'shoe', 'BOUGHT'), l('bruno', 'shoe', 'BOUGHT'), l('carla', 'shoe', 'BOUGHT'), l('diego', 'shoe', 'BOUGHT'),
      l('bruno', 'socks', 'BOUGHT'), l('carla', 'socks', 'BOUGHT'), l('bruno', 'gps', 'BOUGHT'), l('diego', 'gps', 'BOUGHT'), l('diego', 'bottle', 'BOUGHT'),
      l('shoe', 'sport', 'IN_CATEGORY'), l('socks', 'sport', 'IN_CATEGORY'), l('gps', 'sport', 'IN_CATEGORY'), l('bottle', 'acc', 'IN_CATEGORY')
    ],
    steps: [
      { title: t('Ana acaba de comprar um tênis', 'Ana just bought running shoes', 'Ana acaba de comprar zapatillas'),
        text: t('Esse é o ponto de partida: o que combina com essa compra?', 'This is the starting point: what goes with this purchase?', 'Este es el punto de partida: ¿qué combina con esta compra?'),
        highlight: ['ana', 'shoe'],
        cypher: "MATCH (me:Customer {name: 'Ana'})-[:BOUGHT]->(p:Product)\nRETURN p" },
      { title: t('Quem mais comprou o mesmo tênis', 'Who else bought the same shoes', 'Quién más compró las mismas zapatillas'),
        text: t('Bruno, Carla e Diego são clientes parecidos com a Ana.', 'Bruno, Carla and Diego are customers similar to Ana.', 'Bruno, Carla y Diego son clientes parecidos a Ana.'),
        highlight: ['shoe'].concat(buyers),
        cypher: "MATCH (:Product {name: 'Running shoes'})<-[:BOUGHT]-(other:Customer)\nRETURN other" },
      { title: t('O que essas pessoas também compraram', 'What those people also bought', 'Qué más compraron esas personas'),
        text: t('Meias e relógio GPS aparecem mais: são os candidatos.', 'Socks and the GPS watch show up most: they are the candidates.', 'Medias y reloj GPS aparecen más: son los candidatos.'),
        highlight: buyers.concat(['socks', 'gps', 'bottle']),
        cypher: "MATCH (:Product {name: 'Running shoes'})<-[:BOUGHT]-(o:Customer)-[:BOUGHT]->(other:Product)\nRETURN other.name, count(o) AS score\nORDER BY score DESC" },
      { title: t('A recomendação para a Ana', 'The recommendation for Ana', 'La recomendación para Ana'),
        text: t('Sugerimos o que ela ainda não tem e o grupo mais compra, em milissegundos.', 'We suggest what she does not have yet and the group buys most, in milliseconds.', 'Sugerimos lo que aún no tiene y el grupo más compra, en milisegundos.'),
        highlight: ['ana', 'shoe', 'bruno', 'carla', 'diego', 'socks', 'gps'],
        cypher: "MATCH (me:Customer {name: 'Ana'})-[:BOUGHT]->(:Product)<-[:BOUGHT]-(o:Customer)-[:BOUGHT]->(rec:Product)\nWHERE NOT (me)-[:BOUGHT]->(rec)\nRETURN rec.name, count(DISTINCT o) AS score\nORDER BY score DESC LIMIT 3" }
    ],
    compare: {
      without: t('Lista de mais vendidos: igual para todo mundo.', 'Best-seller list: the same for everyone.', 'Lista de más vendidos: igual para todos.'),
      with: t('Sugestão personalizada, calculada na hora.', 'Personalized suggestion, computed on the spot.', 'Sugerencia personalizada, calculada al instante.'),
      table: {
        cols: [t('Cliente', 'Customer', 'Cliente'), t('Produto comprado', 'Product bought', 'Producto comprado')],
        rows: [
          ['Ana', t('Tênis de corrida', 'Running shoes', 'Zapatillas de running')], ['Bruno', t('Tênis de corrida', 'Running shoes', 'Zapatillas de running')],
          ['Bruno', t('Meias esportivas', 'Sport socks', 'Medias deportivas')], ['Bruno', t('Relógio GPS', 'GPS watch', 'Reloj GPS')],
          ['Carla', t('Tênis de corrida', 'Running shoes', 'Zapatillas de running')], ['Carla', t('Meias esportivas', 'Sport socks', 'Medias deportivas')],
          ['Diego', t('Tênis de corrida', 'Running shoes', 'Zapatillas de running')], ['Diego', t('Relógio GPS', 'GPS watch', 'Reloj GPS')],
          ['Diego', t('Garrafa térmica', 'Thermal bottle', 'Botella térmica')]
        ]
      },
      focus: ['ana', 'shoe', 'bruno', 'carla', 'diego', 'socks', 'gps', 'bottle']
    }
  };

  DSL.noise(ds, 41, [
    { label: 'Category', count: 4, prefix: 'Cat ', start: 10 },
    { label: 'Product', count: 18, prefix: 'Item ', start: 100, links: [{ type: 'IN_CATEGORY', pool: DSL.ids(0, 4) }] },
    { label: 'Customer', count: 55, prefix: 'Cli ', start: 100, links: [
      { type: 'BOUGHT', pool: DSL.ids(1, 18) }, { type: 'BOUGHT', pool: DSL.ids(1, 18), p: 0.8 },
      { type: 'BOUGHT', pool: ['shoe', 'socks', 'gps', 'bottle'], p: 0.15 }
    ] }
  ]);
  DSL.register('reco', ds);
})();
