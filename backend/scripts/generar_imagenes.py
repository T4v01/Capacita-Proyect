"""Genera 13 ilustraciones SVG tematicas para los cursos (flat design, paleta morada)."""
import os

DESTINO = r"F:/TAVO/Capacita-final/frontend/public/cursos"
os.makedirs(DESTINO, exist_ok=True)

PLANTILLA = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 420">
  <defs>
    <linearGradient id="fondo" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#F1F2F6"/>
      <stop offset="100%" stop-color="#EEF0FE"/>
    </linearGradient>
    <linearGradient id="morado" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#4F46E5"/>
      <stop offset="100%" stop-color="#312E81"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="420" fill="url(#fondo)"/>
  <circle cx="1080" cy="60" r="140" fill="#4F46E5" opacity="0.08"/>
  <circle cx="110" cy="380" r="120" fill="#312E81" opacity="0.06"/>
  <circle cx="1050" cy="380" r="70" fill="#F59E0B" opacity="0.12"/>
  <g transform="translate(210,-40) scale(0.98)">\n  {cuerpo}\n  </g>
</svg>'''

# cada dibujo se compone de figuras planas centradas (~400,250)
DIBUJOS = {}

DIBUJOS["excel"] = '''
  <rect x="230" y="110" width="340" height="280" rx="16" fill="#ffffff" stroke="#E4E6EE" stroke-width="3"/>
  <rect x="230" y="110" width="340" height="56" rx="16" fill="url(#morado)"/>
  <rect x="230" y="150" width="340" height="16" fill="url(#morado)"/>
  <circle cx="262" cy="138" r="9" fill="#F59E0B"/><circle cx="290" cy="138" r="9" fill="#E4E6EE"/><circle cx="318" cy="138" r="9" fill="#E4E6EE"/>
  <rect x="258" y="196" width="46" height="150" rx="6" fill="#4F46E5"/>
  <rect x="322" y="236" width="46" height="110" rx="6" fill="#6366F1"/>
  <rect x="386" y="206" width="46" height="140" rx="6" fill="#312E81"/>
  <rect x="450" y="256" width="46" height="90" rx="6" fill="#F59E0B"/>
  <rect x="514" y="226" width="36" height="120" rx="6" fill="#E4E6EE"/>
  <polyline points="258,206 345,246 409,216 473,266 532,236" fill="none" stroke="#F59E0B" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
'''

DIBUJOS["python"] = '''
  <rect x="200" y="120" width="400" height="260" rx="18" fill="#17173A"/>
  <rect x="220" y="142" width="360" height="216" rx="10" fill="#2A2143"/>
  <circle cx="244" cy="162" r="7" fill="#DC2626"/><circle cx="268" cy="162" r="7" fill="#F59E0B"/><circle cx="292" cy="162" r="7" fill="#15803D"/>
  <rect x="240" y="196" width="150" height="14" rx="7" fill="#4F46E5"/>
  <rect x="240" y="226" width="220" height="14" rx="7" fill="#6366F1"/>
  <rect x="270" y="256" width="180" height="14" rx="7" fill="#E4E6EE" opacity="0.5"/>
  <rect x="240" y="286" width="120" height="14" rx="7" fill="#F59E0B"/>
  <rect x="240" y="316" width="200" height="14" rx="7" fill="#4F46E5"/>
  <circle cx="560" cy="300" r="52" fill="url(#morado)"/>
  <path d="M545 285 h30 v20 h-30 z M545 315 h30 v-10" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>
'''

DIBUJOS["ingles"] = '''
  <rect x="250" y="130" width="180" height="240" rx="10" fill="#4F46E5"/>
  <rect x="262" y="130" width="156" height="240" rx="8" fill="#ffffff" stroke="#E4E6EE" stroke-width="3"/>
  <rect x="280" y="160" width="120" height="12" rx="6" fill="#E4E6EE"/>
  <rect x="280" y="188" width="100" height="12" rx="6" fill="#E4E6EE"/>
  <rect x="280" y="216" width="120" height="12" rx="6" fill="#E4E6EE"/>
  <rect x="280" y="244" width="80" height="12" rx="6" fill="#F59E0B"/>
  <rect x="280" y="272" width="110" height="12" rx="6" fill="#E4E6EE"/>
  <rect x="280" y="300" width="95" height="12" rx="6" fill="#E4E6EE"/>
  <circle cx="520" cy="190" r="60" fill="url(#morado)"/>
  <path d="M495 205 q25 -35 50 0 q-25 35 -50 0 z" fill="#ffffff"/>
  <text x="508" y="213" font-family="Arial, sans-serif" font-size="30" font-weight="bold" fill="#4F46E5">A</text>
  <circle cx="560" cy="330" r="44" fill="#F59E0B" opacity="0.85"/>
  <path d="M540 345 h40 M540 330 h40 M540 315 h28" stroke="#ffffff" stroke-width="6" stroke-linecap="round"/>
'''

DIBUJOS["quechua"] = '''
  <rect x="220" y="130" width="360" height="240" rx="14" fill="url(#morado)"/>
  <g fill="#F59E0B">
    <rect x="248" y="158" width="34" height="34" rx="4"/>
    <rect x="298" y="158" width="34" height="34" rx="17"/>
    <rect x="348" y="158" width="34" height="34" rx="4"/>
    <rect x="398" y="158" width="34" height="34" rx="17"/>
    <rect x="448" y="158" width="34" height="34" rx="4"/>
  </g>
  <g fill="#ffffff" opacity="0.9">
    <path d="M248 236 l34 -34 l34 34 z"/>
    <path d="M348 236 l34 -34 l34 34 z"/>
    <path d="M448 236 l34 -34 l34 34 z"/>
  </g>
  <g fill="#E4E6EE">
    <rect x="248" y="270" width="234" height="14" rx="7"/>
    <rect x="248" y="298" width="180" height="14" rx="7"/>
    <rect x="248" y="326" width="234" height="14" rx="7"/>
  </g>
  <path d="M220 370 l80 -50 l60 30 l90 -60 l110 80 z" fill="#6366F1" opacity="0.55"/>
'''

DIBUJOS["liderazgo"] = '''
  <circle cx="400" cy="215" r="62" fill="url(#morado)"/>
  <circle cx="400" cy="196" r="20" fill="#ffffff"/>
  <path d="M362 262 q38 -44 76 0 q-38 22 -76 0 z" fill="#ffffff"/>
  <circle cx="270" cy="300" r="44" fill="#6366F1"/>
  <circle cx="270" cy="287" r="15" fill="#ffffff"/>
  <path d="M242 328 q28 -32 56 0 q-28 16 -56 0 z" fill="#ffffff"/>
  <circle cx="530" cy="300" r="44" fill="#6366F1"/>
  <circle cx="530" cy="287" r="15" fill="#ffffff"/>
  <path d="M502 328 q28 -32 56 0 q-28 16 -56 0 z" fill="#ffffff"/>
  <path d="M355 300 q45 -40 90 0 M296 285 q-15 8 -8 24 M504 285 q15 8 8 24" stroke="#E4E6EE" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="400" cy="128" r="16" fill="#F59E0B"/>
  <path d="M400 112 l4 9 l10 1 l-7 7 l2 10 l-9 -5 l-9 5 l2 -10 l-7 -7 l10 -1 z" fill="#ffffff"/>
'''

DIBUJOS["oratoria"] = '''
  <rect x="330" y="250" width="140" height="120" rx="8" fill="url(#morado)"/>
  <rect x="350" y="290" width="100" height="12" rx="6" fill="#ffffff" opacity="0.85"/>
  <circle cx="400" cy="196" r="34" fill="url(#morado)"/>
  <path d="M360 250 q40 -36 80 0 q-40 20 -80 0 z" fill="#6366F1"/>
  <rect x="492" y="150" width="16" height="90" rx="8" fill="#4F46E5" transform="rotate(35 500 195)"/>
  <circle cx="523" cy="150" r="18" fill="#312E81"/>
  <path d="M548 140 q26 30 12 66 M566 128 q40 44 18 96" stroke="#6366F1" stroke-width="7" fill="none" stroke-linecap="round"/>
  <circle cx="240" cy="330" r="26" fill="#6366F1"/>
  <circle cx="292" cy="318" r="20" fill="#E4E6EE"/>
  <circle cx="560" cy="330" r="26" fill="#6366F1"/>
  <circle cx="608" cy="316" r="20" fill="#E4E6EE"/>
'''

DIBUJOS["emprendimiento"] = '''
  <g transform="rotate(-45 400 250)">
    <path d="M400 120 q52 60 52 150 q0 60 -52 96 q-52 -36 -52 -96 q0 -90 52 -150 z" fill="url(#morado)"/>
    <circle cx="400" cy="205" r="22" fill="#F1F2F6"/>
    <path d="M348 300 l-34 40 l48 -8 z M452 300 l34 40 l-48 -8 z" fill="#6366F1"/>
    <path d="M400 366 q-16 34 0 64 q16 -30 0 -64 z" fill="#F59E0B"/>
  </g>
  <circle cx="250" cy="150" r="10" fill="#F59E0B"/>
  <circle cx="560" cy="120" r="14" fill="#6366F1" opacity="0.6"/>
  <circle cx="600" cy="380" r="10" fill="#F59E0B" opacity="0.7"/>
  <path d="M170 360 q22 -18 44 0 q-22 14 -44 0 z" fill="#4F46E5" opacity="0.4"/>
'''

DIBUJOS["contabilidad"] = '''
  <rect x="250" y="140" width="180" height="240" rx="18" fill="#ffffff" stroke="#E4E6EE" stroke-width="3"/>
  <rect x="270" y="162" width="140" height="56" rx="10" fill="url(#morado)"/>
  <g fill="#4F46E5">
    <rect x="270" y="238" width="42" height="34" rx="8"/><rect x="324" y="238" width="42" height="34" rx="8"/><rect x="378" y="238" width="32" height="34" rx="8"/>
    <rect x="270" y="284" width="42" height="34" rx="8"/><rect x="324" y="284" width="42" height="34" rx="8"/><rect x="378" y="284" width="32" height="34" rx="8"/>
    <rect x="270" y="330" width="88" height="34" rx="8"/><rect x="370" y="330" width="40" height="34" rx="8" fill="#F59E0B"/>
  </g>
  <circle cx="560" cy="240" r="52" fill="#F59E0B" opacity="0.9"/>
  <circle cx="560" cy="240" r="40" fill="#F59E0B"/>
  <text x="542" y="256" font-family="Arial, sans-serif" font-size="36" font-weight="bold" fill="#312E81">S/</text>
  <circle cx="545" cy="330" r="28" fill="#6366F1"/>
  <path d="M533 330 q12 -14 24 0 M527 322 h6 M557 322 h6" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round"/>
'''

DIBUJOS["auxilios"] = '''
  <rect x="250" y="150" width="300" height="210" rx="22" fill="url(#morado)"/>
  <rect x="370" y="128" width="60" height="30" rx="8" fill="#312E81"/>
  <rect x="385" y="196" width="30" height="118" rx="8" fill="#ffffff"/>
  <rect x="341" y="240" width="118" height="30" rx="8" fill="#ffffff"/>
  <circle cx="620" cy="190" r="52" fill="#15803D" opacity="0.85"/>
  <path d="M608 168 v44 M586 190 h44" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>
  <circle cx="215" cy="300" r="24" fill="#ffffff"/>
  <path d="M203 296 q12 -14 24 0 q-2 14 -12 20 q-10 -6 -12 -20 z" fill="#DC2626"/>
  <path d="M540 330 q20 -16 40 0 q-4 28 -20 40 q-16 -12 -20 -40 z" fill="#DC2626" opacity="0.9"/>
'''

DIBUJOS["nutricion"] = '''
  <circle cx="400" cy="250" r="120" fill="#ffffff" stroke="#E4E6EE" stroke-width="6"/>
  <circle cx="400" cy="250" r="94" fill="#EEF0FE"/>
  <circle cx="358" cy="230" r="34" fill="#15803D" opacity="0.85"/>
  <path d="M358 196 q14 -16 22 -4" stroke="#312E81" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="452" cy="244" r="30" fill="#F59E0B" opacity="0.9"/>
  <path d="M452 214 q10 -18 24 -12" stroke="#4F46E5" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M398 300 q-26 -22 8 -44 q26 -14 44 10 q14 22 -14 38 q-20 12 -38 -4 z" fill="#DC2626" opacity="0.85"/>
  <circle cx="580" cy="160" r="44" fill="url(#morado)"/>
  <path d="M562 158 a18 18 0 1 1 36 0 a18 22 0 1 1 -36 0 z" fill="#ffffff"/>
  <path d="M580 140 q4 -12 14 -14" stroke="#F59E0B" stroke-width="6" fill="none" stroke-linecap="round"/>
'''

DIBUJOS["fotografia"] = '''
  <rect x="270" y="180" width="260" height="170" rx="20" fill="url(#morado)"/>
  <rect x="340" y="152" width="120" height="40" rx="12" fill="#312E81"/>
  <circle cx="400" cy="265" r="58" fill="#ffffff"/>
  <circle cx="400" cy="265" r="42" fill="#EEF0FE"/>
  <circle cx="400" cy="265" r="26" fill="#4F46E5"/>
  <circle cx="386" cy="251" r="8" fill="#ffffff" opacity="0.8"/>
  <rect x="540" y="230" width="18" height="60" rx="9" fill="#4F46E5"/>
  <rect x="531" y="222" width="36" height="14" rx="7" fill="#312E81"/>
  <circle cx="240" cy="200" r="16" fill="#F59E0B"/>
  <rect x="180" y="300" width="120" height="14" rx="7" fill="#E4E6EE"/>
  <path d="M150 400 q60 -70 130 -50 l-8 22 q-60 -14 -110 34 z" fill="#6366F1" opacity="0.5"/>
  <rect x="470" y="310" width="150" height="14" rx="7" fill="#E4E6EE"/>
'''

DIBUJOS["tejido"] = '''
  <rect x="240" y="140" width="18" height="240" rx="9" fill="#312E81"/>
  <rect x="542" y="140" width="18" height="240" rx="9" fill="#312E81"/>
  <rect x="250" y="120" width="300" height="16" rx="8" fill="#4F46E5"/>
  <g>
    <rect x="258" y="150" width="286" height="30" fill="#4F46E5"/>
    <rect x="258" y="180" width="286" height="30" fill="#F59E0B"/>
    <rect x="258" y="210" width="286" height="30" fill="#6366F1"/>
    <rect x="258" y="240" width="286" height="30" fill="#15803D" opacity="0.75"/>
    <rect x="258" y="270" width="286" height="30" fill="#DC2626" opacity="0.75"/>
    <rect x="258" y="300" width="286" height="30" fill="#312E81"/>
  </g>
  <g fill="#ffffff" opacity="0.85">
    <path d="M280 186 l26 -26 l26 26 z M332 186 l26 -26 l26 26 z"/>
    <rect x="290" y="316" width="14" height="26" rx="4"/>
    <rect x="330" y="316" width="14" height="26" rx="4"/>
    <rect x="370" y="316" width="14" height="26" rx="4"/>
    <rect x="410" y="316" width="14" height="26" rx="4"/>
    <rect x="450" y="316" width="14" height="26" rx="4"/>
    <circle cx="300" cy="195" r="7"/><circle cx="352" cy="195" r="7"/>
    <circle cx="430" cy="195" r="7"/><circle cx="482" cy="195" r="7"/>
  </g>
  <path d="M580 170 q50 60 -8 130" stroke="#F59E0B" stroke-width="8" fill="none" stroke-linecap="round"/>
  <circle cx="592" cy="322" r="18" fill="#F59E0B"/>
'''

DIBUJOS["matriculas"] = '''
  <rect x="300" y="270" width="200" height="110" rx="10" fill="url(#morado)"/>
  <rect x="316" y="300" width="168" height="10" rx="5" fill="#ffffff" opacity="0.6"/>
  <rect x="316" y="322" width="120" height="10" rx="5" fill="#ffffff" opacity="0.6"/>
  <path d="M320 210 l80 -40 l80 40 l-80 40 z" fill="#4F46E5"/>
  <path d="M356 232 v34 q44 22 88 0 v-34" fill="#6366F1"/>
  <circle cx="540" cy="180" r="48" fill="#F59E0B" opacity="0.92"/>
  <path d="M520 180 l14 14 l26 -30" stroke="#ffffff" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <circle cx="220" cy="250" r="20" fill="#6366F1" opacity="0.5"/>
  <circle cx="180" cy="180" r="12" fill="#F59E0B" opacity="0.6"/>
'''

for slug, cuerpo in DIBUJOS.items():
    contenido = PLANTILLA.replace("{cuerpo}", cuerpo)
    ruta = os.path.join(DESTINO, f"{slug}.svg")
    with open(ruta, "w", encoding="utf-8") as f:
        f.write(contenido)
    print(f"{slug}.svg OK")

print(f"total: {len(DIBUJOS)} imagenes")
