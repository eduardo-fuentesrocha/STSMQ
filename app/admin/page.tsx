import { Suspense } from 'react'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import AdminDashboardClient from '@/components/AdminDashboardClient'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

interface AdminPageProps {
  searchParams: Promise<{ tab?: string }>
}

export default async function AdminPage({ searchParams }: AdminPageProps) {
  const cookieStore = await cookies()
  const numEmpleado = cookieStore.get('usuario_num')?.value
  const resolvedSearchParams = await searchParams

  if (!numEmpleado) {
    const destinoAdmin = resolvedSearchParams?.tab
      ? `/admin?tab=${encodeURIComponent(resolvedSearchParams.tab)}`
      : '/admin'
    redirect(`/login?callbackUrl=${encodeURIComponent(destinoAdmin)}`)
  }

  // Verificar usuario y rol directamente desde la base de datos
  const usuario = await prisma.usuario.findUnique({
    where: { numeroEmpleado: numEmpleado },
  })

  const esAdmin = usuario?.rol?.toLowerCase() === 'admin'

  if (!usuario || !esAdmin) {
    redirect('/dashboard')
  }

  // 1. Obtener solicitudes de Becas
  let becas: any[] = []
  try {
    becas = await prisma.solicitudBeca.findMany({
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('Error al cargar becas admin:', error)
  }

  // 2. Obtener solicitudes de Materiales
  let materiales: any[] = []
  try {
    materiales = await (prisma as any).solicitudMateriales?.findMany({
      orderBy: { createdAt: 'desc' },
    }) ?? await prisma.solicitudMaterial.findMany({
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('Error al cargar materiales admin:', error)
  }

  // 3. Obtener solicitudes de Nacimiento
  let nacimientos: any[] = []
  try {
    nacimientos = await prisma.solicitudNacimiento.findMany({
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('Error al cargar nacimientos admin:', error)
  }

  // 4. Obtener solicitudes de Matrimonio
  let matrimonios: any[] = []
  try {
    matrimonios = await prisma.solicitudMatrimonio.findMany({
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('Error al cargar matrimonios admin:', error)
  }

  // 5. Obtener solicitudes de Útiles Escolares
  let utiles: any[] = []
  try {
    utiles = await prisma.solicitudUtiles.findMany({
      orderBy: { createdAt: 'desc' },
    })
  } catch (error) {
    console.error('Error al cargar útiles admin:', error)
  }

  // 6. Obtener solicitudes de Jubilación (con nombre del trabajador)
  let jubilaciones: any[] = []
  try {
    const jubilacionesRaw = await prisma.solicitudJubilacion.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        usuario: {
          select: { nombreCompleto: true },
        },
      },
    })

    jubilaciones = jubilacionesRaw.map((item) => ({
      ...item,
      nombreTrabajador: item.usuario?.nombreCompleto ?? '',
    }))
  } catch (error) {
    console.error('Error al cargar jubilaciones admin:', error)
  }

  return (
    <Suspense fallback={null}>
      <AdminDashboardClient
        initialBecas={becas}
        initialMateriales={materiales}
        initialNacimientos={nacimientos}
        initialMatrimonios={matrimonios}
        initialUtiles={utiles}
        initialJubilaciones={jubilaciones}
        adminNombre={usuario.nombreCompleto}
      />
    </Suspense>
  )
}