import { Suspense } from 'react'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import DashboardClient from '@/components/DashboardClient'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

interface DashboardPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const cookieStore = await cookies()
  const numeroEmpleado = cookieStore.get('usuario_num')?.value
  const resolvedSearchParams = await searchParams

  if (!numeroEmpleado) {
    const destinoDashboard = resolvedSearchParams?.tab
      ? `/dashboard?tab=${encodeURIComponent(resolvedSearchParams.tab)}`
      : '/dashboard'
    redirect(`/login?callbackUrl=${encodeURIComponent(destinoDashboard)}`)
  }

  // 1. Buscar al usuario y sus familiares relacionados
  const usuarioRaw = await prisma.usuario.findUnique({
    where: { numeroEmpleado },
    include: {
      familiares: true,
    },
  })

  // Sanitizar el objeto usuario para asegurar compatibilidad estricta de tipos
  const usuario = usuarioRaw
    ? {
        ...usuarioRaw,
        email: usuarioRaw.email ?? '',
        puesto: usuarioRaw.puesto ?? '',
        departamento: usuarioRaw.departamento ?? '',
        fechaIngreso: usuarioRaw.fechaIngreso ?? '',
        curp: usuarioRaw.curp ?? '',
        nss: usuarioRaw.nss ?? '',
        tipoSangre: usuarioRaw.tipoSangre ?? '',
        contactoEmergenciaNombre: usuarioRaw.contactoEmergenciaNombre ?? '',
        contactoEmergenciaTelefono: usuarioRaw.contactoEmergenciaTelefono ?? '',
        vigencia: usuarioRaw.vigencia ?? '',
      }
    : {
        nombreCompleto: 'Usuario',
        numeroEmpleado: '',
        email: '',
        puesto: '',
        departamento: '',
        fechaIngreso: '',
        curp: '',
        nss: '',
        tipoSangre: '',
        contactoEmergenciaNombre: '',
        contactoEmergenciaTelefono: '',
        vigencia: '',
        rol: 'agremiado',
        password: '',
        createdAt: new Date(),
        id: '',
        familiares: [],
      }

  // 2. Buscar las solicitudes de becas de este empleado
  const solicitudesBecasRaw = await prisma.solicitudBeca.findMany({
    where: { numeroEmpleado },
    orderBy: { createdAt: 'desc' },
  })

  // 3. Buscar las solicitudes de nacimiento de este empleado
  const solicitudesNacimientoRaw = await prisma.solicitudNacimiento.findMany({
    where: { numeroEmpleado },
    orderBy: { createdAt: 'desc' },
  })

  // 4. Buscar las solicitudes de matrimonio de este empleado
  const solicitudesMatrimonioRaw = await prisma.solicitudMatrimonio.findMany({
    where: { numeroEmpleado },
    orderBy: { createdAt: 'desc' },
  })

  // 5. Buscar las solicitudes de útiles escolares de este empleado
  const solicitudesUtilesRaw = await prisma.solicitudUtiles.findMany({
    where: { numeroEmpleado },
    orderBy: { createdAt: 'desc' },
  })

  // 6. Buscar las solicitudes de materiales de este empleado
  const solicitudesMaterialesRaw = await prisma.solicitudMaterial.findMany({
    where: { numeroEmpleado },
    orderBy: { createdAt: 'desc' },
  })

  // 7. Buscar la solicitud única de jubilación de este empleado
  const solicitudJubilacionRaw = await prisma.solicitudJubilacion.findUnique({
    where: { numeroEmpleado },
  })

  const initialBecas = solicitudesBecasRaw.map((item) => ({
    id: item.id,
    folio: `BEC-2026-${item.id.slice(0, 4).toUpperCase()}`,
    hijo: item.nombreHijo,
    nivel: item.nivelEducativo,
    estatus: item.estatus || 'En Revisión',
    motivoRechazo: item.motivoRechazo ?? null,
    notificacionVista: item.notificacionVista ?? false,
    fechaGestion: item.fechaGestion ? item.fechaGestion.toISOString() : null,
    fecha: item.createdAt.toISOString(),
  }))

  const initialNacimientos = solicitudesNacimientoRaw.map((item) => ({
    id: item.id,
    folio: `NAC-2026-${item.id.slice(0, 4).toUpperCase()}`,
    nombreHijo: item.nombreHijo,
    estatus: item.estatus || 'En Revisión',
    motivoRechazo: item.motivoRechazo ?? null,
    notificacionVista: item.notificacionVista ?? false,
    fechaGestion: item.fechaGestion ? item.fechaGestion.toISOString() : null,
    fecha: item.createdAt.toISOString(),
  }))

  const initialMatrimonios = solicitudesMatrimonioRaw.map((item) => ({
    id: item.id,
    folio: `MATR-2026-${item.id.slice(0, 4).toUpperCase()}`,
    nombreConyuge: item.nombreConyuge,
    tipoUnion: item.tipoUnion,
    estatus: item.estatus || 'En Revisión',
    motivoRechazo: item.motivoRechazo ?? null,
    notificacionVista: item.notificacionVista ?? false,
    fechaGestion: item.fechaGestion ? item.fechaGestion.toISOString() : null,
    fecha: item.createdAt.toISOString(),
  }))

  const initialUtiles = solicitudesUtilesRaw.map((item) => ({
    id: item.id,
    folio: `UTIL-2026-${item.id.slice(0, 4).toUpperCase()}`,
    hijo: item.nombreHijo,
    nivel: item.nivelEducativo,
    estatus: item.estatus || 'En Revisión',
    motivoRechazo: item.motivoRechazo ?? null,
    notificacionVista: item.notificacionVista ?? false,
    fechaGestion: item.fechaGestion ? item.fechaGestion.toISOString() : null,
    fecha: item.createdAt.toISOString(),
  }))

  const initialMateriales = solicitudesMaterialesRaw.map((item) => ({
    id: item.id,
    folio: `MAT-2026-${item.id.slice(0, 4).toUpperCase()}`,
    domicilio: item.domicilioInmueble,
    cantidadTepetate: item.cantidadTepetate,
    cantidadArena: item.cantidadArena,
    cantidadGrava: item.cantidadGrava,
    cantidadPiedraNegra: item.cantidadPiedraNegra,
    cantidadCantera: item.cantidadCantera,
    estatus: item.estatus || 'En Revisión',
    motivoRechazo: item.motivoRechazo ?? null,
    notificacionVista: item.notificacionVista ?? false,
    fechaGestion: item.fechaGestion ? item.fechaGestion.toISOString() : null,
    fecha: item.createdAt.toISOString(),
  }))

  const initialJubilaciones = solicitudJubilacionRaw
    ? [
        {
          id: solicitudJubilacionRaw.id,
          folio: `JUB-2026-${solicitudJubilacionRaw.id.slice(0, 4).toUpperCase()}`,
          telefonoContacto: solicitudJubilacionRaw.telefonoContacto,
          actaNacimientoUrl: solicitudJubilacionRaw.actaNacimientoUrl,
          actaNacimientoEstatus: solicitudJubilacionRaw.actaNacimientoEstatus || 'En Revisión',
          actaNacimientoMotivo: solicitudJubilacionRaw.actaNacimientoMotivo ?? null,
          ineUrl: solicitudJubilacionRaw.ineUrl,
          ineEstatus: solicitudJubilacionRaw.ineEstatus || 'En Revisión',
          ineMotivo: solicitudJubilacionRaw.ineMotivo ?? null,
          semanasCotizadasImssUrl: solicitudJubilacionRaw.semanasCotizadasImssUrl,
          semanasCotizadasImssEstatus: solicitudJubilacionRaw.semanasCotizadasImssEstatus || 'En Revisión',
          semanasCotizadasImssMotivo: solicitudJubilacionRaw.semanasCotizadasImssMotivo ?? null,
          recibosNominaUrl: solicitudJubilacionRaw.recibosNominaUrl,
          recibosNominaEstatus: solicitudJubilacionRaw.recibosNominaEstatus || 'En Revisión',
          recibosNominaMotivo: solicitudJubilacionRaw.recibosNominaMotivo ?? null,
          estatus: solicitudJubilacionRaw.estatus || 'En Revisión',
          motivoRechazo: solicitudJubilacionRaw.motivoRechazo ?? null,
          notificacionVista: solicitudJubilacionRaw.notificacionVista ?? false,
          fechaGestion: solicitudJubilacionRaw.fechaGestion
            ? solicitudJubilacionRaw.fechaGestion.toISOString()
            : null,
          fecha: solicitudJubilacionRaw.createdAt.toISOString(),
        },
      ]
    : []

  return (
    <Suspense fallback={null}>
      <DashboardClient
        initialSolicitudes={initialBecas}
        initialMateriales={initialMateriales}
        initialNacimientos={initialNacimientos}
        initialMatrimonios={initialMatrimonios}
        initialUtiles={initialUtiles}
        initialJubilaciones={initialJubilaciones}
        usuario={usuario}
      />
    </Suspense>
  )
}