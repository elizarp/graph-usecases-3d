/* Rede e TI: serviços e dependências; um nó cai e o grafo mostra o raio de impacto */
(function () {
  var t = DSL.t, n = DSL.n, l = DSL.l;
  var direct = ['db1', 'api_ord', 'stock'];
  var all = ['db1', 'api_ord', 'stock', 'api_pay', 'gw', 'dash', 'web', 'mob'];

  var ds = {
    title: t('Rede e TI: o que cai quando algo cai?', 'Network & IT: what goes down when something goes down?', 'Red y TI: ¿qué cae cuando algo cae?'),
    background: {
      scenario: t('Uma empresa roda centenas de serviços, servidores e bancos de dados que dependem uns dos outros.', 'A company runs hundreds of services, servers and databases that depend on each other.', 'Una empresa ejecuta cientos de servicios, servidores y bases de datos que dependen unos de otros.'),
      problem: t('Quando um banco de dados falha, ninguém sabe rápido quais serviços e clientes serão afetados.', 'When a database fails, nobody quickly knows which services and customers will be hit.', 'Cuando falla una base de datos, nadie sabe rápido qué servicios y clientes se verán afectados.'),
      reveal: t('O grafo guarda as dependências e mostra, em um desenho, todo o efeito dominó da falha.', 'The graph stores the dependencies and shows, in one picture, the full domino effect of the failure.', 'El grafo guarda las dependencias y muestra, en un dibujo, todo el efecto dominó de la falla.'),
      result: t('A equipe prioriza o conserto pelo impacto real e avisa os clientes certos.', 'The team prioritizes the fix by real impact and warns the right customers.', 'El equipo prioriza la reparación por el impacto real y avisa a los clientes correctos.')
    },
    problem: t('Sistemas dependem de sistemas que dependem de outros. Em uma queda, achar o que está afetado leva horas.', 'Systems depend on systems that depend on others. In an outage, finding what is affected takes hours.', 'Los sistemas dependen de sistemas que dependen de otros. En una caída, encontrar lo afectado toma horas.'),
    why: t('Dependências são ligações. O grafo segue qualquer cadeia de ligações em segundos, em qualquer profundidade.', 'Dependencies are links. The graph follows any chain of links in seconds, at any depth.', 'Las dependencias son vínculos. El grafo sigue cualquier cadena de vínculos en segundos, a cualquier profundidad.'),
    nodes: [
      n('db1', 'Database', t('Banco de Pedidos', 'Orders DB', 'Base de Pedidos'), {}, 0.9),
      n('api_ord', 'Service', t('API de Pedidos', 'Orders API', 'API de Pedidos')), n('api_pay', 'Service', t('API de Pagamentos', 'Payments API', 'API de Pagos')),
      n('api_cat', 'Service', t('API de Catálogo', 'Catalog API', 'API de Catálogo')), n('stock', 'Service', t('Serviço de Estoque', 'Inventory service', 'Servicio de Inventario')),
      n('gw', 'Service', 'Gateway'),
      n('web', 'Application', t('Loja Web', 'Web store', 'Tienda web')), n('mob', 'Application', t('App Mobile', 'Mobile app', 'App móvil')),
      n('dash', 'Application', t('Painel Logístico', 'Logistics dashboard', 'Panel logístico')),
      n('srv1', 'Server', t('Servidor A', 'Server A', 'Servidor A')), n('srv2', 'Server', t('Servidor B', 'Server B', 'Servidor B'))
    ],
    links: [
      l('api_ord', 'db1', 'DEPENDS_ON'), l('stock', 'db1', 'DEPENDS_ON'), l('api_pay', 'api_ord', 'DEPENDS_ON'),
      l('gw', 'api_ord', 'DEPENDS_ON'), l('gw', 'api_pay', 'DEPENDS_ON'), l('gw', 'api_cat', 'DEPENDS_ON'),
      l('web', 'gw', 'DEPENDS_ON'), l('mob', 'gw', 'DEPENDS_ON'), l('dash', 'stock', 'DEPENDS_ON'),
      l('db1', 'srv1', 'RUNS_ON'), l('api_ord', 'srv1', 'RUNS_ON'), l('api_pay', 'srv2', 'RUNS_ON'),
      l('gw', 'srv2', 'RUNS_ON'), l('stock', 'srv2', 'RUNS_ON'), l('api_cat', 'srv2', 'RUNS_ON')
    ],
    steps: [
      { title: t('O mapa de dependências', 'The dependency map', 'El mapa de dependencias'),
        text: t('Apps dependem de serviços, que dependem de bancos e servidores.', 'Apps depend on services, which depend on databases and servers.', 'Las apps dependen de servicios, que dependen de bases y servidores.'),
        highlight: all.concat(['api_cat', 'srv1', 'srv2']),
        cypher: "MATCH (a)-[r:DEPENDS_ON|RUNS_ON]->(b)\nRETURN a, r, b" },
      { title: t('O banco de Pedidos cai', 'The Orders DB goes down', 'La base de Pedidos cae'),
        text: t('É o ponto de partida do incidente: o nó aceso.', 'This is the incident starting point: the lit-up node.', 'Es el punto de partida del incidente: el nodo encendido.'),
        highlight: ['db1'],
        cypher: "MATCH (f:Database {name: 'Orders DB'})\nSET f.status = 'DOWN'\nRETURN f" },
      { title: t('Impacto direto', 'Direct impact', 'Impacto directo'),
        text: t('A API de Pedidos e o Estoque dependem direto do banco e param junto.', 'The Orders API and Inventory depend directly on the database and stop with it.', 'La API de Pedidos y el Inventario dependen directamente de la base y se detienen con ella.'),
        highlight: direct,
        cypher: "MATCH (f:Database {name: 'Orders DB'})<-[:DEPENDS_ON]-(s)\nRETURN f, s" },
      { title: t('O efeito dominó até o cliente', 'The domino effect down to the customer', 'El efecto dominó hasta el cliente'),
        text: t('Pagamentos, gateway, loja, app e painel caem em cadeia: oito itens, três apps de cliente.', 'Payments, gateway, store, app and dashboard fall in a chain: eight items, three client apps.', 'Pagos, gateway, tienda, app y panel caen en cadena: ocho elementos, tres apps de cliente.'),
        highlight: all,
        cypher: "MATCH path = (f:Database {name: 'Orders DB'})<-[:DEPENDS_ON*1..6]-(affected)\nRETURN DISTINCT affected.name, labels(affected)[0] AS type" }
    ],
    compare: {
      without: t('Uma planilha de serviços: horas procurando o que depende do quê.', 'A spreadsheet of services: hours hunting for what depends on what.', 'Una hoja de servicios: horas buscando qué depende de qué.'),
      with: t('Uma consulta devolve todo o raio de impacto em segundos.', 'One query returns the whole blast radius in seconds.', 'Una consulta devuelve todo el radio de impacto en segundos.'),
      table: {
        cols: [t('Serviço', 'Service', 'Servicio'), t('Depende de', 'Depends on', 'Depende de')],
        rows: [[t('API de Pedidos', 'Orders API', 'API de Pedidos'), t('Banco de Pedidos', 'Orders DB', 'Base de Pedidos')], [t('Serviço de Estoque', 'Inventory service', 'Servicio de Inventario'), t('Banco de Pedidos', 'Orders DB', 'Base de Pedidos')],
          [t('API de Pagamentos', 'Payments API', 'API de Pagos'), t('API de Pedidos', 'Orders API', 'API de Pedidos')], ['Gateway', t('API de Pedidos, Pagamentos, Catálogo', 'Orders, Payments, Catalog APIs', 'APIs de Pedidos, Pagos, Catálogo')],
          [t('Loja Web', 'Web store', 'Tienda web'), 'Gateway'], [t('App Mobile', 'Mobile app', 'App móvil'), 'Gateway'], [t('Painel Logístico', 'Logistics dashboard', 'Panel logístico'), t('Serviço de Estoque', 'Inventory service', 'Servicio de Inventario')]]
      },
      focus: all
    }
  };

  DSL.noise(ds, 71, [
    { label: 'Server', count: 6, prefix: 'Srv ', start: 10 },
    { label: 'Service', count: 50, prefix: 'Svc ', start: 100, links: [
      { type: 'RUNS_ON', pool: DSL.ids(0, 6) }, { type: 'DEPENDS_ON', pool: 'self', p: 0.85 }, { type: 'DEPENDS_ON', pool: 'self', p: 0.35 }
    ] }
  ]);
  DSL.register('network', ds);
})();
