import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { FinanzasDashboardView } from '@/components/admin/FinanzasDashboardView'

function esRolAdmin(rol?: string | null) {
  return rol === 'admin' || rol === 'ADMIN'
}

export default async function AdminFinanzasPage() {
  const cookieStore = await cookies()
  const usuarioNum = cookieStore.get('usuario_num')?.value
  const usuarioRol = cookieStore.get('usuario_rol')?.value

  if (!usuarioNum) {
    redirect('/login?callbackUrl=%2Fadmin%2Ffinanzas')
  }

  if (!esRolAdmin(usuarioRol)) {
    redirect('/dashboard')
  }

  return <FinanzasDashboardView />
}