'use client';

import { useState, useEffect, useCallback } from 'react';
import { generarFichaNumero, generarExpedienteNumero } from '@/lib/ids';
import { validarTitular, esDocumentoValido } from '@/lib/validators';
import { supabase } from '@/lib/supabase';
import type {
  Familiar,
  Parentesco,
  Sexo,
  TipoDocumento,
} from '@/lib/types';

type AfiliadoRow = {
  id: string;
  numero_ficha: number | null;
  nombre: string;
  dni: string;
  estado: string | null;
  telefono: string | null;
  cuit: string | null;
  lugar_trabajo: string | null;
  created_at: string | null;
  datos_completos: Record<string, unknown> | null;
};

const TIPOS_DOCUMENTO: { value: TipoDocumento; label: string }[] = [
  { value: 'dni', label: 'DNI' },
  { value: 'cuit', label: 'CUIT' },
  { value: 'cuil', label: 'CUIL' },
  { value: 'pasaporte', label: 'Pasaporte' },
  { value: 'otro', label: 'Otro' },
];

const SEXOS: { value: Sexo; label: string }[] = [
  { value: 'F', label: 'Femenino' },
  { value: 'M', label: 'Masculino' },
];

const ESTADOS_CIVIL = [
  'Soltero/a',
  'Casado/a',
  'Divorciado/a',
  'Viudo/a',
  'Unión libre',
];

const PROVINCIAS_ARGENTINA = [
  'Ciudad Autónoma de Buenos Aires',
  'Buenos Aires',
  'Catamarca',
  'Chaco',
  'Chubut',
  'Córdoba',
  'Corrientes',
  'Entre Ríos',
  'Formosa',
  'Jujuy',
  'La Pampa',
  'La Rioja',
  'Mendoza',
  'Misiones',
  'Neuquén',
  'Río Negro',
  'Salta',
  'San Juan',
  'San Luis',
  'Santa Cruz',
  'Santa Fe',
  'Santiago del Estero',
  'Tierra del Fuego',
  'Tucumán',
];

const PARENTECES: { value: Parentesco; label: string }[] = [
  { value: 'cónyuge', label: 'Cónyuge' },
  { value: 'concubino/a', label: 'Concubino/a' },
  { value: 'hijo/a', label: 'Hijo/a' },
  { value: 'otro', label: 'Otro' },
];

export default function CapturaDatosPersonales() {
  const [apellidoNombre, setApellidoNombre] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState('');
  const [tipoDocumento, setTipoDocumento] = useState<TipoDocumento>('dni');
  const [numeroDocumento, setNumeroDocumento] = useState('');
  const [sexo, setSexo] = useState<Sexo>('F');
  const [nacionalidad, setNacionalidad] = useState('');
  const [estadoCivil, setEstadoCivil] = useState('Soltero/a');
  const [telefono1, setTelefono1] = useState('');
  const [telefono2, setTelefono2] = useState('');
  const [lugarTrabajo, setLugarTrabajo] = useState('');
  const [cuit, setCuit] = useState('');
  const [observaciones, setObservaciones] = useState('');

  // Domicilios
  const [domRealCalle, setDomRealCalle] = useState('');
  const [domRealNumero, setDomRealNumero] = useState('');
  const [domRealPiso, setDomRealPiso] = useState('');
  const [domRealDto, setDomRealDto] = useState('');
  const [domRealEntre, setDomRealEntre] = useState('');
  const [domRealLocalidad, setDomRealLocalidad] = useState('');
  const [domRealCp, setDomRealCp] = useState('');
  const [domRealPartido, setDomRealPartido] = useState('');
  const [domRealProvincia, setDomRealProvincia] = useState('Buenos Aires');

  const [domLocalCalle, setDomLocalCalle] = useState('');
  const [domLocalNumero, setDomLocalNumero] = useState('');
  const [domLocalPiso, setDomLocalPiso] = useState('');
  const [domLocalDto, setDomLocalDto] = useState('');
  const [domLocalEntre, setDomLocalEntre] = useState('');
  const [domLocalLocalidad, setDomLocalLocalidad] = useState('');
  const [domLocalCp, setDomLocalCp] = useState('');
  const [domLocalPartido, setDomLocalPartido] = useState('');
  const [domLocalProvincia, setDomLocalProvincia] = useState('Buenos Aires');

  // Familiares
  const [familiares, setFamiliares] = useState<Familiar[]>([]);

  useEffect(() => {
    setFamiliares([
      { id: crypto.randomUUID(), parentesco: 'cónyuge', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
      { id: crypto.randomUUID(), parentesco: 'hijo/a', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
    ]);
  }, []);

  const [mensajes, setMensajes] = useState<{ type: 'error' | 'warning' | 'info'; text: string }[]>([]);
  const [guardando, setGuardando] = useState(false);

  const [fichaNumero, setFichaNumero] = useState<string | null>(null);
  const [expedienteNumero, setExpedienteNumero] = useState<string | null>(null);
  const [fechaRegistro, setFechaRegistro] = useState<string | null>(null);
  const [fichaAsignadaDb, setFichaAsignadaDb] = useState<number | null>(null);

  // Listado de afiliados para #afiliados
  const [afiliados, setAfiliados] = useState<AfiliadoRow[]>([]);
  const [cargandoLista, setCargandoLista] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    setFichaNumero(generarFichaNumero());
    setExpedienteNumero(generarExpedienteNumero());
    setFechaRegistro(new Date().toISOString().slice(0, 10));
  }, []);

  const cargarAfiliados = useCallback(async () => {
    setCargandoLista(true);
    try {
      const { data, error } = await supabase
        .from('afiliados')
        .select('id, numero_ficha, nombre, dni, estado, telefono, cuit, lugar_trabajo, created_at, datos_completos')
        .order('numero_ficha', { ascending: false });

      if (!error && data) {
        setAfiliados(data as AfiliadoRow[]);
      }
    } finally {
      setCargandoLista(false);
    }
  }, []);

  useEffect(() => {
    cargarAfiliados();
  }, [cargarAfiliados]);

  const agregarFamiliar = () => {
    setFamiliares((prev) => [
      ...prev,
      { id: crypto.randomUUID(), parentesco: 'hijo/a', apellidoNombre: '', edad: '', cuil: '', fechaNacimiento: '', telefono: '' },
    ]);
  };

  const quitarFamiliar = (id: string) => {
    setFamiliares((prev) => prev.filter((f) => f.id !== id));
  };

  const cambiarParentesco = (id: string, parentesco: Parentesco) => {
    setFamiliares((prev) =>
      prev.map((f) => (f.id === id ? { ...f, parentesco } : f))
    );
  };

  const actualizarFamiliar = (id: string, campo: keyof Familiar, valor: string) => {
    setFamiliares((prev) =>
      prev.map((f) => (f.id === id ? { ...f, [campo]: valor } : f))
    );
  };

  const validarYMostrar = (): boolean => {
    const faltantes = validarTitular({
      apellidoNombre,
      fechaNacimiento,
      tipoDocumento,
      numeroDocumento,
      telefono1,
      domicilioReal: {
        calle: domRealCalle,
        numero: domRealNumero,
        piso: domRealPiso,
        dto: domRealDto,
        entreCalles: domRealEntre,
        localidad: domRealLocalidad,
        cp: domRealCp,
        partido: domRealPartido,
        provincia: domRealProvincia,
      },
      domicilioLocal: {
        calle: domLocalCalle,
        numero: domLocalNumero,
        piso: domLocalPiso,
        dto: domLocalDto,
        entreCalles: domLocalEntre,
        localidad: domLocalLocalidad,
        cp: domLocalCp,
        partido: domLocalPartido,
        provincia: domLocalProvincia,
      },
      familiares,
    });

    setMensajes([]);
    if (faltantes.length > 0) {
      setMensajes([
        {
          type: 'warning',
          text: `Complete los campos que faltan: ${faltantes.join(', ')}.`,
        },
      ]);
      return false;
    }

    if (!esDocumentoValido(tipoDocumento, numeroDocumento)) {
      setMensajes([
        {
          type: 'error',
          text: 'El número de documento no tiene el formato esperado para el tipo seleccionado.',
        },
      ]);
      return false;
    }

    return true;
  };

  const manejarGuardar = async () => {
    if (!validarYMostrar()) return;

    setGuardando(true);
    setMensajes([]);
    try {
      const payload = {
        nombre: apellidoNombre.trim(),
        dni: numeroDocumento.trim(),
        estado: 'ACTIVO',
        fecha_nacimiento: fechaNacimiento || null,
        tipo_documento: tipoDocumento,
        sexo,
        nacionalidad: nacionalidad.trim() || null,
        estado_civil: estadoCivil || null,
        telefono: telefono1.trim() || null,
        cuit: cuit.trim() || null,
        lugar_trabajo: lugarTrabajo.trim() || null,
        observaciones: observaciones.trim() || null,
        datos_completos: {
          fichaCodigo: fichaNumero,
          expedienteNumero,
          fechaRegistro: fechaRegistro ?? new Date().toISOString().slice(0, 10),
          telefono2,
          domicilioReal: {
            calle: domRealCalle,
            numero: domRealNumero,
            piso: domRealPiso,
            dto: domRealDto,
            entreCalles: domRealEntre,
            localidad: domRealLocalidad,
            cp: domRealCp,
            partido: domRealPartido,
            provincia: domRealProvincia,
          },
          domicilioLocal: {
            calle: domLocalCalle,
            numero: domLocalNumero,
            piso: domLocalPiso,
            dto: domLocalDto,
            entreCalles: domLocalEntre,
            localidad: domLocalLocalidad,
            cp: domLocalCp,
            partido: domLocalPartido,
            provincia: domLocalProvincia,
          },
          familiares,
        },
      };

      const { data, error } = await supabase
        .from('afiliados')
        .insert([payload])
        .select('id, numero_ficha')
        .single();

      if (error) {
        setMensajes([
          {
            type: 'error',
            text: `Error al guardar en Supabase: ${error.message}`,
          },
        ]);
        return;
      }

      const nroFicha = data?.numero_ficha ?? null;
      setFichaAsignadaDb(nroFicha);
      setMensajes([
        {
          type: 'info',
          text: `Ficha guardada en la base de datos${nroFicha ? ` · N.º de ficha asignado: #${nroFicha}` : ''}.`,
        },
      ]);

      await cargarAfiliados();
    } catch (err) {
      setMensajes([
        {
          type: 'error',
          text: 'Error al guardar: ' + (err instanceof Error ? err.message : 'desconocido'),
        },
      ]);
    } finally {
      setGuardando(false);
    }
  };

  const afiliadosFiltrados = afiliados.filter((item) => {
    const q = busqueda.trim().toLowerCase();
    if (!q) return true;
    return (
      (item.nombre || '').toLowerCase().includes(q) ||
      (item.dni || '').toLowerCase().includes(q) ||
      String(item.numero_ficha ?? '').includes(q) ||
      (item.telefono || '').toLowerCase().includes(q)
    );
  });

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
          <a href="#datos">Datos personales</a>
          <a href="#familiares">Familiares</a>
          <a href="#resumen">Resumen</a>
          <a href="#afiliados">Afiliados ({afiliados.length})</a>
        </nav>
      </header>

      <main className="app-main">
        <div className="section-card" id="datos">
          <h2>Datos personales del titular</h2>
          <p className="subtitle">
            Primera parte del formulario. Se recogen los datos básicos de la persona
            que va a ser inscrita en la obra social.
          </p>

          <div className="form-grid">
            <div className="field">
              <label htmlFor="apellido-nombre">Apellido y nombre *</label>
              <input
                id="apellido-nombre"
                className="input"
                value={apellidoNombre}
                onChange={(e) => setApellidoNombre(e.target.value)}
                placeholder="Apellido, nombre completo"
              />
            </div>

            <div className="field">
              <label htmlFor="fecha-nac">Fecha de nacimiento *</label>
              <input
                id="fecha-nac"
                className="input"
                type="date"
                value={fechaNacimiento}
                onChange={(e) => setFechaNacimiento(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="tipo-doc">Tipo de documento *</label>
              <select
                id="tipo-doc"
                className="select"
                value={tipoDocumento}
                onChange={(e) => setTipoDocumento(e.target.value as TipoDocumento)}
              >
                {TIPOS_DOCUMENTO.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="nro-doc">Número de documento *</label>
              <input
                id="nro-doc"
                className="input"
                value={numeroDocumento}
                onChange={(e) => setNumeroDocumento(e.target.value)}
                placeholder="Sin puntos ni guiones"
              />
            </div>

            <div className="field">
              <label>Sexo *</label>
              <div className="radio-group">
                {SEXOS.map((s) => (
                  <label key={s.value}>
                    <input
                      type="radio"
                      name="sexo"
                      value={s.value}
                      checked={sexo === s.value}
                      onChange={() => setSexo(s.value as Sexo)}
                    />
                    {s.label}
                  </label>
                ))}
              </div>
            </div>

            <div className="field">
              <label htmlFor="nac">Nacionalidad</label>
              <input
                id="nac"
                className="input"
                value={nacionalidad}
                onChange={(e) => setNacionalidad(e.target.value)}
                placeholder="P. ej. Argentina, Paraguaya..."
              />
            </div>

            <div className="field">
              <label htmlFor="estado-civil">Estado civil</label>
              <select
                id="estado-civil"
                className="select"
                value={estadoCivil}
                onChange={(e) => setEstadoCivil(e.target.value)}
              >
                {ESTADOS_CIVIL.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="tel1">Teléfono 1 *</label>
              <input
                id="tel1"
                className="input"
                value={telefono1}
                onChange={(e) => setTelefono1(e.target.value)}
                placeholder="Ej: 11 1234-5678"
              />
            </div>

            <div className="field">
              <label htmlFor="tel2">Teléfono 2 <span className="hint">(opcional)</span></label>
              <input
                id="tel2"
                className="input"
                value={telefono2}
                onChange={(e) => setTelefono2(e.target.value)}
                placeholder="Ej: 15 8765-4321"
              />
            </div>
          </div>

          {/* Domicilio real */}
          <div className="field">
            <label htmlFor="dom-real-calle">Domicilio real</label>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dom-real-calle">Calle *</label>
                <input
                  id="dom-real-calle"
                  className="input"
                  value={domRealCalle}
                  onChange={(e) => setDomRealCalle(e.target.value)}
                  placeholder="Indicar calle"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-nro">Número <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-nro"
                  className="input"
                  value={domRealNumero}
                  onChange={(e) => setDomRealNumero(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-piso">Piso <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-piso"
                  className="input"
                  value={domRealPiso}
                  onChange={(e) => setDomRealPiso(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-dto">Dto <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-dto"
                  className="input"
                  value={domRealDto}
                  onChange={(e) => setDomRealDto(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-entre">Entre calles <span className="hint">(opcional)</span></label>
                <input
                  id="dom-real-entre"
                  className="input"
                  value={domRealEntre}
                  onChange={(e) => setDomRealEntre(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-loc">Localidad *</label>
                <input
                  id="dom-real-loc"
                  className="input"
                  value={domRealLocalidad}
                  onChange={(e) => setDomRealLocalidad(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-cp">Código postal *</label>
                <input
                  id="dom-real-cp"
                  className="input"
                  value={domRealCp}
                  onChange={(e) => setDomRealCp(e.target.value)}
                  placeholder="Ej: 1234"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-part">Partido *</label>
                <input
                  id="dom-real-part"
                  className="input"
                  value={domRealPartido}
                  onChange={(e) => setDomRealPartido(e.target.value)}
                  placeholder="Ej: Capital"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-real-prov">Provincia *</label>
                <select
                  id="dom-real-prov"
                  className="select"
                  value={domRealProvincia}
                  onChange={(e) => setDomRealProvincia(e.target.value)}
                >
                  {PROVINCIAS_ARGENTINA.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Domicilio local */}
          <div className="field">
            <label htmlFor="dom-loc-calle">Domicilio local</label>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="dom-loc-calle">Calle *</label>
                <input
                  id="dom-loc-calle"
                  className="input"
                  value={domLocalCalle}
                  onChange={(e) => setDomLocalCalle(e.target.value)}
                  placeholder="Indicar calle"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-nro">Número <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-nro"
                  className="input"
                  value={domLocalNumero}
                  onChange={(e) => setDomLocalNumero(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-piso">Piso <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-piso"
                  className="input"
                  value={domLocalPiso}
                  onChange={(e) => setDomLocalPiso(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-dto">Dto <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-dto"
                  className="input"
                  value={domLocalDto}
                  onChange={(e) => setDomLocalDto(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-entre">Entre calles <span className="hint">(opcional)</span></label>
                <input
                  id="dom-loc-entre"
                  className="input"
                  value={domLocalEntre}
                  onChange={(e) => setDomLocalEntre(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-loc">Localidad *</label>
                <input
                  id="dom-loc-loc"
                  className="input"
                  value={domLocalLocalidad}
                  onChange={(e) => setDomLocalLocalidad(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-cp">Código postal *</label>
                <input
                  id="dom-loc-cp"
                  className="input"
                  value={domLocalCp}
                  onChange={(e) => setDomLocalCp(e.target.value)}
                  placeholder="Ej: 1234"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-part">Partido *</label>
                <input
                  id="dom-loc-part"
                  className="input"
                  value={domLocalPartido}
                  onChange={(e) => setDomLocalPartido(e.target.value)}
                  placeholder="Ej: Capital"
                />
              </div>
              <div className="field">
                <label htmlFor="dom-loc-prov">Provincia *</label>
                <select
                  id="dom-loc-prov"
                  className="select"
                  value={domLocalProvincia}
                  onChange={(e) => setDomLocalProvincia(e.target.value)}
                >
                  {PROVINCIAS_ARGENTINA.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Ocupación */}
          <div className="field">
            <label htmlFor="lugar-trabajo">Lugar de trabajo</label>
            <input
              id="lugar-trabajo"
              className="input"
              value={lugarTrabajo}
              onChange={(e) => setLugarTrabajo(e.target.value)}
              placeholder="Empresa u organización"
            />
          </div>

          <div className="field">
            <label htmlFor="cuit">CUIT / CUIL</label>
            <input
              id="cuit"
              className="input"
              value={cuit}
              onChange={(e) => setCuit(e.target.value)}
              placeholder="Ej: 20-12345678-9"
            />
          </div>

          {/* Botones de acción */}
          <div className="button-group">
            <button
              type="button"
              className="btn btn-primary"
              onClick={manejarGuardar}
              disabled={guardando}
            >
              {guardando
                ? 'Guardando...'
                : `Guardar solicitud ${fichaAsignadaDb ? `#${fichaAsignadaDb}` : fichaNumero ?? ''}`}
            </button>
          </div>

          {/* Mensajes */}
          {mensajes.length > 0 && (
            <div className="messages">
              {mensajes.map((m, i) => (
                <div key={i} className={`message ${m.type}`}>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Ficha generada */}
          <div className="ficha-badge">
            {fichaAsignadaDb ? (
              <>Ficha N.º #{fichaAsignadaDb} · Expediente {expedienteNumero ?? '—'}</>
            ) : fichaNumero && expedienteNumero ? (
              <>Ficha {fichaNumero} · Expediente {expedienteNumero}</>
            ) : (
              'Cargando ficha...'
            )}
          </div>
        </div>

        {/* Familiares */}
        <div className="section-card" id="familiares">
          <h2>Familiares de emergencia</h2>
          <p className="subtitle">
            Agregue hasta 6 personas que puedan ser contactadas en caso de urgencia.
            Se usan solo para llamadas de emergencia.
          </p>

          <div className="familiares-list">
            {familiares.map((f) => (
              <div key={f.id} className="fila">
                <div className="field">
                  <label htmlFor={`par-${f.id}`}>Parentesco</label>
                  <select
                    id={`par-${f.id}`}
                    className="select"
                    value={f.parentesco}
                    onChange={(e) => cambiarParentesco(f.id, e.target.value as Parentesco)}
                  >
                    {PARENTECES.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor={`nome-${f.id}`}>Apellido y nombre *</label>
                  <input
                    id={`nome-${f.id}`}
                    className="input"
                    value={f.apellidoNombre}
                    onChange={(e) => actualizarFamiliar(f.id, 'apellidoNombre', e.target.value)}
                    placeholder="Apellido, nombre"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`edad-${f.id}`}>Edad</label>
                  <input
                    id={`edad-${f.id}`}
                    className="input"
                    value={f.edad}
                    onChange={(e) => actualizarFamiliar(f.id, 'edad', e.target.value)}
                    placeholder="Ej: 45"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`cuil-${f.id}`}>CUIL *</label>
                  <input
                    id={`cuil-${f.id}`}
                    className="input"
                    value={f.cuil}
                    onChange={(e) => actualizarFamiliar(f.id, 'cuil', e.target.value)}
                    placeholder="Ej: 20-12345678-9"
                  />
                </div>
                <div className="field">
                  <label htmlFor={`tel-${f.id}`}>Teléfono *</label>
                  <input
                    id={`tel-${f.id}`}
                    className="input"
                    value={f.telefono}
                    onChange={(e) => actualizarFamiliar(f.id, 'telefono', e.target.value)}
                    placeholder="Ej: 15 1234-5678"
                  />
                </div>
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => quitarFamiliar(f.id)}
                  aria-label={`Quitar familiar ${f.apellidoNombre || 'sin nombre'}`}
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <button type="button" className="add-row" onClick={agregarFamiliar}>
            + Agregar familiar
          </button>

          <div className="field">
            <label htmlFor="observaciones">Observaciones generales</label>
            <textarea
              id="observaciones"
              className="textarea"
              value={observaciones}
              onChange={(e) => setObservaciones(e.target.value)}
              placeholder="Notas, situaciones especiales, etc."
            />
          </div>
        </div>

        {/* Resumen rápido */}
        <div className="section-card" id="resumen">
          <h2>Resumen de la ficha</h2>
          <div className="form-grid">
            <div className="field">
              <label>Ficha</label>
              <div className="ficha-badge">
                <span className="badge-number">
                  {fichaAsignadaDb ? `#${fichaAsignadaDb}` : fichaNumero ?? 'Cargando'}
                </span>
              </div>
            </div>
            <div className="field">
              <label>Expediente</label>
              <div className="ficha-badge">
                <span className="badge-number">{expedienteNumero ?? 'Cargando'}</span>
              </div>
            </div>
            <div className="field">
              <label>Fecha de registro</label>
              <div className="input">{fechaRegistro ?? '—'}</div>
            </div>
            <div className="field">
              <label>Apellido y nombre</label>
              <div className="input">{apellidoNombre || '—'}</div>
            </div>
          </div>
        </div>

        {/* Listado de afiliados para el responsable */}
        <div className="section-card" id="afiliados">
          <h2>Afiliados registrados</h2>
          <p className="subtitle">
            Consulta rápida de fichas cargadas con número asignado automáticamente.
          </p>

          <div className="form-grid" style={{ marginBottom: '1rem' }}>
            <div className="field">
              <label htmlFor="buscar-afiliado">Buscar por ficha, nombre, DNI o teléfono</label>
              <input
                id="buscar-afiliado"
                className="input"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Ej: 1, Pérez, 30123456..."
              />
            </div>
            <div className="field" style={{ alignSelf: 'end' }}>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={cargarAfiliados}
                disabled={cargandoLista}
              >
                {cargandoLista ? 'Actualizando...' : 'Actualizar lista'}
              </button>
            </div>
          </div>

          {afiliadosFiltrados.length === 0 ? (
            <p className="subtitle">
              {cargandoLista ? 'Cargando fichas...' : 'No hay afiliados registrados todavía.'}
            </p>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Ficha</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Apellido y nombre</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>DNI</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Teléfono</th>
                    <th style={{ textAlign: 'left', padding: '0.5rem' }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {afiliadosFiltrados.map((af) => (
                    <tr key={af.id} style={{ borderTop: '1px solid rgba(148, 163, 184, 0.25)' }}>
                      <td style={{ padding: '0.5rem', fontWeight: 700 }}>
                        {af.numero_ficha ? `#${af.numero_ficha}` : '—'}
                      </td>
                      <td style={{ padding: '0.5rem' }}>{af.nombre}</td>
                      <td style={{ padding: '0.5rem' }}>{af.dni}</td>
                      <td style={{ padding: '0.5rem' }}>{af.telefono || '—'}</td>
                      <td style={{ padding: '0.5rem' }}>{af.estado || 'ACTIVO'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}