/** Contratos de la API (docs.md 12.x) tal como llegan por el BFF: enums en camelCase, fechas DateOnly "YYYY-MM-DD". */

export type Rol = 'admin' | 'profe' | 'alumno'
export type DiaSemana = 'lunes' | 'martes' | 'miercoles' | 'jueves' | 'viernes' | 'sabado' | 'domingo'
export type OrigenPlan = 'generado' | 'asignado'
export type OrigenEjercicio = 'catalogo' | 'global' | 'propio'
export type ObjetivoPlantilla = 'bajarDePeso' | 'fuerza' | 'general'
export type NivelPlantilla = 'principiante' | 'intermedio' | 'avanzado'
export type TipoComida = 'desayuno' | 'almuerzo' | 'merienda' | 'cena' | 'colacion'
export type EstadoSesion = 'enCurso' | 'completada' | 'cancelada'

export interface Paginado<T> {
  items: T[]
  total: number
  pagina: number
  tamanio: number
}

export interface PersonaRef {
  id: string
  nombre: string
  apellido: string
}

export interface Adherencia {
  hechas: number
  planificadas: number
  pct: number | null
}

export interface PlanResumen {
  id: string
  nombre: string
  origen: OrigenPlan
  semanaVigente: number
  cantidadSemanas: number | null
  terminado: boolean
  fechaInicio: string
}

export interface Usuario {
  id: string
  nombre: string
  apellido: string
  email: string
  telefono: string | null
  roles: Rol[]
  activo: boolean
  debeCambiarPassword: boolean
  fechaAlta: string
  fechaUltimoLogin: string | null
  profe: PersonaRef | null
  creadoPor: PersonaRef | null
  plan: PlanResumen | null
  ultimoPesaje: { fecha: string; pesoKg: number } | null
  adherencia7d: Adherencia | null
  cantidadAlumnos: number | null
}

export interface AltaUsuario {
  usuario: Usuario
  passwordTemporal: string
  plan: { alumnoId: string; planId: string; planAnteriorId: string | null } | null
}

export interface DashboardSeguimiento {
  alumnosActivos: number
  adherencia7d: Adherencia
  sinPesajeHoy: PersonaRef[]
  sinEntrenar: { alumno: PersonaRef; diasSinEntrenar: number; ultimaSesion: string | null }[]
  planesTerminados: { alumno: PersonaRef; plan: PlanResumen }[]
  ultimosLogros: { alumno: PersonaRef; tipo: string; titulo: string; fecha: string }[]
  porAlumno: ({ alumno: PersonaRef } & Adherencia)[]
}

export interface Calculados {
  pesoActualKg: number | null
  pesoInicialKg: number | null
  fechaPesoInicial: string | null
  pesoMinimoKg: number | null
  imc: number | null
  categoriaImc: string | null
  tmbKcal: number | null
  tdeeKcal: number | null
  kcalObjetivo: number | null
  proteinaObjetivoG: number | null
  porcentajeGrasa: number | null
  kgBajados: number | null
  kgParaObjetivo: number | null
  progresoObjetivoPct: number | null
}

export interface Perfil {
  id: string
  edad: number | null
  sexo: 'masculino' | 'femenino' | null
  alturaCm: number | null
  nivelActividad: string
  pesoObjetivoKg: number | null
  diasGym: DiaSemana[]
  horaGym: string
  completo: boolean
  calculados: Calculados
}

export interface Racha {
  actual: number
  mejor: number
  ultimaFecha: string | null
}

export interface FichaAlumno {
  usuario: Usuario
  perfil: Perfil | null
  gym: Racha
  actividad: Racha
}

export interface ProgresoPeso {
  desde: string
  hasta: string
  serie: { fecha: string; pesoKg: number | null; mediaMovil7: number | null }[]
  pesoInicialKg: number | null
  fechaPesoInicial: string | null
  pesoActualKg: number | null
  pesoObjetivoKg: number | null
  kgBajados: number | null
  kgParaObjetivo: number | null
  progresoObjetivoPct: number | null
  ritmoSemanalKg: number | null
  fechaEstimadaObjetivo: string | null
}

export interface Medicion {
  id: string
  fecha: string
  cinturaCm: number
  cuelloCm: number
  caderaCm: number | null
  pechoCm: number | null
  brazoCm: number | null
  musloCm: number | null
  porcentajeGrasa: number | null
  nota: string | null
}

export interface DiaCalorias {
  fecha: string
  cantidadComidas: number
  kcalConsumidas: number
  kcalObjetivo: number | null
  kcalQuemadas: { cinta: number; gym: number; total: number }
  kcalNetas: number | null
  balanceKcal: number | null
  proteinaG: number
  proteinaObjetivoG: number | null
}

export interface HistorialCalorias {
  desde: string
  hasta: string
  dias: DiaCalorias[]
  diasConRegistro: number
  diasTotales: number
}

export interface ItemComida {
  id: string
  descripcion: string
  gramos: number
  kcal: number
  proteinaG: number
  carbohidratosG: number
  grasaG: number
}

export interface Comida {
  id: string
  fecha: string
  tipo: TipoComida
  hora: string | null
  nota: string | null
  kcalTotal: number
  proteinaG: number
  carbohidratosG: number
  grasaG: number
  items: ItemComida[]
}

export interface SesionResumen {
  id: string
  fecha: string
  codigoRutina: string
  semana: number
  estado: EstadoSesion
  fechaHoraInicio: string
  fechaHoraFin: string | null
  cantidadSeries: number
  volumenKg: number
}

export interface Serie {
  id: string
  clave: string
  nombre: string
  numeroSerie: number
  pesoKg: number | null
  reps: number | null
  duracionSeg: number | null
}

export interface SesionDetalle {
  id: string
  fecha: string
  codigoRutina: string
  estado: EstadoSesion
  duracionMin: number | null
  nota: string | null
  series: Serie[]
}

export interface SesionCinta {
  id: string
  fecha: string
  minutos: number
  velocidadKmh: number
  inclinacionPct: number
  kcalEstimadas: number
  nota: string | null
}

export interface HistorialCinta {
  sesiones: SesionCinta[]
  totalMinutos: number
  totalKcal: number
}

export interface Logro {
  id: string
  tipo: string
  titulo: string
  descripcion: string
  valor: number
  fecha: string
}

export interface Nota {
  id: string
  texto: string
  autor: PersonaRef | null
  editable: boolean
  fechaCreacion: string
  fechaModificacion: string | null
}

/** Árbol de plantillas y planes (12.4). */
export interface EjercicioArbol {
  id: string
  ejercicioId: string
  nombre: string
  grupoMuscular: string | null
  miniatura: string | null
  imagenes: string[]
  series: number
  repsMin: number | null
  repsMax: number | null
  duracionMin: number | null
  duracionSeg: number | null
  descansoSeg: number
  indicacion: string | null
}

export interface RutinaArbol {
  id: string
  letra: string
  nombre: string
  diaSugerido: DiaSemana | null
  ejercicios: EjercicioArbol[]
}

export interface SemanaArbol {
  numero: number
  rutinas: RutinaArbol[]
}

export interface PlanAlumno {
  id: string
  nombre: string
  descripcion: string
  origen: OrigenPlan
  plantillaId: string | null
  activo: boolean
  fechaInicio: string
  fechaFin: string | null
  semanaVigente: number
  cantidadSemanas: number | null
  terminado: boolean
  asignadoPor: PersonaRef | null
  editable: boolean
  semanas: SemanaArbol[]
}

export interface PlanHistorial {
  id: string
  nombre: string
  origen: OrigenPlan
  plantillaId: string | null
  activo: boolean
  fechaInicio: string
  fechaFin: string | null
  cantidadSemanas: number | null
  sesionesCompletadas: number
  asignadoPor: PersonaRef | null
}

export interface PlantillaResumen {
  id: string
  nombre: string
  descripcion: string | null
  objetivo: ObjetivoPlantilla
  nivel: NivelPlantilla
  global: boolean
  propietario: PersonaRef | null
  semanas: number
  diasPorSemana: number
  asignacionesActivas: number
  editable: boolean
  fechaModificacion: string
}

export interface Plantilla {
  id: string
  nombre: string
  descripcion: string | null
  objetivo: ObjetivoPlantilla
  nivel: NivelPlantilla
  global: boolean
  propietario: PersonaRef | null
  editable: boolean
  asignacionesActivas: number
  fechaModificacion: string
  semanas: SemanaArbol[]
}

export interface EjercicioResumen {
  id: string
  nombre: string
  nombreOriginal: string
  grupoMuscular: string | null
  equipamiento: string | null
  origen: OrigenEjercicio
  miniatura: string | null
  imagenes: string[]
  creadoPor: PersonaRef | null
}

export interface Ejercicio extends EjercicioResumen {
  idExterno: string
  musculosSecundarios: string[]
  nivel: string | null
  categoria: string | null
  mecanica: string | null
  instrucciones: string[]
  instruccionesTraducidas: boolean
  editable: boolean
}

export interface OpcionFiltro {
  valor: string
  etiqueta: string
}

export interface FiltrosEjercicios {
  gruposMusculares: OpcionFiltro[]
  equipamientos: OpcionFiltro[]
}
