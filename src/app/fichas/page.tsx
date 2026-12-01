'use client';

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';

type TipoDocumento = 'dni' | 'cuit' | 'cuil' | 'pasaporte' | 'otro';

interface Familiar {
  id: string;
  parentesco: string;
  apellidoNombre: string;
  edad: string;
  cuil: string;
  fechaNacimiento: string;
  telefono: string;
}

interface Ficha {
  id: string;
  numero_ficha: string | null;
  apellido_nombre: string;
  dni: string | null;
  dni_nro: string | null;
  tipo_documento: TipoDocumento | null;
  sexo: string | null;
  nacionalidad: string | null;
  fecha_nacimiento: string | null;
  estado_civil: string | null;
  telefono: string | null;
  telefono2: string | null;
  lugar_trabajo: string | null;
  cuit: string | null;
  cuit_empresa: string | null;
  razon_social: string | null;
  telefono_empresa: string | null;
  calle: string | null;
  numero: string | null;
  piso: string | null;
  depto: string | null;
  entre_calles: string | null;
  localidad: string | null;
  partido: string | null;
  provincia: string | null;
  cp: string | null;
  municipio: string | null;
  pad_apellido_nombre: string | null;
  pad_edad: string | null;
  pad_cuil: string | null;
  pad_fecha_nacimiento: string | null;
  datos_completos: Record<string, unknown> | null;
  observaciones: string | null;
  estado: string | null;
  created_at: string | null;
  actualizado: string | null;
  familiares: Familiar[] | null;
}

const LABELS_DOCUMENTO: Record<TipoDocumento, string> = {
  dni: 'DNI',
  cuit: 'CUIT',
  cuil: 'CUIL',
  pasaporte: 'Pasaporte',
  otro: 'Otro',
};

const LABELS_SEXO: Record<string, string> = {
  F: 'Femenino',
  M: 'Masculino',
};

const formatearFecha = (valor: unknown): string => {
  if (!valor) return '—';
  const fecha = typeof valor === 'string' ? new Date(valor) : valor;
  if (fecha instanceof Date && !isNaN(fecha.getTime())) {
    return fecha.toLocaleString('es-AR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return String(valor);
};

const primerFamiliar = (f: Ficha): Familiar | null => {
  if (f.familiares && f.familiares.length > 0) return f.familiares[0];
  if (f.pad_apellido_nombre) {
    return {
      id: '',
      parentesco: 'conyuge',
      apellidoNombre: f.pad_apellido_nombre,
      edad: f.pad_edad ?? '',
      cuil: f.pad_cuil ?? '',
      fechaNacimiento: f.pad_fecha_nacimiento ?? '',
      telefono: '',
    };
  }
  return null;
};

export default function FichasPage() {
  const [fichas, setFichas] = useState<Ficha[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<Ficha | null>(null);

  const cargarFichas = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('afiliados')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFichas(data || []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudieron leer las fichas de la base de datos.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    cargarFichas();
  }, [cargarFichas]);

  const manejarActualizar = () => {
    setRefreshing(true);
    cargarFichas();
  };

  const fichasFiltradas = fichas.filter((f) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    const apellido = (f.apellido_nombre || '').toLowerCase();
    const dni = (f.dni || '').toLowerCase();
    const numero = (f.numero_ficha || '').toLowerCase();
    return apellido.includes(q) || dni.includes(q) || numero.includes(q);
  });

  const abrirDetalle = (f: Ficha) => setSelected(f);
  const cerrarDetalle = () => setSelected(null);

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="2" width="20" height="20" rx="2" />
            <path d="M8 2v6M16 2v6M2 12h6M2 17h6M16 12h6M16 17h6" />
          </svg>
          OSCEARA_UI
        </div>
        <nav>
          <Link href="/fichas" className="btn btn-secondary">Ver fichas creadas</Link>
        </nav>
      </header>

      <main className="app-main">
        <div className="section-card">
          <h2>Fichas creadas</h2>
          <p className="subtitle">
            Lista de los afiliados registrados en la base de datos.
            El listado se consulta directamente desde Supabase,
            sin duplicar registros en almacenamiento local.
          </p>

          <div className="button-group">
            <Link href="/" className="btn btn-secondary">
              Volver al formulario
            </Link>
            <button
              className="btn btn-secondary"
              onClick={manejarActualizar}
              disabled={loading || refreshing}
            >
              {refreshing ? 'Actualizando...' : 'Actualizar'}
            </button>
          </div>

          <div className="field" style={{ marginTop: 18 }}>
            <input
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por apellido, DNI o n° de ficha..."
            />
          </div>

          {loading && !error ? (
            <div className="section-card" style={{ padding: 22 }}>
              <p className="subtitle">Cargando fichas...</p>
            </div>
          ) : error ? (
            <div className="section-card" style={{ padding: 22 }}>
              <p className="subtitle" style={{ color: 'var(--danger)' }}>
                No se pudieron cargar las fichas de la base de datos.
                {error.toLowerCase().includes('rls') ||
                error.toLowerCase().includes('permission')
                  ? ' Verificá que el usuario anónimo (anon) tenga permisos SELECT en la tabla afiliados, o pide al administrador que active el RLS.'
                  : ` Detalle: ${error}`}
              </p>
            </div>
          ) : fichasFiltradas.length === 0 ? (
            <div className="section-card" style={{ padding: 22 }}>
              <p className="subtitle">
                {search.trim() === '' ? 'Todavía no hay fichas guardadas.' : 'No se encontraron coincidencias.'}
              </p>
              {search.trim() !== '' && (
                <p style={{ color: 'var(--text-muted)' }}>
                  Prueba con otro término o deja el buscador vacío.
                </p>
              )}
            </div>
          ) : (
            <>
              <p className="subtitle" style={{ marginTop: 0 }}>
                Mostrando <b>{fichasFiltradas.length}</b> de{' '}
                <b>{fichas.length}</b> ficha(s).
              </p>
              <div className="fichas-table-wrap">
                <table className="fichas-table">
                  <thead>
                    <tr>
                      <th>N° de ficha</th>
                      <th>Apellido y nombre</th>
                      <th>Documento</th>
                      <th>Teléfono</th>
                      <th>Fecha de carga</th>
                      <th>Estado</th>
                      <th>Ver detalle</th>
                    </tr>
                  </thead>
                  <tbody>
                    {fichasFiltradas.map((f) => (
                      <tr key={f.id}>
                        <td data-label="N° de ficha">
                          {f.numero_ficha ?? '—'}
                        </td>
                        <td data-label="Apellido y nombre">
                          {f.apellido_nombre ?? '—'}
                        </td>
                        <td data-label="Documento">
                          {f.tipo_documento
                            ? `${LABELS_DOCUMENTO[f.tipo_documento]} · ${f.dni ?? ''}`.trim()
                            : '—'}
                        </td>
                        <td data-label="Teléfono">{f.telefono ?? '—'}</td>
                        <td data-label="Fecha de carga">
                          {formatearFecha(f.created_at)}
                        </td>
                        <td data-label="Estado">{f.estado ?? '—'}</td>
                        <td data-label="Ver detalle">
                          <button
                            className="btn btn-secondary btn-sm"
                            onClick={() => abrirDetalle(f)}
                          >
                            Ver detalle
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>

      {selected && (
        <div className="modal-overlay" onClick={cerrarDetalle}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Detalles de la ficha</h3>
              <button className="modal-close" onClick={cerrarDetalle}>
                ✕
              </button>
            </div>
            <div className="modal-body">
              <div className="ficha-detalle">
                <div className="det-grupo">
                  <h4>Identificación</h4>
                  <div className="det-fila">
                    <span className="det-label">N° de ficha</span>
                    <span className="det-valor">{selected.numero_ficha ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Apellido y nombre</span>
                    <span className="det-valor">{selected.apellido_nombre ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">DNI</span>
                    <span className="det-valor">{selected.dni ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Tipo de documento</span>
                    <span className="det-valor">{selected.tipo_documento ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Sexo</span>
                    <span className="det-valor">{selected.sexo ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Nacionalidad</span>
                    <span className="det-valor">{selected.nacionalidad ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Fecha de nacimiento</span>
                    <span className="det-valor">{formatearFecha(selected.fecha_nacimiento)}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Estado civil</span>
                    <span className="det-valor">{selected.estado_civil ?? '—'}</span>
                  </div>
                </div>

                <div className="det-grupo">
                  <h4>Contacto</h4>
                  <div className="det-fila">
                    <span className="det-label">Teléfono</span>
                    <span className="det-valor">{selected.telefono ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Teléfono 2</span>
                    <span className="det-valor">{selected.telefono2 ?? '—'}</span>
                  </div>
                </div>

                <div className="det-grupo">
                  <h4>Domicilio real</h4>
                  <div className="det-fila">
                    <span className="det-label">Calle</span>
                    <span className="det-valor">{selected.calle ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Número</span>
                    <span className="det-valor">{selected.numero ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Localidad</span>
                    <span className="det-valor">{selected.localidad ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Partido</span>
                    <span className="det-valor">{selected.partido ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Provincia</span>
                    <span className="det-valor">{selected.provincia ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Código postal</span>
                    <span className="det-valor">{selected.cp ?? '—'}</span>
                  </div>
                </div>

                <div className="det-grupo">
                  <h4>Datos laborales</h4>
                  <div className="det-fila">
                    <span className="det-label">Lugar de trabajo</span>
                    <span className="det-valor">{selected.lugar_trabajo ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">CUIT</span>
                    <span className="det-valor">{selected.cuit ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">CUIT empresa</span>
                    <span className="det-valor">{selected.cuit_empresa ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Teléfono empresa</span>
                    <span className="det-valor">{selected.telefono_empresa ?? '—'}</span>
                  </div>
                  <div className="det-fila">
                    <span className="det-label">Razón social</span>
                    <span className="det-valor">{selected.razon_social ?? '—'}</span>
                  </div>
                </div>

                <div className="det-grupo">
                  <h4>Familiares de emergencia</h4>
                  {primerFamiliar(selected) ? (
                    <div className="det-fila">
                      <span className="det-label">Nombre</span>
                      <span className="det-valor">
                        {primerFamiliar(selected)?.apellidoNombre ?? '—'}
                      </span>
                    </div>
                  ) : (
                    <div className="det-fila">
                      <span className="det-label">Familiares</span>
                      <span className="det-valor">—</span>
                    </div>
                  )}
                </div>

                {selected.datos_completos && (
                  <div className="det-grupo">
                    <h4>Datos completos</h4>
                    <pre className="det-valor">
                      {JSON.stringify(selected.datos_completos, null, 2)}
                    </pre>
                  </div>
                )}

                {selected.observaciones && (
                  <div className="det-grupo">
                    <h4>Observaciones</h4>
                    <p className="det-valor">{selected.observaciones}</p>
                  </div>
                )}
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-secondary" onClick={cerrarDetalle}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .fichas-table-wrap {
          overflow-x: auto;
          -webkit-overflow-scrolling: touch;
          border: 1px solid var(--border);
          border-radius: var(--radius);
          background: var(--surface);
        }
        .fichas-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.92rem;
        }
        .fichas-table th {
          background: var(--surface);
          color: var(--text-muted);
          font-size: 0.72rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          text-align: left;
          padding: 12px 14px;
          border-bottom: 1px solid var(--border);
        }
        .fichas-table td {
          padding: 13px 14px;
          border-bottom: 1px solid var(--border);
          vertical-align: top;
        }
        .fichas-table tbody tr:last-child td {
          border-bottom: none;
        }
        .fichas-table tbody tr:hover {
          background: var(--surface-hover);
        }
        .det-valor {
          word-break: break-word;
        }
        .btn-sm {
          padding: 6px 12px;
          font-size: 0.82rem;
        }
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(15, 23, 42, 0.45);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 24px;
          z-index: 50;
          overflow: auto;
        }
        .modal {
          background: var(--surface);
          border-radius: var(--radius);
          box-shadow: var(--shadow-lg);
          max-width: 760px;
          width: 100%;
          max-height: 92vh;
          display: flex;
          flex-direction: column;
        }
        .modal-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 18px;
          border-bottom: 1px solid var(--border);
        }
        .modal-head h3 {
          margin: 0;
          font-size: 1.1rem;
        }
        .modal-close {
          border: none;
          background: transparent;
          font-size: 1.2rem;
          color: var(--text-muted);
          cursor: pointer;
          padding: 4px 8px;
          border-radius: 6px;
        }
        .modal-close:hover {
          background: var(--surface-hover);
          color: var(--text);
        }
        .modal-body {
          padding: 18px;
          overflow: auto;
        }
        .modal-foot {
          padding: 14px 18px;
          border-top: 1px solid var(--border);
          display: flex;
          justify-content: flex-end;
        }
        .det-grupo {
          margin-bottom: 16px;
        }
        .det-grupo h4 {
          margin: 0 0 8px;
          font-size: 0.78rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
        }
        .det-fila {
          display: flex;
          gap: 12px;
          padding: 8px 0;
          border-bottom: 1px solid #f1f5f9;
        }
        .det-fila:last-child {
          border-bottom: none;
        }
        .det-label {
          flex: 0 0 150px;
          color: var(--text-muted);
          font-size: 0.85rem;
        }
        .det-valor {
          flex: 1;
        }
      `}</style>
    </div>
  );
}
