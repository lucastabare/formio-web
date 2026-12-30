import type { DashboardSeguimiento, FichaAlumno, Usuario } from '@/lib/tipos'

export const alumno = (extra: Partial<Usuario> = {}): Usuario => ({
  id: 'a1',
  nombre: 'Martina',
  apellido: 'Gómez',
  email: 'martina@formio.test',
  telefono: null,
  roles: ['alumno'],
  activo: true,
  debeCambiarPassword: false,
  fechaAlta: '2026-12-01T12:00:00',
  fechaUltimoLogin: null,
  profe: { id: 'p1', nombre: 'Lucía', apellido: 'Pérez' },
  creadoPor: null,
  plan: { id: 'pl1', nombre: 'Inicial bajo impacto', origen: 'asignado', semanaVigente: 2, cantidadSemanas: 8, terminado: false, fechaInicio: '2026-12-21' },
  ultimoPesaje: { fecha: '2026-12-30', pesoKg: 81.4 },
  adherencia7d: { hechas: 2, planificadas: 3, pct: 66.7 },
  cantidadAlumnos: null,
  ...extra,
})

export const dashboard = (extra: Partial<DashboardSeguimiento> = {}): DashboardSeguimiento => ({
  alumnosActivos: 12,
  adherencia7d: { hechas: 20, planificadas: 30, pct: 66.7 },
  sinPesajeHoy: [{ id: 'a1', nombre: 'Martina', apellido: 'Gómez' }],
  sinEntrenar: [
    { alumno: { id: 'a1', nombre: 'Martina', apellido: 'Gómez' }, diasSinEntrenar: 4, ultimaSesion: '2026-12-26' },
    { alumno: { id: 'a2', nombre: 'Juan', apellido: 'Ruiz' }, diasSinEntrenar: 9999, ultimaSesion: null },
  ],
  planesTerminados: [
    {
      alumno: { id: 'a3', nombre: 'Ana', apellido: 'López' },
      plan: { id: 'x', nombre: 'Fuerza 4 semanas', origen: 'asignado', semanaVigente: 4, cantidadSemanas: 4, terminado: true, fechaInicio: '2026-11-30' },
    },
  ],
  ultimosLogros: [{ alumno: { id: 'a1', nombre: 'Martina', apellido: 'Gómez' }, tipo: 'kgBajado', titulo: 'Bajaste 5 kg', fecha: '2026-12-29T10:00:00' }],
  porAlumno: [{ alumno: { id: 'a1', nombre: 'Martina', apellido: 'Gómez' }, hechas: 2, planificadas: 3, pct: 66.7 }],
  ...extra,
})

export const ficha = (extra: Partial<FichaAlumno> = {}): FichaAlumno => ({
  usuario: alumno(),
  perfil: {
    id: 'pf1',
    edad: 34,
    sexo: 'femenino',
    alturaCm: 165,
    nivelActividad: 'ligero',
    pesoObjetivoKg: 70,
    diasGym: ['lunes', 'miercoles', 'viernes'],
    horaGym: '19:00:00',
    completo: true,
    calculados: {
      pesoActualKg: 81.4,
      pesoInicialKg: 86,
      fechaPesoInicial: '2026-10-01',
      pesoMinimoKg: 81.2,
      imc: 29.9,
      categoriaImc: 'Sobrepeso',
      tmbKcal: 1500,
      tdeeKcal: 2060,
      kcalObjetivo: 1650,
      proteinaObjetivoG: 130,
      porcentajeGrasa: 33.2,
      kgBajados: 4.6,
      kgParaObjetivo: 11.4,
      progresoObjetivoPct: 28.8,
    },
  },
  gym: { actual: 3, mejor: 7, ultimaFecha: '2026-12-29' },
  actividad: { actual: 5, mejor: 12, ultimaFecha: '2026-12-30' },
  ...extra,
})
