// Grava o endereço do sistema para a tela "sem conexão" saber para onde voltar.
const fs = require('node:fs');
const path = require('node:path');
const { lerEndereco } = require('./endereco');
const { INICIO } = require('../capacitor.config');

const { origem } = lerEndereco(process.env.FL_APP_URL);
fs.writeFileSync(path.join(__dirname, '../www/endereco.js'), `window.FL_INICIO = ${JSON.stringify(origem + INICIO)};\n`);
console.log(`App vai abrir ${origem}${INICIO}`);
