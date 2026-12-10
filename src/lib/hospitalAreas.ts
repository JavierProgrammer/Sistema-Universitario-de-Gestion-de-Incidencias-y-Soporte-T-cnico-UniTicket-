// Areas del hospital donde el personal usa equipos informaticos
export const HOSPITAL_AREAS = [
  'Urgencias y Triaje',
  'UCI / Cuidados Intensivos',
  'Consulta Externa',
  'Admisión y Recepción',
  'Estación de Enfermería - Hospitalización',
  'Laboratorio Clínico',
  'Farmacia Hospitalaria',
  'Radiología e Imágenes',
  'Quirófano y Recuperación',
  'Administración y Facturación',
  'Dirección Médica',
  'Archivo Clínico / Registros Médicos',
] as const;

// Ubicaciones del departamento de TI
export const IT_ADMIN_AREA = 'Sótano 3 - Jefatura y Administración TI';
export const IT_SUPPORT_AREA = 'Sótano 1 - Soporte Técnico TI';

export const IT_DEPARTMENTS = [
  IT_ADMIN_AREA,
  IT_SUPPORT_AREA,
] as const;

export const OTHER_AREA_VALUE = '__OTRA__';
