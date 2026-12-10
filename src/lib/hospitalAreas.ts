/**
 * Catálogo controlado de áreas y servicios del hospital donde operan equipos informáticos,
 * y las dos ubicaciones oficiales del Departamento de Tecnología (TI):
 * - Sótano 3: Jefatura y Administración de TI (ADMIN)
 * - Sótano 1: Soporte Técnico TI (TECNICO — equipo compartido en una misma área)
 */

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

export const IT_ADMIN_AREA = 'Sótano 3 — Jefatura y Administración TI';
export const IT_SUPPORT_AREA = 'Sótano 1 — Soporte Técnico TI';

export const IT_DEPARTMENTS = [
  IT_ADMIN_AREA,
  IT_SUPPORT_AREA,
] as const;

export const OTHER_AREA_VALUE = '__OTRA__';
