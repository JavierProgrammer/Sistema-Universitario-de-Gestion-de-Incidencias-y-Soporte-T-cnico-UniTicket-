/**
 * Catálogo controlado de áreas y servicios del hospital donde operan equipos informáticos,
 * más especialidades internas del Departamento de Tecnología (TI).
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

export const IT_DEPARTMENTS = [
  'Jefatura de TI Hospitalaria',
  'Soporte Técnico y Computadoras',
  'Redes y Telecomunicaciones',
  'Sistemas Clínicos y Software TI',
] as const;

export const OTHER_AREA_VALUE = '__OTRA__';
