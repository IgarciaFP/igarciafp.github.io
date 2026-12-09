from __future__ import annotations

import hashlib
import json
import os
import re
import sys
from pathlib import Path
from urllib.parse import urlsplit, urlunsplit

from bs4 import BeautifulSoup, Comment, Doctype, NavigableString
from bs4.element import Tag


def unidades(carpeta: Path = Path("ciclos")) -> list[Path]:
    return sorted(
        ruta for ruta in carpeta.glob("*/u*_es.html")
        if ruta.is_file() and re.fullmatch(r"u[0-9]+_es\.html", ruta.name)
    )


def destino(ruta: Path) -> Path:
    return ruta.with_name(ruta.name.removesuffix("_es.html") + "_en.html")


def firma(ruta: Path) -> str:
    datos = hashlib.sha256(Path(__file__).read_bytes())
    datos.update(ruta.read_bytes())
    return datos.hexdigest()


def pendiente(ruta: Path) -> bool:
    salida = destino(ruta)
    if not salida.exists():
        return True
    etiqueta = f'<!-- traduccion-origen: {firma(ruta)} -->'
    return etiqueta not in salida.read_text(encoding="utf-8")[:512]


MODELO = "Helsinki-NLP/opus-mt-es-en"
REVISION_MODELO = "c96e2c5399ebfae4fc43d9669556b9afa74bb69d"
TAMANO_LOTE = 16
MAX_TOKENS_ENTRADA = 450
MAX_TOKENS_SALIDA = 512
ETIQUETAS_NO_TRADUCIBLES = {"script", "style", "code", "pre", "kbd", "samp", "textarea"}
ATRIBUTOS_TRADUCIBLES = (
    "alt", "title", "aria-label", "aria-description", "aria-valuetext",
    "placeholder", "data-label", "data-title", "data-meta", "data-example-title", "data-titulo",
)
# Términos técnicos, controles y títulos que requieren una traducción estable.
GLOSARIO = {
    "ES": "ES", "EN": "EN", "DWEC": "DWEC", "DIW": "DIW", "SSII": "SSII",
    "Idioma": "Language", "Tema": "Theme", "Contenido": "Content",
    "Español": "Spanish", "English": "English", "Básico": "Basic", "Ampliado": "Extended",
    "Tema claro": "Light theme", "Tema oscuro": "Dark theme", "Contenidos": "Contents",
    "Contenido básico": "Basic content", "Contenido ampliado": "Extended content",
    "Buscar en la unidad": "Search this unit", "Ampliación": "Further reading",
    "Migas Amigas": "Migas Amigas", "Reto": "Challenge", "Actividad": "Activity",
    "Laboratorio": "Lab", "Curiosidad": "Did you know?", "Repaso": "Review",
    "2. Interacción Persona-Ordenador": "2. Human–computer interaction",
    "2.1. Motores de renderizado y motores JavaScript": "2.1. Rendering engines and JavaScript engines",
    "1.2. JavaScript y ECMAScript": "1.2. JavaScript and ECMAScript",
    "3.2. Mayúsculas y signos de delimitación": "3.2. Case sensitivity and delimiters",
    "4.6. Cadenas e interpolación": "4.6. Strings and interpolation",
    "6.1. Condiciones y valores truthy y falsy": "6.1. Conditions and truthy and falsy values",
    "6.4. Operador ternario": "6.4. Ternary operator",
    "4.2. Cabeceras de respuesta y del contenido": "4.2. Response and content headers",
    "4.5. CORS: acceso desde otros orígenes": "4.5. Cross-origin resource sharing (CORS)",
    "4.7. Vectores y arreglos (arrays)": "4.7. Arrays",
    "5.1. El programa almacenado": "5.1. The stored program",
    "6.2. Práctica: Elaboración de la guía didáctica de Migas-Amigas": "6.2. Practice: creating the Migas Amigas teaching guide",
    "truthy": "truthy", "falsy": "falsy",
    "Créditos de las actividades": "Activity credits",
    "1.2. Informática y Ordenador": "1.2. Computing and computers",
    "4.9. Benchmarks: medir antes de concluir": "4.9. Benchmarks: measure before drawing conclusions",
    "6.6. Licencias: libre no significa gratuito": "6.6. Software licences: freedom and price",
}



def revisar_terminologia(original: str, ingles: str) -> str:
    if re.search(r"Migas[- ]Amigas", original, re.I):
        ingles = re.sub(r"\bMigas[- ](?:Friends|Amigas)\b", "Migas Amigas", ingles, flags=re.I)
    if re.search(r"persona[-– ]ordenador", original, re.I):
        ingles = re.sub(r"person[-– ]computer interaction", "human–computer interaction", ingles, flags=re.I)
    if "truthy" in original.lower():
        ingles = re.sub(r"\btrusty\b", "truthy", ingles, flags=re.I)
    if "falsy" in original.lower():
        ingles = re.sub(r"\bfalsey\b", "falsy", ingles, flags=re.I)
    return re.sub(r"\bECMASScript\b", "ECMAScript", ingles, flags=re.I)


class TraductorOffline:
    def __init__(self) -> None:
        import torch
        from transformers import AutoModelForSeq2SeqLM, AutoTokenizer

        self._torch = torch
        hilos = max(1, min(os.cpu_count() or 2, 4))
        torch.set_num_threads(hilos)

        print(f"Cargando modelo offline: {MODELO}", flush=True)
        solo_archivos_locales = os.environ.get("HF_HUB_OFFLINE") == "1"
        self._tokenizer = AutoTokenizer.from_pretrained(
            MODELO,
            revision=REVISION_MODELO,
            local_files_only=solo_archivos_locales,
        )
        self._model = AutoModelForSeq2SeqLM.from_pretrained(
            MODELO,
            revision=REVISION_MODELO,
            local_files_only=solo_archivos_locales,
        )
        self._model.eval()
        self._cache: dict[str, str] = dict(GLOSARIO)
        print(f"Modelo cargado; usando {hilos} hilos de CPU.", flush=True)

    def _numero_tokens(self, texto: str) -> int:
        return len(self._tokenizer.encode(texto, add_special_tokens=True))

    def _dividir_por_palabras(self, texto: str) -> list[str]:
        fragmentos: list[str] = []
        actual = ""

        for palabra in texto.split():
            candidato = f"{actual} {palabra}".strip()
            if actual and self._numero_tokens(candidato) > MAX_TOKENS_ENTRADA:
                fragmentos.append(actual)
                actual = palabra
            else:
                actual = candidato

        if actual:
            fragmentos.append(actual)
        return fragmentos

    def _dividir_texto(self, texto: str) -> list[str]:
        if self._numero_tokens(texto) <= MAX_TOKENS_ENTRADA:
            return [texto]

        unidades = re.split(r"(?<=[.!?;:])\s+", texto)
        fragmentos: list[str] = []
        actual = ""

        for unidad in unidades:
            if self._numero_tokens(unidad) > MAX_TOKENS_ENTRADA:
                if actual:
                    fragmentos.append(actual)
                    actual = ""
                fragmentos.extend(self._dividir_por_palabras(unidad))
                continue

            candidato = f"{actual} {unidad}".strip()
            if actual and self._numero_tokens(candidato) > MAX_TOKENS_ENTRADA:
                fragmentos.append(actual)
                actual = unidad
            else:
                actual = candidato

        if actual:
            fragmentos.append(actual)
        return fragmentos

    def _generar_traducciones(self, lote: list[str], *, num_beams: int = 2) -> list[str]:
        entradas = self._tokenizer(
            lote,
            return_tensors="pt",
            padding=True,
            truncation=True,
            max_length=MAX_TOKENS_ENTRADA,
        )
        with self._torch.inference_mode():
            salidas = self._model.generate(
                **entradas,
                max_length=MAX_TOKENS_SALIDA,
                num_beams=num_beams,
                early_stopping=num_beams > 1,
            )
        return self._tokenizer.batch_decode(salidas, skip_special_tokens=True)

    def _traducir_fragmentos(self, fragmentos: list[str]) -> list[str]:
        traducciones: list[str] = []
        total_lotes = (len(fragmentos) + TAMANO_LOTE - 1) // TAMANO_LOTE

        for inicio in range(0, len(fragmentos), TAMANO_LOTE):
            lote = fragmentos[inicio : inicio + TAMANO_LOTE]
            traducidas = self._generar_traducciones(lote)
            if len(traducidas) != len(lote):
                raise RuntimeError(
                    f"Lote {inicio // TAMANO_LOTE + 1}: se esperaban "
                    f"{len(lote)} traducciones y se recibieron {len(traducidas)}"
                )
            for indice, traducida in enumerate(traducidas):
                if traducida.strip():
                    continue
                original = lote[indice]
                print(f"  Reintentando fragmento vacío: {original[:120]!r}", flush=True)
                reintento = self._generar_traducciones([original], num_beams=1)
                if len(reintento) != 1 or not reintento[0].strip():
                    raise RuntimeError(
                        f"No se pudo traducir el fragmento {inicio + indice + 1}: "
                        f"{original[:200]!r}"
                    )
                traducidas[indice] = reintento[0]
            traducciones.extend(texto.strip() for texto in traducidas)

            numero_lote = inicio // TAMANO_LOTE + 1
            if numero_lote % 10 == 0 or numero_lote == total_lotes:
                print(f"  Lotes traducidos: {numero_lote}/{total_lotes}", flush=True)

        return traducciones

    def traducir_lote(self, textos: list[str]) -> list[str]:
        textos = [re.sub(r"\s+", " ", texto).strip() for texto in textos]
        pendientes = [
            texto for texto in dict.fromkeys(textos)
            if texto not in self._cache
        ]
        fragmentos: list[str] = []
        rangos: dict[str, tuple[int, int]] = {}

        for texto in pendientes:
            partes = self._dividir_texto(texto)
            inicio = len(fragmentos)
            fragmentos.extend(partes)
            rangos[texto] = (inicio, len(fragmentos))

        if fragmentos:
            traducidos = self._traducir_fragmentos(fragmentos)
            for original, (inicio, fin) in rangos.items():
                ingles = " ".join(traducidos[inicio:fin])
                self._cache[original] = revisar_terminologia(original, ingles)

        return [self._cache[texto] for texto in textos]


def nodo_traducible(nodo: NavigableString) -> bool:
    if isinstance(nodo, (Comment, Doctype)) or not nodo.strip():
        return False
    if not any(caracter.isalpha() for caracter in nodo):
        return False
    texto = nodo.strip()
    # Una letra, un símbolo o un valor hexadecimal es un dato, no una frase.
    if len(texto) == 1 or re.fullmatch(r"(?:https?://|www\.)\S+|(?:[A-Z]{2,6}\s*·\s*)?UD\d+", texto):
        return False
    if nodo.find_parent(class_=["glyph", "axis-label", "code-number", "hex-number"]):
        return False
    svg = nodo.find_parent("svg")
    if svg is not None:
        titulo = svg.find("title")
        if titulo is not None and "ASCII" in titulo.get_text() and len(texto) <= 4:
            return False

    for padre in nodo.parents:
        if getattr(padre, "name", None) in ETIQUETAS_NO_TRADUCIBLES:
            return False
        if getattr(padre, "attrs", {}).get("lang", "").lower().startswith("en"):
            return False
        if getattr(padre, "attrs", {}).get("translate") == "no":
            return False
    return True


def etiqueta_traducible(etiqueta: Tag) -> bool:
    return not any(
        getattr(ancestro, "name", None) in ETIQUETAS_NO_TRADUCIBLES
        or getattr(ancestro, "attrs", {}).get("translate") == "no"
        or getattr(ancestro, "attrs", {}).get("lang", "").lower().startswith("en")
        for ancestro in [etiqueta, *etiqueta.parents]
    )


def restaurar_espacios(texto: str, traduccion: str) -> str:
    prefijo = texto[: len(texto) - len(texto.lstrip())]
    sufijo = texto[len(texto.rstrip()) :]
    return f"{prefijo}{traduccion}{sufijo}"


def configurar_documento_ingles(soup: BeautifulSoup, ruta_es: Path) -> None:
    if soup.html:
        soup.html["lang"] = "en"

    for enlace in soup.select(".tb-languages a[hreflang]"):
        if enlace["hreflang"] == "en":
            enlace["aria-current"] = "page"
        else:
            enlace.attrs.pop("aria-current", None)
    # En el pie y en los apuntes, seguir en inglés cuando el destino es otra unidad.
    for enlace in soup.select('a[href]'):
        if enlace.has_attr("hreflang") or "language-switch" in enlace.get("class", []):
            continue
        url = urlsplit(enlace["href"])
        if url.scheme not in {"", "http", "https"} or url.netloc not in {"", "igarciafp.github.io"}:
            continue
        if not re.fullmatch(r"(?:[.\w/-]+/)?u[0-9]+_es\.html", url.path):
            continue
        archivo = Path(url.path.lstrip("/")) if url.path.startswith("/") else ruta_es.parent / url.path
        if archivo.is_file():
            enlace["href"] = urlunsplit(url._replace(path=url.path.removesuffix("_es.html") + "_en.html"))

    selector_idioma = soup.select_one("a.language-switch")
    if not selector_idioma:
        return

    selector_idioma["href"] = ruta_es.name
    selector_idioma["hreflang"] = "es"
    selector_idioma["lang"] = "es"
    selector_idioma["aria-label"] = "Read this page in Spanish"

    textos = [
        hijo
        for hijo in selector_idioma.children
        if isinstance(hijo, NavigableString) and hijo.strip()
    ]
    if textos:
        textos[-1].replace_with(" Español")
    else:
        selector_idioma.append(" Español")


def traducir_archivo(ruta_es: Path, traductor: TraductorOffline) -> None:
    if not ruta_es.exists():
        raise FileNotFoundError(f"No existe el archivo de origen: {ruta_es}")
    if not ruta_es.name.endswith("_es.html"):
        raise ValueError(f"El archivo debe terminar en _es.html: {ruta_es}")

    print(f"Procesando: {ruta_es}", flush=True)
    soup = BeautifulSoup(ruta_es.read_text(encoding="utf-8"), "html.parser")

    nodos = [nodo for nodo in soup.find_all(string=True) if nodo_traducible(nodo)]
    originales = [str(nodo).strip() for nodo in nodos]
    print(f"  Nodos de texto: {len(nodos)}", flush=True)

    traducciones = traductor.traducir_lote(originales)
    if originales and not any(
        original.casefold() != traduccion.casefold()
        for original, traduccion in zip(originales, traducciones)
    ):
        raise RuntimeError(f"El modelo no tradujo ningún texto de {ruta_es}")

    for nodo, traduccion in zip(nodos, traducciones):
        nodo.replace_with(restaurar_espacios(str(nodo), traduccion))

    referencias: list[tuple[Tag, str]] = []
    valores: list[str] = []
    for etiqueta in soup.find_all(True):
        if not etiqueta_traducible(etiqueta):
            continue
        atributos = ATRIBUTOS_TRADUCIBLES
        if etiqueta.name == "meta" and etiqueta.get("name") == "description":
            atributos += ("content",)
        if etiqueta.name == "input" and etiqueta.get("type") in {"button", "submit", "reset"}:
            atributos += ("value",)
        for atributo in atributos:
            valor = etiqueta.get(atributo)
            if isinstance(valor, str) and valor.strip() and any(c.isalpha() for c in valor):
                referencias.append((etiqueta, atributo))
                valores.append(valor.strip())

    for (etiqueta, atributo), traduccion in zip(
        referencias, traductor.traducir_lote(valores)
    ):
        etiqueta[atributo] = traduccion

    configurar_documento_ingles(soup, ruta_es)

    ruta_en = destino(ruta_es)
    ruta_temporal = ruta_en.with_suffix(f"{ruta_en.suffix}.tmp")
    documento = str(soup)
    etiquetas_css = {
        "ÍNDICE": "CONTENTS",
        "CURIOSIDAD": "DID YOU KNOW?",
        "PARA AMPLIAR": "FURTHER READING",
        "ACTIVIDAD": "ACTIVITY",
    }
    for estilo in soup.find_all("style"):
        original = str(estilo)
        traducido = re.sub(
            r'(content\s*:\s*["\'][^"\']*)(ÍNDICE|CURIOSIDAD|PARA AMPLIAR|ACTIVIDAD)([^"\']*["\'])',
            lambda match: match[1] + etiquetas_css[match[2]] + match[3],
            original,
        )
        documento = documento.replace(original, traducido)
    sello = f'<!-- traduccion-origen: {firma(ruta_es)} -->'
    if soup.find(string=lambda nodo: isinstance(nodo, Doctype)):
        documento = re.sub(r"(?i)(<!DOCTYPE[^>]*>)", lambda m: m[0] + "\n" + sello, documento, count=1)
    else:
        documento = sello + "\n" + documento
    ruta_temporal.write_text(documento, encoding="utf-8")
    os.replace(ruta_temporal, ruta_en)
    print(f"Creado con éxito: {ruta_en}", flush=True)


def verificar(ruta: Path) -> None:
    if pendiente(ruta):
        raise ValueError(f"Traducción pendiente o desactualizada: {ruta}")
    origen, ingles = [
        BeautifulSoup(archivo.read_text(encoding="utf-8"), "html.parser")
        for archivo in (ruta, destino(ruta))
    ]
    if not ingles.html or ingles.html.get("lang") != "en":
        raise ValueError(f"Idioma incorrecto en {destino(ruta)}")
    if [n.get("id") for n in origen.select("[id]")] != [n.get("id") for n in ingles.select("[id]")]:
        raise ValueError(f"Han cambiado las anclas de {ruta}")
    for selector in ("pre", "script", "textarea"):
        if [n.get_text() for n in origen.select(selector)] != [n.get_text() for n in ingles.select(selector)]:
            raise ValueError(f"El contenido de {selector} ha cambiado en {ruta}")
    for selector, atributo in (("a[href*='base4']", "href"), ("iframe[src]", "src"), ("img[src]", "src")):
        if [n[atributo] for n in origen.select(selector)] != [n[atributo] for n in ingles.select(selector)]:
            raise ValueError(f"Han cambiado los recursos de {ruta}: {selector}")


def probar_motor() -> None:
    traductor = TraductorOffline()
    originales = [
        "Hola, mundo.",
        "Diseño de interfaces web.",
        "Este texto se traduce sin utilizar una API externa.",
    ]
    traducciones = traductor.traducir_lote(originales)

    for original, traduccion in zip(originales, traducciones):
        print(f"{original} -> {traduccion}", flush=True)

    if any(
        not traduccion or original.casefold() == traduccion.casefold()
        for original, traduccion in zip(originales, traducciones)
    ):
        raise RuntimeError("La prueba del modelo offline no produjo traducciones válidas")
    print("Prueba del traductor offline superada.", flush=True)


def main() -> None:
    if len(sys.argv) == 3 and sys.argv[1] == "--verificar":
        verificar(Path(sys.argv[2]))
        return
    if sys.argv[1:] == ["--pendientes"]:
        print(json.dumps([ruta.as_posix() for ruta in unidades() if pendiente(ruta)]))
        return
    if sys.argv[1:] == ["--smoke-test"]:
        probar_motor()
        return

    if any(argumento.startswith("-") for argumento in sys.argv[1:]):
        raise ValueError("Argumento no reconocido")

    rutas = [Path(ruta) for ruta in sys.argv[1:]] or unidades()
    traductor = TraductorOffline()
    for ruta in rutas:
        traducir_archivo(ruta, traductor)


if __name__ == "__main__":
    main()
