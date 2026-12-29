// Quello che gli atlanti 3D hanno sul sito e non nei progetti: il ritorno a La
// Scuola Amica, la scelta «Meno animazioni» (js/shared/movimento.js) e, sul
// telefono, testo da 12 px in su e comandi da 44x44 px. Lo usano
// build_atlante_3d.mjs, build_cellula_umana.mjs e build_fiume.mjs.
// Le etichette sul modello restano piccole per non coprirlo: l'area che si
// tocca e' piu' grande di quella che si vede (::after).
import { readFile } from 'node:fs/promises';

const CASA = (classe = '') => `<a class="casa${classe}" href="/" aria-label="Torna a La Scuola Amica"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11.2 12 4l8 7.2V20h-5.4v-5.2H9.4V20H4Z"/></svg><span>La Scuola Amica</span></a>`;

const COMUNE = `
/* Versione di La Scuola Amica */
.casa{display:inline-flex;align-items:center;justify-content:center;gap:8px;flex:none;min-width:44px;min-height:44px;border-radius:24px;color:inherit;font-size:13px;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap;pointer-events:auto}
.casa svg{display:block;flex:none}
.casa:focus-visible{outline:3px solid currentColor;outline-offset:2px}
@media(max-width:1100px){.casa span{display:none}}
@media(min-width:341px) and (max-width:760px){button:not(.pin,.dot,.caption,.label,.tag,.trace button),input:not([type=range]){min-width:44px;min-height:44px}}
`;

// Cellula e fiume hanno la stessa interfaccia.
const PIANTA = {
  html: ['<div class="brand">', (casa) => '<div class="brand">' + casa()],
  css: `.casa{margin-right:-4px}
@media(max-width:1050px){:root{--btn:44px}}
@media(max-width:760px){
 .casa{margin:0 -4px 0 -8px}.brand>svg{display:none}
 .legend #leaders text,.legend .label .num{font-size:12px}
 .legend .label{font-size:clamp(12px,3.3vw,15px);min-height:var(--riga)}
 .legend .label .num{color:color-mix(in srgb,var(--color),white 35%)}
 .still #hint{font-size:12px}
}
@media(max-width:620px){
 nav{gap:3px}h1{font-size:clamp(16px,4.9vw,21px)}
 .toolbar{padding:4px}.tool{padding:0 4px;gap:4px}#percent{width:38px}.divider{margin:0 1px}
 #extras button{height:var(--btn)}
}
@media(max-width:370px){h1{font-size:15px}nav{gap:1px}}
@media(max-width:340px){:root{--btn:36px}#percent{display:none}.casa{min-width:36px}h1{white-space:normal}}
`,
};

const PAGINE = {
  'cellula-umana': PIANTA,
  'fiume-dalla-montagna-al-mare': PIANTA,
  colosseo: {
    html: ['<div class="brand">', (casa) => '<div class="brand">' + casa()],
    css: `.brand p,.kicker{font-size:12px;letter-spacing:.08em}
#hint,.jump small,.quizzing #content h3{font-size:12px}
@media(max-width:820px){.brand p{font-size:12px}}
@media(max-width:700px){
 .mark{display:none}.brand{gap:2px;position:relative}.casa{margin-left:-10px}
 .brand p{position:absolute;top:calc(100% + 2px);left:0;margin:0;white-space:nowrap;letter-spacing:.03em}
 .top,.top button{gap:2px}h1{font-size:clamp(19px,6.2vw,27px)}
 #views button{font-size:12px}
}
@media(max-width:390px){.pin{font-size:12px}}
@media(min-width:341px) and (max-width:700px){.pin::after{content:'';position:absolute;inset:-6px 0}}
@media(max-width:340px){.casa{min-width:32px}h1{white-space:normal}}
@media(max-height:600px) and (orientation:landscape){#views button,.pin{font-size:12px}}
`,
  },
  everest: {
    html: ['<div id="top">', (casa) => '<div id="top">\n    ' + casa(' glass')],
    css: `.casa{border-radius:12px;padding:0 14px}
.casa.glass:hover{background:#254258ed}
.eyebrow,.over,#inside .over,#dial b,#legend small,#legend footer,.pin .caption small,#inside h3,.plot-caption,#autoBar,#count,#begin span{font-size:12px}
.eyebrow{letter-spacing:.12em}#inside .over,#inside h3{letter-spacing:.09em}
@media(max-width:1100px){.casa{padding:0}}
@media(max-width:800px){#mast p,.eyebrow,.pin .caption,.pin.isPeak .caption,#begin{font-size:12px}}
@media(max-width:640px) and (orientation:portrait){
 #top{left:var(--edge)}#top .casa{margin-right:auto}
 #mast{top:76px}#mast p{letter-spacing:0;font-size:12px}#mast .eyebrow{letter-spacing:.06em;font-size:12px}
 #modes button{font-size:12px}
}
@media(min-width:341px) and (max-width:640px){
 .pin .caption::after{content:'';position:absolute;inset:-8px 0}
 .pin:not(.mini) .dot::after{content:'';position:absolute;inset:-9px}
}
@media(max-height:550px){#modes button{font-size:12px}}
`,
  },
  'il-fiore': {
    html: ['<header>\n', (casa) => '<header>\n ' + casa() + '\n'],
    css: `#hint{color:#466250}header .casa{margin-right:14px}header h1{margin-right:auto}
@media(max-width:720px){
 header .casa{margin:0 2px 0 -10px}
 .label::after{content:'';position:absolute;inset:-9px 0}
 :root{--head:118px}#tools{bottom:78px;left:8px}#tools .glass,#tools button:not(.glass){width:44px}
 #views button{padding:0 clamp(7px,2.4vw,17px)}
}
@media(max-width:375px){#hint{font-size:12px}}
`,
  },
  'piramide-di-cheope': {
    html: ['<nav id="actions" aria-label="Strumenti">\n', (casa) => '<nav id="actions" aria-label="Strumenti">\n' + casa(' glass') + '\n'],
    css: `#actions .casa{padding:0 16px}
#dock button:focus-visible{outline-color:#ffd9a0}
@media(max-width:1100px){#actions .casa{padding:0}}
#actions{align-items:center}
.eyebrow,.rubric,#back,.row>span,.stats small{font-size:12px}.eyebrow,.rubric,#back{letter-spacing:.09em}
@media(max-width:760px),(max-aspect-ratio:4/5){
 #brand,#eyebrow,#dock button,.pin,.compare-wrap>small{font-size:12px}
 .pin::after{content:'';position:absolute;inset:-8px 0}
}
@media(max-height:620px){#actions .round{width:44px}#eyebrow,#tour,#dock button{font-size:12px}}
@media(max-height:620px) and (max-width:400px){#dock button{padding:0 9px}#dock button svg{display:none}}
`,
  },
  'tour-eiffel': {
    html: ['<aside id="panel">\n<header>', (casa) => '<aside id="panel">\n<header>' + casa()],
    css: `.casa span{display:inline}
.overline,.eyebrow{font-size:12px;letter-spacing:.1em}.tile small,.tag small{font-size:12px}
@media(min-width:761px){
 #panel>header{padding-top:max(42px,5.4vh)}
 .casa{position:absolute;top:4px;left:calc(var(--inset) - 3px);color:var(--muted)}
}
@media(max-width:760px){
 .casa span{display:none}#panel>header{justify-content:flex-start;gap:4px}
 .casa{margin-left:-10px;color:var(--red)}#info,#return3d{margin-left:auto}
 .tool.with,.tag,.tag small{font-size:12px}.tool.with,.tool.icon{height:44px}.tool.icon{width:44px}
 .tag::after{content:'';position:absolute;inset:-8px 0}
}
@media(max-width:760px) and (min-height:501px){
 #brand{flex-direction:column;align-items:flex-start;gap:1px}.logo{font-size:29px}.overline{font-size:12px}
}
`,
  },
};

// Sul telefono in verticale cellula e fiume elencano le strutture sotto il
// modello: righe alte quanto permette lo spazio, fino a 48 px, senza rimpicciolire
// il modello (11,2 e 8,99: larghezza e altezza della scena in labels.js).
export const righeLegenda = {
  name: 'righe-legenda',
  setup(b) {
    b.onLoad({ filter: /[\\/]src[\\/]labels\.js$/ }, async (args) => {
      const src = await readFile(args.path, 'utf8');
      const da = 'rows=clamp(Math.round(limit*.056),28,48);';
      if (src.split(da).length !== 2) throw new Error('labels.js: altezza delle righe cambiata');
      return { contents: src.replace(da, 'rows=clamp(Math.round(Math.max(limit*.056,(h-(w<=620?72:120)-68-w*8.99/11.2)/7)),28,48);document.body.style.setProperty(\'--riga\',rows+\'px\');'), loader: 'js' };
    });
  },
};

export const atlanteSito = (nome) => {
  const pagina = PAGINE[nome];
  return {
    html(src) {
      const [da, a] = pagina.html;
      const foglio = '<link rel="stylesheet" href="style.css">';
      for (const pezzo of [da, foglio]) if (src.split(pezzo).length !== 2) throw new Error(nome + ': sorgente cambiata, atteso una volta: ' + pezzo);
      return src.replace(da, () => a(CASA)).replace(foglio, foglio + '\n<script src="/js/shared/movimento.js"></script>');
    },
    css: (src) => src.trimEnd() + '\n' + COMUNE + pagina.css,
  };
};
