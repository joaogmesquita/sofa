// Voz: sobe o servidor Whisper (Python, openai-whisper já instalado) e
// transforma frases em português ou inglês em ações do Sofá.
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');
const i18n = require('./i18n');
const { lang } = i18n;

const PORT = 8790;
// no programa empacotado, o script fica fora do app.asar (o Python não lê de dentro dele)
const SERVER = path.join(__dirname, '..', 'voice', 'whisper_server.py').replace('app.asar', 'app.asar.unpacked');

const SERVICES = [
  { id: 'youtube', name: 'YouTube', words: ['youtube', 'you tube', 'iutubi', 'yutube'] },
  { id: 'netflix', name: 'Netflix', words: ['netflix', 'netflics', 'net flix', 'netflis'] },
  { id: 'prime', name: 'Prime Video', words: ['prime video', 'amazon prime', 'prime', 'amazon'] },
  { id: 'disney', name: 'Disney+', words: ['disney plus', 'disney mais', 'disney+', 'disney', 'disnei'] },
  { id: 'xcloud', name: 'Xbox Cloud Gaming', words: ['xbox cloud gaming', 'xbox cloud', 'cloud gaming', 'game pass', 'xcloud', 'xbox', 'jogos na nuvem', 'cloud games'] },
  { id: 'jellyfin', name: 'Jellyfin', words: ['jellyfin', 'jelly fin', 'meus filmes', 'minha biblioteca', 'my movies', 'my library'] }
];

const enc = encodeURIComponent;
const SEARCH = {
  youtube: (q) => `https://www.youtube.com/tv#/search?q=${enc(q)}`,
  netflix: (q) => `https://www.netflix.com/search?q=${enc(q)}`,
  prime: (q) => `https://www.primevideo.com/search/?phrase=${enc(q)}`,
  disney: (q) => `https://www.disneyplus.com/search?q=${enc(q)}`,
  xcloud: (q) => `https://www.xbox.com/${lang === 'pt' ? 'pt-BR' : 'en-US'}/play/search?q=${enc(q)}`,
  jellyfin: (q) => `http://localhost:8096/web/index.html#/search.html?query=${enc(q)}`
};

// verbos em português e inglês: os comandos funcionam nos dois idiomas
const OPEN_VERBS = /\b(abrir|abre|abra|iniciar|inicia|inicie|ir para|vai para|va para|entrar no|entra no|entrar na|entra na|ligar|liga|coloca|colocar|bota|botar|quero ver|quero assistir|open|launch|start|go to|switch to|turn on|i want to watch)\b/g;
const SEARCH_VERBS = /\b(procurar|procura|procure|buscar|busca|busque|pesquisar|pesquisa|pesquise|achar|acha|encontrar|encontra|assistir|assiste|ver|tocar|toca|toque|reproduzir|passar|passa|jogar|joga|jogue|search for|search|look for|find|watch|play)\b/g;
const FILLER = new Set(['e', 'no', 'na', 'nos', 'nas', 'do', 'da', 'o', 'a', 'os', 'as', 'em', 'um', 'uma', 'ai', 'pra', 'para', 'me', 'de', 'sofa', 'favor', 'por', 'mim',
  'on', 'in', 'to', 'for', 'some', 'please', 'let', 's', 'lets']); // sem 'the'/'you': fazem parte de títulos (The Office, You)

// tira palavras de ligação só das pontas ("receita de bolo" mantém o "de")
function trimFiller(s) {
  const w = s.split(' ').filter(Boolean);
  while (w.length && FILLER.has(w[0])) w.shift();
  while (w.length && FILLER.has(w[w.length - 1])) w.pop();
  return w.join(' ');
}

function normalize(s) {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[^\w\s+]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const repeat = (action, n) => Array.from({ length: n }, () => action);

// Retorna { label, actions } ou null
function parse(text, activeId) {
  const t = normalize(text);
  if (!t) return null;

  const simple = [
    [/^(pausa|pausar|pause|parar|para|continuar|continua|play|da play|de play|dar play|tocar|toca|despausar|retomar|stop|resume|unpause|continue|play it)$/, i18n.t('cmd.playpause'), [{ type: 'playpause' }]],
    [/^(voltar|volta|volte|retornar|back|go back)$/, i18n.t('cmd.back'), [{ type: 'back' }]],
    [/\b(tela inicial|inicio|menu principal|home|fechar|fecha|sair do app|sair|go home|home screen|main menu|close|exit|quit)\b/, i18n.t('cmd.home'), [{ type: 'home' }]],
    [/\b(aumenta|aumentar|aumente|sobe|subir|suba|mais alto|volume up|turn it up|turn up|louder)\b.*\b(volume|som)?/, i18n.t('cmd.volup'), repeat({ type: 'volume', dir: 'volup' }, 5)],
    [/\b(diminui|diminuir|diminua|abaixa|abaixar|abaixe|baixa|baixar|mais baixo|volume down|turn it down|turn down|quieter|lower)\b/, i18n.t('cmd.voldown'), repeat({ type: 'volume', dir: 'voldown' }, 5)],
    [/\b(preencher|preenche|proporcao|ultrawide|ultra wide|tela toda|esticar|estica|zoom|aspect ratio|aspect|fill screen|full screen|stretch)\b/, i18n.t('cmd.aspect'), [{ type: 'aspect' }]],
    [/\b(mudo|silencia|silenciar|tira o som|sem som|volta o som|mute|unmute|silence)\b/, i18n.t('cmd.mute'), [{ type: 'volume', dir: 'mute' }]],
    [/\b(avanca|avancar|avance|adianta|adiantar|adiante|pula|pular|pule|skip|fast forward|forward|skip ahead)\b/, i18n.t('cmd.fwd'), repeat({ type: 'seek', dir: 'fwd' }, 3)],
    [/\b(retrocede|retroceder|volta um pouco|voltar um pouco|rebobina|rebobinar|rewind|go back a bit|back a bit)\b/, i18n.t('cmd.rewind'), repeat({ type: 'seek', dir: 'back' }, 3)]
  ];

  const service = SERVICES.find((s) => s.words.some((w) => new RegExp(`\\b${w.replace('+', '\\+')}`).test(t)));
  if (!service) {
    for (const [re, label, actions] of simple) if (re.test(t)) return { label, actions };
  }

  let rest = t;
  if (service) for (const w of service.words) rest = rest.replace(new RegExp(`\\b${w.replace('+', '\\+')}\\b`, 'g'), ' ');
  const wantsSearch = new RegExp(SEARCH_VERBS.source).test(rest);
  rest = trimFiller(rest.replace(/\+/g, ' ').replace(OPEN_VERBS, ' ').replace(SEARCH_VERBS, ' ').replace(/\s+/g, ' ').trim());

  if (service && !rest) return { label: i18n.t('cmd.opening', { name: service.name }), actions: [{ type: 'launch', id: service.id }] };

  // busca: no serviço citado, senão no app aberto, senão no YouTube
  const target = service || SERVICES.find((s) => s.id === activeId) || SERVICES[0];
  const query = rest || t;
  if (!service && !wantsSearch && !activeId && query.split(' ').length < 2) return null;
  return {
    label: i18n.t('cmd.searching', { query, name: target.name }),
    actions: [{ type: 'launch', id: target.id, url: SEARCH[target.id](query) }]
  };
}

class Voice {
  constructor() {
    this.ready = false;
    this.proc = null;
  }

  start() {
    const python = process.env.SOFA_PYTHON || 'python';
    this.proc = spawn(python, [SERVER], {
      env: { ...process.env, SOFA_WHISPER_PORT: String(PORT), SOFA_WHISPER_LANG: lang, PYTHONIOENCODING: 'utf-8', PYTHONWARNINGS: 'ignore' },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });
    this.proc.stdout.on('data', (d) => {
      const s = d.toString();
      process.stdout.write(s);
      if (s.includes('carregado')) this.ready = true;
    });
    this.proc.stderr.on('data', (d) => {
      const s = d.toString();
      if (!/warning/i.test(s)) process.stderr.write('[whisper] ' + s);
    });
    this.proc.on('exit', (code) => {
      this.ready = false;
      console.warn('[voice] servidor Whisper saiu, código', code);
    });
  }

  stop() {
    this.proc?.kill();
  }

  transcribe(wav) {
    return new Promise((resolve, reject) => {
      const req = http.request(
        { host: '127.0.0.1', port: PORT, path: '/transcribe', method: 'POST', headers: { 'Content-Type': 'audio/wav', 'Content-Length': wav.length }, timeout: 30000 },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (c) => (body += c));
          res.on('end', () => {
            try {
              const j = JSON.parse(body);
              j.error ? reject(new Error(j.error)) : resolve(j.text || '');
            } catch (e) {
              reject(e);
            }
          });
        }
      );
      req.on('error', reject);
      req.on('timeout', () => req.destroy(new Error('tempo esgotado')));
      req.end(wav);
    });
  }
}

module.exports = { Voice, parse, normalize };
