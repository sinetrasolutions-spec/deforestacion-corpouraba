'use client';

/**
 * Botón para guardar un gráfico del dashboard como imagen PNG: captura el nodo
 * referenciado con html-to-image (fondo según tema). No exporta datos.
 */
import { useState } from 'react';
import { toPng } from 'html-to-image';
import { FileImage } from 'lucide-react';
import clsx from 'clsx';

export interface BotonExportarProps {
  /** Nodo a capturar como PNG (ref del contenedor del gráfico). */
  objetivoRef: React.RefObject<HTMLElement>;
  /** Nombre base del archivo, sin extensión. */
  nombreArchivo: string;
  className?: string;
}

/** Dispara la descarga de un href como archivo. */
function descargar(href: string, nombre: string) {
  const ancla = document.createElement('a');
  ancla.href = href;
  ancla.download = nombre;
  document.body.appendChild(ancla);
  ancla.click();
  ancla.remove();
}

export default function BotonExportar({
  objetivoRef,
  nombreArchivo,
  className,
}: BotonExportarProps) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function exportarPng() {
    const nodo = objetivoRef.current;
    if (!nodo || ocupado) return;
    setOcupado(true);
    setError(null);
    try {
      const esOscuro = document.documentElement.classList.contains('dark');
      const dataUrl = await toPng(nodo, {
        pixelRatio: 2,
        cacheBust: true,
        backgroundColor: esOscuro ? '#0A1410' : '#FFFFFF',
      });
      descargar(dataUrl, `${nombreArchivo}.png`);
    } catch {
      setError('No se pudo generar el PNG');
    } finally {
      setOcupado(false);
    }
  }

  const estiloBoton =
    'inline-flex items-center gap-1.5 rounded-full border border-[color:var(--borde)] ' +
    'bg-[color:var(--superficie)] px-3 py-1.5 text-xs font-medium text-[color:var(--tinta-suave)] ' +
    'transition-colors hover:border-bosque-300 hover:text-bosque-700 ' +
    'dark:hover:text-bosque-300 disabled:cursor-not-allowed disabled:opacity-50';

  return (
    <div className={clsx('flex items-center gap-2', className)}>
      <button
        type="button"
        onClick={exportarPng}
        disabled={ocupado}
        className={estiloBoton}
        aria-label={`Guardar ${nombreArchivo} como imagen PNG`}
      >
        <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
        {ocupado ? 'Generando…' : 'PNG'}
      </button>
      {error && (
        <span role="alert" className="text-xs text-fuego-500">
          {error}
        </span>
      )}
    </div>
  );
}
