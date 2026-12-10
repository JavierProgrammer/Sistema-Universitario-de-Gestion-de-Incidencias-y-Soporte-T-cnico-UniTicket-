import { Category, TicketPriority } from '@/lib/types';

export interface ClassificationSuggestion {
  category: Category;
  priority: TicketPriority;
  matchedKeywords: string[];
  quickTip: string;
  priorityReason: string;
  confidence: 'ALTA' | 'MEDIA';
}

interface CategoryRule {
  key: 'RED' | 'HARDWARE' | 'PERIFERICOS' | 'TELEFONIA' | 'SOFTWARE' | 'ACCESOS';
  categoryMatchers: string[];
  keywords: { term: string; weight: number }[];
  defaultPriority: TicketPriority;
  quickTip: string;
}

/**
 * Normaliza texto en español: minúsculas y sin acentos/tildes para tolerar escritura rápida.
 */
function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const CATEGORY_RULES: CategoryRule[] = [
  {
    key: 'RED',
    categoryMatchers: ['red', 'wi-fi', 'wifi', 'punto de acceso', 'conectividad'],
    keywords: [
      { term: 'no hay internet', weight: 4 },
      { term: 'sin internet', weight: 4 },
      { term: 'sin conexion', weight: 4 },
      { term: 'no tengo internet', weight: 4 },
      { term: 'se fue el internet', weight: 4 },
      { term: 'se cayo la red', weight: 4 },
      { term: 'sin senal', weight: 3 },
      { term: 'punto de acceso', weight: 4 },
      { term: 'access point', weight: 4 },
      { term: 'repetidor', weight: 4 },
      { term: 'plato', weight: 3 },
      { term: 'wifi', weight: 3 },
      { term: 'wi-fi', weight: 3 },
      { term: 'internet', weight: 3 },
      { term: 'cable de red', weight: 3 },
      { term: 'ethernet', weight: 3 },
      { term: 'antena', weight: 3 },
      { term: 'router', weight: 3 },
      { term: 'switch', weight: 3 },
      { term: 'vpn', weight: 3 },
      { term: 'red lenta', weight: 3 },
      { term: 'red', weight: 1.5 },
    ],
    defaultPriority: 'ALTA',
    quickTip:
      'Verifica si el cable de red está firme detrás de la PC o si el Wi-Fi del equipo está activado. Si varios equipos del área están sin señal, menciónalo para revisar el punto de acceso.',
  },
  {
    key: 'HARDWARE',
    categoryMatchers: ['computadora', 'monitor', 'hardware', 'estacion'],
    keywords: [
      { term: 'monitor no prende', weight: 4 },
      { term: 'no prende el monitor', weight: 4 },
      { term: 'monitor no enciende', weight: 4 },
      { term: 'no enciende el monitor', weight: 4 },
      { term: 'pantalla negra', weight: 4 },
      { term: 'sin imagen', weight: 4 },
      { term: 'no da imagen', weight: 4 },
      { term: 'no da video', weight: 4 },
      { term: 'pantalla azul', weight: 4 },
      { term: 'no prende', weight: 3 },
      { term: 'no enciende', weight: 3 },
      { term: 'no arranca', weight: 3 },
      { term: 'se apaga sola', weight: 3 },
      { term: 'se reinicia', weight: 3 },
      { term: 'monitor', weight: 3 },
      { term: 'pantalla', weight: 2.5 },
      { term: 'computadora', weight: 2 },
      { term: 'maquina', weight: 2 },
      { term: 'cpu', weight: 2.5 },
      { term: 'torre', weight: 2 },
      { term: 'laptop', weight: 2.5 },
      { term: 'portatil', weight: 2.5 },
      { term: 'muy lenta', weight: 2 },
      { term: 'lenta', weight: 1.5 },
      { term: 'congelada', weight: 2 },
      { term: 'fuente de poder', weight: 3 },
    ],
    defaultPriority: 'ALTA',
    quickTip:
      'Comprueba que el cable de energía del monitor y del equipo estén bien enchufados al tomacorriente/regulador y si alguna luz indicadora enciende.',
  },
  {
    key: 'PERIFERICOS',
    categoryMatchers: ['periferico', 'impresora', 'etiquetadora'],
    keywords: [
      { term: 'mouse', weight: 4 },
      { term: 'raton', weight: 4 },
      { term: 'clic izquierdo', weight: 3 },
      { term: 'clic derecho', weight: 3 },
      { term: 'teclado', weight: 4 },
      { term: 'teclas', weight: 3 },
      { term: 'impresora', weight: 4 },
      { term: 'no imprime', weight: 4 },
      { term: 'imprimir', weight: 2.5 },
      { term: 'toner', weight: 4 },
      { term: 'tinta', weight: 3 },
      { term: 'papel atascado', weight: 4 },
      { term: 'atasco', weight: 3 },
      { term: 'etiquetadora', weight: 4 },
      { term: 'brazalete', weight: 4 },
      { term: 'etiquetas', weight: 3 },
      { term: 'escaner', weight: 4 },
      { term: 'scanner', weight: 4 },
      { term: 'lector de codigo', weight: 4 },
      { term: 'codigo de barras', weight: 3 },
      { term: 'cable usb', weight: 3 },
      { term: 'periferico', weight: 3 },
    ],
    defaultPriority: 'MEDIA',
    quickTip:
      'Para mouse o teclado, prueba conectarlo en otro puerto USB trasero. Para impresoras o etiquetadoras, revisa si tiene papel/rollo y si parpadea una luz de atasco o tóner.',
  },
  {
    key: 'TELEFONIA',
    categoryMatchers: ['telefonia', 'telefono', 'extension'],
    keywords: [
      { term: 'sin tono', weight: 4 },
      { term: 'no da tono', weight: 4 },
      { term: 'no entran llamadas', weight: 4 },
      { term: 'no salen llamadas', weight: 4 },
      { term: 'telefono', weight: 4 },
      { term: 'telefonia', weight: 4 },
      { term: 'extension', weight: 3.5 },
      { term: 'anexo', weight: 3.5 },
      { term: 'auricular', weight: 3.5 },
      { term: 'llamadas', weight: 2.5 },
      { term: 'linea telefonica', weight: 4 },
      { term: 'intercomunicador', weight: 3.5 },
    ],
    defaultPriority: 'ALTA',
    quickTip:
      'Revisa que el cable del auricular y el cable trasero de la línea estén firmes. Incluye el número de extensión en la descripción para acelerar la revisión.',
  },
  {
    key: 'SOFTWARE',
    categoryMatchers: ['software', 'sistema operativo', 'windows', 'his'],
    keywords: [
      { term: 'activar windows', weight: 5 },
      { term: 'activacion de windows', weight: 5 },
      { term: 'windows sin activar', weight: 5 },
      { term: 'licencia de windows', weight: 5 },
      { term: 'windows', weight: 3.5 },
      { term: 'licencia', weight: 3 },
      { term: 'office', weight: 3.5 },
      { term: 'word', weight: 3 },
      { term: 'excel', weight: 3 },
      { term: 'powerpoint', weight: 3 },
      { term: 'outlook', weight: 3 },
      { term: 'historia clinica', weight: 4 },
      { term: 'his', weight: 3 },
      { term: 'hce', weight: 3.5 },
      { term: 'pacs', weight: 4 },
      { term: 'visor', weight: 3 },
      { term: 'programa', weight: 2.5 },
      { term: 'software', weight: 3 },
      { term: 'aplicacion', weight: 2.5 },
      { term: 'antivirus', weight: 3 },
      { term: 'actualizacion', weight: 2.5 },
      { term: 'no abre', weight: 2 },
    ],
    defaultPriority: 'MEDIA',
    quickTip:
      'Si aparece un aviso de activación de Windows o un mensaje de error en un programa, escribe el texto exacto o código mostrado para llevar la herramienta correcta desde Sótano 1.',
  },
  {
    key: 'ACCESOS',
    categoryMatchers: ['cuenta', 'acceso'],
    keywords: [
      { term: 'olvide mi clave', weight: 4 },
      { term: 'olvide mi contrasena', weight: 4 },
      { term: 'usuario bloqueado', weight: 4 },
      { term: 'cuenta bloqueada', weight: 4 },
      { term: 'restablecer', weight: 3.5 },
      { term: 'contrasena', weight: 4 },
      { term: 'password', weight: 4 },
      { term: 'clave', weight: 3 },
      { term: 'credenciales', weight: 3.5 },
      { term: 'permisos', weight: 3.5 },
      { term: 'permiso', weight: 3 },
      { term: 'no puedo ingresar', weight: 3.5 },
      { term: 'no puedo entrar', weight: 3 },
      { term: 'correo institucional', weight: 3.5 },
      { term: 'correo', weight: 2.5 },
      { term: 'acceso', weight: 2.5 },
    ],
    defaultPriority: 'MEDIA',
    quickTip:
      'Verifica que la tecla Bloq Mayús (Caps Lock) no esté activada e indica el nombre de usuario o correo institucional con el que intentas iniciar sesión.',
  },
];

const CRITICAL_SIGNALS = [
  'urgencias',
  'urgencia',
  'uci',
  'cuidados intensivos',
  'quirofano',
  'emergencia',
  'todo el piso',
  'toda el area',
  'ninguna maquina',
  'caida general',
  'sin red en todo',
  'no podemos atender',
  'critico',
  'urgente',
];

const LOW_SIGNALS = ['mouse', 'raton', 'teclado', 'activar windows', 'activacion de windows', 'consulta', 'mejora'];

function findCategoryForRule(rule: CategoryRule, categories: Category[]): Category | undefined {
  return categories.find((cat) => {
    const normalizedName = normalizeText(cat.name);
    return rule.categoryMatchers.some((m) => normalizedName.includes(m));
  });
}

/**
 * Clasificador local en tiempo real basado en reglas ponderadas y palabras clave.
 * Funciona 100% offline en < 5ms.
 */
export function classifyTicketInput(
  title: string,
  description: string,
  categories: Category[]
): ClassificationSuggestion | null {
  const combinedRaw = `${title} ${description}`.trim();
  if (combinedRaw.length < 4 || categories.length === 0) {
    return null;
  }

  const normalized = normalizeText(combinedRaw);

  let bestRule: CategoryRule | null = null;
  let bestScore = 0;
  let bestMatches: string[] = [];

  for (const rule of CATEGORY_RULES) {
    let score = 0;
    const matches: string[] = [];

    for (const kw of rule.keywords) {
      // Para términos cortos (ej: "his", "red", "ap", "cpu"), exigir límites de palabra para evitar falsos positivos
      const isShortTerm = kw.term.length <= 3;
      const found = isShortTerm
        ? new RegExp(`(^|[^a-z0-9])${kw.term}([^a-z0-9]|$)`).test(normalized)
        : normalized.includes(kw.term);

      if (found) {
        score += kw.weight;
        if (!matches.includes(kw.term)) {
          matches.push(kw.term);
        }
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
      bestMatches = matches;
    }
  }

  if (!bestRule || bestScore < 2) {
    return null;
  }

  const matchedCategory = findCategoryForRule(bestRule, categories);
  if (!matchedCategory) {
    return null;
  }

  // Determinar prioridad sugerida según impacto clínico/operativo
  let suggestedPriority: TicketPriority = bestRule.defaultPriority;
  let priorityReason = 'Prioridad estándar sugerida según el tipo de falla';

  const criticalHit = CRITICAL_SIGNALS.find((sig) => normalized.includes(sig));
  const lowHit = LOW_SIGNALS.find((sig) => normalized.includes(sig));

  if (criticalHit) {
    suggestedPriority = 'CRITICA';
    priorityReason = `Impacto en área crítica o afectación masiva detectada ("${criticalHit}")`;
  } else if (lowHit && bestRule.defaultPriority !== 'ALTA') {
    suggestedPriority = 'BAJA';
    priorityReason = `Incidencia puntual de atención rutinaria ("${lowHit}")`;
  } else if (bestRule.defaultPriority === 'ALTA') {
    priorityReason = 'Falla que impide operar el equipo, la red o la telefonía del servicio';
  }

  return {
    category: matchedCategory,
    priority: suggestedPriority,
    matchedKeywords: bestMatches.slice(0, 4),
    quickTip: bestRule.quickTip,
    priorityReason,
    confidence: bestScore >= 4 ? 'ALTA' : 'MEDIA',
  };
}
