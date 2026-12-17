import type { Metadata } from 'next';
import CentroDatos from '@/components/datos/CentroDatos';

export const metadata: Metadata = {
  title: 'Datos y metodología · Observatorio de Deforestación de Urabá',
  description:
    'Consulte en línea la serie municipal de deforestación CORPOURABA 2000–2024, con su diccionario de datos y metodología.',
};

/** Centro de datos y metodología (SPEC §8.5). */
export default function PaginaDatos() {
  return <CentroDatos />;
}
