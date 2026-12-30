const { lerEndereco } = require('./scripts/endereco');

const INICIO = '/app';
const { origem } = lerEndereco(process.env.FL_APP_URL);

module.exports = {
  // Não muda nunca mais depois do primeiro envio às lojas.
  appId: 'br.com.ntech.flperformance',
  appName: 'FL Performance',
  webDir: 'www',
  backgroundColor: '#0E131B',
  server: {
    url: origem,
    appStartPath: INICIO,
    errorPath: 'index.html',
    cleartext: false,
  },
  android: { allowMixedContent: false },
  ios: { contentInset: 'never', scheme: 'FLPerformance' },
  plugins: {
    SplashScreen: { launchShowDuration: 1200, launchAutoHide: true, backgroundColor: '#0E131B', showSpinner: false },
    StatusBar: { style: 'DARK', backgroundColor: '#0E131B', overlaysWebView: false },
  },
};
// O Capacitor lê o objeto acima como JSON: propriedade não enumerável fica de fora.
Object.defineProperty(module.exports, 'INICIO', { value: INICIO, enumerable: false });
