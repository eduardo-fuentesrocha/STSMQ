import { redirect } from 'next/navigation'
import { obtenerUsuarioActual } from '@/app/actions/auth'
import { FinanzasDashboardView } from '@/components/admin/FinanzasDashboardView'


export default async function AdminFinanzasPage() {
  const admin = await obtenerUsuarioActual()

  if (!admin) {
    redirect('/login')
  }

  if (admin.rol !== 'admin' && admin.rol !== 'ADMIN') {
    redirect('/')
  }

  return <FinanzasDashboardView />
}