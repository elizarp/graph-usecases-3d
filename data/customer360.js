/* Customer 360: tudo sobre um cliente (pedidos, chamados, campanhas) numa única visão em grafo */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var orders = ['o1', 'o2'];

  var ds = {
    title: t('Customer 360: tudo sobre a Alice numa tela', 'Customer 360: everything about Alice on one screen', 'Customer 360: todo sobre Alice en una pantalla'),
    background: {
      scenario: t('Alice compra pelo site, pede ajuda ao suporte e recebe campanhas de marketing.', 'Alice buys on the website, asks support for help and receives marketing campaigns.', 'Alice compra en el sitio, pide ayuda a soporte y recibe campañas de marketing.'),
      problem: t('Vendas, suporte e marketing guardam cada um a sua parte, e ninguém vê a Alice inteira.', 'Sales, support and marketing each keep their own piece, and nobody sees the whole Alice.', 'Ventas, soporte y marketing guardan cada uno su parte, y nadie ve a Alice completa.'),
      reveal: t('No grafo, a Alice está ligada aos seus pedidos, aos produtos, aos chamados e às campanhas que recebeu.', 'In the graph, Alice is linked to her orders, the products, her tickets and the campaigns she received.', 'En el grafo, Alice está unida a sus pedidos, a los productos, a sus tickets y a las campañas que recibió.'),
      result: t('Cada time atende a Alice com o contexto completo, e a oferta certa chega na hora certa.', 'Every team serves Alice with the full context, and the right offer arrives at the right time.', 'Cada equipo atiende a Alice con el contexto completo, y la oferta correcta llega en el momento correcto.')
    },
    problem: t('Os dados do cliente vivem em sistemas separados. Para responder "como está a Alice?", alguém precisa juntar planilhas à mão.', 'Customer data lives in separate systems. To answer "how is Alice doing?", someone has to join spreadsheets by hand.', 'Los datos del cliente viven en sistemas separados. Para responder "¿cómo está Alice?", alguien tiene que juntar hojas a mano.'),
    why: t('O grafo guarda cada contato como um relacionamento a partir do cliente. A visão 360 é só seguir as ligações a partir dele.', 'The graph stores each touchpoint as a relationship from the customer. The 360 view is just following the links out of the customer.', 'El grafo guarda cada contacto como una relación desde el cliente. La visión 360 es solo seguir los enlaces desde él.'),
    nodes: [
      n('alice', 'Customer', 'Alice Smith', {}, 0.3), n('bob', 'Customer', 'Bob Johnson'),
      n('o1', 'Order', t('Pedido A101', 'Order A101', 'Pedido A101'), { amount: '$ 240' }), n('o2', 'Order', t('Pedido A102', 'Order A102', 'Pedido A102'), { amount: '$ 85' }),
      n('o3', 'Order', t('Pedido B101', 'Order B101', 'Pedido B101'), { amount: '$ 60' }),
      n('pr1', 'Product', t('Fone sem fio', 'Wireless headphones', 'Auriculares inalámbricos')), n('pr2', 'Product', t('Capa de celular', 'Phone case', 'Funda de móvil')), n('pr3', 'Product', t('Carregador', 'Charger', 'Cargador')),
      n('tk1', 'Ticket', t('Chamado T001: problema com o pedido A101', 'Ticket T001: issue with order A101', 'Ticket T001: problema con el pedido A101'), {}, 0.7),
      n('tk2', 'Ticket', t('Chamado T002: dúvida sobre a campanha', 'Ticket T002: question about the campaign', 'Ticket T002: duda sobre la campaña')),
      n('cp1', 'Campaign', t('Liquidação de verão', 'Summer Sale', 'Rebajas de verano')), n('cp2', 'Campaign', t('Lançamento de produto', 'New Product Launch', 'Lanzamiento de producto'))
    ],
    links: [
      l('alice', 'o1', 'PLACED'), l('alice', 'o2', 'PLACED'), l('bob', 'o3', 'PLACED'),
      l('o1', 'pr1', 'CONTAINS'), l('o2', 'pr2', 'CONTAINS'), l('o3', 'pr3', 'CONTAINS'),
      l('alice', 'tk1', 'HAS_TICKET'), l('bob', 'tk2', 'HAS_TICKET'), l('tk1', 'o1', 'ABOUT'),
      l('alice', 'cp1', 'EXPOSED_TO'), l('bob', 'cp2', 'EXPOSED_TO'), l('tk2', 'cp1', 'ABOUT')
    ],
    steps: [
      { title: t('Quem é a Alice?', 'Who is Alice?', '¿Quién es Alice?'),
        text: t('Ela é um nó. Cada contato com a empresa vira uma ligação que sai dela.', 'She is a node. Every contact with the company becomes a link coming out of her.', 'Es un nodo. Cada contacto con la empresa se vuelve un enlace que sale de ella.'),
        highlight: ['alice'],
        cypher: "MATCH (c:Customer {customerId: '123'})\nRETURN c" },
      { title: t('O que ela comprou', 'What she bought', 'Qué compró'),
        text: t('Dois pedidos, com um fone sem fio e uma capa de celular.', 'Two orders, with wireless headphones and a phone case.', 'Dos pedidos, con auriculares inalámbricos y una funda de móvil.'),
        highlight: ['alice'].concat(orders, ['pr1', 'pr2']),
        cypher: "MATCH (c:Customer {customerId: '123'})-[:PLACED]->(o:Order)-[:CONTAINS]->(p:Product)\nRETURN c, o, p" },
      { title: t('O que ela pediu ao suporte', 'What she asked support', 'Qué pidió a soporte'),
        text: t('O chamado T001 é sobre o pedido A101: ela está insatisfeita com o fone.', 'Ticket T001 is about order A101: she is unhappy with the headphones.', 'El ticket T001 trata del pedido A101: está insatisfecha con los auriculares.'),
        highlight: ['alice', 'tk1', 'o1', 'pr1'],
        cypher: "MATCH (c:Customer {customerId: '123'})-[:HAS_TICKET]->(t:SupportTicket)-[:ABOUT]->(o:Order)\nRETURN c, t, o" },
      { title: t('O que o marketing enviou', 'What marketing sent', 'Qué envió marketing'),
        text: t('Ela recebe a campanha "Liquidação de verão" mesmo com um chamado em aberto.', 'She receives the "Summer Sale" campaign even with an open ticket.', 'Recibe la campaña "Rebajas de verano" aun con un ticket abierto.'),
        highlight: ['alice', 'cp1', 'tk1'],
        cypher: "MATCH (c:Customer {customerId: '123'})-[:EXPOSED_TO]->(m:MarketingCampaign)\nRETURN c, m" },
      { title: t('A visão 360', 'The 360 view', 'La visión 360'),
        text: t('Com tudo junto, a empresa resolve o chamado antes de empurrar uma nova oferta.', 'With everything together, the company fixes the ticket before pushing a new offer.', 'Con todo junto, la empresa resuelve el ticket antes de empujar una nueva oferta.'),
        highlight: ['alice'].concat(orders, ['pr1', 'pr2', 'tk1', 'cp1']),
        cypher: "MATCH (c:Customer {customerId: '123'})\nOPTIONAL MATCH (c)-[:PLACED]->(o:Order)\nOPTIONAL MATCH (c)-[:HAS_TICKET]->(t:SupportTicket)\nOPTIONAL MATCH (c)-[:EXPOSED_TO]->(m:MarketingCampaign)\nRETURN c {.*} AS customer, collect(DISTINCT o) AS orders,\n       collect(DISTINCT t) AS tickets, collect(DISTINCT m) AS campaigns" }
    ],
    compare: {
      without: t('Cada time vê só a sua tabela: o marketing não sabe do chamado aberto.', 'Each team sees only its own table: marketing does not know about the open ticket.', 'Cada equipo ve solo su tabla: marketing no sabe del ticket abierto.'),
      with: t('Uma consulta devolve pedidos, chamados e campanhas da Alice juntos.', 'One query returns Alice\'s orders, tickets and campaigns together.', 'Una consulta devuelve pedidos, tickets y campañas de Alice juntos.'),
      table: {
        cols: [t('Origem', 'Source', 'Origen'), t('Registro', 'Record', 'Registro'), t('Cliente', 'Customer', 'Cliente')],
        rows: [
          [t('Vendas', 'Sales', 'Ventas'), 'A101', 'Alice Smith'], [t('Vendas', 'Sales', 'Ventas'), 'A102', 'Alice Smith'],
          [t('Suporte', 'Support', 'Soporte'), 'T001', 'Alice Smith'], ['Marketing', t('Liquidação de verão', 'Summer Sale', 'Rebajas de verano'), 'Alice Smith']
        ]
      },
      focus: ['alice'].concat(orders, ['pr1', 'pr2', 'tk1', 'cp1'])
    }
  };

  DSL.noise(ds, 51, [
    { label: 'Product', count: 10, prefix: 'Produto ', start: 10 },
    { label: 'Campaign', count: 4, prefix: 'Campanha ', start: 20 },
    { label: 'Customer', count: 36, prefix: 'Cliente ', start: 100, links: [
      { type: 'EXPOSED_TO', pool: DSL.ids(1, 4), p: 0.8 },
      { type: 'PLACED', make: { label: 'Order', prefix: 'Pedido ' } },
      { type: 'HAS_TICKET', make: { label: 'Ticket', prefix: 'Chamado ' }, p: 0.4 }
    ] }
  ]);
  var rnd = DSL.rng(13);
  ds.nodes.filter(function (x) { return x.label === 'Order' && x.noise; }).forEach(function (o) {
    ds.links.push(l(o.id, DSL.ids(0, 10)[Math.floor(rnd() * 10)], 'CONTAINS'));
  });
  DSL.register('c360', ds);
})();
