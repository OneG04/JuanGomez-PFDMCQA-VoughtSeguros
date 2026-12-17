// Perfil de Cucumber: idioma es, ejecucion en serie, reportes HTML y JSON.
module.exports = {
  default: {
    language: 'es',
    paths: ['automatizacion/features/**/*.feature'],
    requireModule: ['ts-node/register'],
    require: ['automatizacion/support/**/*.ts', 'automatizacion/steps/**/*.ts'],
    format: [
      'summary',
      'progress-bar',
      'html:reports/cucumber.html',
      'json:reports/cucumber.json',
    ],
    parallel: 1,
    retry: 0,
    publishQuiet: true,
  },
};
