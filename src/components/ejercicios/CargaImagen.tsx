'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import AddPhotoAlternateRounded from '@mui/icons-material/AddPhotoAlternateRounded'
import DeleteOutlineRounded from '@mui/icons-material/DeleteOutlineRounded'
import UndoRounded from '@mui/icons-material/UndoRounded'
import { colores } from '@/theme/tokens'
import { TIPOS_IMAGEN, validarImagen, type ImagenSlot } from './imagenes'

/** Una imagen: arrastrar y soltar o elegir el archivo, con preview, validación y quitar. */
export function CargaImagen({ etiqueta, slot, alCambiar, deshabilitada }: {
  etiqueta: string
  slot: ImagenSlot
  alCambiar: (s: ImagenSlot) => void
  deshabilitada?: boolean
}) {
  const input = useRef<HTMLInputElement>(null)
  const [arrastrando, setArrastrando] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const vista = slot.tipo === 'actual' ? slot.url : slot.tipo === 'nueva' ? slot.vista : null

  const elegir = (archivo: File | undefined) => {
    if (!archivo) return
    const problema = validarImagen(archivo)
    setError(problema)
    if (problema) return
    alCambiar({ tipo: 'nueva', archivo, vista: URL.createObjectURL(archivo) })
  }

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8125rem', color: 'text.secondary', mb: 2 }}>{etiqueta}</Typography>
      <Box
        role="button"
        tabIndex={deshabilitada ? -1 : 0}
        aria-label={`${etiqueta}: ${vista ? 'cambiar imagen' : 'elegir o soltar una imagen'}`}
        aria-disabled={deshabilitada}
        onClick={() => !deshabilitada && input.current?.click()}
        onKeyDown={(e) => {
          if (!deshabilitada && (e.key === 'Enter' || e.key === ' ')) {
            e.preventDefault()
            input.current?.click()
          }
        }}
        onDragOver={(e) => {
          e.preventDefault()
          if (!deshabilitada) setArrastrando(true)
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => {
          e.preventDefault()
          setArrastrando(false)
          if (!deshabilitada) elegir(e.dataTransfer.files?.[0])
        }}
        data-testid={`carga-${etiqueta}`}
        sx={{
          position: 'relative',
          aspectRatio: '4 / 3',
          borderRadius: 2,
          border: `2px dashed ${arrastrando ? colores.rojoHighlight : error ? colores.rojoHighlight : colores.borde}`,
          bgcolor: arrastrando ? colores.rojoIndicador : colores.superficie,
          display: 'grid',
          placeItems: 'center',
          overflow: 'hidden',
          cursor: deshabilitada ? 'not-allowed' : 'pointer',
          opacity: deshabilitada ? 0.5 : 1,
        }}
      >
        {vista ? (
          <Image src={vista} alt={`Vista previa de ${etiqueta}`} fill unoptimized style={{ objectFit: 'cover' }} />
        ) : (
          <Stack alignItems="center" spacing={2} sx={{ p: 4, textAlign: 'center', color: 'text.secondary' }}>
            <AddPhotoAlternateRounded sx={{ fontSize: 36 }} aria-hidden />
            <Typography sx={{ fontSize: '0.8125rem' }}>{slot.tipo === 'quitada' ? 'Se va a quitar al guardar' : 'Arrastrá una imagen o hacé clic'}</Typography>
            <Typography sx={{ fontSize: '0.75rem', color: 'text.disabled' }}>JPG, PNG o WEBP · hasta 2 MB</Typography>
          </Stack>
        )}
        <input
          ref={input}
          type="file"
          hidden
          accept={TIPOS_IMAGEN.join(',')}
          onChange={(e) => {
            elegir(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </Box>
      {error ? (
        <Typography role="alert" sx={{ fontSize: '0.75rem', color: 'error.main', mt: 1 }}>
          {error}
        </Typography>
      ) : null}
      {!deshabilitada && (slot.tipo === 'actual' || slot.tipo === 'nueva' || slot.tipo === 'quitada') ? (
        <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1 }}>
          {slot.tipo === 'quitada' ? (
            <Button size="small" color="inherit" startIcon={<UndoRounded />} onClick={() => alCambiar({ tipo: 'actual', url: slot.url })}>
              Deshacer
            </Button>
          ) : (
            <Button
              size="small"
              color="inherit"
              startIcon={<DeleteOutlineRounded />}
              onClick={() => alCambiar(slot.tipo === 'actual' ? { tipo: 'quitada', url: slot.url } : { tipo: 'vacia' })}
            >
              Quitar
            </Button>
          )}
        </Stack>
      ) : null}
    </Box>
  )
}
