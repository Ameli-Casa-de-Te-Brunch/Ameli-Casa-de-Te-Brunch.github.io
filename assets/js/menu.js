/* GitHub Pages no permite mandar cabeceras HTTP propias, así que
   frame-ancestors del CSP (declarado vía <meta>) queda sin efecto —
   el navegador lo ignora fuera de una respuesta HTTP real. Intentar
   navegar la ventana de arriba (el framebuster clásico) tampoco sirve:
   Chrome lo bloquea si el iframe no es del mismo origen o no hubo un
   gesto del usuario (probado: tira SecurityError). En cambio, ocultar
   el contenido si detectamos que estamos embebidos sí funciona siempre
   — mitiga clickjacking sin depender de una API que puede estar bloqueada. */
if (window.top !== window.self) {
  document.documentElement.style.display = 'none';
}

/* Preferencias de accesibilidad guardadas localmente (nunca salen del
   dispositivo, no es tracking) -- se aplican ya, antes del primer render,
   para que no haya un parpadeo con el tamaño/contraste por defecto. */
const A11Y_KEY = 'ameli_a11y';
function leerA11y(){
  try{ return JSON.parse(localStorage.getItem(A11Y_KEY) || '{}'); }catch(e){ return {}; }
}
function guardarA11y(p){
  try{ localStorage.setItem(A11Y_KEY, JSON.stringify(p)); }catch(e){}
}
let a11yPrefs = leerA11y();
(function aplicarA11yInicial(){
  const html = document.documentElement;
  html.style.setProperty('--afs', a11yPrefs.afs || 1); html.setAttribute('data-afs', String(a11yPrefs.afs || 1));
  if(a11yPrefs.contraste) html.setAttribute('data-contraste','alto');
  if(a11yPrefs.movimiento) html.setAttribute('data-movimiento','reducido');
  if(a11yPrefs.lectura) html.setAttribute('data-lectura','simple');
})();

const LANGS = ['es','en','pt','fr','it'];
const UI = {
 sub:{es:'Casa de Té · Brunch',en:'Tea House · Brunch',pt:'Casa de Chá · Brunch',fr:'Maison de thé · Brunch',it:'Casa del tè · Brunch'},
 lugar:{es:'Malargüe, Mendoza — donde los momentos encuentran su mesa.',en:'Malargüe, Mendoza — where moments find their table.',pt:'Malargüe, Mendoza — onde os momentos encontram a sua mesa.',fr:'Malargüe, Mendoza — là où les moments trouvent leur table.',it:'Malargüe, Mendoza — dove i momenti trovano la loro tavola.'},
 buenosDias:{es:'Buenos días',en:'Good morning',pt:'Bom dia',fr:'Bonjour',it:'Buongiorno'},
 buenasTardes:{es:'Buenas tardes',en:'Good afternoon',pt:'Boa tarde',fr:'Bon après-midi',it:'Buon pomeriggio'},
 buenasNoches:{es:'Buenas noches',en:'Good evening',pt:'Boa noite',fr:'Bonsoir',it:'Buonasera'},
 antojoHoy:{es:'¿Qué se te antoja hoy?',en:'What are you craving today?',pt:'O que você está com vontade hoje?',fr:'Qu’avez-vous envie de déguster aujourd’hui ?',it:'Cosa ti va di gustare oggi?'},
 destEyebrow:{es:'Hoy en Amelí',en:'Today at Amelí',pt:'Hoje na Amelí',fr:'Aujourd’hui chez Amelí',it:'Oggi da Amelí'},
 destTitle:{es:'Los destacados de la casa',en:'House highlights',pt:'Os destaques da casa',fr:'Les incontournables de la maison',it:'Le specialità della casa'},
 productoDestacado:{es:'Producto destacado',en:'Featured product',pt:'Produto em destaque',fr:'Produit vedette',it:'Prodotto in evidenza'},
 vacio:{es:'Nada por acá para este momento… probá otro antojo ❧',en:'Nothing here for this moment… try another craving ❧',pt:'Nada por aqui para este momento… tente outra vontade ❧',fr:'Rien par ici pour ce moment… essayez une autre envie ❧',it:'Niente qui per questo momento… prova un’altra voglia ❧'},
 grx:{es:'Gracias por elegirnos ❧',en:'Thank you for choosing us ❧',pt:'Obrigado por nos escolher ❧',fr:'Merci de nous avoir choisis ❧',it:'Grazie per averci scelto ❧'},
 datos:{es:'Martes a sábado · 9:00–13:00 y 17:30–21:00<br>Domingo · 17:30–21:00',
        en:'Tuesday–Saturday · 9 am–1 pm & 5:30–9 pm<br>Sunday · 5:30–9 pm',
        pt:'Terça a sábado · 9h–13h e 17h30–21h<br>Domingo · 17h30–21h',
        fr:'Mardi à samedi · 9h–13h et 17h30–21h<br>Dimanche · 17h30–21h',
        it:'Martedì a sabato · 9:00–13:00 e 17:30–21:00<br>Domenica · 17:30–21:00'},
 saltar:{es:'Saltar al menú',en:'Skip to menu',pt:'Ir para o cardápio',fr:'Aller au menu',it:'Vai al menu'},
 title:{es:'Menú | Amelí Casa de Té & Brunch · Malargüe',en:'Menu | Amelí Tea House & Brunch · Malargüe',pt:'Menu | Amelí Casa de Chá & Brunch · Malargüe',fr:'Menu | Amelí Maison de thé & Brunch · Malargüe',it:'Menu | Amelí Casa del tè & Brunch · Malargüe'},
 abierto:{es:'Abierto ahora',en:'Open now',pt:'Aberto agora',fr:'Ouvert maintenant',it:'Aperto ora'},
 cerrado:{es:'Cerrado ahora',en:'Closed now',pt:'Fechado agora',fr:'Fermé maintenant',it:'Chiuso ora'},
 cerradoHoy:{es:'Cerrado hoy',en:'Closed today',pt:'Fechado hoje',fr:'Fermé aujourd’hui',it:'Chiuso oggi'},
 abreALas:{es:'Abre a las',en:'Opens at',pt:'Abre às',fr:'Ouvre à',it:'Apre alle'},
 cerrarSheet:{es:'Cerrar',en:'Close',pt:'Fechar',fr:'Fermer',it:'Chiudi'},
 verMas:{es:'Ver más',en:'See more',pt:'Ver mais',fr:'Voir plus',it:'Scopri'},
 pistaDetalle:{es:'Tocá cada opción para ver ingredientes y alérgenos',en:'Tap any item to see ingredients and allergens',pt:'Toque em cada opção para ver ingredientes e alérgenos',fr:'Touchez une option pour voir les ingrédients et les allergènes',it:'Tocca ogni opzione per vedere ingredienti e allergeni'},
 carPausar:{es:'Pausar',en:'Pause',pt:'Pausar',fr:'Pause',it:'Pausa'},
 carReanudar:{es:'Reanudar',en:'Play',pt:'Retomar',fr:'Reprendre',it:'Riprendi'},
 carAutoLabel:{es:'Pausar o reanudar el avance automático de los destacados',en:'Pause or resume the automatic movement of the highlights',pt:'Pausar ou retomar o avanço automático dos destaques',fr:'Mettre en pause ou reprendre le défilement automatique des spécialités',it:'Metti in pausa o riprendi lo scorrimento automatico dei preferiti'},
 verDetalle:{es:'Ver detalle de',en:'View details for',pt:'Ver detalhes de',fr:'Voir le détail de',it:'Vedi dettagli di'},
 anterior:{es:'Anterior',en:'Previous',pt:'Anterior',fr:'Précédent',it:'Precedente'},
 siguiente:{es:'Siguiente',en:'Next',pt:'Próximo',fr:'Suivant',it:'Successivo'},
 irA:{es:'Ir al destacado',en:'Go to highlight',pt:'Ir para o destaque',fr:'Aller à la spécialité',it:'Vai alla specialità'},
 leche:{es:'Disponible con leche sin lactosa o vegetal (almendras u otra, según disponibilidad). Las de almendras y cajú son frutos secos.',en:'Available with lactose-free or plant-based milk (almond or other, subject to availability). Almond and cashew milks contain tree nuts.',pt:'Disponível com leite sem lactose ou vegetal (amêndoas ou outro, conforme disponibilidade). Os de amêndoas e de caju contêm castanhas.',fr:'Disponible avec du lait sans lactose ou végétal (amande ou autre, selon disponibilité). Les laits d’amande et de cajou sont des fruits à coque.',it:'Disponibile con latte senza lattosio o vegetale (mandorla o altro, secondo disponibilità). Quelli di mandorla e anacardi sono frutta a guscio.'},
 lecheVeg:{es:'Disponible con leche vegetal',en:'Available with plant-based milk',pt:'Disponível com leite vegetal',fr:'Disponible avec du lait végétal',it:'Disponibile con latte vegetale'},
 lecheLac:{es:'Disponible con leche sin lactosa',en:'Available with lactose-free milk',pt:'Disponível com leite sem lactose',fr:'Disponible avec du lait sans lactose',it:'Disponibile con latte senza lattosio'},
 inicio:{es:'Inicio',en:'Home',pt:'Início',fr:'Accueil',it:'Home'},
 a11yBtn:{es:'Accesibilidad',en:'Accessibility',pt:'Acessibilidade',fr:'Accessibilité',it:'Accessibilità'},
 a11yTitle:{es:'Accesibilidad',en:'Accessibility',pt:'Acessibilidade',fr:'Accessibilité',it:'Accessibilità'},
 a11yTexto:{es:'Tamaño de texto',en:'Text size',pt:'Tamanho do texto',fr:'Taille du texte',it:'Dimensione del testo'},
 a11yContraste:{es:'Alto contraste',en:'High contrast',pt:'Alto contraste',fr:'Contraste élevé',it:'Alto contrasto'},
 a11yMovimiento:{es:'Reducir movimiento',en:'Reduce motion',pt:'Reduzir movimento',fr:'Réduire les animations',it:'Riduci movimento'},
 a11yLectura:{es:'Lectura simple',en:'Simple reading',pt:'Leitura simples',fr:'Lecture simplifiée',it:'Lettura semplice'},
 a11yReset:{es:'Restablecer',en:'Reset',pt:'Restaurar',fr:'Réinitialiser',it:'Ripristina'},
 idioma:{es:'Idioma',en:'Language',pt:'Idioma',fr:'Langue',it:'Lingua'},
 /* El link a informacion-alimentaria.html SÍ se mantiene (2026-09-29):
    esa página institucional tiene su propio interruptor
    (informacion_alimentaria_habilitada en site.config.json),
    independiente de la pausa del resto del paquete legal (términos/
    arrepentimiento/identidad fiscal) -- Ignacio pidió mantenerla
    disponible por estar directamente ligada al menú real. */
 avisoAlergias:{es:'Si tenés alguna alergia o intolerancia alimentaria, informanos antes de realizar tu pedido. <a href="/informacion-alimentaria.html">Más información</a>.',en:'If you have any food allergy or intolerance, please let us know before ordering. <a href="/informacion-alimentaria.html">More information</a>.',pt:'Se você tem alguma alergia ou intolerância alimentar, avise-nos antes de pedir. <a href="/informacion-alimentaria.html">Mais informações</a>.',fr:'Si vous avez une allergie ou une intolérance alimentaire, informez-nous avant de commander. <a href="/informacion-alimentaria.html">Plus d’informations</a>.',it:'Se hai un’allergia o un’intolleranza alimentare, informaci prima di ordinare. <a href="/informacion-alimentaria.html">Maggiori informazioni</a>.'},
 avisoMoneda:{es:'Precios expresados en pesos argentinos (ARS).',en:'Prices shown in Argentine pesos (ARS). Conversions to other currencies are approximate.',pt:'Preços em pesos argentinos (ARS). As conversões para outras moedas são apenas orientativas.',fr:'Prix indiqués en pesos argentins (ARS). Les conversions dans d’autres devises sont indicatives.',it:'Prezzi in pesos argentini (ARS). Le conversioni in altre valute sono indicative.'},
 buscarLabel:{es:'Buscar en el menú',en:'Search the menu',pt:'Buscar no menu',fr:'Rechercher dans le menu',it:'Cerca nel menu'},
 buscarPlaceholder:{es:'¿Qué estás buscando?',en:'What are you looking for?',pt:'O que você está procurando?',fr:'Que recherchez-vous ?',it:'Cosa stai cercando?'},
 buscarLimpiar:{es:'Limpiar búsqueda',en:'Clear search',pt:'Limpar busca',fr:'Effacer la recherche',it:'Cancella ricerca'},
 buscarSinResultados:{es:'Sin resultados para tu búsqueda. Probá con otra palabra.',en:'No results for your search. Try a different word.',pt:'Nenhum resultado para sua busca. Tente outra palavra.',fr:'Aucun résultat pour votre recherche. Essayez un autre mot.',it:'Nessun risultato per la tua ricerca. Prova con un’altra parola.'},
 buscarResultados:{es:'resultados encontrados',en:'results found',pt:'resultados encontrados',fr:'résultats trouvés',it:'risultati trovati'},
 buscarResultado:{es:'resultado encontrado',en:'result found',pt:'resultado encontrado',fr:'résultat trouvé',it:'risultato trovato'},
 volverCategorias:{es:'Categorías',en:'Categories',pt:'Categorias',fr:'Catégories',it:'Categorie'},
 agotadoHoy:{es:'Agotado por hoy',en:'Sold out today',pt:'Esgotado por hoje',fr:'Épuisé pour aujourd’hui',it:'Esaurito per oggi'},
 noDisponible:{es:'No disponible temporalmente',en:'Temporarily unavailable',pt:'Temporariamente indisponível',fr:'Temporairement indisponible',it:'Temporaneamente non disponibile'},
 ultimasPorciones:{es:'Últimas porciones',en:'Last portions',pt:'Últimas porções',fr:'Dernières portions',it:'Ultime porzioni'},
};
const IDIOMA_LABEL = {es:'Español',en:'English',pt:'Português',fr:'Français',it:'Italiano'};
const BADGES = {
 fav:{c:'fav', t:{es:'Favorito de la casa',en:'House favourite',pt:'Favorito da casa',fr:'Favori de la maison',it:'Preferito della casa'}},
 reco:{c:'reco', t:{es:'Recomendado',en:'Recommended',pt:'Recomendado',fr:'Recommandé',it:'Consigliato'}},
 pedido:{c:'pedido', t:{es:'Más pedido',en:'Most ordered',pt:'Mais pedido',fr:'Le plus commandé',it:'Il più ordinato'}},
 nuevo:{c:'nuevo', t:{es:'Nuevo',en:'New',pt:'Novo',fr:'Nouveau',it:'Nuovo'}},
 sintacc:{c:'sintacc', t:{es:'Sin TACC',en:'Gluten free',pt:'Sem glúten',fr:'Sans gluten',it:'Senza glutine'}},
};
/* alergenos validados por producto: veg/vgn/tacc/lac son afirmaciones
   positivas (se muestran solo si son true); el resto son "contiene X"
   (se muestra solo si es true). Todo esto llega vacio/ausente hasta que
   la cocina valida cada producto en el Excel -- ver extract.py. */
const ALERG_POSITIVOS = ['veg','vgn','tacc','lac'];
const ALERG_TXT = {
 veg:{es:'Vegetariano',en:'Vegetarian',pt:'Vegetariano',fr:'Végétarien',it:'Vegetariano'},
 vgn:{es:'Vegano',en:'Vegan',pt:'Vegano',fr:'Végan',it:'Vegano'},
 tacc:{es:'Sin TACC',en:'Gluten-free',pt:'Sem glúten',fr:'Sans gluten',it:'Senza glutine'},
 lac:{es:'Sin lactosa',en:'Lactose-free',pt:'Sem lactose',fr:'Sans lactose',it:'Senza lattosio'},
 glu:{es:'Gluten',en:'Gluten',pt:'Glúten',fr:'Gluten',it:'Glutine'},
 lech:{es:'Leche',en:'Milk',pt:'Leite',fr:'Lait',it:'Latte'},
 huev:{es:'Huevo',en:'Egg',pt:'Ovo',fr:'Œuf',it:'Uovo'},
 soja:{es:'Soja',en:'Soy',pt:'Soja',fr:'Soja',it:'Soia'},
 mani:{es:'Maní',en:'Peanuts',pt:'Amendoim',fr:'Arachides',it:'Arachidi'},
 fsec:{es:'Frutos secos',en:'Tree nuts',pt:'Castanhas e nozes',fr:'Fruits à coque',it:'Frutta a guscio'},
 ses:{es:'Sésamo',en:'Sesame',pt:'Gergelim',fr:'Sésame',it:'Sesamo'},
 pesc:{es:'Pescado',en:'Fish',pt:'Peixe',fr:'Poisson',it:'Pesce'},
 mar:{es:'Mariscos',en:'Shellfish',pt:'Frutos do mar',fr:'Fruits de mer',it:'Frutti di mare'},
 alc:{es:'Alcohol',en:'Alcohol',pt:'Álcool',fr:'Alcool',it:'Alcol'},
 caf:{es:'Cafeína',en:'Caffeine',pt:'Cafeína',fr:'Caféine',it:'Caffeina'},
};
const ALERG_CONTIENE = {es:'Contiene',en:'Contains',pt:'Contém',fr:'Contient',it:'Contiene'};
const ALERG_PUEDE = {es:'Puede contener',en:'May contain',pt:'Pode conter',fr:'Peut contenir',it:'Può contenere'};
const CAT_NOTAS = {
 BYJ:{es:'Vaso o jarra',en:'By the glass or by the jug',pt:'Copo ou jarra',fr:'Verre ou pichet',it:'Bicchiere o caraffa'},
 STC:{es:'Producto tercerizado',en:'Outsourced product',pt:'Produto terceirizado',fr:'Produit d’un tiers',it:'Prodotto di terzi'},
};
const GRADIENTES=['linear-gradient(135deg,#536039,#8B966E)','linear-gradient(135deg,#8B2F2F,#A85450)','linear-gradient(135deg,#3E4829,#536039)'];
/* horario: 0=domingo ... 6=sábado. Cada rango es [horaIni,minIni,horaFin,minFin]. */
const HORARIO = {
  0:[[17,30,21,0]], 1:[], 2:[[9,0,13,0],[17,30,21,0]], 3:[[9,0,13,0],[17,30,21,0]],
  4:[[9,0,13,0],[17,30,21,0]], 5:[[9,0,13,0],[17,30,21,0]], 6:[[9,0,13,0],[17,30,21,0]],
};
/* banderas SVG minimalistas — círculo con las franjas esenciales de cada bandera */
const BANDERAS = {
 es:`<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><clipPath id="cAR"><circle cx="10" cy="10" r="9.5"/></clipPath><g clip-path="url(#cAR)"><rect width="20" height="20" fill="#FFFFFF"/><rect width="20" height="6.7" fill="#75AADB"/><rect y="13.3" width="20" height="6.7" fill="#75AADB"/></g><circle cx="10" cy="10" r="9.2" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`,
 en:`<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><clipPath id="cEN"><circle cx="10" cy="10" r="9.5"/></clipPath><g clip-path="url(#cEN)">
   <rect x="0" width="10" height="20" fill="#0A247D"/>
   <rect x="0" y="8.5" width="10" height="3" fill="#FFFFFF"/>
   <rect x="0" y="9.3" width="10" height="1.4" fill="#CF142B"/>
   <rect x="4.3" width="1.4" height="20" fill="#FFFFFF"/>
   <rect x="4.65" width="0.7" height="20" fill="#CF142B"/>
   <rect x="10" width="10" height="20" fill="#FFFFFF"/>
   <rect x="10" y="0" width="10" height="2.85" fill="#B22234"/>
   <rect x="10" y="5.7" width="10" height="2.85" fill="#B22234"/>
   <rect x="10" y="11.4" width="10" height="2.85" fill="#B22234"/>
   <rect x="10" y="17.1" width="10" height="2.85" fill="#B22234"/>
   <rect x="10" y="0" width="5" height="8.5" fill="#3C3B6E"/>
   <circle cx="11.3" cy="2.3" r="0.5" fill="#FFFFFF"/><circle cx="13.2" cy="2.3" r="0.5" fill="#FFFFFF"/>
   <circle cx="12.2" cy="4.2" r="0.5" fill="#FFFFFF"/>
   <circle cx="11.3" cy="6.1" r="0.5" fill="#FFFFFF"/><circle cx="13.2" cy="6.1" r="0.5" fill="#FFFFFF"/>
 </g><circle cx="10" cy="10" r="9.2" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`,
 pt:`<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><clipPath id="cBR"><circle cx="10" cy="10" r="9.5"/></clipPath><g clip-path="url(#cBR)"><rect width="20" height="20" fill="#2E9B4F"/><polygon points="10,3.3 17,10 10,16.7 3,10" fill="#F5D948"/><circle cx="10" cy="10" r="2.8" fill="#2B4B8C"/></g><circle cx="10" cy="10" r="9.2" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`,
 fr:`<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><clipPath id="cFR"><circle cx="10" cy="10" r="9.5"/></clipPath><g clip-path="url(#cFR)"><rect width="6.7" height="20" fill="#0055A4"/><rect x="6.7" width="6.6" height="20" fill="#FFFFFF"/><rect x="13.3" width="6.7" height="20" fill="#EF4135"/></g><circle cx="10" cy="10" r="9.2" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`,
 it:`<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false"><clipPath id="cIT"><circle cx="10" cy="10" r="9.5"/></clipPath><g clip-path="url(#cIT)"><rect width="6.7" height="20" fill="#009246"/><rect x="6.7" width="6.6" height="20" fill="#FFFFFF"/><rect x="13.3" width="6.7" height="20" fill="#CE2B37"/></g><circle cx="10" cy="10" r="9.2" fill="none" stroke="currentColor" stroke-width="1" opacity=".4"/></svg>`,
};

let lang='es', sheetProdId=null, terminoBusqueda='';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* precio en pesos siempre. En español va solo en pesos (2026-12-16, a
   pedido de Ignacio); en los demás idiomas se suma USD, más EUR en FR/IT
   y reales en PT. Son equivalentes fijos del último build (tasa manual del
   Excel), no una cotización en vivo -- ver README. */
function extrasPrecio(o){
  let extra = [];
  if(lang==='es') return extra;
  if(o.usd) extra.push(esc(o.usd));
  if(o.eur && (lang==='fr' || lang==='it')) extra.push(esc(o.eur));
  if(o.brl && lang==='pt') extra.push(esc(o.brl));
  return extra;
}
/* entry.niveles (2026-09-30): productos con Chico/Grande o Vaso/Jarra
   cargados los dos -- en vez de un único string "Chico $ X · Grande $ Y",
   se muestran como dos líneas separadas (.precio-nivel, ver menu.css),
   a pedido de Ignacio. Sin niveles, sigue el string de siempre. */
const NIVEL_TXT = {
 Chico:{es:'Chico',en:'Small',pt:'Pequeno',fr:'Petit',it:'Piccolo'},
 Grande:{es:'Grande',en:'Large',pt:'Grande',fr:'Grand',it:'Grande'},
 Vaso:{es:'Vaso',en:'Glass',pt:'Copo',fr:'Verre',it:'Bicchiere'},
 Jarra:{es:'Jarra',en:'Jug',pt:'Jarra',fr:'Pichet',it:'Caraffa'},
};
/* cada conversión va entera en su línea: "(≈ USD 4)" no se corta al medio */
function textoConversiones(extra){
  return extra.map((x,i)=>`<span class="nb">${i?'':'('}${x}${i===extra.length-1?')':' ·'}</span>`).join(' ');
}
function textoPrecio(entry){
  if(!entry) return '';
  if(entry.niveles){
    return entry.niveles.map(n=>{
      const extra = extrasPrecio(n);
      const etiqueta = NIVEL_TXT[n.etiqueta] ? NIVEL_TXT[n.etiqueta][lang] : n.etiqueta;
      const base = `${esc(etiqueta)} ${esc(n.ars)}`;
      return `<span class="precio-nivel">${extra.length ? `${base} <small>${textoConversiones(extra)}</small>` : base}</span>`;
    }).join('');
  }
  const extra = extrasPrecio(entry);
  return extra.length ? `${esc(entry.ars)} <small>${textoConversiones(extra)}</small>` : esc(entry.ars);
}

/* ---------- estado abierto/cerrado (America/Argentina/Mendoza) ---------- */
function ahoraMendoza(){
  const fmt = new Intl.DateTimeFormat('en-US',{timeZone:'America/Argentina/Mendoza',hour12:false,weekday:'short',hour:'2-digit',minute:'2-digit'});
  const partes = Object.fromEntries(fmt.formatToParts(new Date()).map(p=>[p.type,p.value]));
  const dias = {Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6};
  return {dia:dias[partes.weekday], min: Number(partes.hour)*60 + Number(partes.minute)};
}
function estadoNegocio(){
  const {dia,min} = ahoraMendoza();
  /* Calendario (assets/js/agenda.js): un cierre de hoy le gana a todo; un
     horario especial reemplaza al habitual solo por hoy. */
  const ag = window.AmeliAgenda ? window.AmeliAgenda.hoy() : null;
  if(ag && ag.cierre) return {abierto:false, cierreHoy:true};
  const rangos = (ag && ag.franjas) || HORARIO[dia] || [];
  for(const [h1,m1,h2,m2] of rangos){
    const ini=h1*60+m1, fin=h2*60+m2;
    if(min>=ini && min<fin) return {abierto:true};
    if(min<ini) return {abierto:false, proximaApertura:ini};
  }
  return {abierto:false};
}
function saludoHorario(){
  const h = Math.floor(ahoraMendoza().min/60);
  if(h<12) return UI.buenosDias[lang];
  if(h<19) return UI.buenasTardes[lang];
  return UI.buenasNoches[lang];
}
function pintarEstado(){
  const est = estadoNegocio();
  const chip = $('estadoChip');
  chip.classList.toggle('cerrado', !est.abierto);
  if(est.abierto){
    $('estadoTexto').textContent = UI.abierto[lang];
  } else if(est.cierreHoy){
    $('estadoTexto').textContent = UI.cerradoHoy[lang];
  } else if(est.proximaApertura!=null){
    const hh=String(Math.floor(est.proximaApertura/60)).padStart(2,'0');
    const mm=String(est.proximaApertura%60).padStart(2,'0');
    $('estadoTexto').textContent = `${UI.cerrado[lang]} · ${UI.abreALas[lang]} ${hh}:${mm}`;
  } else {
    $('estadoTexto').textContent = UI.cerrado[lang];
  }
}

/* ---------- bottom sheet de detalle ---------- */
let focoPrevio=null;
/* Cada ficha tiene dirección propia (#producto=ID): el botón "atrás" del teléfono cierra la ficha
   en vez de sacar del menú, y el enlace se puede compartir. */
const PREFIJO_FICHA='#producto=';
function fichaEnDireccion(){ return location.hash.startsWith(PREFIJO_FICHA) ? location.hash.slice(PREFIJO_FICHA.length) : null; }
const direccionSinFicha=()=>location.pathname+location.search;
function abrirDetalle(id, desdeHistorial){
  const p = PRODS.find(x=>x.id===id);
  if(!p) return;
  sheetProdId=id;
  focoPrevio = document.activeElement;
  $('sheetNombre').textContent = p.n[lang];
  $('sheetDesc').textContent = p.d[lang];
  $('sheetEtiquetas').innerHTML = p.b.map(k=>`<span class="badge ${BADGES[k].c}">${BADGES[k].t[lang]}</span>`).join('') + dispBadge(p);
  /* "etiqueta inicial" es un texto editorial libre, cargado solo en
     espanol en el Excel -- se muestra unicamente en ese idioma para no
     mezclar espanol sin traducir con el resto de la ficha. */
  const sheetTag = $('sheetTag');
  if(p.tag && lang==='es'){ sheetTag.textContent = p.tag; sheetTag.hidden = false; }
  else { sheetTag.hidden = true; }
  const alergenos = $('sheetAlergenos');
  if(p.alerg){
    const positivos = ALERG_POSITIVOS.filter(k=>p.alerg[k]);
    const contiene = Object.keys(p.alerg).filter(k=>!ALERG_POSITIVOS.includes(k) && p.alerg[k]);
    let html = positivos.map(k=>`<span class="alerg-tag positivo">${esc(ALERG_TXT[k][lang])}</span>`).join('');
    if(contiene.length){
      html += `<span class="alerg-tag advertencia">${esc(ALERG_CONTIENE[lang])}: ${contiene.map(k=>esc(ALERG_TXT[k][lang])).join(', ')}</span>`;
    }
    if(p.trazas && p.trazas.length){
      html += `<span class="alerg-tag advertencia">${esc(ALERG_PUEDE[lang])}: ${p.trazas.map(k=>esc(ALERG_TXT[k][lang])).join(', ')}</span>`;
    }
    alergenos.innerHTML = html;
    alergenos.hidden = !html;
  } else {
    alergenos.innerHTML = ''; alergenos.hidden = true;
  }
  /* opcion de leche vegetal/sin lactosa: agregado para bebidas con leche,
     no es un producto aparte (ver extract.py, load_opciones_leche) */
  const sheetLeche = $('sheetLeche');
  if(p.leche && p.leche.length===2){ sheetLeche.textContent = UI.leche[lang]; sheetLeche.hidden = false; }
  else if(p.leche && p.leche.includes('veg')){ sheetLeche.textContent = UI.lecheVeg[lang]; sheetLeche.hidden = false; }
  else if(p.leche && p.leche.includes('lac')){ sheetLeche.textContent = UI.lecheLac[lang]; sheetLeche.hidden = false; }
  else { sheetLeche.hidden = true; }
  const foto=$('sheetFoto');
  foto.className = 'sheet-foto';
  foto.querySelector('img')?.remove();
  if(p.img){
    const img = document.createElement('img');
    img.src = p.img; img.alt = altProducto(p);
    foto.appendChild(img);
    $('sheetInicial').hidden = true;
  } else {
    foto.classList.add(`grad-${Math.abs(hashId(p.id))%3}`);
    $('sheetInicial').hidden = false;
    $('sheetInicial').textContent=p.n[lang].charAt(0);
  }
  $('sheetCerrar').setAttribute('aria-label', UI.cerrarSheet[lang]);

  $('sheetBackdrop').hidden=false; $('sheet').hidden=false;
  requestAnimationFrame(()=>{ $('sheetBackdrop').classList.add('abierto'); $('sheet').classList.add('abierto'); });
  document.body.classList.add('sheet-abierto');
  $('sheet').focus();
  document.addEventListener('keydown', onSheetKeydown);
  if(!desdeHistorial) history.pushState({ficha:p.id}, '', PREFIJO_FICHA+p.id);
}
function hashId(id){ let h=0; for(const c of id) h=(h*31+c.charCodeAt(0))|0; return h; }
function cerrarDetalle(){
  if(history.state && history.state.ficha){ history.back(); return; }
  if(fichaEnDireccion()) history.replaceState(null, '', direccionSinFicha());
  ocultarDetalle();
}
window.addEventListener('popstate', ()=>{
  const id=fichaEnDireccion();
  if(id) abrirDetalle(id, true);
  else if(!$('sheet').hidden) ocultarDetalle();
});
function ocultarDetalle(){
  $('sheetBackdrop').classList.remove('abierto');
  $('sheet').classList.remove('abierto');
  document.body.classList.remove('sheet-abierto');
  document.removeEventListener('keydown', onSheetKeydown);
  setTimeout(()=>{ if(sheetProdId===null){ $('sheetBackdrop').hidden=true; $('sheet').hidden=true; } },320);
  if(focoPrevio && focoPrevio.focus) focoPrevio.focus();
  sheetProdId=null;
}
function onSheetKeydown(e){
  if(e.key==='Escape'){ cerrarDetalle(); return; }
  if(e.key==='Tab'){
    const focosables = $('sheet').querySelectorAll('button, a[href]');
    if(!focosables.length) return;
    const primero=focosables[0], ultimo=focosables[focosables.length-1];
    if(e.shiftKey && document.activeElement===primero){ e.preventDefault(); ultimo.focus(); }
    else if(!e.shiftKey && document.activeElement===ultimo){ e.preventDefault(); primero.focus(); }
  }
}
/* swipe-down para cerrar */
(function initSwipe(){
  let arrancoY=null, deltaY=0;
  const sheet=()=>$('sheet');
  $('sheetDrag').addEventListener('pointerdown', e=>{
    arrancoY=e.clientY; deltaY=0;
    sheet().classList.add('sin-transicion');
    e.target.setPointerCapture(e.pointerId);
  });
  $('sheetDrag').addEventListener('pointermove', e=>{
    if(arrancoY===null) return;
    deltaY=Math.max(0, e.clientY-arrancoY);
    /* cuantizado a pasos de 8px: la CSP no permite fijar transform por
       style="" desde JS sin 'unsafe-inline', asi que en vez de un valor
       continuo se usa una clase de una lista fija predefinida en el CSS. */
    sheet().className = sheet().className.replace(/\bdrag-\d+\b/g, '').trim();
    sheet().classList.add(`drag-${Math.min(600, Math.round(deltaY/8)*8)}`);
  });
  function soltar(){
    if(arrancoY===null) return;
    sheet().classList.remove('sin-transicion');
    sheet().className = sheet().className.replace(/\bdrag-\d+\b/g, '').trim();
    if(deltaY>90) cerrarDetalle();
    arrancoY=null; deltaY=0;
  }
  $('sheetDrag').addEventListener('pointerup', soltar);
  $('sheetDrag').addEventListener('pointercancel', soltar);
})();
$('sheetCerrar').addEventListener('click', cerrarDetalle);
$('sheetBackdrop').addEventListener('click', cerrarDetalle);

/* ---------- panel de accesibilidad ---------- */
let a11yFocoPrevio=null;
function aplicarA11y(){
  const html=document.documentElement;
  html.style.setProperty('--afs', a11yPrefs.afs || 1); html.setAttribute('data-afs', String(a11yPrefs.afs || 1));
  if(a11yPrefs.contraste) html.setAttribute('data-contraste','alto'); else html.removeAttribute('data-contraste');
  if(a11yPrefs.movimiento) html.setAttribute('data-movimiento','reducido'); else html.removeAttribute('data-movimiento');
  if(a11yPrefs.lectura) html.setAttribute('data-lectura','simple'); else html.removeAttribute('data-lectura');
  document.querySelectorAll('.a11y-opts button').forEach(b=>{
    b.setAttribute('aria-pressed', String(Number(b.dataset.afs)===Number(a11yPrefs.afs||1)));
  });
  $('a11yContraste').checked = !!a11yPrefs.contraste;
  $('a11yMovimiento').checked = !!a11yPrefs.movimiento;
  $('a11yLectura').checked = !!a11yPrefs.lectura;
}
function abrirA11y(){
  a11yFocoPrevio=document.activeElement;
  $('a11yBackdrop').hidden=false; $('a11yPanel').hidden=false;
  requestAnimationFrame(()=>{ $('a11yBackdrop').classList.add('abierto'); $('a11yPanel').classList.add('abierto'); });
  $('a11yBtn').setAttribute('aria-expanded','true');
  $('a11yPanel').focus();
  document.addEventListener('keydown', onA11yKeydown);
}
function cerrarA11y(){
  $('a11yBackdrop').classList.remove('abierto');
  $('a11yPanel').classList.remove('abierto');
  $('a11yBtn').setAttribute('aria-expanded','false');
  document.removeEventListener('keydown', onA11yKeydown);
  setTimeout(()=>{ $('a11yBackdrop').hidden=true; $('a11yPanel').hidden=true; },220);
  if(a11yFocoPrevio && a11yFocoPrevio.focus) a11yFocoPrevio.focus();
}
function onA11yKeydown(e){
  if(e.key==='Escape'){ cerrarA11y(); return; }
  if(e.key==='Tab'){
    const focosables=$('a11yPanel').querySelectorAll('button, input');
    if(!focosables.length) return;
    const primero=focosables[0], ultimo=focosables[focosables.length-1];
    if(e.shiftKey && document.activeElement===primero){ e.preventDefault(); ultimo.focus(); }
    else if(!e.shiftKey && document.activeElement===ultimo){ e.preventDefault(); primero.focus(); }
  }
}
$('a11yBtn').addEventListener('click', abrirA11y);
$('a11yCerrar').addEventListener('click', cerrarA11y);
$('a11yBackdrop').addEventListener('click', cerrarA11y);
document.querySelectorAll('.a11y-opts button').forEach(b=>{
  b.addEventListener('click', ()=>{ a11yPrefs.afs=Number(b.dataset.afs); guardarA11y(a11yPrefs); aplicarA11y(); });
});
$('a11yContraste').addEventListener('change', e=>{ a11yPrefs.contraste=e.target.checked; guardarA11y(a11yPrefs); aplicarA11y(); });
$('a11yMovimiento').addEventListener('change', e=>{ a11yPrefs.movimiento=e.target.checked; guardarA11y(a11yPrefs); aplicarA11y(); });
$('a11yLectura').addEventListener('change', e=>{ a11yPrefs.lectura=e.target.checked; guardarA11y(a11yPrefs); aplicarA11y(); });
/* mismo criterio que .a11y-reset en el sitio institucional: vacía el
   estado entero (no solo afs) y reaplica desde cero. */
$('a11yReset').addEventListener('click', ()=>{ a11yPrefs={}; guardarA11y(a11yPrefs); aplicarA11y(); });
aplicarA11y();

/* ---------- selector de idioma (desplegable) ---------- */
function abrirLangs(){
  $('langsMenu').hidden=false;
  $('langsBtn').setAttribute('aria-expanded','true');
  document.addEventListener('click', onLangsOutsideClick);
  document.addEventListener('keydown', onLangsKeydown);
  const actual=$('langsMenu').querySelector('button[aria-current="true"]');
  if(actual) actual.focus();
}
function cerrarLangs(){
  $('langsMenu').hidden=true;
  $('langsBtn').setAttribute('aria-expanded','false');
  document.removeEventListener('click', onLangsOutsideClick);
  document.removeEventListener('keydown', onLangsKeydown);
}
function onLangsOutsideClick(e){ if(!$('langs').contains(e.target)) cerrarLangs(); }
function onLangsKeydown(e){
  if(e.key==='Escape'){ cerrarLangs(); $('langsBtn').focus(); return; }
  if(e.key==='Tab'){
    const focosables=$('langsMenu').querySelectorAll('button');
    if(!focosables.length) return;
    const primero=focosables[0], ultimo=focosables[focosables.length-1];
    if(e.shiftKey && document.activeElement===primero){ e.preventDefault(); ultimo.focus(); }
    else if(!e.shiftKey && document.activeElement===ultimo){ e.preventDefault(); primero.focus(); }
  }
}
$('langsBtn').addEventListener('click', ()=>{ $('langsMenu').hidden ? abrirLangs() : cerrarLangs(); });

/* ---------- buscador ---------- */
$('buscarInput').addEventListener('input', e=>{
  terminoBusqueda=e.target.value;
  $('buscarLimpiar').hidden=!terminoBusqueda;
  aplicarFiltro();
});
$('buscarLimpiar').addEventListener('click', ()=>{
  terminoBusqueda=''; $('buscarInput').value=''; $('buscarLimpiar').hidden=true;
  aplicarFiltro(); $('buscarInput').focus();
});

/* ---------- carrusel: flechas, indicador numérico, drag desktop ---------- */
/* cards vive fuera de la función porque se recalcula en cada render()
   (el HTML de #carrusel se reconstruye entero), pero los listeners de
   bajo nivel sobre el contenedor #carrusel (que no se recrea, solo su
   innerHTML) se atan una única vez -- si se reatan en cada render() se
   acumulan duplicados sobre el mismo elemento para siempre (cada
   cambio de idioma o de chip llama a
   render() de nuevo). */
let carruselCards=[];
function pad2(n){ return String(n).padStart(2,'0'); }
/* indicador numérico "01 / 04" en vez de un punto por tarjeta -- con
   4 tarjetas ya no hacen falta 7 puntos de navegación. Es aria-hidden:
   decorativo, cada tarjeta ya tiene su propio aria-label individual
   ("Ver detalle de..."), y las flechas prev/next llevan su propio
   aria-label real (ver render()) -- son la navegación accesible.

   Auditoría 2026-09-30: si scrollWidth<=clientWidth no hay nada para
   desplazar -- todas las tarjetas ya están visibles a la vez. Antes,
   en pantallas anchas donde las 4 tarjetas entraban sin scroll, el
   cálculo de "tarjeta más cercana al centro del viewport" igual
   encontraba una "más cercana" (con 4 tarjetas, típicamente la 3ra) y
   mostraba "03 / 04" con scrollLeft=0, un estado incoherente. En ese
   caso ahora se deshabilitan las flechas (atributo disabled real, no
   solo atenuado) y se oculta el indicador -- ninguno de los dos tiene
   sentido si no hay nada que recorrer. En mobile (scrollWidth siempre
   mayor que clientWidth con estas tarjetas) este bloque no cambia
   nada: sigue mostrando el indicador correcto y el drag/touch nativo
   sigue funcionando igual que antes. */
function actualizarEstadoCarrusel(){
  const car=$('carrusel');
  if(!carruselCards.length) return;
  const sinScroll = car.scrollWidth <= car.clientWidth + 1; // +1: redondeo subpíxel
  $('carPrev').disabled = sinScroll;
  $('carNext').disabled = sinScroll;
  $('carIndicador').hidden = sinScroll;
  if(sinScroll) return;
  const centro=car.scrollLeft+car.clientWidth/2;
  let idx=0, mejor=Infinity;
  carruselCards.forEach((c,i)=>{ const d=Math.abs((c.offsetLeft+c.clientWidth/2)-centro); if(d<mejor){mejor=d;idx=i;} });
  $('carIndicador').textContent = `${pad2(idx+1)} / ${pad2(carruselCards.length)}`;
}
function initCarrusel(){
  const car=$('carrusel');
  carruselCards=[...car.querySelectorAll('.dcard')];
  $('carPrev').onclick=()=>car.scrollBy({left:-car.clientWidth*.8, behavior:'smooth'});
  $('carNext').onclick=()=>car.scrollBy({left:car.clientWidth*.8, behavior:'smooth'});
  actualizarEstadoCarrusel();
  if(car.dataset.dragInit) return;  /* el resto solo se ata una vez */
  car.dataset.dragInit='1';

  let ticking=false;
  car.addEventListener('scroll', ()=>{
    if(ticking) return; ticking=true;
    requestAnimationFrame(()=>{ actualizarEstadoCarrusel(); ticking=false; });
  }, {passive:true});
  /* el ancho de la ventana decide si hay algo para desplazar (ver
     comentario de actualizarEstadoCarrusel) -- un resize puede cruzar
     ese límite en vivo (redimensionar la ventana, rotar una tablet),
     así que se recalcula ahí también, no solo al cargar. */
  let resizeTimer=null;
  window.addEventListener('resize', ()=>{
    clearTimeout(resizeTimer);
    resizeTimer=setTimeout(actualizarEstadoCarrusel, 120);
  });

  /* arrastre con mouse en desktop (touch ya funciona nativo con scroll-snap).
     El pointer solo se captura -y el scroll solo se toca- despues de superar
     un pequeño umbral de movimiento: capturarlo desde el primer pointerdown
     (como estaba antes) hace que el click/mouseup de un simple tap en una
     tarjeta se retargetee al contenedor en vez de a la tarjeta -- el click
     nunca llegaba a .dcard y la ficha no abria. Mismo criterio de histeresis
     de ~8-10px que pide /apple-design antes de comprometerse con un gesto. */
  const UMBRAL_ARRASTRE=8;
  let bajando=false, arrastrando=false, inicioX=0, inicioY=0, scrollInicio=0, velocidad=0, ultimoX=0, ultimoT=0, pointerIdActivo=null;
  car.addEventListener('pointerdown', e=>{
    if(e.pointerType==='touch') return;
    bajando=true; arrastrando=false; pointerIdActivo=e.pointerId;
    inicioX=e.clientX; inicioY=e.clientY; scrollInicio=car.scrollLeft; ultimoX=e.clientX; ultimoT=performance.now();
  });
  car.addEventListener('pointermove', e=>{
    if(!bajando) return;
    if(!arrastrando){
      if(Math.abs(e.clientX-inicioX) < UMBRAL_ARRASTRE && Math.abs(e.clientY-inicioY) < UMBRAL_ARRASTRE) return;
      arrastrando=true; car.classList.add('arrastrando');
      car.setPointerCapture(pointerIdActivo);
    }
    const ahora=performance.now();
    car.scrollLeft = scrollInicio-(e.clientX-inicioX);
    const dt=ahora-ultimoT || 16;
    velocidad = (e.clientX-ultimoX)/dt;
    ultimoX=e.clientX; ultimoT=ahora;
  });
  function terminarArrastre(){
    bajando=false;
    if(!arrastrando) return;
    arrastrando=false; car.classList.remove('arrastrando');
    /* hubo un arrastre real: el click que el navegador dispara a continuacion
       sobre la tarjeta bajo el puntero no debe abrir su ficha -- se descarta
       una sola vez, en captura, antes de que llegue a .dcard. */
    car.addEventListener('click', function descartarClick(e){ e.stopPropagation(); }, {capture:true, once:true});
    let v=velocidad*16;
    function inercia(){
      if(Math.abs(v)<0.5) return;
      car.scrollLeft -= v; v*=.94;
      requestAnimationFrame(inercia);
    }
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches) inercia();
  }
  car.addEventListener('pointerup', terminarArrastre);
  car.addEventListener('pointercancel', terminarArrastre);
  car.addEventListener('pointerleave', terminarArrastre);
  iniciarAvanceAutomatico(car);
}

/* ---------- avance automático de los destacados (2026-10-31) ----------
   Los destacados estaban quietos y nadie veía que había más tarjetas. Ahora avanzan
   solas cada ~4,5 s (una tarjeta), con estas reglas:
   - solo mientras el carrusel se ve en pantalla y la pestaña está abierta;
   - se frena con el dedo/mouse encima, con el foco adentro y unos segundos después
     de cualquier gesto o clic en las flechas;
   - no se mueve con "Reducir movimiento" (control de la página o preferencia del sistema);
   - el botón "Pausar" lo detiene del todo (WCAG 2.2.2) y recuerda la elección. */
const AUTO_PASO_MS=4500, AUTO_ESPERA_TRAS_GESTO_MS=9000;
let autoPausadoPorUsuario=false, autoEncima=false, autoVisible=false, autoUltimoGesto=0;
try{ autoPausadoPorUsuario = localStorage.getItem('ameli_car_pausa')==='1'; }catch(e){}
function movimientoReducido(){
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
    || document.documentElement.getAttribute('data-movimiento')==='reducido';
}
function textoBotonAuto(){
  const b=$('carAuto'); if(!b) return;
  b.textContent = autoPausadoPorUsuario ? UI.carReanudar[lang] : UI.carPausar[lang];
  b.setAttribute('aria-pressed', autoPausadoPorUsuario ? 'true' : 'false');
  b.setAttribute('aria-label', UI.carAutoLabel[lang]);
}
function iniciarAvanceAutomatico(car){
  if(car.dataset.autoInit) return;
  car.dataset.autoInit='1';
  const marcarGesto=()=>{ autoUltimoGesto=Date.now(); };
  ['touchstart','pointerdown','wheel','keydown'].forEach(ev=>car.addEventListener(ev, marcarGesto, {passive:true}));
  $('carPrev').addEventListener('click', marcarGesto);
  $('carNext').addEventListener('click', marcarGesto);
  /* "encima" solo vale para un mouse real: en el celular el navegador simula mouseenter al tocar
     y nunca manda mouseleave, y el avance quedaba frenado para siempre. El foco solo cuenta si es
     de teclado (:focus-visible), por la misma razón. */
  car.addEventListener('pointerenter', e=>{ if(e.pointerType==='mouse') autoEncima=true; });
  car.addEventListener('pointerleave', e=>{ if(e.pointerType==='mouse') autoEncima=false; });
  if('IntersectionObserver' in window){
    new IntersectionObserver(es=>{ autoVisible=es[0].isIntersecting; }, {threshold:.6}).observe(car);
  }
  const boton=$('carAuto');
  if(boton) boton.addEventListener('click', ()=>{
    autoPausadoPorUsuario=!autoPausadoPorUsuario;
    try{ localStorage.setItem('ameli_car_pausa', autoPausadoPorUsuario?'1':'0'); }catch(e){}
    textoBotonAuto();
  });
  textoBotonAuto();
  setInterval(()=>{
    let foco=false; try{ foco = car.contains(document.activeElement) && document.activeElement.matches(':focus-visible'); }catch(e){}
    if(autoPausadoPorUsuario || autoEncima || foco || !autoVisible || document.hidden || movimientoReducido()) return;
    if(Date.now()-autoUltimoGesto < AUTO_ESPERA_TRAS_GESTO_MS) return;
    if(car.scrollWidth <= car.clientWidth + 1 || !carruselCards.length) return;
    const alFinal = car.scrollLeft + car.clientWidth >= car.scrollWidth - 2;
    if(alFinal){ moverCarrusel(car, 0); return; }
    const centro=car.scrollLeft+car.clientWidth/2;
    let idx=0, mejor=Infinity;
    carruselCards.forEach((c,i)=>{ const d=Math.abs((c.offsetLeft+c.clientWidth/2)-centro); if(d<mejor){mejor=d;idx=i;} });
    const sig=carruselCards[Math.min(idx+1, carruselCards.length-1)];
    moverCarrusel(car, Math.max(0, sig.offsetLeft - (carruselCards[0].offsetLeft)));
  }, AUTO_PASO_MS);
}
/* Desplazamiento suave; si el navegador (algunos celulares con scroll-snap) no lo ejecuta, se salta directo. */
function moverCarrusel(car, izq){
  const antes=car.scrollLeft;
  car.scrollTo({left:izq, behavior:'smooth'});
  setTimeout(()=>{ if(Math.abs(car.scrollLeft-antes)<2 && Math.abs(izq-antes)>=2) car.scrollLeft=izq; }, 900);
}

/* ---------- render principal ---------- */
/* Orden en que se MUESTRA el menú (2026-12-16): primero la comida, después las
   bebidas, juntando categorías chicas. Es solo presentación: los productos siguen
   con su categoría de la planilla. Cada grupo toma primero sus "ids" y después
   lo que quede de sus "cats"; una categoría no listada acá se muestra al final. */
const SALADO = {es:'Salado',en:'Savoury',pt:'Salgado',fr:'Salé',it:'Salato'};
const DULCE = {es:'Dulce',en:'Sweet',pt:'Doce',fr:'Sucré',it:'Dolce'};
const SECCIONES = [
 {id:'DYM', grupos:[{cats:['DYM']}]},
 {id:'ACOMP', nom:{es:'Para acompañar',en:'On the side',pt:'Para acompanhar',fr:'Pour accompagner',it:'Per accompagnare'},
  grupos:[{ids:['DEL004','DEL006','DEL003'], cats:['DEL']}]},
 {id:'BRUNCH', nom:{es:'Brunch',en:'Brunch',pt:'Brunch',fr:'Brunch',it:'Brunch'},
  grupos:[{ancla:'SAT', nom:SALADO, ids:['DEL001'], cats:['SAT']}, {ancla:'DULCE', nom:DULCE, ids:['DEL010','DEL002']}]},
 {id:'TYT', grupos:[{cats:['TYT']}]},
 {id:'TE', nom:{es:'Té',en:'Tea',pt:'Chá',fr:'Thé',it:'Tè'},
  grupos:[{cats:['BLE']}, {cats:['TEH']}, {cats:['TIS']}]},
 {id:'CAFE', nom:{es:'Café',en:'Coffee',pt:'Café',fr:'Café',it:'Caffè'},
  grupos:[{cats:['CCL'], orden:['CCL001','CCL002','CCL004','CCL003','CCL006','CCL005','CCL007']}, {cats:['ESP']}]},
 {id:'FRIOS', nom:{es:'Bebidas frías',en:'Cold drinks',pt:'Bebidas geladas',fr:'Boissons fraîches',it:'Bibite fresche'},
  grupos:[{cats:['CFR']}, {cats:['BYJ']}]},
 {id:'STC', grupos:[{cats:['STC']}]},
];
function armarSecciones(){
  const usados=new Set();
  const tomar=lista=>{ lista.forEach(p=>usados.add(p.id)); return lista; };
  /* primero los "ids" de todos los grupos, para que ninguna "cats" se los lleve */
  const porId=new Map();
  SECCIONES.forEach(s=>s.grupos.forEach(g=>porId.set(g, tomar((g.ids||[]).map(id=>PRODS.find(p=>p.id===id)).filter(Boolean)))));
  const extra=CATS.filter(c=>!SECCIONES.some(s=>s.grupos.some(g=>(g.cats||[]).includes(c.cod))))
    .map(c=>({id:c.cod, grupos:[{cats:[c.cod]}]}));
  return SECCIONES.concat(extra).map(s=>{
    const grupos=s.grupos.map(g=>{
      const items=(porId.get(g)||[]).concat(tomar(PRODS.filter(p=>!usados.has(p.id) && (g.cats||[]).includes(p.cat))));
      if(g.orden){ const pos=p=>{ const i=g.orden.indexOf(p.id); return i<0?g.orden.length:i; }; items.sort((a,b)=>pos(a)-pos(b)); }
      const cat=CATS.find(c=>c.cod===(g.cats||[])[0]);
      return {g, items, cat, ancla:g.ancla||(cat&&cat.cod), nom:g.nom||(cat&&cat.nom)};
    }).filter(x=>x.items.length);
    const nom=s.nom||(grupos[0]&&grupos[0].cat&&grupos[0].cat.nom);
    return {id:s.id, nom, grupos};
  }).filter(s=>s.grupos.length);
}
function render(){
  document.documentElement.lang=lang;
  document.title=UI.title[lang];
  $('heroSub').textContent=UI.sub[lang];
  $('heroLugar').textContent=UI.lugar[lang];
  $('heroSaludo').textContent=saludoHorario();
  $('heroPregunta').textContent=UI.antojoHoy[lang];
  $('destEyebrow').textContent=UI.destEyebrow[lang];
  $('destTitle').textContent=UI.destTitle[lang];
  $('footGrx').textContent=UI.grx[lang];
  $('skipLink').textContent=UI.saltar[lang];
  $('footDatos').innerHTML=UI.datos[lang];
  $('homeLink').textContent=UI.inicio[lang];
  document.querySelector('.marca-top a').setAttribute('aria-label', {es:'Ir al inicio de Amelí',en:'Go to Amelí home page',pt:'Ir para a página inicial da Amelí',fr:'Aller à l’accueil d’Amelí',it:'Vai alla home di Amelí'}[lang]);
  $('navcat').setAttribute('aria-label', {es:'Categorías',en:'Categories',pt:'Categorias',fr:'Catégories',it:'Categorie'}[lang]);
  $('a11yBtn').setAttribute('aria-label', UI.a11yBtn[lang]);
  $('a11yTitle').textContent=UI.a11yTitle[lang];
  $('a11yTextoLabel').textContent=UI.a11yTexto[lang];
  $('a11yContrasteLabel').textContent=UI.a11yContraste[lang];
  $('a11yMovimientoLabel').textContent=UI.a11yMovimiento[lang];
  $('a11yLecturaLabel').textContent=UI.a11yLectura[lang];
  $('a11yReset').textContent=UI.a11yReset[lang];
  $('a11yCerrar').setAttribute('aria-label', UI.cerrarSheet[lang]);
  $('carPrev').setAttribute('aria-label', UI.anterior[lang]);
  $('carNext').setAttribute('aria-label', UI.siguiente[lang]);
  pintarEstado();
  /* aviso del día (cierres, horarios especiales y avisos del calendario) */
  if(window.AmeliAgenda) window.AmeliAgenda.pintar(lang);
  /* selector de idioma */
  $('langsBtnTxt').textContent=lang.toUpperCase();
  $('langsBtn').setAttribute('aria-label', `${UI.idioma[lang]}: ${IDIOMA_LABEL[lang]}`);
  $('langsMenu').innerHTML=LANGS.map(l=>`<li><button type="button" data-l="${l}" aria-current="${l===lang}">${esc(IDIOMA_LABEL[l])}</button></li>`).join('');
  $('langsMenu').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    lang=b.dataset.l; cerrarLangs(); render(); aplicarFiltro();
    if(sheetProdId) abrirDetalle(sheetProdId, true);  /* si hay un panel de detalle abierto, refrescarlo tambien */
  }));
  /* aviso de alergias, moneda y buscador */
  /* innerHTML, no textContent: la traducción trae un <a> real hacia
     información alimentaria -- string propio, sin datos externos, sin
     riesgo de inyección. */
  $('avisoAlergias').innerHTML=UI.avisoAlergias[lang];
  $('avisoMoneda').textContent=UI.avisoMoneda[lang];
  $('buscarInput').placeholder=UI.buscarPlaceholder[lang];
  $('buscarLabel').textContent=UI.buscarLabel[lang];
  $('pistaDetalle').textContent=UI.pistaDetalle[lang];
  textoBotonAuto();
  $('buscarLimpiar').setAttribute('aria-label', UI.buscarLimpiar[lang]);
  const secciones=armarSecciones();
  $('navcat').innerHTML=secciones.map(s=>`<a href="#${esc(s.id)}">${esc(s.nom[lang])}</a>`).join('');
  /* carrusel destacados -- 4 tarjetas, no 7 (ver dirección de
     simplificación editorial): los primeros 4 en el orden actual de
     "destacado" en el Excel, sin reordenar ni inventar cuáles son. El
     resto de los productos marcados como destacados no desaparece del
     sitio -- sigue en el listado completo de su categoría más abajo
     (y, si son el destacado de esa categoría puntual, también en el
     panel .destacado-cat de esa sección; ver renderDestacadoCategoria).
     La tarjeta muestra categoría + nombre + precio, no la descripción
     truncada con puntos suspensivos -- la descripción completa vive en
     la ficha (abrirDetalle), a un toque de distancia. */
  const MAX_DESTACADOS_CARRUSEL = 6;
  $('carrusel').innerHTML=PRODS.filter(p=>p.dest).slice(0, MAX_DESTACADOS_CARRUSEL).map((p,i)=>{
    const sec=secciones.find(x=>x.grupos.some(g=>g.items.includes(p)));
    const bd=p.b.map(k=>`<span class="badge ${BADGES[k].c}">${BADGES[k].t[lang]}</span>`).join('') + dispBadge(p);
    const precio=PRECIOS[p.id]?`<span class="precio">${textoPrecio(PRECIOS[p.id])}</span>`:'';
    const fotoContenido = p.img
      ? `<img src="${esc(p.img)}" alt="${esc(altProducto(p))}" loading="lazy">`
      : `<span class="inicial">${esc(p.n[lang].charAt(0))}</span>`;
    return `<article class="dcard" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(UI.verDetalle[lang])} ${esc(p.n[lang])}">
      <div class="foto ${p.img?'':`grad-${i%3}`}">${fotoContenido}<span class="mas" aria-hidden="true"><b>+</b> ${esc(UI.verMas[lang])}</span></div>
      <div class="cuerpo">${bd}${sec?`<p class="dcard-cat">${esc(sec.nom[lang])}</p>`:''}<h3>${esc(p.n[lang])}</h3>${precio}</div></article>`;
  }).join('');
  document.querySelectorAll('.dcard').forEach(card=>{
    card.addEventListener('click', ()=>abrirDetalle(card.dataset.id));
    card.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); abrirDetalle(card.dataset.id); } });
  });
  initCarrusel();
  /* secciones */
  $('menu').innerHTML=secciones.map(sec=>{
    const todos=sec.grupos.flatMap(x=>x.items);
    /* el primer producto marcado "Destacado" de la sección se muestra
       como panel grande (foto + descripción); el resto va en la grilla
       compacta de 2 columnas, sin descripción (se ve al abrir la ficha); lleva un "+ Ver más" que invita a abrirla */
    /* con subtítulos no hay panel grande: sacaría un producto de su grupo */
    const destacado=sec.grupos.length>1?null:todos.find(p=>p.dest);
    const nombreBusqueda=(p)=>{ const c=CATS.find(k=>k.cod===p.cat); return {nom:{[lang]:`${sec.nom[lang]} ${c?c.nom[lang]:''}`}}; };
    const panel=destacado?renderDestacadoCategoria(destacado, nombreBusqueda(destacado)):'';
    const varios=sec.grupos.length>1;
    const grupos=sec.grupos.map(x=>{
      const nota=x.cat&&CAT_NOTAS[x.cat.cod]?`<p class="desc-cat">${esc(CAT_NOTAS[x.cat.cod][lang])}</p>`:'';
      const cards=x.items.filter(p=>p!==destacado).map((p,i)=>renderCardCompacta(p, nombreBusqueda(p), i)).join('');
      const sub=varios?`<h3 class="sub-cat">${esc(x.nom[lang])}</h3>`:'';
      const ancla=x.ancla&&x.ancla!==sec.id?` id="${esc(x.ancla)}"`:'';
      return `<div class="grupo"${ancla}>${sub}${nota}<div class="lista">${cards}</div></div>`;
    }).join('');
    return `<section class="cat" id="${esc(sec.id)}"><header><h2>${esc(sec.nom[lang])}</h2></header>
      ${panel}${grupos}<p class="vacio">${UI.vacio[lang]}</p></section>`;
  }).join('');
  document.querySelectorAll('main .prod').forEach(card=>{
    card.addEventListener('click', ()=>abrirDetalle(card.dataset.id));
    card.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); abrirDetalle(card.dataset.id); } });
  });
  observarNav();
  observarCategorias();
}
function normalizar(s){
  return String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
}
function altProducto(p){
  return (p.alt && p.alt[lang]) || p.n[lang];
}
function fotoOInicial(p){
  return p.img
    ? `<img src="${esc(p.img)}" alt="${esc(altProducto(p))}" loading="lazy">`
    : `<span class="inicial">${esc(p.n[lang].charAt(0))}</span>`;
}
function renderDestacadoCategoria(p, cat){
  const bd=p.b.map(k=>`<span class="badge ${BADGES[k].c}">${BADGES[k].t[lang]}</span>`).join('') + dispBadge(p);
  const precio=PRECIOS[p.id]?`<span class="precio">${textoPrecio(PRECIOS[p.id])}</span>`:'';
  return `<article class="prod destacado-cat" data-haystack="${esc(haystackProducto(p, cat))}" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(UI.verDetalle[lang])} ${esc(p.n[lang])}${p.disp?', '+esc(dispTexto(p)):''}">
    <div class="prod-inner">
      <div class="foto ${p.img?'':`grad-${Math.abs(hashId(p.id))%3}`}">${fotoOInicial(p)}</div>
      <div class="cont"><p class="eyebrow-cat">${esc(UI.productoDestacado[lang])}</p><h3>${esc(p.n[lang])}</h3><p class="desc">${esc(p.d[lang])}</p><div class="fila">${precio}${bd}</div></div>
    </div></article>`;
}
function renderCardCompacta(p, cat, i){
  const bd=p.b.map(k=>`<span class="badge ${BADGES[k].c}">${BADGES[k].t[lang]}</span>`).join('') + dispBadge(p);
  const precio=PRECIOS[p.id]?`<span class="precio">${textoPrecio(PRECIOS[p.id])}</span>`:'';
  return `<article class="prod compacta stagger-${Math.min(i,9)}" data-haystack="${esc(haystackProducto(p, cat))}" data-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(UI.verDetalle[lang])} ${esc(p.n[lang])}${p.disp?', '+esc(dispTexto(p)):''}">
    <div class="prod-inner">
      <div class="foto ${p.img?'':`grad-${i%3}`}">${fotoOInicial(p)}<span class="mas" aria-hidden="true"><b>+</b> ${esc(UI.verMas[lang])}</span></div>
      <div class="cont"><h3>${esc(p.n[lang])}</h3>${precio}${bd?`<div class="etiquetas">${bd}</div>`:''}</div>
    </div></article>`;
}
function dispTexto(p){
  if(p.disp==='agotado') return UI.agotadoHoy[lang];
  if(p.disp==='no_disp') return UI.noDisponible[lang];
  if(p.disp==='ultimas') return UI.ultimasPorciones[lang];
  return '';
}
function dispBadge(p){
  if(p.disp==='agotado') return `<span class="badge agotado">${esc(UI.agotadoHoy[lang])}</span>`;
  if(p.disp==='no_disp') return `<span class="badge no-disp">${esc(UI.noDisponible[lang])}</span>`;
  if(p.disp==='ultimas') return `<span class="badge ultimas">${esc(UI.ultimasPorciones[lang])}</span>`;
  return '';
}
function haystackProducto(p, cat){
  const partes=[p.n[lang], p.d[lang], cat?cat.nom[lang]:'', p.b.map(k=>BADGES[k]?BADGES[k].t[lang]:'').join(' ')];
  if(p.alerg){ ALERG_POSITIVOS.forEach(k=>{ if(p.alerg[k]) partes.push(ALERG_TXT[k][lang]); }); }
  return normalizar(partes.join(' '));
}
/* Auditoría 2026-09-30: ".oculto" solo actuaba en CSS (grid-template-
   rows:0fr + opacity:0) -- la tarjeta seguía en el árbol accesible,
   alcanzable con Tab y clickeable si algo la superponía. Un producto
   visualmente oculto tiene que quedar TAMBIÉN fuera del foco, del
   puntero y del árbol accesible. Se usa "inert" (bloquea foco, puntero
   y lo saca del árbol accesible de una sola vez, con soporte nativo
   del navegador) más aria-hidden y tabindex=-1 explícitos como
   respaldo -- no todo lector de pantalla/navegador interpreta inert
   igual, así que no se depende de un solo mecanismo. tabindex se
   restaura a "0" (el valor original de estas tarjetas, ver
   renderCardCompacta/renderDestacadoCategoria) al volver a mostrarse,
   nunca a un valor inventado. */
function aplicarFiltro(){
  const termino=normalizar(terminoBusqueda);
  document.querySelectorAll('.prod').forEach(p=>{
    const visible=!termino || (p.dataset.haystack||'').includes(termino);
    p.classList.toggle('oculto', !visible);
    if(visible){
      p.removeAttribute('inert');
      p.removeAttribute('aria-hidden');
      p.setAttribute('tabindex','0');
    } else {
      p.setAttribute('inert','');
      p.setAttribute('aria-hidden','true');
      p.setAttribute('tabindex','-1');
    }
  });
  $('contenido-menu').classList.toggle('buscando', !!termino);
  document.querySelectorAll('section.cat').forEach(sec=>{
    sec.classList.toggle('sin-resultados', sec.querySelectorAll('.prod:not(.oculto)').length===0);
  });
  actualizarResultadosBusqueda();
}
function actualizarResultadosBusqueda(){
  const el=$('buscarResultados');
  if(!terminoBusqueda){ el.textContent=''; return; }
  const visibles=document.querySelectorAll('.prod:not(.oculto)').length;
  el.textContent = visibles===0 ? UI.buscarSinResultados[lang] : `${visibles} ${(visibles===1 ? UI.buscarResultado : UI.buscarResultados)[lang]}`;
}
let observer;
function observarNav(){
  if(observer) observer.disconnect();
  const links=document.querySelectorAll('.navcat a');
  observer=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){
        links.forEach(l=>l.classList.toggle('actual', l.getAttribute('href')==='#'+en.target.id));
        const a=document.querySelector('.navcat a.actual');
        if(a) a.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
      }
    });
  },{rootMargin:'-30% 0px -60% 0px'});
  document.querySelectorAll('section.cat').forEach(s=>observer.observe(s));
}
let observerCats;
function observarCategorias(){
  if(observerCats) observerCats.disconnect();
  observerCats=new IntersectionObserver(entries=>{
    entries.forEach(en=>{
      if(en.isIntersecting){ en.target.classList.add('visible'); observerCats.unobserve(en.target); }
    });
  },{threshold:.12});
  document.querySelectorAll('section.cat').forEach(s=>observerCats.observe(s));
}
window.addEventListener('scroll', ()=>{
  $('navcat').classList.toggle('scrolled', window.scrollY>4);
  /* Arriba de la primera sección no hay categoría actual: sin esto quedaba marcada
     la última que se había visto (por ejemplo "Sin TACC" al volver al principio). */
  const primera=document.querySelector('section.cat'), actual=document.querySelector('.navcat a.actual');
  if(actual && primera && primera.getBoundingClientRect().top > window.innerHeight*.4){
    actual.classList.remove('actual'); $('navcat').scrollTo({left:0, behavior:'smooth'});
  }
}, {passive:true});

render(); aplicarFiltro();
/* Enlace directo a un producto: se abre la ficha y "atrás" vuelve al menú. */
const fichaEnlazada=fichaEnDireccion();
if(fichaEnlazada){ history.replaceState(null, '', direccionSinFicha()); abrirDetalle(fichaEnlazada); }
