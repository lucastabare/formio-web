'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import Alert from '@mui/material/Alert'
import Autocomplete from '@mui/material/Autocomplete'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Skeleton from '@mui/material/Skeleton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { AccionesFormulario, CampoAncho, CamposEnColumnas, TarjetaFormulario } from '@/components/comunes/Formulario'
import { ErrorCarga } from '@/components/comunes/ErrorCarga'
import { Encabezado } from '@/components/layout/Encabezado'
import { useCambiosSinGuardar } from '@/hooks/useCambiosSinGuardar'
import { useCarga } from '@/hooks/useCarga'
import { useUsuario } from '@/redux'
import { api, detallesPorCampo } from '@/lib/cliente'
import { notificar } from '@/lib/notificar'
import { esAdmin } from '@/lib/roles'
import type { Ejercicio } from '@/lib/tipos'
import { CargaImagen } from './CargaImagen'
import { cargarFiltros } from './FiltrosEjercicios'
import { cambiosImagenes, type ImagenSlot } from './imagenes'

/** Mismas reglas que la API (ReglasEjercicio). */
export const esquemaEjercicio = z.object({
  nombre: z.string().trim().min(2, 'El nombre tiene que tener entre 2 y 200 caracteres.').max(200, 'El nombre tiene que tener entre 2 y 200 caracteres.'),
  grupoMuscular: z.string().trim().max(60, 'Hasta 60 caracteres.'),
  equipamiento: z.string().trim().max(60, 'Hasta 60 caracteres.'),
  musculosSecundarios: z.array(z.string().trim().min(1).max(40, 'Cada músculo hasta 40 caracteres.')).max(10, 'Hasta 10 músculos secundarios.'),
  instrucciones: z.string().max(5000, 'Hasta 5000 caracteres.'),
})

export type DatosEjercicio = z.infer<typeof esquemaEjercicio>

/** Cuerpo para POST/PUT: textos vacíos → null; instrucciones de a un paso por línea. */
export const cuerpoEjercicio = (d: DatosEjercicio) => ({
  nombre: d.nombre.trim(),
  grupoMuscular: d.grupoMuscular.trim() || null,
  equipamiento: d.equipamiento.trim() || null,
  musculosSecundarios: d.musculosSecundarios.map((m) => m.trim()).filter(Boolean),
  instrucciones:
    d.instrucciones
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .join('\n') || null,
})

const slotsDe = (e: Ejercicio | null): ImagenSlot[] => [0, 1].map((i) => (e?.imagenes[i] ? { tipo: 'actual', url: e.imagenes[i] } : { tipo: 'vacia' }))

export function FormEjercicio({ id }: { id?: string }) {
  const carga = useCarga(() => (id ? api.get<Ejercicio>(`/ejercicios/${id}`) : Promise.resolve(null)), [id])
  if (id && carga.error) return <ErrorCarga mensaje={carga.error} alReintentar={carga.recargar} />
  if (id && (carga.cargando || !carga.datos)) return <Skeleton variant="rounded" height={480} />
  return <Formulario ejercicio={carga.datos} />
}

function Formulario({ ejercicio }: { ejercicio: Ejercicio | null }) {
  const router = useRouter()
  const usuario = useUsuario()
  const admin = esAdmin(usuario?.roles ?? [])
  const catalogo = ejercicio?.origen === 'catalogo'
  const filtros = useCarga(cargarFiltros, [])
  const [slots, setSlots] = useState<ImagenSlot[]>(() => slotsDe(ejercicio))
  const [error, setError] = useState<string | null>(null)
  const form = useForm<DatosEjercicio>({
    resolver: zodResolver(esquemaEjercicio),
    defaultValues: {
      nombre: ejercicio?.nombre ?? '',
      grupoMuscular: ejercicio?.grupoMuscular ?? '',
      equipamiento: ejercicio?.equipamiento ?? '',
      musculosSecundarios: ejercicio?.musculosSecundarios ?? [],
      instrucciones: ejercicio?.instrucciones.join('\n') ?? '',
    },
  })
  const { control, register, handleSubmit, formState, setError: errorCampo } = form
  const imagenesCambiadas = cambiosImagenes(slots).subir.length + cambiosImagenes(slots).quitar.length > 0
  const [guardado, setGuardado] = useState(false)
  useCambiosSinGuardar((formState.isDirty || imagenesCambiadas) && !guardado)

  const musculos = (filtros.datos?.gruposMusculares ?? []).map((o) => o.etiqueta)
  const equipos = (filtros.datos?.equipamientos ?? []).map((o) => o.etiqueta)

  const guardar = handleSubmit(async (datos) => {
    setError(null)
    try {
      const guardadoApi = ejercicio
        ? await api.put<Ejercicio>(`/ejercicios/${ejercicio.id}`, cuerpoEjercicio(datos))
        : await api.post<Ejercicio>('/ejercicios', cuerpoEjercicio(datos))
      const { subir, quitar } = cambiosImagenes(slots)
      const fallidas: string[] = []
      for (const n of quitar) await api.delete(`/ejercicios/${guardadoApi.id}/imagenes/${n}`).catch(() => fallidas.push(`quitar la imagen ${n}`))
      for (const s of subir) await api.subir(`/ejercicios/${guardadoApi.id}/imagenes/${s.numero}`, s.archivo).catch(() => fallidas.push(`subir la imagen ${s.numero}`))
      setGuardado(true)
      if (fallidas.length > 0) notificar.error(`El ejercicio se guardó, pero no se pudo ${fallidas.join(' ni ')}. Probá de nuevo desde Editar.`)
      else notificar.exito(ejercicio ? 'Ejercicio guardado.' : 'Ejercicio creado.')
      router.push('/ejercicios')
    } catch (e) {
      const { campos, general } = detallesPorCampo(e)
      Object.entries(campos).forEach(([c, m]) => errorCampo(c as keyof DatosEjercicio, { message: m }))
      if (general) setError(general)
    }
  })

  const titulo = ejercicio ? (catalogo ? 'Editar traducción' : 'Editar ejercicio') : 'Nuevo ejercicio'
  return (
    <Stack spacing={4}>
      <Encabezado titulo={titulo} migas={[{ etiqueta: 'Ejercicios', href: '/ejercicios' }, { etiqueta: ejercicio?.nombre ?? 'Nuevo' }]} />
      <Box component="form" onSubmit={guardar} noValidate>
        <Stack spacing={4}>
          {error ? <Alert severity="error">{error}</Alert> : null}
          {catalogo ? (
            <Alert severity="info">Es un ejercicio del catálogo: corregís los textos en español. Original: {ejercicio?.nombreOriginal}.</Alert>
          ) : !ejercicio ? (
            <Alert severity="info">{admin ? 'Va a ser global: lo ven todos los profes y sus alumnos.' : 'Va a ser propio: lo ven vos y tus alumnos.'}</Alert>
          ) : null}
          <TarjetaFormulario titulo="Datos">
            <CamposEnColumnas>
              <TextField label="Nombre" required {...register('nombre')} error={Boolean(formState.errors.nombre)} helperText={formState.errors.nombre?.message} />
              <Controller
                control={control}
                name="grupoMuscular"
                render={({ field, fieldState }) => (
                  <Autocomplete
                    freeSolo
                    options={musculos}
                    value={field.value}
                    onChange={(_, v) => field.onChange(v ?? '')}
                    onInputChange={(_, v) => field.onChange(v)}
                    renderInput={(p) => <TextField {...p} label="Músculo principal" error={Boolean(fieldState.error)} helperText={fieldState.error?.message} />}
                  />
                )}
              />
              <Controller
                control={control}
                name="equipamiento"
                render={({ field, fieldState }) => (
                  <Autocomplete
                    freeSolo
                    options={equipos}
                    value={field.value}
                    onChange={(_, v) => field.onChange(v ?? '')}
                    onInputChange={(_, v) => field.onChange(v)}
                    renderInput={(p) => <TextField {...p} label="Equipamiento" error={Boolean(fieldState.error)} helperText={fieldState.error?.message} />}
                  />
                )}
              />
              <CampoAncho>
                <Controller
                  control={control}
                  name="musculosSecundarios"
                  render={({ field, fieldState }) => (
                    <Autocomplete
                      multiple
                      freeSolo
                      options={musculos}
                      value={field.value}
                      onChange={(_, v) => field.onChange(v)}
                      renderTags={(valor, props) => valor.map((m, i) => <Chip {...props({ index: i })} key={m} label={m} size="small" />)}
                      renderInput={(p) => (
                        <TextField
                          {...p}
                          label="Músculos secundarios"
                          error={Boolean(fieldState.error)}
                          helperText={fieldState.error?.message ?? 'Elegí de la lista o escribí y apretá Enter. Hasta 10.'}
                        />
                      )}
                    />
                  )}
                />
              </CampoAncho>
              <CampoAncho>
                <TextField
                  label="Instrucciones"
                  multiline
                  minRows={5}
                  fullWidth
                  {...register('instrucciones')}
                  error={Boolean(formState.errors.instrucciones)}
                  helperText={formState.errors.instrucciones?.message ?? 'Un paso por línea.'}
                />
              </CampoAncho>
            </CamposEnColumnas>
          </TarjetaFormulario>
          <TarjetaFormulario
            titulo="Imágenes"
            descripcion={catalogo ? 'Las imágenes del catálogo no se cambian.' : 'Hasta 2 imágenes: en la app se alternan como un GIF. Se redimensionan a 800 px.'}
          >
            <Box sx={{ display: 'grid', gap: 4, gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, maxWidth: { lg: '66%' } }}>
              {slots.map((s, i) => (
                <CargaImagen
                  key={i}
                  etiqueta={`Imagen ${i + 1}`}
                  slot={s}
                  deshabilitada={catalogo}
                  alCambiar={(nuevo) => setSlots((actuales) => actuales.map((a, j) => (j === i ? nuevo : a)))}
                />
              ))}
            </Box>
            <AccionesFormulario alCancelar={() => router.push('/ejercicios')} guardando={formState.isSubmitting} textoGuardar={ejercicio ? 'Guardar' : 'Crear ejercicio'} />
          </TarjetaFormulario>
        </Stack>
      </Box>
    </Stack>
  )
}
