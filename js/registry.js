/* Registro de abas. Para adicionar um caso de uso novo:
   1) crie data/meu-caso.js (registrando window.DATASETS.meu_caso)
   2) adicione UMA linha em "usecases" abaixo.
   Os arquivos de dados são carregados sob demanda (tag <script> injetada, funciona em file://). */
(function () {
  'use strict';
  var t = function (pt, en, es) { return { pt: pt, en: en, es: es }; };

  window.REGISTRY = {
    usecases: [
      { id: 'bank-fraud', title: t('Fraude · Banco', 'Fraud · Bank', 'Fraude · Banca'), dataset: 'fraud_bank', file: 'data/fraud-bank.js' },
      { id: 'health-fraud', title: t('Fraude · Saúde', 'Fraud · Health', 'Fraude · Salud'), dataset: 'fraud_health', file: 'data/fraud-health.js' },
      { id: 'auto-fraud', title: t('Fraude · Auto', 'Fraud · Auto', 'Fraude · Autos'), dataset: 'fraud_auto', file: 'data/fraud-auto.js' },
      { id: 'product-recommendation', title: t('Recomendação Prod', 'Recommendation Prod', 'Recomendación Prod'), dataset: 'reco_products', file: 'data/reco-products.js' },
      { id: 'realtime-recommendation', title: t('Recomendação RT', 'Recommendation RT', 'Recomendación RT'), dataset: 'reco', file: 'data/reco.js' },
      { id: 'customer360', title: t('Customer 360', 'Customer 360', 'Customer 360'), dataset: 'c360', file: 'data/customer360.js' },
      { id: 'entity-resolution', title: t('Entity resolution', 'Entity resolution', 'Entity resolution'), dataset: 'entity_resolution', file: 'data/entity-resolution.js' },
      { id: 'iam', title: t('IAM', 'IAM', 'IAM'), dataset: 'iam', file: 'data/iam.js' },
      { id: 'network', title: t('Rede e TI', 'Network & IT', 'Red y TI'), dataset: 'network', file: 'data/network.js' },
      { id: 'supply', title: t('Supply chain', 'Supply chain', 'Cadena de suministro'), dataset: 'supply', file: 'data/supply.js' },
      { id: 'privacy', title: t('Privacidade', 'Privacy', 'Privacidad'), dataset: 'privacy', file: 'data/privacy.js' },
      { id: 'digital-twin', title: t('Digital twin', 'Digital twin', 'Gemelo digital'), dataset: 'twin', file: 'data/twin.js' },
      { id: 'graphrag', title: t('GraphRAG', 'GraphRAG', 'GraphRAG'), dataset: 'graphrag', file: 'data/graphrag.js' }
    ],

    soon: []
  };
})();
