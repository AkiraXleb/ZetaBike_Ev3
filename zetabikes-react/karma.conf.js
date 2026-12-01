// karma.conf.js
// Configuración de Karma + Jasmine para probar los componentes React (guía 2.3.2 y apuntes 2.3.5).
// Karma no entiende JSX, por eso cada archivo de pruebas pasa por webpack + babel-loader.
module.exports = function (config) {
  config.set({
    basePath: "",
    frameworks: ["jasmine", "webpack"],

    // Todas las pruebas terminan en .spec.js y viven junto al código que prueban
    files: ["src/**/*.spec.js"],
    preprocessors: {
      "src/**/*.spec.js": ["webpack"],
    },

    // Configuración de Webpack para los tests
    webpack: {
      module: {
        rules: [
          {
            test: /\.js$/,
            exclude: /node_modules/,
            use: {
              loader: "babel-loader",
              options: {
                presets: ["@babel/preset-env", "@babel/preset-react"],
                // istanbul agrega contadores al código para medir la cobertura (los .spec.js no se cuentan)
                plugins: [["istanbul", { exclude: ["**/*.spec.js"] }]],
              },
            },
          },
        ],
      },
    },

    // progress: avance en la consola. coverage: informe de cobertura (guía 2.3.2, punto 13)
    reporters: ["progress", "coverage"],
    coverageReporter: {
      type: "html",
      dir: "coverage/",
    },

    port: 9876,
    colors: true,
    logLevel: config.LOG_INFO,
    browsers: ["ChromeHeadless"],
    singleRun: true,
  });
};
