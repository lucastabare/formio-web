import Box from '@mui/material/Box'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import LinearProgress from '@mui/material/LinearProgress'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import MonitorWeightRounded from '@mui/icons-material/MonitorWeightRounded'
import RestaurantRounded from '@mui/icons-material/RestaurantRounded'
import TrendingDownRounded from '@mui/icons-material/TrendingDownRounded'
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded'
import { Dato, GrillaDatos } from '@/components/comunes/Dato'
import { Kpi } from '@/components/comunes/Kpi'
import { etiquetaDia, fecha, fechaHoraUtc, gramos, kcal, kg, nombreCompleto, numero, porcentaje } from '@/lib/formato'
import type { FichaAlumno } from '@/lib/tipos'
import { colores, pilares } from '@/theme/tokens'

const ACTIVIDAD: Record<string, string> = {
  sedentario: 'Sedentaria',
  ligero: 'Ligera',
  moderado: 'Moderada',
  activo: 'Activa',
  muyActivo: 'Muy activa',
}

export function TabResumen({ ficha }: { ficha: FichaAlumno }) {
  const { usuario, perfil } = ficha
  const c = perfil?.calculados
  const adherencia = usuario.adherencia7d
  return (
    <Stack spacing={3}>
      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' } }}>
        <Kpi etiqueta="Peso actual" icono={<MonitorWeightRounded />} color={pilares.peso} valor={kg(c?.pesoActualKg)} detalle={c?.pesoInicialKg ? `Inicial ${kg(c.pesoInicialKg)}` : undefined} />
        <Kpi
          etiqueta="Kg bajados"
          icono={<TrendingDownRounded />}
          color={pilares.peso}
          valor={kg(c?.kgBajados)}
          detalle={c?.kgParaObjetivo !== null && c?.kgParaObjetivo !== undefined ? `Faltan ${kg(c.kgParaObjetivo)} para el objetivo` : undefined}
        />
        <Kpi etiqueta="IMC" icono={<MonitorWeightRounded />} valor={numero(c?.imc, 1)} detalle={c?.categoriaImc ?? undefined} />
        <Kpi etiqueta="Kcal objetivo" icono={<RestaurantRounded />} color={pilares.comidas} valor={kcal(c?.kcalObjetivo)} detalle={c?.proteinaObjetivoG ? `Proteína ${gramos(c.proteinaObjetivoG)}` : undefined} />
      </Box>

      <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: '1fr', lg: '1fr 1fr' } }}>
        <Card>
          <CardContent>
            <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
              Adherencia y rachas
            </Typography>
            <Stack spacing={5}>
              <Box>
                <Stack direction="row" justifyContent="space-between" sx={{ mb: 2 }}>
                  <Typography sx={{ fontSize: '0.875rem' }}>Últimos 7 días</Typography>
                  <Typography variant="numero" sx={{ fontSize: '0.875rem' }}>
                    {adherencia ? `${adherencia.hechas}/${adherencia.planificadas} · ${adherencia.pct === null ? '—' : porcentaje(adherencia.pct)}` : '—'}
                  </Typography>
                </Stack>
                <LinearProgress
                  variant="determinate"
                  value={adherencia?.pct ?? 0}
                  aria-label="Adherencia de los últimos 7 días"
                  sx={{ height: 8, borderRadius: 4, bgcolor: colores.superficie, '& .MuiLinearProgress-bar': { bgcolor: pilares.entrenamiento } }}
                />
              </Box>
              <GrillaDatos>
                <Dato etiqueta="Racha de gym" numerico valor={`${ficha.gym.actual} días`} detalle={`Mejor: ${ficha.gym.mejor}`} />
                <Dato etiqueta="Racha de actividad" numerico valor={`${ficha.actividad.actual} días`} detalle={`Mejor: ${ficha.actividad.mejor}`} />
                <Dato etiqueta="TMB / TDEE" numerico valor={`${numero(c?.tmbKcal)} / ${numero(c?.tdeeKcal)}`} detalle="kcal por día" />
                <Dato etiqueta="% de grasa" numerico valor={porcentaje(c?.porcentajeGrasa, 1)} />
              </GrillaDatos>
            </Stack>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography variant="h5" component="h2" sx={{ mb: 4 }}>
              Datos
            </Typography>
            <GrillaDatos>
              <Dato etiqueta="Email" valor={usuario.email} />
              <Dato etiqueta="Teléfono" valor={usuario.telefono ?? '—'} />
              <Dato etiqueta="Profe" valor={usuario.profe ? nombreCompleto(usuario.profe) : '—'} />
              <Dato etiqueta="Alta" valor={fechaHoraUtc(usuario.fechaAlta).slice(0, 10)} />
              <Dato etiqueta="Último ingreso" valor={usuario.fechaUltimoLogin ? fechaHoraUtc(usuario.fechaUltimoLogin) : 'Nunca'} />
              <Dato etiqueta="Edad" valor={perfil?.edad ? `${perfil.edad} años` : '—'} />
              <Dato etiqueta="Altura" valor={perfil?.alturaCm ? `${numero(perfil.alturaCm)} cm` : '—'} />
              <Dato etiqueta="Sexo" valor={perfil?.sexo === 'masculino' ? 'Masculino' : perfil?.sexo === 'femenino' ? 'Femenino' : '—'} />
              <Dato etiqueta="Actividad" valor={perfil ? (ACTIVIDAD[perfil.nivelActividad] ?? perfil.nivelActividad) : '—'} />
              <Dato etiqueta="Objetivo" valor={kg(perfil?.pesoObjetivoKg)} />
              <Dato
                etiqueta="Días de gym"
                valor={perfil && perfil.diasGym.length > 0 ? perfil.diasGym.map((d) => etiquetaDia(d).slice(0, 3)).join(', ') : '—'}
                detalle={perfil ? `a las ${perfil.horaGym.slice(0, 5)}` : undefined}
              />
              <Dato etiqueta="Peso inicial" valor={kg(c?.pesoInicialKg)} detalle={c?.fechaPesoInicial ? fecha(c.fechaPesoInicial) : undefined} />
            </GrillaDatos>
            {perfil && !perfil.completo ? (
              <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 4, color: 'warning.main' }}>
                <TrendingUpRounded fontSize="small" />
                <Typography sx={{ fontSize: '0.8125rem' }}>El alumno todavía no completó su perfil en la app.</Typography>
              </Stack>
            ) : null}
          </CardContent>
        </Card>
      </Box>
    </Stack>
  )
}
