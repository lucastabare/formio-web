'use client'

import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import DialogActions from '@mui/material/DialogActions'
import Button from '@mui/material/Button'
import BlockRounded from '@mui/icons-material/BlockRounded'
import CheckCircleOutlineRounded from '@mui/icons-material/CheckCircleOutlineRounded'
import EditRounded from '@mui/icons-material/EditRounded'
import KeyRounded from '@mui/icons-material/KeyRounded'
import SwapHorizRounded from '@mui/icons-material/SwapHorizRounded'
import { DialogoConfirmar } from '@/components/comunes/DialogoConfirmar'
import type { AccionMenu } from '@/components/comunes/MenuAcciones'
import { api } from '@/lib/cliente'
import { nombreCompleto } from '@/lib/formato'
import { mensajeDeError, notificar } from '@/lib/notificar'
import type { Usuario } from '@/lib/tipos'
import { DialogoEditarUsuario } from './DialogoEditarUsuario'
import { ModalPasswordTemporal, type DatosPasswordTemporal } from './ModalPasswordTemporal'
import { SelectorProfe } from './SelectorProfe'

type Dialogo = { tipo: 'editar' | 'resetear' | 'estado' | 'profe'; usuario: Usuario } | null

/**
 * Acciones sobre un usuario (alumno o profe): editar, resetear contraseña (con el modal de la temporal), activar o
 * desactivar y, solo admin, reasignar el profe. Devuelve las acciones para un menú "⋯" y los diálogos a renderizar.
 */
export function useAccionesUsuario({ tipo, esAdmin, alCambiar }: { tipo: 'alumno' | 'profe'; esAdmin: boolean; alCambiar: (u: Usuario) => void }) {
  const [dialogo, setDialogo] = useState<Dialogo>(null)
  const [password, setPassword] = useState<DatosPasswordTemporal | null>(null)
  const [enviando, setEnviando] = useState(false)
  const [profeId, setProfeId] = useState('')

  const acciones = (u: Usuario): AccionMenu[] =>
    ([] as (AccionMenu | null)[]).concat([
      { id: 'editar', etiqueta: 'Editar datos', icono: <EditRounded fontSize="small" />, alElegir: () => setDialogo({ tipo: 'editar', usuario: u }) },
      { id: 'resetear', etiqueta: 'Resetear contraseña', icono: <KeyRounded fontSize="small" />, alElegir: () => setDialogo({ tipo: 'resetear', usuario: u }) },
      tipo === 'alumno' && esAdmin
        ? {
            id: 'profe',
            etiqueta: 'Reasignar profe',
            icono: <SwapHorizRounded fontSize="small" />,
            alElegir: () => {
              setProfeId(u.profe?.id ?? '')
              setDialogo({ tipo: 'profe', usuario: u })
            },
          }
        : null,
      u.activo
        ? { id: 'desactivar', etiqueta: 'Desactivar', icono: <BlockRounded fontSize="small" />, peligro: true, alElegir: () => setDialogo({ tipo: 'estado', usuario: u }) }
        : { id: 'activar', etiqueta: 'Activar', icono: <CheckCircleOutlineRounded fontSize="small" />, alElegir: () => setDialogo({ tipo: 'estado', usuario: u }) },
    ]).filter((a): a is AccionMenu => a !== null)

  const ejecutar = async (accion: () => Promise<void>) => {
    setEnviando(true)
    try {
      await accion()
      setDialogo(null)
    } catch (e) {
      notificar.error(mensajeDeError(e))
    } finally {
      setEnviando(false)
    }
  }

  const resetear = (u: Usuario) =>
    ejecutar(async () => {
      const r = await api.post<{ passwordTemporal: string }>(`/usuarios/${u.id}/resetear-password`)
      setPassword({ nombre: u.nombre, email: u.email, passwordTemporal: r.passwordTemporal, tipo, nuevo: false })
      alCambiar({ ...u, debeCambiarPassword: true })
    })

  const cambiarEstado = (u: Usuario) =>
    ejecutar(async () => {
      const r = await api.post<Usuario>(`/usuarios/${u.id}/${u.activo ? 'desactivar' : 'activar'}`)
      notificar.exito(u.activo ? `${nombreCompleto(u)} quedó desactivado.` : `${nombreCompleto(u)} quedó activo.`)
      alCambiar(r)
    })

  const reasignar = (u: Usuario) =>
    ejecutar(async () => {
      const r = await api.put<Usuario>(`/usuarios/${u.id}/profe`, { profeId })
      notificar.exito('Profe reasignado.')
      alCambiar(r)
    })

  const actual = dialogo?.usuario
  const dialogos = (
    <>
      <DialogoEditarUsuario
        usuario={dialogo?.tipo === 'editar' ? dialogo.usuario : null}
        alCerrar={() => setDialogo(null)}
        alGuardar={(u) => {
          setDialogo(null)
          alCambiar(u)
        }}
      />
      <DialogoConfirmar
        abierto={dialogo?.tipo === 'resetear'}
        titulo="Resetear contraseña"
        texto={`Se genera una contraseña temporal nueva para ${nombreCompleto(actual)} y la actual deja de funcionar. Al entrar le va a pedir que la cambie.`}
        textoConfirmar="Resetear"
        cargando={enviando}
        alConfirmar={() => actual && void resetear(actual)}
        alCerrar={() => setDialogo(null)}
      />
      <DialogoConfirmar
        abierto={dialogo?.tipo === 'estado'}
        titulo={actual?.activo ? 'Desactivar usuario' : 'Activar usuario'}
        texto={
          actual?.activo
            ? `${nombreCompleto(actual)} no va a poder entrar y se cierran sus sesiones abiertas. Sus datos se conservan.`
            : `${nombreCompleto(actual)} va a poder volver a entrar con su contraseña.`
        }
        textoConfirmar={actual?.activo ? 'Desactivar' : 'Activar'}
        peligro={actual?.activo}
        cargando={enviando}
        alConfirmar={() => actual && void cambiarEstado(actual)}
        alCerrar={() => setDialogo(null)}
      />
      <Dialog open={dialogo?.tipo === 'profe'} onClose={enviando ? undefined : () => setDialogo(null)} maxWidth="xs" fullWidth aria-labelledby="reasignar-titulo">
        <DialogTitle id="reasignar-titulo">Reasignar profe</DialogTitle>
        <DialogContent>
          <SelectorProfe label="Profe a cargo" valor={profeId} alCambiar={setProfeId} fullWidth sx={{ mt: 2 }} />
        </DialogContent>
        <DialogActions sx={{ px: 6, pb: 5, gap: 2 }}>
          <Button color="inherit" onClick={() => setDialogo(null)} disabled={enviando}>
            Cancelar
          </Button>
          <Button variant="principal" disabled={enviando || !profeId || profeId === actual?.profe?.id} onClick={() => actual && void reasignar(actual)}>
            Reasignar
          </Button>
        </DialogActions>
      </Dialog>
      <ModalPasswordTemporal datos={password} alCerrar={() => setPassword(null)} />
    </>
  )

  return { acciones, dialogos, mostrarPassword: setPassword }
}
