/* Digital twin industrial: a fábrica como um grafo (sensores, máquinas, linhas, produtos, pedidos) */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var machines = ['m1', 'm2', 'm3'];
  var orders = ['o1', 'o2', 'o3'];

  var ds = {
    title: t('Digital twin: a fábrica como um grafo', 'Digital twin: the factory as a graph', 'Gemelo digital: la fábrica como un grafo'),
    background: {
      scenario: t('Uma fábrica tem centenas de máquinas e sensores que geram alertas o dia todo.', 'A factory has hundreds of machines and sensors raising alerts all day.', 'Una fábrica tiene cientos de máquinas y sensores que generan alertas todo el día.'),
      problem: t('Um alerta isolado diz que algo vibra, mas não diz o que isso vai afetar.', 'An isolated alert says something is vibrating, but not what it will affect.', 'Una alerta aislada dice que algo vibra, pero no qué va a afectar.'),
      reveal: t('O grafo liga o sensor à máquina, à linha, ao produto e aos pedidos dos clientes.', 'The graph links the sensor to the machine, line, product and customer orders.', 'El grafo une el sensor con la máquina, la línea, el producto y los pedidos de los clientes.'),
      result: t('A equipe de manutenção age antes da parada e avisa os pedidos em risco.', 'The maintenance team acts before the stoppage and warns the orders at risk.', 'El equipo de mantenimiento actúa antes de la parada y avisa de los pedidos en riesgo.')
    },
    problem: t('Os dados de sensores ficam num sistema, os de produção em outro e os de pedidos em um terceiro. Ninguém vê a cadeia inteira.', 'Sensor data sits in one system, production in another and orders in a third. Nobody sees the whole chain.', 'Los datos de sensores están en un sistema, los de producción en otro y los de pedidos en un tercero. Nadie ve la cadena completa.'),
    why: t('O grafo é o gêmeo digital da estrutura da fábrica: cada ligação física vira um relacionamento. Dá para perguntar "e se esta máquina parar?".', 'The graph is the digital twin of the factory structure: every physical connection becomes a relationship. You can ask "what if this machine stops?".', 'El grafo es el gemelo digital de la estructura de la fábrica: cada conexión física es una relación. Se puede preguntar "¿y si esta máquina se detiene?".'),
    nodes: [
      n('sn1', 'Sensor', t('Sensor de vibração', 'Vibration sensor', 'Sensor de vibración'), {}, 0.9),
      n('m1', 'Machine', t('Prensa 3', 'Press 3', 'Prensa 3'), {}, 0.9), n('m2', 'Machine', t('Soldagem 2', 'Welding 2', 'Soldadura 2'), {}, 0.5), n('m3', 'Machine', t('Pintura 1', 'Paint 1', 'Pintura 1'), {}, 0.4),
      n('ln1', 'Line', t('Linha 2', 'Line 2', 'Línea 2'), {}, 0.5),
      n('pr1', 'Product', t('Painel de porta', 'Door panel', 'Panel de puerta')),
      n('o1', 'Order', t('Pedido AutoSul', 'AutoSul order', 'Pedido AutoSul'), {}, 0.7), n('o2', 'Order', t('Pedido Norte Motors', 'Norte Motors order', 'Pedido Norte Motors'), {}, 0.7), n('o3', 'Order', t('Pedido Rota 66', 'Rota 66 order', 'Pedido Rota 66'), {}, 0.7),
      n('pt1', 'Part', t('Rolamento 6205', 'Bearing 6205', 'Rodamiento 6205'), {}, 0.6),
      n('sp1', 'Supplier', 'Metalúrgica Delta', {}, 0.5),
      n('fa1', 'Factory', t('Fábrica Campinas', 'Campinas plant', 'Planta Campinas'))
    ],
    links: [
      l('sn1', 'm1', 'MONITORS'),
      l('m1', 'm2', 'FEEDS'), l('m2', 'm3', 'FEEDS'),
      l('m1', 'ln1', 'PART_OF'), l('m2', 'ln1', 'PART_OF'), l('m3', 'ln1', 'PART_OF'), l('ln1', 'fa1', 'PART_OF'),
      l('ln1', 'pr1', 'PRODUCES'),
      l('o1', 'pr1', 'ORDERS'), l('o2', 'pr1', 'ORDERS'), l('o3', 'pr1', 'ORDERS'),
      l('m1', 'pt1', 'NEEDS'), l('sp1', 'pt1', 'SUPPLIES')
    ],
    steps: [
      { title: t('Um sensor dispara um alerta', 'A sensor raises an alert', 'Un sensor dispara una alerta'),
        text: t('O sensor de vibração da Prensa 3 passou do limite. Sozinho, é só um número.', 'The Press 3 vibration sensor passed its limit. Alone, it is just a number.', 'El sensor de vibración de la Prensa 3 pasó el límite. Solo, es un simple número.'),
        highlight: ['sn1', 'm1'],
        cypher: "MATCH (s:Sensor)-[:MONITORS]->(m:Machine)\nWHERE s.vibration > s.limit\nRETURN s, m" },
      { title: t('A máquina alimenta outras', 'The machine feeds others', 'La máquina alimenta a otras'),
        text: t('A Prensa 3 alimenta a soldagem e a pintura: se ela parar, as duas ficam sem material.', 'Press 3 feeds welding and paint: if it stops, both run out of material.', 'La Prensa 3 alimenta la soldadura y la pintura: si se detiene, ambas se quedan sin material.'),
        highlight: machines.concat(['ln1']),
        cypher: "MATCH (m:Machine {name: 'Prensa 3'})-[:FEEDS*1..]->(down:Machine)\nRETURN m, down" },
      { title: t('Do alerta ao pedido do cliente', 'From the alert to the customer order', 'De la alerta al pedido del cliente'),
        text: t('A Linha 2 produz o painel de porta, que três pedidos de clientes esperam.', 'Line 2 makes the door panel, which three customer orders are waiting for.', 'La Línea 2 produce el panel de puerta, que esperan tres pedidos de clientes.'),
        highlight: ['m1', 'ln1', 'pr1'].concat(orders),
        cypher: "MATCH (m:Machine {name: 'Prensa 3'})-[:PART_OF]->(:Line)-[:PRODUCES]->(p:Product)<-[:ORDERS]-(o:Order)\nRETURN m, p, o" },
      { title: t('A peça de reposição', 'The spare part', 'La pieza de repuesto'),
        text: t('O reparo precisa do rolamento 6205, que vem da Metalúrgica Delta: dá para pedir hoje.', 'The repair needs bearing 6205, which comes from Metalúrgica Delta: you can order it today.', 'La reparación necesita el rodamiento 6205, que viene de Metalúrgica Delta: se puede pedir hoy.'),
        highlight: ['m1', 'pt1', 'sp1'],
        cypher: "MATCH (m:Machine {name: 'Prensa 3'})-[:NEEDS]->(pt:Part)<-[:SUPPLIES]-(s:Supplier)\nRETURN m, pt, s" }
    ],
    compare: {
      without: t('O alerta chega à manutenção sem contexto, e o comercial só descobre depois do atraso.', 'The alert reaches maintenance with no context, and sales only finds out after the delay.', 'La alerta llega a mantenimiento sin contexto, y comercial se entera después del retraso.'),
      with: t('Do sensor ao pedido, o impacto aparece num único caminho no grafo.', 'From sensor to order, the impact shows up as one path in the graph.', 'Del sensor al pedido, el impacto aparece en un único camino del grafo.'),
      table: {
        cols: [t('Sensor', 'Sensor', 'Sensor'), t('Máquina', 'Machine', 'Máquina'), t('Produto afetado', 'Affected product', 'Producto afectado'), t('Pedidos em risco', 'Orders at risk', 'Pedidos en riesgo')],
        rows: [[t('Vibração', 'Vibration', 'Vibración'), t('Prensa 3', 'Press 3', 'Prensa 3'), t('Painel de porta', 'Door panel', 'Panel de puerta'), '3']]
      },
      focus: ['sn1'].concat(machines, ['ln1', 'pr1', 'pt1', 'sp1'], orders)
    }
  };

  DSL.noise(ds, 41, [
    { label: 'Line', count: 6, prefix: 'Linha ', start: 10, links: [{ type: 'PART_OF', pool: ['fa1'] }] },
    { label: 'Machine', count: 30, prefix: 'Máq ', start: 100, links: [{ type: 'PART_OF', pool: DSL.ids(0, 6) }, { type: 'FEEDS', pool: 'self', p: 0.7 }] },
    { label: 'Sensor', count: 38, prefix: 'Sens ', start: 200, links: [{ type: 'MONITORS', pool: DSL.ids(1, 30) }] },
    { label: 'Product', count: 5, prefix: 'Produto ', start: 30, links: [{ type: 'PRODUCES', pool: DSL.ids(0, 6), dir: 'in' }] },
    { label: 'Order', count: 20, prefix: 'Pedido ', start: 300, links: [{ type: 'ORDERS', pool: DSL.ids(3, 5) }] }
  ]);
  DSL.register('twin', ds);
})();
