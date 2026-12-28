"""Revisa el sitio ya armado (dist/) en un Chrome o Edge sin ventana. Solo biblioteca estándar.

    python herramientas/revisar_pantallas.py                    revisa dist/ y falla si algo se rompe
    python herramientas/revisar_pantallas.py --foto antes.json  guarda cómo se ve cada elemento
    python herramientas/revisar_pantallas.py --comparar antes.json   dice qué cambió desde esa foto

Qué revisa: que ninguna pantalla se pueda correr de costado, que no haya imágenes ni
archivos faltantes y que el menú llegue a dibujar los productos. Se prueba en cuatro
anchos y con alto contraste, texto al doble y el tema de temporada.
"""
import argparse
import functools
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
ANCHOS = [340, 375, 768, 1280]
ESTADOS = ["normal", "contraste", "texto200", "encantada"]
PAGINAS = ["index.html", "menu/index.html", "menu/index.html#ficha", "informacion-alimentaria.html", "404.html"]

# Se sirve desde el mismo origen: la política de contenido del sitio no admite estilos sueltos.
CONGELAR_CSS = b"*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}"

SONDA_HTML = """<!doctype html><meta charset="utf-8"><title>revisión</title><body><script>
const TRABAJO = __TRABAJO__;
const esperar = ms => new Promise(r => setTimeout(r, ms));
const tabla = {};
// variables y nombres lógicos o con prefijo que repiten otra propiedad
const REPETIDAS = /^--|^-webkit-(?!mask|box|line|text)|(^|-)(block|inline)(-|$)/;
function huellaTexto(t){ let h = 2166136261; for (let i = 0; i < t.length; i++){ h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + t.length.toString(36); }
function estilo(win, el, pseudo){
  const s = win.getComputedStyle(el, pseudo);
  if (pseudo && (s.content === 'none' || s.content === 'normal')) return '';
  let out = '';
  for (const p of s){ if (!REPETIDAS.test(p)) out += p + ':' + s.getPropertyValue(p) + ';'; }
  return out.split(location.origin).join('');
}
function ruta(el){
  const partes = [];
  while (el && el.nodeType === 1 && el.tagName !== 'HTML'){
    let n = 1, h = el;
    while ((h = h.previousElementSibling)) if (h.tagName === el.tagName) n++;
    partes.unshift(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + ':' + n);
    el = el.parentElement;
  }
  return partes.join('>');
}
function retratar(win){
  const elementos = {};
  for (const el of [win.document.documentElement, ...win.document.body.querySelectorAll('*')]){
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
    if (el.tagName === 'SCRIPT') continue;
    const texto = estilo(win, el) + '|' + estilo(win, el, '::before') + '|' + estilo(win, el, '::after') +
                  '|caja:' + el.offsetWidth + 'x' + el.offsetHeight;
    const h = huellaTexto(texto);
    if (TRABAJO.retrato) tabla[h] = texto;
    elementos[ruta(el) || 'html'] = h;
  }
  return elementos;
}
async function revisar(pagina, ancho, estado){
  const marco = document.createElement('iframe');
  marco.style.cssText = 'width:' + ancho + 'px;height:800px;border:0;display:block';
  const [archivo, ancla] = pagina.split('#');
  document.body.appendChild(marco);
  await new Promise(ok => { marco.onload = ok; marco.src = '/' + archivo; });
  const win = marco.contentWindow, doc = win.document, raiz = doc.documentElement;
  const hoja = doc.createElement('link');
  hoja.rel = 'stylesheet'; hoja.href = '/__congelar.css';
  await new Promise(ok => { hoja.onload = ok; hoja.onerror = ok; doc.head.appendChild(hoja); });
  delete raiz.dataset.contraste; delete raiz.dataset.tema; raiz.removeAttribute('data-afs'); raiz.style.removeProperty('--afs');
  if (estado === 'contraste') raiz.dataset.contraste = 'alto';
  if (estado === 'texto200'){ raiz.style.setProperty('--afs', '2'); raiz.setAttribute('data-afs', '2'); }
  if (estado === 'encantada') raiz.dataset.tema = 'encantada';
  doc.querySelectorAll('section').forEach(s => s.classList.add('visible'));
  doc.querySelectorAll('img').forEach(i => i.loading = 'eager');
  await Promise.all([...doc.images].map(i => i.decode().catch(() => null)));
  await doc.fonts.ready;
  if (ancla === 'ficha'){ const p = doc.querySelector('.prod'); if (p) p.click(); }
  await esperar(250);
  win.scrollTo(0, 0);
  const fallos = [];
  const sobra = raiz.scrollWidth - raiz.clientWidth;
  if (sobra > 1) fallos.push('se corre de costado ' + sobra + ' px');
  const rotas = [...doc.images].filter(i => i.getAttribute('src') && !i.naturalWidth).map(i => i.getAttribute('src'));
  if (rotas.length) fallos.push('imágenes rotas: ' + rotas.join(', '));
  if (archivo.startsWith('menu/') && doc.querySelectorAll('.prod').length === 0) fallos.push('el menú no dibujó ningún producto');
  if (ancla === 'ficha' && doc.getElementById('sheet').hidden) fallos.push('no se abrió la ficha del producto');
  const salida = { fallos, elementos: TRABAJO.retrato ? retratar(win) : null };
  marco.remove();
  return salida;
}
(async () => {
  const combos = {};
  try {
    for (const pagina of TRABAJO.paginas)
      for (const [ancho, estado] of TRABAJO.combos)
        combos[pagina + ' @' + ancho + ' ' + estado] = await revisar(pagina, ancho, estado);
    await fetch('/__resultado', { method: 'POST', body: JSON.stringify({ combos, tabla }) });
  } catch (e) {
    await fetch('/__resultado', { method: 'POST', body: JSON.stringify({ error: String(e && e.stack || e) }) });
  }
})();
</script>
"""


def buscar_navegador() -> str:
    candidatos = [os.environ.get("NAVEGADOR"),
                  shutil.which("google-chrome"), shutil.which("chromium-browser"), shutil.which("chromium"),
                  r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
                  r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
                  r"C:\Program Files\Google\Chrome\Application\chrome.exe"]
    for c in candidatos:
        if c and Path(c).is_file():
            return c
    raise SystemExit("No encontré Chrome ni Edge. Indicá la ruta en la variable NAVEGADOR.")


class Servidor(SimpleHTTPRequestHandler):
    def __init__(self, *args, sonda, buzon, faltantes, **kwargs):
        self.sonda, self.buzon, self.faltantes = sonda, buzon, faltantes
        super().__init__(*args, **kwargs)

    def _responder(self, cuerpo: bytes, tipo: str):
        self.send_response(200)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        ruta = self.path.split("?")[0]
        if ruta == "/__revision.html":
            return self._responder(self.sonda, "text/html; charset=utf-8")
        if ruta == "/__congelar.css":
            return self._responder(CONGELAR_CSS, "text/css")
        return super().do_GET()

    def do_POST(self):
        datos = self.rfile.read(int(self.headers["Content-Length"]))
        self._responder(b"ok", "text/plain")
        self.buzon.append(datos)
        self.buzon.listo.set()

    def send_error(self, code, *args, **kwargs):
        if code == 404 and not self.path.endswith("favicon.ico"):
            self.faltantes.add(self.path.split("?")[0])
        super().send_error(code, *args, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class ServidorQuieto(ThreadingHTTPServer):
    def handle_error(self, request, client_address):
        pass  # el navegador corta descargas al cambiar de página; no es una falla


class Buzon(list):
    def __init__(self):
        super().__init__()
        self.listo = threading.Event()


def correr(dist: Path, retrato: bool, paginas=None) -> dict:
    paginas = paginas or [p for p in PAGINAS if (dist / p.split("#")[0]).is_file()]
    # La foto cuesta más: todos los modos en celular y escritorio, y los otros anchos en modo normal.
    combos = [(a, m) for a in ANCHOS for m in ESTADOS if not retrato or a in (375, 1280) or m == "normal"]
    trabajo = {"paginas": paginas, "combos": combos, "retrato": retrato}
    sonda = SONDA_HTML.replace("__TRABAJO__", json.dumps(trabajo)).encode("utf-8")
    buzon, faltantes = Buzon(), set()
    manejador = functools.partial(Servidor, directory=str(dist), sonda=sonda, buzon=buzon, faltantes=faltantes)
    servidor = ServidorQuieto(("127.0.0.1", 0), manejador)
    threading.Thread(target=servidor.serve_forever, daemon=True).start()
    perfil = tempfile.mkdtemp(prefix="revision-")
    args = [buscar_navegador(), "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
            "--force-device-scale-factor=1", "--window-size=1400,900", f"--user-data-dir={perfil}"]
    if os.environ.get("CI"):
        args.append("--no-sandbox")  # solo abre las páginas propias servidas en este equipo
    proceso = subprocess.Popen(args + [f"http://127.0.0.1:{servidor.server_port}/__revision.html"],
                               stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        if not buzon.listo.wait(timeout=420):
            raise SystemExit("El navegador no terminó la revisión a tiempo.")
    finally:
        proceso.terminate()
        try:
            proceso.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proceso.kill()
        servidor.shutdown()
        shutil.rmtree(perfil, ignore_errors=True)
    resultado = json.loads(buzon[0])
    if "error" in resultado:
        raise SystemExit("La revisión falló dentro del navegador:\n" + resultado["error"])
    resultado["faltantes"] = sorted(faltantes)
    return resultado


def _props(blob: str) -> dict:
    partes = blob.split("|")
    salida = {}
    for nombre, parte in zip(("", "antes ", "después "), partes[:3]):
        for decl in parte.split(";"):
            if ":" in decl:
                clave, valor = decl.split(":", 1)
                salida[nombre + clave] = valor
    salida["caja"] = partes[-1].removeprefix("caja:")
    return salida


def comparar(antes: dict, ahora: dict) -> list:
    diferencias = []
    for combo, datos in antes["combos"].items():
        nuevo = ahora["combos"].get(combo)
        if nuevo is None:
            diferencias.append(f"{combo}: ya no se revisa")
            continue
        a, b = datos["elementos"], nuevo["elementos"]
        for ruta in sorted(set(a) | set(b)):
            if ruta not in a or ruta not in b:
                diferencias.append(f"{combo}: {'apareció' if ruta not in a else 'desapareció'} {ruta}")
            elif a[ruta] != b[ruta]:
                pa, pb = _props(antes["tabla"][a[ruta]]), _props(ahora["tabla"][b[ruta]])
                cambios = [f"{k}: {pa.get(k)} -> {pb.get(k)}" for k in sorted(set(pa) | set(pb)) if pa.get(k) != pb.get(k)]
                diferencias.append(f"{combo}: {ruta}\n      " + "; ".join(cambios[:4]))
    return diferencias


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    p.add_argument("dist", nargs="?", default=str(RAIZ / "dist"))
    p.add_argument("--foto", help="guardar cómo se ve cada elemento en este archivo")
    p.add_argument("--comparar", help="comparar contra una foto guardada")
    a = p.parse_args()
    dist = Path(a.dist).resolve()
    if not (dist / "index.html").is_file():
        raise SystemExit(f"No hay sitio armado en {dist}. Corré antes: python build_unificado.py")
    resultado = correr(dist, retrato=bool(a.foto or a.comparar))
    fallos = [f"{c}: {f}" for c, d in resultado["combos"].items() for f in d["fallos"]]
    fallos += [f"archivo faltante: {r}" for r in resultado["faltantes"]]
    print(f"{len(resultado['combos'])} combinaciones de página, ancho y modo revisadas.")
    for f in fallos:
        print("  FALLA", f)
    if a.foto:
        Path(a.foto).write_text(json.dumps(resultado), encoding="utf-8")
        print("Foto guardada en", a.foto)
    if a.comparar:
        difs = comparar(json.loads(Path(a.comparar).read_text(encoding="utf-8")), resultado)
        print(f"{len(difs)} diferencias contra la foto.")
        for d in difs[:25]:
            print("  ", d)
        return 1 if difs or fallos else 0
    return 1 if fallos else 0


if __name__ == "__main__":
    sys.exit(main())
