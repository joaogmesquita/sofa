// Textos da interface em português e inglês.
// Idioma: settings.json (escolhido no launcher) > SOFA_LANG > idioma do sistema.
const { app } = require('electron');
const fs = require('fs');
const path = require('path');

const LANGS = ['pt', 'en'];

const STRINGS = {
  pt: {
    // launcher
    'launcher.gamepads': 'Controles',
    'launcher.phones': 'Celulares conectados',
    'launcher.castReady': 'Pronto para transmitir',
    'launcher.voiceHint': 'Comando de voz: botão do microfone do controle',
    'launcher.qrAlt': 'QR code do controle remoto',
    'launcher.phoneRemote': 'Controle no celular',
    'launcher.castHow': 'No app do YouTube, toque em Transmitir e escolha <b class="dev-name">Sofá (PC)</b>',
    'launcher.anyKey': 'Qualquer botão do controle, do teclado ou do celular volta ao menu',
    'launcher.continue': 'Continuar assistindo',
    'launcher.apps': 'Apps',
    'launcher.app': 'App',
    'launcher.cast': 'Transmitir',
    'launcher.refresh': 'Atualizar',
    'launcher.quit': 'Sair',
    'launcher.language': 'English',
    'launcher.unavailable': 'indisponível',
    'launcher.left': 'faltam {t}',
    'launcher.continueTitle': 'Continuar: {title}',
    'launcher.open': 'Abrir',
    'launcher.sayOpen': 'diga “abrir {name}”',
    'launcher.resume': 'Continuar',
    'launcher.removeFromList': 'Remover da lista',
    'launcher.select': 'Selecionar',
    'launcher.util.ambient': 'Transmitir do celular',
    'launcher.util.refresh': 'Atualizar',
    'launcher.util.quit': 'Sair do Sofá',
    'launcher.util.lang': 'Switch to English',
    'launcher.utilMeta.ambient': 'No app do YouTube, toque em Transmitir e escolha Sofá (PC). No Jellyfin, escolha a sessão deste PC.',
    'launcher.utilMeta.refresh': 'Recarrega a lista de apps e verifica o servidor do Jellyfin.',
    'launcher.utilMeta.quit': 'Fecha o launcher e os apps abertos.',
    'launcher.utilMeta.lang': 'Muda a interface e os comandos de voz para inglês. O Sofá reinicia.',
    'launcher.opening': 'Abrindo {name}…',
    'launcher.resuming': 'Continuando {title}…',
    'launcher.updated': 'Atualizado',
    'launcher.removed': 'Removido de “Continuar assistindo”',

    // serviços
    'hint.youtube': 'Interface de TV, pareia com o app do celular',
    'hint.netflix': 'Navegação por controle',
    'hint.prime': 'Navegação por controle',
    'hint.disney': 'Navegação por controle',
    'hint.xcloud': 'Jogos na nuvem com Game Pass · segure PS/Xbox para voltar',
    'hint.jellyfin': 'Filmes e séries do PC',
    'hint.noServer': 'Servidor não instalado',

    // barra de voz / avisos
    'overlay.aspect': 'Proporção',
    'aspect.contain': 'Original',
    'aspect.zoom': 'Zoom suave',
    'aspect.cover': 'Preencher ultrawide',
    'aspect.fill': 'Esticar',
    'overlay.voice': 'Voz',
    'overlay.loading': 'Carregando o reconhecimento de voz…',
    'overlay.heardNothing': 'Não ouvi nada',
    'overlay.notUnderstood': 'Não entendi',
    'overlay.error': 'Erro no reconhecimento: {msg}',
    'overlay.nativePad': 'O controle vai direto para o jogo · segure PS/Xbox para voltar ao Sofá',
    'overlay.listening': 'Ouvindo…',
    'overlay.listeningVia': 'Ouvindo pelo {mic}…',
    'overlay.speak': 'Fale um comando',
    'overlay.micPad': 'microfone do controle',
    'overlay.micPc': 'microfone do PC',
    'overlay.mic': 'Microfone',
    'overlay.noMic': 'Nenhum microfone disponível',
    'overlay.thinking': 'Entendendo…',

    // comandos de voz
    'cmd.playpause': 'Play/pausa',
    'cmd.back': 'Voltar',
    'cmd.home': 'Início',
    'cmd.volup': 'Volume +',
    'cmd.voldown': 'Volume −',
    'cmd.aspect': 'Proporção',
    'cmd.mute': 'Mudo',
    'cmd.fwd': 'Avançar',
    'cmd.rewind': 'Retroceder',
    'cmd.opening': 'Abrindo {name}',
    'cmd.searching': 'Buscando “{query}” no {name}',

    'recents.youtubeVideo': 'Vídeo do YouTube',

    // controle no celular
    'remote.connecting': 'conectando…',
    'remote.reconnecting': 'reconectando…',
    'remote.inMenu': 'No menu do Sofá',
    'remote.tabPad': 'Controle',
    'remote.tabTouch': 'Touchpad',
    'remote.tabKbd': 'Teclado',
    'remote.back': 'Voltar',
    'remote.home': 'Início',
    'remote.voice': 'Voz',
    'remote.volume': 'Volume',
    'remote.aspect': 'Proporção',
    'remote.mute': 'Mudo',
    'remote.touchHelp': 'Deslize para mover o mouse<br>Toque para clicar · dois dedos para rolar',
    'remote.click': 'Clique',
    'remote.rightClick': 'Botão direito',
    'remote.kbdHelp': 'Fale um comando (toque no 🎤 do teclado do celular) ou digite: <b>abrir Netflix</b>, <b>procurar Round 6</b>, <b>pausar</b>, <b>aumentar volume</b>.',
    'remote.placeholder': 'Comando ou texto…',
    'remote.command': 'Comando',
    'remote.delete': '⌫ Apagar',
    'remote.typeOnTv': '⌨ Digitar na TV',
    'remote.muteKey': '🔇 Mudo'
  },

  en: {
    'launcher.gamepads': 'Controllers',
    'launcher.phones': 'Connected phones',
    'launcher.castReady': 'Ready to cast',
    'launcher.voiceHint': 'Voice command: controller microphone button',
    'launcher.qrAlt': 'Remote control QR code',
    'launcher.phoneRemote': 'Phone remote',
    'launcher.castHow': 'In the YouTube app, tap Cast and choose <b class="dev-name">Sofá (PC)</b>',
    'launcher.anyKey': 'Any button on the controller, keyboard or phone returns to the menu',
    'launcher.continue': 'Continue watching',
    'launcher.apps': 'Apps',
    'launcher.app': 'App',
    'launcher.cast': 'Cast',
    'launcher.refresh': 'Refresh',
    'launcher.quit': 'Quit',
    'launcher.language': 'Português',
    'launcher.unavailable': 'unavailable',
    'launcher.left': '{t} left',
    'launcher.continueTitle': 'Continue: {title}',
    'launcher.open': 'Open',
    'launcher.sayOpen': 'say “open {name}”',
    'launcher.resume': 'Resume',
    'launcher.removeFromList': 'Remove from list',
    'launcher.select': 'Select',
    'launcher.util.ambient': 'Cast from your phone',
    'launcher.util.refresh': 'Refresh',
    'launcher.util.quit': 'Quit Sofá',
    'launcher.util.lang': 'Mudar para português',
    'launcher.utilMeta.ambient': 'In the YouTube app, tap Cast and choose Sofá (PC). In Jellyfin, choose this PC’s session.',
    'launcher.utilMeta.refresh': 'Reloads the app list and checks the Jellyfin server.',
    'launcher.utilMeta.quit': 'Closes the launcher and any open apps.',
    'launcher.utilMeta.lang': 'Switches the interface and voice commands to Portuguese. Sofá will restart.',
    'launcher.opening': 'Opening {name}…',
    'launcher.resuming': 'Resuming {title}…',
    'launcher.updated': 'Refreshed',
    'launcher.removed': 'Removed from “Continue watching”',

    'hint.youtube': 'TV interface, pairs with the phone app',
    'hint.netflix': 'Controller navigation',
    'hint.prime': 'Controller navigation',
    'hint.disney': 'Controller navigation',
    'hint.xcloud': 'Cloud games with Game Pass · hold PS/Xbox to go back',
    'hint.jellyfin': 'Movies and shows on this PC',
    'hint.noServer': 'Server not installed',

    'overlay.aspect': 'Aspect ratio',
    'aspect.contain': 'Original',
    'aspect.zoom': 'Soft zoom',
    'aspect.cover': 'Fill ultrawide',
    'aspect.fill': 'Stretch',
    'overlay.voice': 'Voice',
    'overlay.loading': 'Loading speech recognition…',
    'overlay.heardNothing': 'I didn’t hear anything',
    'overlay.notUnderstood': 'Didn’t understand',
    'overlay.error': 'Recognition error: {msg}',
    'overlay.nativePad': 'The controller goes straight to the game · hold PS/Xbox to return to Sofá',
    'overlay.listening': 'Listening…',
    'overlay.listeningVia': 'Listening via the {mic}…',
    'overlay.speak': 'Say a command',
    'overlay.micPad': 'controller microphone',
    'overlay.micPc': 'PC microphone',
    'overlay.mic': 'Microphone',
    'overlay.noMic': 'No microphone available',
    'overlay.thinking': 'Understanding…',

    'cmd.playpause': 'Play/pause',
    'cmd.back': 'Back',
    'cmd.home': 'Home',
    'cmd.volup': 'Volume +',
    'cmd.voldown': 'Volume −',
    'cmd.aspect': 'Aspect ratio',
    'cmd.mute': 'Mute',
    'cmd.fwd': 'Forward',
    'cmd.rewind': 'Rewind',
    'cmd.opening': 'Opening {name}',
    'cmd.searching': 'Searching “{query}” on {name}',

    'recents.youtubeVideo': 'YouTube video',

    'remote.connecting': 'connecting…',
    'remote.reconnecting': 'reconnecting…',
    'remote.inMenu': 'In the Sofá menu',
    'remote.tabPad': 'Remote',
    'remote.tabTouch': 'Touchpad',
    'remote.tabKbd': 'Keyboard',
    'remote.back': 'Back',
    'remote.home': 'Home',
    'remote.voice': 'Voice',
    'remote.volume': 'Volume',
    'remote.aspect': 'Aspect',
    'remote.mute': 'Mute',
    'remote.touchHelp': 'Swipe to move the mouse<br>Tap to click · two fingers to scroll',
    'remote.click': 'Click',
    'remote.rightClick': 'Right click',
    'remote.kbdHelp': 'Say a command (tap the 🎤 on your phone keyboard) or type: <b>open Netflix</b>, <b>search Squid Game</b>, <b>pause</b>, <b>volume up</b>.',
    'remote.placeholder': 'Command or text…',
    'remote.command': 'Command',
    'remote.delete': '⌫ Delete',
    'remote.typeOnTv': '⌨ Type on TV',
    'remote.muteKey': '🔇 Mute'
  }
};

const SETTINGS = path.join(app.getPath('appData'), 'sofa', 'settings.json');

function readSettings() {
  try { return JSON.parse(fs.readFileSync(SETTINGS, 'utf8')); } catch { return {}; }
}

function detect() {
  const pick = (v) => LANGS.find((l) => String(v || '').toLowerCase().startsWith(l));
  return pick(readSettings().lang) || pick(process.env.SOFA_LANG) || pick(Intl.DateTimeFormat().resolvedOptions().locale) || 'en';
}

const lang = detect();
const strings = STRINGS[lang];

function t(key, vars = {}) {
  const s = strings[key] ?? STRINGS.pt[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
}

function setLang(next) {
  if (!LANGS.includes(next)) return;
  const s = readSettings();
  s.lang = next;
  fs.mkdirSync(path.dirname(SETTINGS), { recursive: true });
  fs.writeFileSync(SETTINGS, JSON.stringify(s, null, 2));
}

module.exports = {
  lang,
  locale: lang === 'pt' ? 'pt-BR' : 'en-US',
  other: lang === 'pt' ? 'en' : 'pt',
  strings,
  t,
  setLang
};
