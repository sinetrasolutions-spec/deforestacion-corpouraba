'use client';

/**
 * Centro de datos y metodología (SPEC §8.5). Consulta en línea de la serie
 * municipal con filtros, diccionario de datos, metodología (desde /metadata)
 * y cita sugerida. Los datos se consultan aquí, pero no se descargan.
 */
import { useEffect, useState } from 'react';
import { Table2 } from 'lucide-react';
import { getMetadata, getMunicipios, getPeriodos, getSerie } from '@/lib/api';
import type { FilaSerie, Periodo } from '@/lib/types';
import { CITA } from '@/lib/creditos';
import { fmtNum } from '@/lib/format';
import SectionHeading from '@/components/ui/SectionHeading';
import Badge from '@/components/ui/Badge';
import Loader from '@/components/ui/Loader';

const CLASES = ['Deforestación', 'Bosque Estable', 'No Bosque Estable', 'Regeneración', 'Sin Información'];

interface MetaPeriodo {
  id: string;
  ano_inicio: number;
  ano_fin: number;
  fuente: string;
}
interface Metadata {
  periodos?: MetaPeriodo[];
  nota_estimados?: string;
  nota_2015_2016?: string;
  qa_calculos?: { periodo: string; diferencia_pct: number }[];
  crs_salida?: string;
  crs_origen?: string;
}

export default function CentroDatos() {
  const [periodos, setPeriodos] = useState<Periodo[]>([]);
  const [municipios, setMunicipios] = useState<{ codigo: string; nombre: string }[]>([]);
  const [meta, setMeta] = useState<Metadata | null>(null);

  // Filtros de la consulta
  const [munSel, setMunSel] = useState('');
  const [perSel, setPerSel] = useState('');
  const [claseSel, setClaseSel] = useState('Deforestación');

  // Resultado de la consulta
  const [preview, setPreview] = useState<FilaSerie[]>([]);
  const [cargandoPrev, setCargandoPrev] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [ps, mun, m] = await Promise.all([
          getPeriodos(),
          getMunicipios(),
          getMetadata(),
        ]);
        setPeriodos(ps);
        setMunicipios(
          (mun.features ?? [])
            .map((f) => ({
              codigo: String(f.properties?.codigo_dane ?? ''),
              nombre: String(f.properties?.nombre ?? ''),
            }))
            .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
        );
        setMeta(m as Metadata);
      } catch (e) {
        console.error('Error cargando catálogo de datos', e);
      }
    })();
  }, []);

  async function verPrevia() {
    setCargandoPrev(true);
    try {
      const per = periodos.find((x) => x.id === perSel);
      const r = await getSerie({
        municipio: munSel ? [munSel] : undefined,
        clase: claseSel || undefined,
        desde: per?.ano_inicio,
        hasta: per?.ano_fin,
      });
      setPreview(r.data.slice(0, 50));
    } catch (e) {
      console.error(e);
    } finally {
      setCargandoPrev(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <SectionHeading
        etiqueta="Datos y metodología"
        titulo="Centro de datos"
        subtitulo="Consulte en línea la serie municipal, el significado de cada columna y la fuente de cada periodo."
      />

      {/* ── Consulta de la serie ────────────────────────────────────────── */}
      <div className="mt-6 rounded-2xl border border-[color:var(--borde)] bg-[color:var(--superficie)] p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold">Consulta de la serie municipal</h3>
        <p className="mb-4 text-sm text-[color:var(--tinta-suave)]">
          Filtre por municipio, periodo y clase. Se muestran las primeras 50 filas del resultado.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[color:var(--tinta-suave)]">
              Municipio
            </span>
            <select
              value={munSel}
              onChange={(e) => setMunSel(e.target.value)}
              className="w-full rounded-lg border border-[color:var(--borde)] bg-[color:var(--fondo)] px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              {municipios.map((m) => (
                <option key={m.codigo} value={m.codigo}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[color:var(--tinta-suave)]">
              Periodo
            </span>
            <select
              value={perSel}
              onChange={(e) => setPerSel(e.target.value)}
              className="w-full rounded-lg border border-[color:var(--borde)] bg-[color:var(--fondo)] px-3 py-2 text-sm"
            >
              <option value="">Todos</option>
              {periodos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[color:var(--tinta-suave)]">
              Clase
            </span>
            <select
              value={claseSel}
              onChange={(e) => setClaseSel(e.target.value)}
              className="w-full rounded-lg border border-[color:var(--borde)] bg-[color:var(--fondo)] px-3 py-2 text-sm"
            >
              {CLASES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
        </div>
        <button
          type="button"
          onClick={verPrevia}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-bosque-600 px-4 py-2 text-sm font-medium text-white hover:bg-bosque-700"
        >
          <Table2 className="h-4 w-4" aria-hidden="true" /> Consultar
        </button>

        {cargandoPrev && <Loader texto="Consultando la serie…" />}
        {preview.length > 0 && !cargandoPrev && (
          <div className="mt-4 max-h-80 overflow-auto rounded-lg border border-[color:var(--borde)]">
            <table className="min-w-full text-xs">
              <thead className="sticky top-0 bg-bosque-600 text-white">
                <tr>
                  {['Municipio', 'Territorial', 'Periodo', 'Clase', 'Ha', 'Ha/año', 'Fuente', 'Est.'].map((h) => (
                    <th key={h} className="px-2 py-1.5 text-left font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {preview.map((f, i) => (
                  <tr key={i} className={i % 2 ? 'bg-[color:var(--fondo)]' : ''}>
                    <td className="px-2 py-1">{f.municipio}</td>
                    <td className="px-2 py-1">{f.subregion}</td>
                    <td className="px-2 py-1">{f.periodo}</td>
                    <td className="px-2 py-1">{f.clase}</td>
                    <td className="px-2 py-1 text-right tabular-nums">{fmtNum(f.hectareas, 1)}</td>
                    <td className="px-2 py-1 text-right tabular-nums">{fmtNum(f.hectareas_anuales, 1)}</td>
                    <td className="px-2 py-1">{f.fuente}</td>
                    <td className="px-2 py-1">{f.estimado ? 'Sí' : 'No'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Diccionario de datos ────────────────────────────────────────── */}
      <div className="mt-8 rounded-2xl border border-[color:var(--borde)] bg-[color:var(--superficie)] p-5 shadow-sm">
        <h3 className="font-display text-lg font-semibold">Diccionario de datos (serie municipal)</h3>
        <div className="mt-3 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-[color:var(--borde)] text-left text-[color:var(--tinta-suave)]">
                <th className="py-2 pr-4 font-semibold">Columna</th>
                <th className="py-2 font-semibold">Descripción</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['codigo_dane', 'Código DANE del municipio (5 dígitos, con cero inicial).'],
                ['municipio', 'Nombre oficial del municipio.'],
                ['subregion', 'Territorial CORPOURABA: Caribe, Centro, Atrato, Nutibara, Urrao (campo interno «subregion»).'],
                ['periodo', 'Periodo de monitoreo (p. ej. 2016-2017).'],
                ['ano_inicio / ano_fin', 'Años extremos del periodo (los 5 primeros duran 2 años).'],
                ['clase', 'Bosque Estable · Deforestación · No Bosque Estable · Regeneración · Sin Información.'],
                ['hectareas', 'Hectáreas de la clase en el municipio y periodo.'],
                ['hectareas_anuales', 'hectareas / años del periodo — usar para comparar.'],
                ['fuente', 'shapefile · excel · cuencas-calibrado · raster · estimado · estimado-calibrado-rat.'],
                ['estimado', 'True = sin medición municipal directa (referencia).'],
              ].map(([col, desc]) => (
                <tr key={col} className="border-b border-[color:var(--borde)]/60">
                  <td className="py-1.5 pr-4 font-mono text-xs">{col}</td>
                  <td className="py-1.5 text-[color:var(--tinta-suave)]">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Metodología ─────────────────────────────────────────────────── */}
      {meta && (
        <div className="mt-8 rounded-2xl border border-[color:var(--borde)] bg-[color:var(--fondo)] p-5">
          <h3 className="font-display text-lg font-semibold">Metodología y fuentes</h3>
          {meta.periodos && (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead>
                  <tr className="text-left text-[color:var(--tinta-suave)]">
                    <th className="py-1 pr-4 font-semibold">Periodo</th>
                    <th className="py-1 pr-4 font-semibold">Fuente</th>
                    <th className="py-1 font-semibold">Diferencia vs. Cálculos oficiales</th>
                  </tr>
                </thead>
                <tbody>
                  {meta.periodos.map((p) => {
                    const qa = meta.qa_calculos?.find((q) => q.periodo === p.id);
                    return (
                      <tr key={p.id} className="border-t border-[color:var(--borde)]/50">
                        <td className="py-1 pr-4 font-medium">{p.id}</td>
                        <td className="py-1 pr-4">{p.fuente}</td>
                        <td className="py-1">
                          {qa ? `${fmtNum(qa.diferencia_pct, 2)} %` : '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {meta.nota_estimados && (
            <p className="mt-3 text-sm text-[color:var(--tinta-suave)]">
              <Badge variante="estimado">estimados</Badge> {meta.nota_estimados}
            </p>
          )}
          {meta.nota_2015_2016 && (
            <p className="mt-2 text-sm text-[color:var(--tinta-suave)]">{meta.nota_2015_2016}</p>
          )}
          <p className="mt-3 text-xs text-[color:var(--tinta-suave)]">
            CRS de origen: {meta.crs_origen ?? 'EPSG:3115'} · CRS de salida: {meta.crs_salida ?? 'EPSG:4326'}.
          </p>
          <p className="mt-2 text-sm text-[color:var(--tinta-suave)]">
            <span className="font-semibold text-[color:var(--tinta)]">Cómo citar:</span> {CITA}
          </p>
        </div>
      )}
      {!meta && <Loader texto="Cargando metodología…" />}

      <p className="mt-8 text-center text-xs text-[color:var(--tinta-suave)]">
        Los datos estimados representan {meta ? '' : '≈23 % '}de los registros y se marcan siempre con
        distintivo visual. Úselos como referencia, no como cifra oficial.
      </p>
    </div>
  );
}
