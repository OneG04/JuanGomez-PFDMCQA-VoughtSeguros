"""Genera resultados_qa/presentacion_ejecutiva_qa.pptx a partir de resultados_qa/resultados.json"""
import json, os
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import PP_ALIGN

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
OUT = os.path.join(ROOT, 'resultados_qa')
R = json.load(open(os.path.join(OUT, 'resultados.json'), encoding='utf-8'))
C = {c['id']: c for c in R['casos']}

AZUL, ROJO, VERDE, GRIS, AMBAR = RGBColor(0x0B, 0x2A, 0x4A), RGBColor(0xC8, 0x10, 0x2E), RGBColor(0x1B, 0x7F, 0x3B), RGBColor(0xF3, 0xF5, 0xF8), RGBColor(0xD9, 0x8E, 0x04)
BLANCO, TEXTO = RGBColor(255, 255, 255), RGBColor(0x1C, 0x27, 0x33)

prs = Presentation()
prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)
BLANK = prs.slide_layouts[6]

def txt(slide, x, y, w, h, text, size=14, bold=False, color=TEXTO, align=PP_ALIGN.LEFT, font='Calibri'):
    tb = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h)); tf = tb.text_frame; tf.word_wrap = True
    lines = text if isinstance(text, list) else [text]
    for i, ln in enumerate(lines):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = align; r = p.add_run(); r.text = ln; r.font.size = Pt(size); r.font.bold = bold; r.font.color.rgb = color; r.font.name = font
        p.space_after = Pt(4)
    return tb

def box(slide, x, y, w, h, fill, line=None, shape=MSO_SHAPE.ROUNDED_RECTANGLE):
    s = slide.shapes.add_shape(shape, Inches(x), Inches(y), Inches(w), Inches(h)); s.fill.solid(); s.fill.fore_color.rgb = fill
    if line: s.line.color.rgb = line
    else: s.line.fill.background()
    s.shadow.inherit = False
    return s

def header(slide, titulo, parte=None):
    box(slide, 0, 0, 13.333, 1.0, AZUL, shape=MSO_SHAPE.RECTANGLE)
    txt(slide, 0.5, 0.2, 10.5, 0.6, titulo, 26, True, BLANCO)
    if parte: txt(slide, 10.3, 0.28, 2.8, 0.5, parte, 13, True, RGBColor(0xFF, 0xB3, 0xBF), PP_ALIGN.RIGHT)

def card(slide, x, y, w, h, valor, etiqueta, color):
    box(slide, x, y, w, h, GRIS, RGBColor(0xD5, 0xDB, 0xE3))
    txt(slide, x, y + 0.15, w, 0.9, str(valor), 40, True, color, PP_ALIGN.CENTER)
    txt(slide, x, y + 1.05, w, 0.4, etiqueta, 13, False, TEXTO, PP_ALIGN.CENTER)

def semaforo(slide, x, y, estado):
    col = VERDE if estado == 'PASSED' else ROJO
    o = box(slide, x, y, 0.32, 0.32, col, shape=MSO_SHAPE.OVAL)
    return o

ROSA = RGBColor(0xFF, 0xB3, 0xBF)
BORDE = RGBColor(0xD5, 0xDB, 0xE3)

def bullets(slide, x, y, w, h, items, size=15):
    txt(slide, x, y, w, h, ['• ' + i for i in items], size)

def tabla(slide, y, cols, anchos, filas, size=12, alto=0.5):
    x = 0.5
    box(slide, 0.5, y, sum(anchos), 0.45, AZUL, shape=MSO_SHAPE.RECTANGLE)
    for c_, a in zip(cols, anchos):
        txt(slide, x + 0.05, y + 0.05, a - 0.1, 0.4, c_, 12, True, BLANCO); x += a
    y += 0.5
    for i, f in enumerate(filas):
        box(slide, 0.5, y, sum(anchos), alto, GRIS if i % 2 == 0 else BLANCO, shape=MSO_SHAPE.RECTANGLE)
        x = 0.5
        for v, a in zip(f, anchos):
            txt(slide, x + 0.05, y + 0.03, a - 0.1, alto, str(v), size, x == 0.5); x += a
        y += alto + 0.04
    return y

# 1. Portada
s = prs.slides.add_slide(BLANK); box(s, 0, 0, 13.333, 7.5, AZUL, shape=MSO_SHAPE.RECTANGLE)
txt(s, 0.8, 0.9, 11.5, 0.5, 'PROYECTO FINAL · QA con IA', 16, True, ROSA)
txt(s, 0.8, 1.6, 11.5, 1.2, 'Portal Corredor Vought Seguros', 44, True, BLANCO)
txt(s, 0.8, 2.8, 11.5, 0.8, 'Pruebas basadas en riesgo del portal de venta de Seguro Vehicular', 24, False, ROSA)
txt(s, 0.8, 3.7, 11.8, 1.5, ['Caso de negocio: dar a Vought Seguros una decisión GO / NO-GO basada en evidencia antes de lanzar el portal donde sus corredores cotizan y emiten pólizas.', 'Enfoque: QA con IA bajo el modelo Human in the loop (la IA propone, una persona decide y aprueba) y automatización de los casos críticos con Playwright (BDD).'], 16, False, BLANCO)
txt(s, 0.8, 5.3, 11.5, 1.4, ['Alumno(a): JUAN GOMEZ GRANDEZ', 'Repositorio GitHub: https://github.com/OneG04/JuanGomez-PFDMCQA-VoughtSeguros', f"Fecha de ejecución: {R['fecha']}"], 16, True, BLANCO)

# 2. Caso de negocio
s = prs.slides.add_slide(BLANK); header(s, 'Caso de negocio')
txt(s, 0.6, 1.2, 6, 0.4, 'El problema', 18, True, AZUL)
bullets(s, 0.6, 1.7, 6.0, 3.6, ['Vought Seguros vende seguro vehicular a través de corredores; el portal es donde se concreta la venta.', 'Maneja dinero y datos personales: un error afecta directamente al cliente y a la aseguradora.', 'Riesgos: pólizas o cobros duplicados, cobro sin póliza (o al revés), exposición de datos, ventas perdidas por fallos de flujo.'], 14)
txt(s, 7.0, 1.2, 6, 0.4, 'Lo que buscamos', 18, True, AZUL)
bullets(s, 7.0, 1.7, 5.8, 3.6, ['Auditar las Historias de Usuario antes de probar.', 'Priorizar las pruebas según el riesgo de negocio.', 'Ejecutar los casos y mostrar evidencia.', 'Descubrir con exploración lo que los casos no cubren.', 'Automatizar los casos críticos con Playwright, para repetirlos sin esfuerzo.', 'Trabajar con IA bajo Human in the loop: una persona valida cada decisión clave.'], 14)
box(s, 0.6, 5.5, 12.1, 1.3, RGBColor(0xE8, 0xF5, 0xEC), VERDE)
txt(s, 0.8, 5.6, 11.7, 1.2, ['Criterio de éxito', 'Todos los casos P1 aprobados, ningún defecto abierto en pago y emisión, cada requerimiento trazable a un caso con evidencia, y un dictamen GO / NO-GO con supuestos y límites declarados.'], 14)

# 3. Sistema
s = prs.slides.add_slide(BLANK); header(s, 'El sistema a testear: Portal Corredor')
txt(s, 0.6, 1.2, 12, 0.9, 'Portal web de uso exclusivo del corredor. Cotiza pólizas vehiculares para sus clientes y las emite. El contratante no accede al sistema. Un solo ramo (Seguro Vehicular) y pago con tarjeta simulado.', 14)
pasos = [('Login', 'Usuario y contraseña'), ('Dashboard', 'Venta vehicular · Nueva cotización'), ('Cotización', '3 pasos + resumen'), ('Emisión', '2 pasos + pago'), ('Nº de póliza', 'Estado Emitida')]
x = 0.5
for n, d in pasos:
    box(s, x, 2.5, 2.3, 1.3, GRIS, BORDE); txt(s, x + 0.05, 2.6, 2.2, 0.4, n, 15, True, AZUL, PP_ALIGN.CENTER); txt(s, x + 0.05, 3.1, 2.2, 0.7, d, 12, False, TEXTO, PP_ALIGN.CENTER); x += 2.5
txt(s, 0.6, 4.2, 6, 0.4, 'Estados de una cotización', 16, True, AZUL)
bullets(s, 0.6, 4.7, 6, 2.2, ['Cotizada: sin póliza, EMITIR visible.', 'Emitida: con Nº de póliza, sin EMITIR.', 'Rechazada: pago rechazado, permite reintentar.'], 13)
txt(s, 7.0, 4.2, 6, 0.4, 'Planes (ficticios, precio fijo)', 16, True, AZUL)
bullets(s, 7.0, 4.7, 5.8, 2.2, ['Básico: S/ 480 anual.', 'Clásico: S/ 960 anual.', 'Premium: S/ 1,800 anual.'], 13)

# 4. Funcionalidades
s = prs.slides.add_slide(BLANK); header(s, 'Principales funcionalidades')
F = [('Acceso', 'Login con usuario y contraseña; pantallas solo con sesión.'), ('Dashboard', 'Entrada a Venta vehicular y Nueva cotización.'),
     ('Bandeja de venta', 'Lista con estado y Nº de póliza, orden por fecha, paginación de 10, botón EMITIR.'), ('Cotización', 'Datos del vehículo, plan y medio de pago en 3 pasos, con resumen.'),
     ('Emisión', 'Datos del contratante y pago (contado o tarjeta) en 2 pasos; entrega el Nº de póliza.'), ('Reglas de negocio', 'Una placa no puede tener dos pólizas emitidas; el pago rechazado permite reintentar.'),
     ('Seguridad', 'Datos de tarjeta no visibles ni guardados; sesión obligatoria; mensajes de error genéricos.'), ('Compatibilidad', 'Funciona en Chrome vigente; mensajes claros al corredor.')]
for i, (n, d) in enumerate(F):
    cx, cy = 0.5 + (i % 2) * 6.2, 1.3 + (i // 2) * 1.35
    box(s, cx, cy, 6.0, 1.2, GRIS, BORDE); txt(s, cx + 0.15, cy + 0.08, 5.7, 0.4, n, 15, True, AZUL); txt(s, cx + 0.15, cy + 0.5, 5.7, 0.7, d, 12)

# Human in the loop
s = prs.slides.add_slide(BLANK); header(s, 'Cómo trabajamos: IA con Human in the loop')
txt(s, 0.6, 1.1, 12.2, 0.6, 'La IA (skills y agentes de Claude) hace el trabajo pesado; una persona define las reglas, resuelve las dudas y aprueba antes de avanzar. La IA nunca se aprueba a sí misma.', 14)
box(s, 0.5, 1.9, 6.0, 3.6, GRIS, BORDE); txt(s, 0.7, 2.0, 5.6, 0.4, 'La IA propone', 17, True, AZUL)
bullets(s, 0.7, 2.5, 5.6, 3.0, ['Auditoría de las Historias de Usuario (INVEST, edge cases).', 'Casos de prueba en Gherkin y estrategia basada en riesgos.', 'Charters y hallazgos de las sesiones exploratorias.', 'Lista de casos críticos a automatizar y la suite Playwright.'], 13)
box(s, 6.8, 1.9, 6.0, 3.6, RGBColor(0xE8, 0xF5, 0xEC), VERDE); txt(s, 7.0, 2.0, 5.6, 0.4, 'La persona decide', 17, True, VERDE)
bullets(s, 7.0, 2.5, 5.6, 3.0, ['Quality Gate 1: el PO responde las dudas de la auditoría (orden de bandeja, edad, cuotas, placa...).', 'Aprueba por chat la lista de 10 casos a automatizar (10 dic 2026); sin esa aprobación el agente automatizador no arranca.', 'Confirma los supuestos pendientes: tarjetas de prueba (S-01) y regla de edad (S-02).'], 13)
txt(s, 0.6, 5.8, 12.2, 1.0, 'Resultado: velocidad de la IA con el criterio y la responsabilidad de una persona sobre las decisiones de negocio.', 15, True, AZUL)

# 5. Estrategia basada en riesgos
s = prs.slides.add_slide(BLANK); header(s, 'Estrategia basada en riesgos')
txt(s, 0.6, 1.1, 12.2, 0.6, 'Riesgo = Impacto × Probabilidad (1 a 5). Presupuesto de 20 h de QA [supuesto S-09]: 80 % del esfuerzo en P1 + P2, 10 % en exploración.', 13)
tabla(s, 1.8, ['#', 'Módulo', 'I×P', 'Nivel', 'Horas', 'Casos'], [0.9, 5.0, 1.0, 1.5, 0.9, 3.0], [
    ('1', 'Pago con tarjeta y estados', '5×4 = 20', 'P1 Crítico', '4.0', 'TC-058..066'),
    ('2', 'Placa duplicada (RN-01/02/03/06)', '5×4 = 20', 'P1 Crítico', '3.0', 'TC-037..042'),
    ('3', 'Herencia/cambio de pago y cuotas', '5×3 = 15', 'P2 Alto', '2.0', 'TC-029..033, 055..057'),
    ('4', 'Emisión al contado y Nº único', '5×3 = 15', 'P2 Alto', '1.5', 'TC-053, 054'),
    ('5', 'Seguridad de acceso', '5×3 = 15', 'P2 Alto', '2.0', 'TC-001..007, 009, 067..069'),
    ('6', 'Datos de tarjeta (RNF-02)', '5×2 = 10', 'P2 Alto', '0.5', 'TC-059'),
    ('7-9', 'Datos del contratante, Cotización 1-2, Bandeja', '12', 'P2 Alto', '3.0', 'TC-010..028, 034..036, 043..052'),
    ('10-11', 'Mensajes/Chrome · Dashboard', '6 y 4', 'P3 · P4', '2.0', 'TC-070, 008, 016')], size=11, alto=0.46)
txt(s, 0.6, 6.55, 12.2, 0.8, 'Riesgo residual: concurrencia entre corredores, formatos exóticos de placa y pasarela real quedan fuera de alcance. GO exige 100 % de P1 aprobados y 0 defectos críticos abiertos.', 12, True, AMBAR)

# 6. Escenarios exploratorios
s = prs.slides.add_slide(BLANK); header(s, 'Escenarios exploratorios (SBTM)')
txt(s, 0.6, 1.1, 12.2, 0.5, '3 charters con personas y heurística SFDPOT; 15 hipótesis planificadas. Sesiones ejecutadas de forma asistida y automatizada (sin cronometraje humano).', 13)
CH = [('Charter 01 · Pago y estados', 'Persona: corredor impaciente con red inestable.', 'Doble clic, Atrás, recarga, corte de red.', 'FIND-01 (Alta): corte de red dejaba el botón bloqueado sin mensaje.'),
      ('Charter 02 · Placa duplicada', 'Cotizaciones hermanas, placa editada, minúsculas, espacios.', 'Evasión de RN-01 y bloqueos incorrectos.', 'FIND-02 (Media): un bloqueo alteraba la placa de la cotización.'),
      ('Charter 03 · Acceso, datos y usabilidad', 'Persona: usuario malicioso y de teclado / pantalla pequeña.', 'URLs directas, IDs, Unicode, teclado, 375 px.', 'FIND-03..07: teclado, Enter, edad "0035", NUL, login sin límite, reset abierto.')]
for i, (t_, p_, e_, h_) in enumerate(CH):
    cx = 0.5 + i * 4.15
    box(s, cx, 1.8, 4.0, 4.6, GRIS, BORDE); txt(s, cx + 0.15, 1.9, 3.7, 0.7, t_, 15, True, AZUL)
    txt(s, cx + 0.15, 2.7, 3.7, 1.0, p_, 12); txt(s, cx + 0.15, 3.7, 3.7, 1.0, e_, 12)
    txt(s, cx + 0.15, 4.7, 3.7, 1.6, ['Hallazgo:', h_], 12, True, ROJO)
txt(s, 0.6, 6.6, 12.2, 0.6, '7 hallazgos: 1 Alta, 4 Media, 2 Baja. Todos corregidos y reverificados con los casos TC-071 a TC-081.', 14, True, VERDE)

# 7. Resumen de los casos de prueba
s = prs.slides.add_slide(BLANK); header(s, 'Resumen de los casos de prueba')
card(s, 0.6, 1.3, 2.9, 1.6, R['total'], 'Casos diseñados y ejecutados', AZUL)
card(s, 3.7, 1.3, 2.9, 1.6, sum(1 for c in R['casos'] if c['via'] != 'API' and 'api' not in str(c['via']).lower()), 'Por interfaz (Chrome)', AZUL)
card(s, 6.8, 1.3, 2.9, 1.6, R['total'] - sum(1 for c in R['casos'] if c['via'] != 'API' and 'api' not in str(c['via']).lower()), 'Por API / HTTP', AZUL)
card(s, 9.9, 1.3, 2.9, 1.6, '11', 'Reverificación de hallazgos (TC-071..081)', AMBAR)
tabla(s, 3.3, ['Prioridad', 'Casos', 'Técnicas', 'Cobertura'], [2.0, 1.3, 5.0, 4.0], [
    ('P1 Crítico', R['porPrioridad']['P1']['t'], 'Exhaustiva, BVA, doble envío, tabla de decisión', 'Pago y placa duplicada'),
    ('P2 Alto', R['porPrioridad']['P2']['t'], 'BVA, partición de equivalencia, seguridad OWASP básica', 'Acceso, cotización, emisión, bandeja'),
    ('P3 Medio', R['porPrioridad']['P3']['t'], 'Happy path', 'Mensajes y Chrome'),
    ('P4 Bajo', R['porPrioridad']['P4']['t'], 'Smoke', 'Dashboard y navegación')], size=12, alto=0.55)
txt(s, 0.6, 6.2, 12.2, 0.9, 'Cada caso tiene evidencia propia (request/response o DOM) en resultados_qa/evidencias/. Los casos están en formato Gherkin (BDD) con datos concretos. De ellos, los 10 más críticos se automatizaron con Playwright (ver Parte 3).', 13)

# 2. Resumen general
s = prs.slides.add_slide(BLANK); header(s, 'Resumen general de la ejecución')
card(s, 0.6, 1.4, 2.8, 1.6, R['total'], 'Casos ejecutados', AZUL)
card(s, 3.6, 1.4, 2.8, 1.6, R['passed'], 'PASSED', VERDE)
card(s, 6.6, 1.4, 2.8, 1.6, R['failed'], 'FAILED', ROJO)
card(s, 9.6, 1.4, 2.8, 1.6, R['blocked'], 'BLOCKED', AMBAR)
txt(s, 0.6, 3.3, 6, 0.4, 'Éxito por prioridad de riesgo', 16, True, AZUL)
y = 3.8
for k, nombre in [('P1', 'P1 Crítico'), ('P2', 'P2 Alto'), ('P3', 'P3 Medio'), ('P4', 'P4 Bajo')]:
    d = R['porPrioridad'][k]; txt(s, 0.6, y, 1.8, 0.4, nombre, 14, True)
    box(s, 2.4, y + 0.05, 4.0, 0.3, RGBColor(0xE6, 0xEA, 0xF0)); box(s, 2.4, y + 0.05, 4.0 * d['p'] / d['t'], 0.3, VERDE)
    txt(s, 6.5, y, 1.5, 0.4, f"{d['p']}/{d['t']}", 14, True); y += 0.6
box(s, 8.2, 3.4, 4.5, 3.4, RGBColor(0xE8, 0xF5, 0xEC), VERDE)
txt(s, 8.4, 3.5, 4.1, 0.5, 'Recomendación: GO condicionado', 18, True, VERDE)
txt(s, 8.4, 4.1, 4.1, 2.7, ['• 100% de los casos críticos (P1) aprobados.', '• Los 7 hallazgos de la exploración quedaron corregidos y reverificados.', '• Condiciones: el PO confirma las tarjetas de prueba definitivas y la regla de edad (18 y 70 años).', '• Válido para el sistema de pruebas.'], 13)

# Casos relevantes
REL = ['TC-063', 'TC-066', 'TC-038', 'TC-039', 'TC-041', 'TC-058', 'TC-053', 'TC-059']
NEGOCIO = {
  'TC-063': ('Tarjeta rechazada', 'Si la tarjeta no es aprobada, la venta queda marcada como Rechazada y el corredor puede reintentar con otra tarjeta, sin perder la cotización.'),
  'TC-066': ('Doble clic en "Pagar"', 'Un doble envío no genera dos pólizas ni dos cobros: solo se emite una.'),
  'TC-038': ('Placa ya emitida', 'El sistema impide asegurar dos veces el mismo vehículo y avisa "La placa ya ha sido emitida".'),
  'TC-039': ('Cotizaciones de la misma placa', 'Al emitir una cotización, las otras de la misma placa siguen cotizadas pero ya no se pueden emitir.'),
  'TC-041': ('Volver atrás tras emitir', 'El corredor no puede generar una segunda póliza usando el botón Atrás del navegador.'),
  'TC-058': ('Tarjeta aprobada', 'Con pago aprobado la póliza se emite al instante y se muestra su número.'),
  'TC-053': ('Pago al contado', 'Al contado la póliza queda Emitida de inmediato, con número único.'),
  'TC-059': ('Protección de datos de tarjeta', 'El número completo y el CVV no se muestran ni se guardan en ninguna parte.'),
}
# PARTE 1
s = prs.slides.add_slide(BLANK); box(s, 0, 0, 13.333, 7.5, AZUL, shape=MSO_SHAPE.RECTANGLE)
txt(s, 0.8, 2.6, 11.5, 1, 'PARTE 1', 40, True, RGBColor(0xFF, 0xB3, 0xBF)); txt(s, 0.8, 3.5, 11.5, 1, 'Casos más relevantes · Enfoque ejecutivo', 30, True, BLANCO)
s = prs.slides.add_slide(BLANK); header(s, 'Lo que se validó y qué significa para el negocio', 'PARTE 1 · EJECUTIVO')
y = 1.25
for tc in REL:
    c = C[tc]; n, d = NEGOCIO[tc]; box(s, 0.5, y, 12.3, 0.68, GRIS, RGBColor(0xD5, 0xDB, 0xE3)); semaforo(s, 0.7, y + 0.18, c['estado'])
    txt(s, 1.2, y + 0.06, 3.3, 0.5, f"{n}", 14, True, AZUL); txt(s, 4.4, y + 0.04, 7.2, 0.6, d, 12); txt(s, 11.7, y + 0.15, 1.1, 0.4, f"{c['prioridad']} · {'OK' if c['estado']=='PASSED' else 'FALLA'}", 12, True, VERDE if c['estado'] == 'PASSED' else ROJO)
    y += 0.76
s = prs.slides.add_slide(BLANK); header(s, 'Lo que encontró la exploración y ya se corrigió', 'PARTE 1 · EJECUTIVO')
HALL = [('FIND-01', 'Alta', 'Si se cortaba internet al emitir, la pantalla se bloqueaba sin avisar y la póliza emitida no se mostraba.', 'Corregido', VERDE),
        ('FIND-02', 'Media', 'Un intento de emisión rechazado por placa repetida alteraba la placa de la cotización.', 'Corregido', VERDE),
        ('FIND-03', 'Media', 'Los planes no podían elegirse con el teclado: un corredor sin mouse no podía cotizar.', 'Corregido', VERDE),
        ('FIND-06', 'Media', 'No había límite de intentos de login: ahora se bloquea 60 s tras 5 fallos (valor a confirmar con el PO).', 'Corregido', VERDE),
        ('FIND-07', 'Media', 'El botón técnico para borrar todos los datos ahora solo existe en modo de pruebas.', 'Corregido', VERDE),
        ('FIND-04/05', 'Baja', 'Enter no avanzaba, las pantallas angostas desbordaban, y la edad "0035" y nombres con caracteres de control se aceptaban.', 'Corregido', VERDE)]
y = 1.3
for fid, sev, desc, est, col in HALL:
    box(s, 0.5, y, 12.3, 0.78, GRIS, RGBColor(0xD5, 0xDB, 0xE3)); txt(s, 0.65, y + 0.12, 1.5, 0.5, fid, 14, True, AZUL); txt(s, 2.1, y + 0.12, 1.1, 0.5, sev, 13, True, ROJO if sev == 'Alta' else AMBAR)
    txt(s, 3.2, y + 0.08, 7.5, 0.7, desc, 13); txt(s, 10.9, y + 0.12, 1.8, 0.5, est, 14, True, col); y += 0.88
s = prs.slides.add_slide(BLANK); header(s, 'Riesgo residual y próximos pasos', 'PARTE 1 · EJECUTIVO')
txt(s, 0.6, 1.3, 6, 0.5, 'Qué sigue pendiente', 18, True, AZUL)
txt(s, 0.6, 1.9, 6, 4.8, ['• Confirmar con el PO las tarjetas de prueba (aprobadas/rechazadas): hoy son un supuesto.', '• Confirmar si 18 y 70 años son edades válidas: hoy se rechazan.', '• Confirmar formato del campo "Número" del contratante.', '• Confirmar la política de bloqueo de login (hoy: 5 intentos, 60 s) y los formatos de edad y nombre.', '• Con más de un corredor, repetir las pruebas de acceso entre cuentas.'], 14)
box(s, 7.0, 1.3, 5.8, 4.8, RGBColor(0xFF, 0xF8, 0xE5), AMBAR)
txt(s, 7.2, 1.4, 5.4, 0.5, 'Mensaje para el Product Owner', 16, True, AMBAR)
txt(s, 7.2, 2.0, 5.4, 4.0, [f"Ejecutamos {R['total']} casos: {R['passed']} aprobados y ninguno fallido, incluidos los {R['porPrioridad']['P1']['t']} críticos (P1) de pago, placa duplicada y corte de red.", 'Las pruebas exploratorias hallaron 7 hallazgos (3 defectos, 2 riesgos de seguridad y 2 de usabilidad/validación); todos corregidos y verificados.', 'Recomendamos GO para el sistema de pruebas, sujeto a confirmar los tres supuestos pendientes.', 'El resultado refleja coherencia con los requerimientos escritos; no sustituye una validación independiente.'], 14)

# PARTE 2
s = prs.slides.add_slide(BLANK); box(s, 0, 0, 13.333, 7.5, AZUL, shape=MSO_SHAPE.RECTANGLE)
txt(s, 0.8, 2.6, 11.5, 1, 'PARTE 2', 40, True, RGBColor(0xFF, 0xB3, 0xBF)); txt(s, 0.8, 3.5, 11.5, 1, 'Casos más relevantes · Explicación técnica', 30, True, BLANCO)
TEC = {
  'TC-063': ('POST /api/cotizaciones/:id/emitir', 'Tarjeta ****0002 (rechazada) → HTTP 402; cotización pasa a Rechazada, poliza=null, EMITIR sigue disponible.'),
  'TC-064': ('POST /api/cotizaciones/:id/emitir', 'Rechazo seguido de ****1111 → HTTP 200, estado Emitida, mismo ID de cotización, póliza POL-########.'),
  'TC-066': ('2 × POST /emitir en paralelo', 'Respuestas HTTP 200 y 409; solo 1 cotización con póliza. El servidor atiende de forma secuencial, el 2º ve estado Emitida.'),
  'TC-038': ('GET /api/cotizaciones/:id/validar-emision', 'HTTP 409 "La placa ya ha sido emitida"; la cotización permanece Cotizada. Comparación por placa normalizada (mayúsculas/trim).'),
  'TC-041': ('/emitir/:id con Atrás/Adelante', 'La página revalida con validar-emision (409 "ya fue emitida"); reenvío por API → 409; póliza sin cambios.'),
  'TC-059': ('DOM + API + storage', 'Número completo y CVV ausentes en pantalla final, Bandeja, respuestas JSON, localStorage/sessionStorage y cookies; campos vaciados tras enviar.'),
}
def slide_tec(tc):
    c = C[tc]; s = prs.slides.add_slide(BLANK); header(s, f"{tc} · {c['titulo']}", 'PARTE 2 · TÉCNICO')
    ep, det = TEC[tc]
    txt(s, 0.6, 1.2, 12, 0.4, 'Endpoint / componente', 12, True, AZUL); txt(s, 0.6, 1.55, 12, 0.5, ep, 16, True, font='Consolas')
    txt(s, 0.6, 2.2, 12, 0.4, 'Datos de entrada', 12, True, AZUL); txt(s, 0.6, 2.55, 12, 0.6, c['datos'], 13)
    txt(s, 0.6, 3.2, 12, 0.4, 'Resultado obtenido (extracto de evidencia)', 12, True, AZUL)
    box(s, 0.6, 3.6, 12.1, 1.4, RGBColor(0x1C, 0x27, 0x33), shape=MSO_SHAPE.RECTANGLE); txt(s, 0.8, 3.7, 11.7, 1.3, c['obtenido'][:330], 12, False, RGBColor(0xC8, 0xF7, 0xC5), font='Consolas')
    txt(s, 0.6, 5.2, 12, 0.5, det, 13)
    txt(s, 0.6, 6.4, 8, 0.4, f"Estado: {c['estado']} · Prioridad {c['prioridad']} · {c['ms']} ms", 12, True, VERDE if c['estado'] == 'PASSED' else ROJO)
    txt(s, 0.6, 6.8, 12, 0.4, f"Evidencia: {c['evidencia']}", 11, False, RGBColor(0x55, 0x65, 0x75), font='Consolas')
for tc in ['TC-063', 'TC-064', 'TC-066', 'TC-038', 'TC-041', 'TC-059']: slide_tec(tc)

s = prs.slides.add_slide(BLANK); header(s, 'Defectos de la exploración: causa y corrección', 'PARTE 2 · TÉCNICO')
FIX = [('FIND-01', 'static/app.js · api() sin try/catch', 'fetch rechazaba (TypeError) con el botón ya deshabilitado → pantalla muerta; si el POST llegó, el corredor no veía la póliza.', 'api() devuelve {status:0, error} ; emitir.html consulta GET /cotizaciones/:id y, si está Emitida, muestra la póliza. Reverificado: TC-073, TC-074.'),
       ('FIND-02', 'server.js · POST /emitir', 'c.placa se asignaba y se guardaba (save) antes de evaluar RN-01 → un 409 dejaba la cotización modificada.', 'Se valida placaEmitidaPorOtra(placa) antes de asignar; el 409 no persiste nada. Reverificado: TC-071 (placa AAA111 intacta).'),
       ('FIND-03', 'cotizar.html · tarjetas de plan', 'tabindex=0 sin manejador de teclado: Enter/Espacio no seleccionaban.', 'keydown Enter/Espacio + role="radio", aria-checked y radiogroup. Reverificado: TC-072.')]
y = 1.25
for fid, donde, causa, fix in FIX:
    box(s, 0.5, y, 12.3, 1.7, GRIS, RGBColor(0xD5, 0xDB, 0xE3)); txt(s, 0.65, y + 0.05, 2, 0.4, fid, 15, True, AZUL); txt(s, 2.4, y + 0.07, 10.2, 0.4, donde, 12, True, font='Consolas')
    txt(s, 0.65, y + 0.5, 12, 0.55, 'Causa: ' + causa, 12); txt(s, 0.65, y + 1.05, 12, 0.6, 'Corrección: ' + fix, 12, False, VERDE); y += 1.85
s = prs.slides.add_slide(BLANK); header(s, 'Seguridad: bloqueo de login y endpoint de reinicio', 'PARTE 2 · TÉCNICO')
FIX2 = [('FIND-06', 'server.js · POST /api/login', 'Sin límite: 60 intentos fallidos en 75 ms (fuerza bruta posible).', 'Contador por usuario (exista o no): 5 fallos consecutivos → HTTP 429 + Retry-After durante 60 s, incluso con clave correcta; un acceso exitoso reinicia el contador. Configurable: LOGIN_MAX_FAILS, LOGIN_LOCK_SECONDS. Reverificado: TC-075, TC-076 (bloqueo y desbloqueo a los 2 s), TC-078 (pantalla).'),
        ('FIND-07', 'server.js · POST /api/test/reset', 'Cualquier sesión podía borrar todas las cotizaciones.', 'El endpoint solo se registra con TEST_MODE=1; sin esa variable responde 404 y los datos no cambian. Reverificado: TC-077 (instancia aparte sin TEST_MODE).')]
y = 1.3
for fid, donde, causa, fix in FIX2:
    box(s, 0.5, y, 12.3, 2.5, GRIS, RGBColor(0xD5, 0xDB, 0xE3)); txt(s, 0.65, y + 0.08, 2, 0.4, fid, 15, True, AZUL); txt(s, 2.4, y + 0.1, 10.2, 0.4, donde, 12, True, font='Consolas')
    txt(s, 0.65, y + 0.6, 12, 0.6, 'Causa: ' + causa, 13); txt(s, 0.65, y + 1.2, 12, 1.2, 'Corrección: ' + fix, 13, False, VERDE); y += 2.75
txt(s, 0.6, 6.8, 12, 0.4, 'Límite conocido: el bloqueo es por usuario; no cubre un ataque que pruebe muchos usuarios distintos (requeriría control por IP).', 12, True, AMBAR)
# BVA y validaciones
s = prs.slides.add_slide(BLANK); header(s, 'Valores límite (BVA) y validaciones', 'PARTE 2 · TÉCNICO')
filas = [('Edad', '17 ✗ · 18 ✗ · 19 ✓ · 69 ✓ · 70 ✗ · 71 ✗', 'TC-044..049'), ('Cuotas', '0 ✓ · 1 ✓ · 10 ✓ · 11 ✗ (API) · listbox solo 0–10', 'TC-030..033'),
         ('Placa', '5 car. ✗ · 6 ✓ · 7 ✗ · "ABC-12" ✗', 'TC-018..020'), ('DNI', '7 ✗ · 8 ✓ · 9 ✗ · letra ✗', 'TC-021..023, 050'),
         ('Paginación', '9 → 1 pág. · 10 → 1 pág. · 11 → 2 pág. (10+1)', 'TC-012..014'), ('Tarjeta', '15 díg. ✗ · vencida ✗ · CVV de 2 díg. ✗', 'TC-060..062')]
y = 1.3
box(s, 0.5, y, 12.3, 0.45, AZUL, shape=MSO_SHAPE.RECTANGLE); txt(s, 0.6, y + 0.05, 2, 0.4, 'Regla', 13, True, BLANCO); txt(s, 3.0, y + 0.05, 6, 0.4, 'Valores probados (✓ acepta · ✗ rechaza)', 13, True, BLANCO); txt(s, 10.3, y + 0.05, 2.4, 0.4, 'Casos', 13, True, BLANCO); y += 0.55
for a, b, c_ in filas:
    box(s, 0.5, y, 12.3, 0.62, GRIS, shape=MSO_SHAPE.RECTANGLE); txt(s, 0.6, y + 0.1, 2.3, 0.4, a, 14, True, AZUL); txt(s, 3.0, y + 0.1, 7.2, 0.4, b, 14); txt(s, 10.3, y + 0.1, 2.4, 0.4, c_, 12, False, font='Consolas'); y += 0.7
txt(s, 0.6, y + 0.1, 12, 0.5, 'Todos los valores se comportaron según lo esperado. Edad 18 y 70 dependen del supuesto S-02.', 13, True, VERDE)

# PARTE 3 · Automatización con Playwright
s = prs.slides.add_slide(BLANK); box(s, 0, 0, 13.333, 7.5, AZUL, shape=MSO_SHAPE.RECTANGLE)
txt(s, 0.8, 2.6, 11.5, 1, 'PARTE 3', 40, True, ROSA); txt(s, 0.8, 3.5, 11.5, 1, 'Automatización de los casos críticos con Playwright', 30, True, BLANCO)

s = prs.slides.add_slide(BLANK); header(s, 'Enfoque de la automatización', 'PARTE 3 · PLAYWRIGHT')
FLUJO = [('Matriz de casos + riesgo', 'Agente analista'), ('Lista de 10 casos', 'Críticos, sin repetir'), ('Aprobación humana', 'Por chat, 10 dic'), ('Suite automatizada', 'Agente automatizador'), ('Reporte HTML/JSON', 'Para negocio')]
x = 0.5
for i, (n, d_) in enumerate(FLUJO):
    col = RGBColor(0xE8, 0xF5, 0xEC) if i == 2 else GRIS
    box(s, x, 1.3, 2.3, 1.2, col, VERDE if i == 2 else BORDE); txt(s, x + 0.05, 1.38, 2.2, 0.5, n, 13, True, VERDE if i == 2 else AZUL, PP_ALIGN.CENTER); txt(s, x + 0.05, 1.95, 2.2, 0.5, d_, 11, False, TEXTO, PP_ALIGN.CENTER); x += 2.5
txt(s, 0.6, 2.8, 6, 0.4, 'Tecnología', 17, True, AZUL)
bullets(s, 0.6, 3.3, 6.0, 3.6, ['Playwright: navegador (Chromium) para los casos WEB y cliente HTTP para los casos API.', 'Cucumber con Gherkin en español: cada escenario se lee como lenguaje de negocio.', 'TypeScript con Page Objects (Login, Dashboard, Cotizar, Emitir, Bandeja).'], 13)
txt(s, 7.0, 2.8, 6, 0.4, 'Decisiones de diseño', 17, True, AZUL)
bullets(s, 7.0, 3.3, 5.8, 3.6, ['Un caso por medio de pago (contado y tarjeta) y una pareja WEB + API por flujo.', 'Placa única por ejecución: los casos se repiten sin reiniciar datos.', 'Credenciales y tarjeta solo por variables de entorno; la traza se pausa al escribir la tarjeta.', 'Ejecución en serie y sin reintentos automáticos: un fallo nunca se oculta.'], 13)

s = prs.slides.add_slide(BLANK); header(s, 'Casos priorizados y automatizados', 'PARTE 3 · PLAYWRIGHT')
tabla(s, 1.2, ['Orden', 'ID', 'Flujo', 'Pago', 'Capa', 'I×P'], [0.9, 3.6, 3.4, 1.6, 1.4, 1.4], [
    ('1', 'CP-01-WEB-TARJETA', 'Emitir póliza', 'Tarjeta', 'WEB', '20'), ('2', 'CP-01-API-TARJETA', 'Emitir póliza', 'Tarjeta', 'API', '20'),
    ('3', 'CP-02-WEB-CONTADO', 'Emitir póliza', 'Contado', 'WEB', '15'), ('4', 'CP-02-API-CONTADO', 'Emitir póliza', 'Contado', 'API', '15'),
    ('5', 'CP-03-WEB-CONTADO', 'Cotizar', 'Contado', 'WEB', '15'), ('6', 'CP-03-WEB-TARJETA', 'Cotizar', 'Tarjeta', 'WEB', '15'),
    ('7', 'CP-03-API-CONTADO', 'Cotizar', 'Contado', 'API', '15'), ('8', 'CP-03-API-TARJETA', 'Cotizar', 'Tarjeta', 'API', '15'),
    ('9', 'CP-04-WEB', 'Consultar bandeja', 'No aplica', 'WEB', '12'), ('10', 'CP-04-API', 'Consultar bandeja', 'No aplica', 'API', '12')], size=12, alto=0.38)
txt(s, 0.6, 6.3, 12.2, 0.9, 'Se eligieron los flujos que cierran la venta (emitir, cotizar y consultar). El login es precondición, no un caso. Cada escenario enlaza sus TC de origen de la matriz.', 13)

s = prs.slides.add_slide(BLANK); header(s, 'Resultados de la ejecución con Playwright', 'PARTE 3 · PLAYWRIGHT')
card(s, 0.6, 1.3, 2.9, 1.6, 10, 'Escenarios automatizados', AZUL)
card(s, 3.7, 1.3, 2.9, 1.6, '10 / 10', 'Aprobados', VERDE)
card(s, 6.8, 1.3, 2.9, 1.6, 3, 'Ejecuciones seguidas sin fallos', VERDE)
card(s, 9.9, 1.3, 2.9, 1.6, '~5.5 s', 'Tiempo de la suite completa', AZUL)
tabla(s, 3.3, ['Capa', 'Escenarios', 'Resultado', 'Tiempo aprox.', 'Qué valida'], [1.5, 1.7, 1.8, 2.0, 5.3], [
    ('WEB (navegador)', '5', '5 aprobados', '~1 s por escenario', 'Flujo real del corredor: pantallas, precarga, estados y bandeja'),
    ('API (endpoints)', '5', '5 aprobados', '< 0.1 s por escenario', 'Contratos de cotización, emisión y listado; sin datos de tarjeta en respuestas')], size=12, alto=0.6)
txt(s, 0.6, 5.2, 12.2, 1.6, ['Fecha: 10 dic 2026 · entorno local · Chromium. Reporte para negocio: reports/cucumber.html (se genera al correr la suite).', 'Cobertura: emisión con tarjeta y al contado, cotización con ambos medios de pago y consulta en la bandeja, en WEB y API.', 'Alcance: 10 casos críticos, no los 81. Los 81 se ejecutaron con los scripts y el navegador integrado (Parte 1 y 2).'], 13)

s = prs.slides.add_slide(BLANK); header(s, 'Así se lee un caso automatizado (Gherkin)', 'PARTE 3 · PLAYWRIGHT')
txt(s, 0.6, 1.15, 12, 0.4, 'CP-01-WEB-TARJETA · Emitir póliza con tarjeta (TC de origen: TC-058, 055, 043, 052, 037)', 14, True, AZUL)
box(s, 0.6, 1.7, 12.1, 4.5, RGBColor(0x1C, 0x27, 0x33), shape=MSO_SHAPE.RECTANGLE)
GH = ['Escenario: CP-01 Emitir póliza con tarjeta (Web)', '  Dado que el corredor inició sesión en el portal', '  Y que existe una cotización pendiente de emisión con pago en tarjeta en 4 cuotas', '  Cuando el corredor elige emitir esa cotización desde la bandeja de ventas', '  Y el corredor paga con una tarjeta válida de prueba y emite la póliza', '  Entonces el sistema confirma que la póliza fue emitida', '  Y se muestra un número de póliza', '  Y los datos de la tarjeta no quedan en pantalla', '  Cuando el corredor vuelve a la bandeja de ventas', '  Entonces la bandeja muestra la cotización como emitida con el mismo número de póliza y sin opción de emitir']
txt(s, 0.8, 1.8, 11.7, 4.3, GH, 13, False, RGBColor(0xC8, 0xF7, 0xC5), font='Consolas')
txt(s, 0.6, 6.4, 12.2, 0.8, 'Una persona de negocio puede leer y validar el escenario sin saber programar; el detalle técnico vive en los step definitions.', 13, True, VERDE)

# Conclusiones y recomendaciones
s = prs.slides.add_slide(BLANK); header(s, 'Conclusiones y recomendaciones')
txt(s, 0.6, 1.2, 6, 0.4, 'Conclusiones', 18, True, AZUL)
bullets(s, 0.6, 1.7, 6.0, 5.0, [f"{R['passed']} de {R['total']} casos aprobados; 19 de 19 críticos (P1) en verde.", 'La exploración encontró lo que los casos formales no vieron: 7 hallazgos, ya corregidos y reverificados.', 'La auditoría de las HU eliminó ambigüedades antes de probar y dio origen a los supuestos S-01 y S-02.', 'La priorización por riesgo concentró el 80 % del esfuerzo donde un fallo cuesta más.', 'Los 10 casos críticos quedaron automatizados con Playwright: 10 de 10 aprobados en 3 ejecuciones seguidas.', 'Human in the loop: la IA aceleró el trabajo y las decisiones de negocio las tomó una persona.', 'Dictamen: GO condicionado, solo para el sistema de pruebas.'], 13)
txt(s, 7.0, 1.2, 6, 0.4, 'Recomendaciones', 18, True, AZUL)
bullets(s, 7.0, 1.7, 5.8, 3.4, ['Que el PO confirme las tarjetas aprobadas/rechazadas (S-01) y la regla de edad 18 y 70 (S-02).', 'Confirmar formatos de edad y nombre y la política de bloqueo de login (5 intentos, 60 s).', 'Repetir las pruebas de acceso con más de un corredor (IDOR y concurrencia).', 'Agregar límite de intentos por IP y probar con una pasarela de pago real.', 'Integrar la suite Playwright a un pipeline y sumar monitoreo sintético (MON-01, MON-02), hoy pendientes de aprobación.'], 13)
box(s, 7.0, 5.2, 5.8, 1.5, RGBColor(0xFF, 0xF8, 0xE5), AMBAR)
txt(s, 7.15, 5.25, 5.5, 1.4, 'Limitación: el sistema se construyó desde los mismos requerimientos que originaron los casos. El 100 % demuestra coherencia con el requerimiento, no ausencia de defectos en un sistema independiente.', 12, True, AMBAR)

# Cierre
s = prs.slides.add_slide(BLANK); header(s, 'Entregables y trazabilidad')
txt(s, 0.6, 1.4, 12, 4.5, ['• Reporte detallado: resultados_qa/reporte_ejecucion_casos.md', '• Evidencias por caso: resultados_qa/evidencias/TC-001 … TC-081 (HTTP/DOM, datos sensibles enmascarados)', '• Datos consolidados: resultados_qa/resultados.json', '• Casos de API reproducibles: pruebas/casos-api.js (node casos-api.js)', '• Sesiones exploratorias SBTM: resultados_qa/exploratorias/', '• Automatización Playwright + Cucumber: automatizacion/ (casos aprobados en priorizacion/casos-priorizados.md)', '• Diseño de pruebas y riesgos: 03-auditoria-fase1.md y 04-diseno-pruebas-fases-2-a-4.md', '', 'Limitaciones: sin capturas de imagen; exploratorias ejecutadas con simulación de red (no modo offline real); IDOR entre corredores no verificable con un solo corredor.'], 16)

prs.save(os.path.join(OUT, 'presentacion_ejecutiva_qa.pptx'))
print('slides:', len(prs.slides))
