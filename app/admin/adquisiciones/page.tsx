import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AdquisicionesAdminView } from '@/components/admin/AdquisicionesAdminView'

function esRolAdmin(rol?: string | null) {
  return rol === 'admin' || rol === 'ADMIN'
}

export default async function AdminAdquisicionesPage() {
  const cookieStore = await cookies()
  const usuarioNum = cookieStore.get('usuario_num')?.value
  const usuarioRol = cookieStore.get('usuario_rol')?.value

  if (!usuarioNum) {
    redirect('/login?callbackUrl=%2Fadmin%2Fadquisiciones')
  }

  if (!esRolAdmin(usuarioRol)) {
    redirect('/dashboard')
  }

  return <AdquisicionesAdminView />
}