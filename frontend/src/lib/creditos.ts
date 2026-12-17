/**
 * Créditos, versión y cita del Observatorio. Única fuente para la portada,
 * el pie de página y el centro de datos: si cambia un nombre o la versión,
 * se edita solo aquí.
 */
export const BASE_DE_DATOS = 'IDEAM';

export const AUTORES = ['Alberto Vivas Narvaes', 'Carlos Daniel Gómez Zuluaga'] as const;

export const VERSION = 'Preliminar (Beta) V.1';

/** Año de publicación: fijo a propósito, la cita no debe cambiar con el calendario. */
export const ANO_PUBLICACION = 2026;

export const CITA =
  `CORPOURABA (${ANO_PUBLICACION}). Observatorio de Deforestación de Urabá, 2000–2024. ` +
  `Versión ${VERSION}. Base de datos: ${BASE_DE_DATOS}.`;

export const NOTA_ESTIMADOS =
  'Los periodos 2010-2012, 2018-2019 y 2023-2024 contienen valores estimados o calibrados ' +
  'y se señalan siempre con un distintivo visual.';
