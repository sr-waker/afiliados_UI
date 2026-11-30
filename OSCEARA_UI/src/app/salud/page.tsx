'use client';

import { useState, useEffect } from 'react';
import type { RegistroSalud } from '@/lib/types';

const hoyISO = (): string => new Date().toISOString().slice(0, 10);

function emptySalud(): RegistroSalud {
  return {
    id: '',
    fichaNumero: '',
    fechaDeclaracion: '',
    sangre: false,
    neurologico: false,
    estomagoIntestino: false,
    vesicula: false,
    piloni: false,
    muscularHueso: false,
    artritis: false,
    congenita: false,
    piel: false,
    dolorPecho: false,
    cardiaco: false,
    hipertension: false,
    epoc: false,
    pulmones: false,
    narizOidos: false,
    vista: false,
    riñones: false,
    haTenidoCirugia: false,
    cirugiaProgramada: false,
    medicamento: false,
    tratamiento: false,
    ginecoObstetrico: false,
    genitalMasculino: false,
    embarazo: '',
    discapacidad: false,
    hepatitisTbcvih: false,
    trastornosAlimentarios: false,
    obesidadCelica: false,
    diabetes: false,
    colecterol: false,
    tiroides: false,
    adicciones: false,
    fumadoresEnGranada: '',
    internacionAnual: '',
    neonatologia: '',
    prematuro: '',
    pesoNacimiento: '',
    diasNeonatologia: '',
    actividadesRiesgo: '',
    htaUltimoAnio: false,
    laboratoriosUltimoAnio: false,
    radiografiasUltimoAnio: false,
    descuentoFarmacia70: false,
    covid: false,
    sintomasCovid: '',
    observacionGeneral: '',
    estado: 'guardado',
    camposFaltantes: [],
  };
}

export default function SaludPage() {
  const [clientReady, setClientReady] = useState(false);
  const [salud, setSalud] = useState<RegistroSalud>(emptySalud);

  useEffect(() => {
    setClientReady(true);

    // Generar id y fecha solo en el cliente (evita usar Date/crypto en SSR).
    if (!salud.id) {
      const generateId = (): string => {
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
          return crypto.randomUUID();
        }
        return `temp-${Date.now()}`;
      };
      setSalud((prev) => ({
        ...prev,
        id: generateId(),
        fechaDeclaracion: new Date().toISOString().slice(0, 10),
      }));
    }
  }, []);

  const updateField = (name: keyof RegistroSalud, value: unknown) => {
    setSalud((prev) => ({ ...prev, [name]: value } as RegistroSalud));
  };

  const toggleField = (name: keyof RegistroSalud) => {
    setSalud((prev) => ({ ...prev, [name]: !(prev[name] as boolean) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí iría la persistencia real (Firestore + cifrado).
    // Por ahora mostramos un mensaje de progreso.
    alert('Se guardó la declaración de salud (digital, no enviada a la obra social).');
  };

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
          <a href="/">← Datos personales</a>
        </nav>
      </header>

      <main className="app-main">
        <div className="section-card">
          <h2>Declaración de salud</h2>
          <p className="subtitle">
            Registra las condiciones pre-existentes, tratamientos, controles recientes
            y observaciones. Los campos son opcionales; puedes completar luego.
          </p>

          <form onSubmit={handleSubmit}>
            {/* Fecha */}
            <div className="field">
              <label htmlFor="fecha-declaracion">Fecha de la declaración</label>
              <input
                id="fecha-declaracion"
                type="date"
                value={salud.fechaDeclaracion}
                onChange={(e) => updateField('fechaDeclaracion', e.target.value)}
              />
            </div>

            {/* Condiciones pre-existentes */}
            <div className="field">
              <label>Condiciones pre-existentes</label>
              <div className="checkbox-grid">
                {[
                  { name: 'sangre', label: 'Enfermedad de la sangre (anemia, leucemia, trastornos de coagulación)' },
                  { name: 'neurologico', label: 'Trastornos neurológicos/psiquiátricos (convulsiones, desmayos, mareos, parálisis, epilepsia)' },
                  { name: 'estomagoIntestino', label: 'Problemas de estómago/intestino/hígado (úlceras, gastritis, hernia, alteraciones hepáticas/vesiculares)' },
                  { name: 'vesicula', label: 'Cálculos en la vesícula' },
                  { name: 'piloni', label: 'Pólipos intestinales (úlceras, gastritis, hernias, alteraciones hepáticas/vesiculares)' },
                  { name: 'muscularHueso', label: 'Enfermedades musculares o de los huesos, columna, cadera, rodilla, mano (cirugía de rodilla)' },
                  { name: 'artritis', label: 'Artritis reumatoide u otras enfermedades articulares' },
                  { name: 'congenita', label: 'Enfermedades congénitas o hereditarias' },
                  { name: 'piel', label: 'Enfermedades de la piel (psoriasis)' },
                  { name: 'dolorPecho', label: 'Dolor de pecho amenaza de infarto' },
                  { name: 'cardiaco', label: 'Problemas cardiacos (hipertensión)' },
                  { name: 'epoc', label: 'EPOC' },
                  { name: 'pulmones', label: 'Problemas de pulmones (asma, bronquitis crónica, alergias)' },
                  { name: 'narizOidos', label: 'Enfermedades de nariz, garganta o oídos' },
                  { name: 'vista', label: 'Problema de la vista (cataratas, graduación de lentes)' },
                  { name: 'riñones', label: 'Problema de riñones' },
                ].map(({ name, label }) => (
                  <label key={name} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!salud[name as string]}
                      onChange={() => toggleField(name as keyof RegistroSalud)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Cirugías y tratamientos */}
            <div className="field">
              <label>Cirugías y tratamientos</label>
              <div className="checkbox-grid">
                {[
                  { name: 'haTenidoCirugia', label: 'Ha tenido alguna cirugía' },
                  { name: 'cirugiaProgramada', label: 'Tiene que realizarse alguna cirugía' },
                  { name: 'medicamento', label: 'Toma o ha tomado algún medicamento' },
                  { name: 'tratamiento', label: 'Realiza algún tipo de tratamiento' },
                ].map(({ name, label }) => (
                  <label key={name} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!salud[name as string]}
                      onChange={() => toggleField(name as keyof RegistroSalud)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Ginecológico / obstétrico */}
            <div className="field">
              <label>Ginecológico / obstétrico</label>
              <div className="checkbox-grid">
                {[
                  { name: 'ginecoObstetrico', label: 'Enfermedades ginecológicas o obstétricas (ovarios, útero, otras)' },
                  { name: 'genitalMasculino', label: 'Trastornos genitales masculinos (hernias, otras)' },
                  { name: 'embarazo', label: 'Embarazo (fecha de última menstruación)' },
                ].map(({ name, label }) => (
                  <label key={name} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!salud[name as string]}
                      onChange={() => toggleField(name as keyof RegistroSalud)}
                    />
                    {label}
                  </label>
                ))}
              </div>
              {salud.ginecoObstetrico && (
                <div className="field">
                  <label htmlFor="embarazo">Fecha de última menstruación</label>
                  <input
                    id="embarazo"
                    type="date"
                    value={salud.embarazo}
                    onChange={(e) => updateField('embarazo', e.target.value)}
                  />
                </div>
              )}
            </div>

            {/* Otras condiciones */}
            <div className="field">
              <label>Otras condiciones</label>
              <div className="checkbox-grid">
                {[
                  { name: 'discapacidad', label: 'Discapacidad' },
                  { name: 'hepatitisTbcvih', label: 'Hepatitis, tuberculosis, VIH/SIDA' },
                  { name: 'trastornosAlimentarios', label: 'Trastornos alimentarios (bulimia, anorexia)' },
                  { name: 'obesidadCelica', label: 'Obesidad o enfermedad celíaca' },
                  { name: 'diabetes', label: 'Diabetes (insulino dependiente o no)' },
                  { name: 'colecterol', label: 'Colecolia / problema de tiroides' },
                  { name: 'tiroides', label: 'Problema de tiroides' },
                  { name: 'adicciones', label: 'Estuvo tratado por adicciones (drogas, alcohol)' },
                ].map(({ name, label }) => (
                  <label key={name} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!salud[name as string]}
                      onChange={() => toggleField(name as keyof RegistroSalud)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Controles recientes */}
            <div className="field">
              <label>Controles recientes</label>
              <div className="checkbox-grid">
                {[
                  { name: 'htaUltimoAnio', label: '¿Se tomó HTA en el último año?' },
                  { name: 'laboratoriosUltimoAnio', label: '¿Se realizaron laboratorios en el último año?' },
                  { name: 'radiografiasUltimoAnio', label: '¿Se realizaron radiografías u otro estudio el último año?' },
                  { name: 'descuentoFarmacia70', label: '¿Tiene descuento del 70% de farmacia en su OS actual?' },
                  { name: 'covid', label: '¿Ha tenido Covid-19?' },
                ].map(({ name, label }) => (
                  <label key={name} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={!!salud[name as string]}
                      onChange={() => toggleField(name as keyof RegistroSalud)}
                    />
                    {label}
                  </label>
                ))}
              </div>
            </div>

            {/* Datos complementarios de internación y riesgo */}
            <div className="field">
              <label htmlFor="fumadores">Fumadores dentro del grupo (cíginas/día)</label>
              <input
                id="fumadores"
                type="text"
                value={salud.fumadoresEnGranada}
                onChange={(e) => updateField('fumadoresEnGranada', e.target.value)}
                placeholder="Ej: 5"
              />
            </div>
            <div className="field">
              <label htmlFor="internacion">Internaciones en el último año</label>
              <input
                id="internacion"
                type="text"
                value={salud.internacionAnual}
                onChange={(e) => updateField('internacionAnual', e.target.value)}
                placeholder="Ej: 1"
              />
            </div>
            <div className="field">
              <label htmlFor="neonatologia">Neonatología al nacer (días)</label>
              <input
                id="neonatologia"
                type="text"
                value={salud.neonatologia}
                onChange={(e) => updateField('neonatologia', e.target.value)}
                placeholder="Ej: 3"
              />
            </div>
            <div className="field">
              <label htmlFor="prematuro">¿Prematuro?</label>
              <select
                value={salud.prematuro}
                onChange={(e) => updateField('prematuro', e.target.value)}
              >
                <option value="">— Sin responder —</option>
                <option value="sí">Sí</option>
                <option value="no">No</option>
              </select>
            </div>
            <div className="field">
              <label htmlFor="peso">Peso de nacimiento</label>
              <input
                id="peso"
                type="text"
                value={salud.pesoNacimiento}
                onChange={(e) => updateField('pesoNacimiento', e.target.value)}
                placeholder="Ej: 3.200 g"
              />
            </div>
            <div className="field">
              <label htmlFor="dias">Días en neonatología</label>
              <input
                id="dias"
                type="text"
                value={salud.diasNeonatologia}
                onChange={(e) => updateField('diasNeonatologia', e.target.value)}
                placeholder="Ej: 5"
              />
            </div>
            <div className="field">
              <label htmlFor="riesgo">Otras actividades de riesgo (deportes, etc.)</label>
              <textarea
                id="riesgo"
                value={salud.actividadesRiesgo}
                onChange={(e) => updateField('actividadesRiesgo', e.target.value)}
                placeholder="Describa..."
              />
            </div>

            {/* Síntomas de Covid */}
            {salud.covid && (
              <div className="field">
                <label htmlFor="sintomas">Síntomas de Covid-19 y días de internación</label>
                <textarea
                  id="sintomas"
                  value={salud.sintomasCovid}
                  onChange={(e) => updateField('sintomasCovid', e.target.value)}
                  placeholder="Describa síntomas y días de internación..."
                />
              </div>
            )}

            {/* Adjuntos (opcionales) */}
            <div className="field">
              <label htmlFor="adjuntos">Adjuntos (opcionales)</label>
              <div className="file-grid">
                <label className="file-item">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          updateField('fotoAdjunto', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <span className="file-label">Foto adjunta</span>
                </label>
                <label className="file-item">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = () => {
                          updateField('firmaAdjunto', reader.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <span className="file-label">Firma adjunta</span>
                </label>
              </div>
            </div>

            {/* Observaciones generales */}
            <div className="field">
              <label htmlFor="observacion">Observaciones generales</label>
              <textarea
                id="observacion"
                value={salud.observacionGeneral}
                onChange={(e) => updateField('observacionGeneral', e.target.value)}
                placeholder="Notas, situaciones especiales, etc."
              />
            </div>

            {/* Botones */}
            <div className="button-group">
              <button type="submit" className="btn btn-primary">
                Guardar declaración
              </button>
              <a href="/" className="btn btn-secondary">
                ← Volver a datos personales
              </a>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
