import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Aviso de Privacidad | STSMQ',
  description:
    'Aviso de Privacidad para el tratamiento de datos personales en la plataforma del Sindicato de Trabajadores al Servicio del Municipio de Querétaro.',
}

export default function AvisoDePrivacidadPage() {
  const fechaActualizacion = '3 de diciembre de 2026'

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        {/* Navegación superior con flecha de vuelta en U */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5 text-zinc-500"
              aria-hidden="true"
            >
              <path d="M9 14 4 9l5-5" />
              <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
            </svg>
            <span>Volver al inicio</span>
          </Link>
        </div>

        {/* Contenedor principal minimalista */}
        <article className="divide-y divide-zinc-200/80 rounded-2xl border border-zinc-200/90 bg-white px-6 py-8 shadow-2xs sm:px-10 sm:py-10">
          <header className="pb-6">
            <span className="text-[11px] font-medium tracking-widest text-zinc-400 uppercase">
              Protección de Datos Personales
            </span>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              Aviso de Privacidad
            </h1>
            <p className="mt-2 text-xs text-zinc-500">
              Última actualización: {fechaActualizacion}
            </p>
          </header>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              1. Identidad y domicilio del responsable
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              <strong className="font-medium text-zinc-800">
                El Sindicato de Trabajadores al Servicio del Municipio de Querétaro
              </strong>
              , con domicilio para oír y recibir notificaciones en{' '}
              <strong className="font-medium text-zinc-800">
                Calle Independencia No. 210, Colonia Centro, Querétaro, Qro.
              </strong>
              , es responsable del tratamiento de los datos personales recabados a través de esta
              plataforma, conforme a la legislación mexicana aplicable en materia de protección de
              datos personales.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              2. Datos personales que se recaban
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Para los fines descritos en este aviso, podremos recabar y tratar las siguientes
              categorías de datos personales:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600">
              <li>
                <strong className="font-medium text-zinc-800">
                  Datos de identificación y laborales:
                </strong>{' '}
                nombre completo, número de empleado, puesto, departamento o área de adscripción,
                fecha de ingreso y cálculo de antigüedad.
              </li>
              <li>
                <strong className="font-medium text-zinc-800">Datos de contacto y acceso:</strong>{' '}
                correo electrónico, teléfono y datos de autenticación o sesión en la plataforma.
              </li>
              <li>
                <strong className="font-medium text-zinc-800">Documentación de trámite:</strong>{' '}
                información contenida en solicitudes y formatos administrativos e integración de expediente.
              </li>
            </ul>
            <p className="pt-1 text-xs leading-relaxed text-zinc-500">
              En caso de tratarse información de carácter sensible o de afiliación sindical prevista
              por la ley, su tratamiento se sujetará a las salvaguardas y reglas de consentimiento o
              fundamento legal aplicables.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              3. Finalidades del tratamiento
            </h2>
            <div className="space-y-2 text-sm leading-relaxed text-zinc-600">
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Administrar cuentas, perfiles y permisos de acceso dentro de la plataforma.</li>
                <li>
                  Integrar expedientes y generar formatos o solicitudes administrativas, incluyendo
                  el cálculo de antigüedad y la elaboración de documentos de trámite de jubilación.
                </li>
                <li>
                  Dar seguimiento a solicitudes internas, notificaciones y atención de requerimientos
                  derivados del trámite.
                </li>
              </ul>
            </div>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              4. Transferencia de datos personales
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Sus datos personales no serán transferidos a terceros distintos del responsable, salvo
              en los supuestos previstos por la ley aplicable (incluyendo requerimientos fundados y
              motivados de autoridad competente) o cuando resulte necesario para la sustanciación
              del trámite correspondiente ante las instancias competentes, observando las reglas
              legales de transferencia y confidencialidad.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              5. Derechos ARCO y medios para ejercerlos
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Usted tiene derecho a <strong className="font-medium text-zinc-800">Acceder</strong>,{' '}
              <strong className="font-medium text-zinc-800">Rectificar</strong>,{' '}
              <strong className="font-medium text-zinc-800">Cancelar</strong> u{' '}
              <strong className="font-medium text-zinc-800">Oponerse</strong> al tratamiento de sus
              datos personales (<strong className="font-medium text-zinc-800">Derechos ARCO</strong>
              ), así como a revocar su consentimiento en los casos procedentes.
            </p>
            <p className="text-sm leading-relaxed text-zinc-600">
              Para ejercer sus Derechos ARCO, envíe su solicitud al correo{' '}
              <strong className="font-medium text-zinc-800">
                sindicato.trabajadores.muniqro@gmail.com
              </strong>{' '}
              o acuda al domicilio señalado en el numeral 1, acompañando:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600">
              <li>Nombre del titular y medio para comunicarle la respuesta.</li>
              <li>Documentos que acrediten su identidad o representación legal.</li>
              <li>
                Descripción clara y precisa de los datos personales respecto de los que busca
                ejercer alguno de los derechos ARCO.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 pt-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              6. Medidas de seguridad y cambios al aviso
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Implementamos medidas administrativas, técnicas y físicas para proteger sus datos
              personales contra daño, pérdida, alteración, destrucción o acceso no autorizado.
              Cualquier modificación a este aviso será publicada oportunamente en esta misma ruta.
            </p>
          </section>
        </article>
      </div>
    </main>
  )
}