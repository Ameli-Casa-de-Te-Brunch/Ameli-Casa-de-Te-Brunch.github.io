"""Sistema de diseño compartido por la web y el menú: una sola fuente, peso y contraste.

Pruebas estáticas. Lo que necesita un navegador (desbordes, imágenes rotas) está en
herramientas/revisar_pantallas.py."""
import gzip
import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
COMUN = ROOT / "comun"
SITIOS = (ROOT / "web" / "assets", ROOT / "assets")
TOKENS = (COMUN / "css" / "tokens.css").read_text(encoding="utf-8")
PLANTILLAS = [*sorted((ROOT / "web" / "templates").glob("*.html")), ROOT / "templates" / "menu.template.html"]

# KB comprimidos, con margen sobre lo medido el 2026-12-28. Subir un tope es una decisión, no un trámite.
TOPES_TEXTO = {
    "web/assets/css/site.css": 23, "web/assets/css/identidad.css": 4.5,
    "assets/css/menu.css": 16, "assets/css/identidad.css": 2.5,
    "web/assets/js/site.js": 6.5, "assets/js/menu.js": 22,
    "comun/js/agenda.js": 4, "comun/js/tema.js": 2,
}
TOPE_IMAGEN_KB = 200
TOPE_FUENTE_KB = 45


def _bloque(selector):
    m = re.search(r"(?m)^" + re.escape(selector) + r"\{([^}]*)\}", TOKENS)
    return dict(re.findall(r"(--[\w-]+):([^;]+);", m.group(1)))


BASE = _bloque(":root")
IDENTIDAD = {**BASE, **_bloque('html[data-estilo="capitulos"]:not([data-contraste="alto"])')}


def _luminancia(color):
    canales = [int(color.lstrip("#")[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    r, g, b = [c / 12.92 if c <= .03928 else ((c + .055) / 1.055) ** 2.4 for c in canales]
    return .2126 * r + .7152 * g + .0722 * b


def _contraste(a, b):
    claro, oscuro = sorted((_luminancia(a), _luminancia(b)), reverse=True)
    return (claro + .05) / (oscuro + .05)


class TestUnaSolaFuente(unittest.TestCase):
    def test_nada_de_lo_compartido_esta_repetido(self):
        propios = [p for s in SITIOS for p in s.rglob("*") if p.is_file()]
        for archivo in COMUN.rglob("*"):
            if archivo.is_file():
                relativo = archivo.relative_to(COMUN)
                for sitio in SITIOS:
                    self.assertFalse((sitio / relativo).exists(), f"{relativo} también está en {sitio.name}")
        vistos = {}
        for p in propios:
            if p.suffix in (".woff2", ".webp", ".svg", ".png", ".js"):
                previo = vistos.setdefault(p.read_bytes(), p)
                self.assertEqual(previo, p, f"copia repetida: {p} y {previo} (va en comun/)")

    def test_cada_pagina_carga_los_colores_compartidos_antes_que_su_hoja(self):
        for plantilla in PLANTILLAS:
            html = plantilla.read_text(encoding="utf-8")
            propia = re.search(r"assets/css/(site|menu)\.css", html)
            self.assertIsNotNone(propia, plantilla.name)
            self.assertIn("assets/css/tokens.css", html[:propia.start()], plantilla.name)

    def test_los_colores_compartidos_no_se_redefinen_en_las_hojas(self):
        for hoja in ("web/assets/css/site.css", "assets/css/menu.css"):
            css = (ROOT / hoja).read_text(encoding="utf-8")
            for bloque in re.findall(r"(?m)^\s*:root\s*\{([^}]*)\}", css):
                for nombre in BASE:
                    self.assertNotRegex(bloque, r"(?<![\w-])" + nombre + r"\s*:", hoja)


class TestPeso(unittest.TestCase):
    def test_hojas_y_codigo_dentro_del_tope(self):
        for ruta, tope in TOPES_TEXTO.items():
            kb = len(gzip.compress((ROOT / ruta).read_bytes())) / 1024
            self.assertLessEqual(kb, tope, f"{ruta} pesa {kb:.1f} KB comprimido (tope {tope})")

    def test_ninguna_imagen_ni_fuente_pasa_el_tope(self):
        for carpeta in (COMUN, *SITIOS):
            for p in carpeta.rglob("*"):
                tope = TOPE_FUENTE_KB if p.suffix == ".woff2" else TOPE_IMAGEN_KB
                if p.suffix in (".woff2", ".webp", ".png", ".jpg", ".svg"):
                    kb = p.stat().st_size / 1024
                    self.assertLessEqual(kb, tope, f"{p.relative_to(ROOT)} pesa {kb:.0f} KB (tope {tope})")


class TestContraste(unittest.TestCase):
    PARES = [("--tinta", "--crema"), ("--texto-sec", "--crema"), ("--texto-sec", "--blanco"),
             ("--verde-osc", "--crema"), ("--blanco", "--verde-osc"), ("--blanco", "--verde"),
             ("--salvia", "--verde-osc")]

    def test_texto_legible_en_las_dos_paletas(self):
        for nombre, paleta in (("base", BASE), ("identidad", IDENTIDAD)):
            for texto, fondo in self.PARES:
                razon = _contraste(paleta[texto], paleta[fondo])
                self.assertGreaterEqual(razon, 4.5, f"{nombre}: {texto} sobre {fondo} da {razon:.2f}:1")


if __name__ == "__main__":
    unittest.main()
