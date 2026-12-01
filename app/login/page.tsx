import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import LoginClient from './LoginClient';

interface LoginPageProps {
  searchParams: Promise<{ callbackUrl?: string }>;
}

function esRutaInternaValida(url?: string): url is string {
  return Boolean(url && url.startsWith('/') && !url.startsWith('//'));
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const cookieStore = await cookies();
  const numeroEmpleado = cookieStore.get('usuario_num')?.value;
  const rol = cookieStore.get('usuario_rol')?.value;

  const params = await searchParams;
  const callbackUrl = esRutaInternaValida(params.callbackUrl)
    ? params.callbackUrl
    : undefined;

  // Si el usuario ya inició sesión, evaluamos si venía por callbackUrl o por rol
  if (numeroEmpleado) {
    if (callbackUrl) {
      redirect(callbackUrl);
    }
    if (rol === 'admin' || rol === 'ADMIN') {
      redirect('/admin');
    } else {
      redirect('/dashboard');
    }
  }

  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-white flex items-center justify-center text-sm font-semibold text-zinc-500">
          Cargando...
        </div>
      }
    >
      <LoginClient callbackUrl={callbackUrl} />
    </Suspense>
  );
}