import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Términos y Condiciones | STSMQ',
  description:
    'Términos y Condiciones de uso de la plataforma digital administrativa y de gestión del Sindicato de Trabajadores al Servicio del Municipio de Querétaro.',
}

export default function TerminosYCondicionesPage() {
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
              Marco Normativo y Uso del Sistema
            </span>
            <h1 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              Términos y Condiciones de Uso
            </h1>
            <p className="mt-2 text-xs text-zinc-500">
              Última actualización: {fechaActualizacion}
            </p>
          </header>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              1. Aceptación y alcance de los términos
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Los presentes Términos y Condiciones regulan el acceso y uso de la plataforma digital
              administrada por el{' '}
              <strong className="font-medium text-zinc-800">
                Sindicato de Trabajadores al Servicio del Municipio de Querétaro
              </strong>{' '}
              (en adelante, la &ldquo;Plataforma&rdquo;). Al ingresar, autenticarse o utilizar los
              servicios digitales disponibles en este portal, la persona usuaria acepta sujetarse
              íntegramente a estas disposiciones.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              2. Objeto de la Plataforma
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              La Plataforma tiene como finalidad facilitar la gestión interna, consulta de
              información laboral, integración de expedientes y generación de formatos
              administrativos (tales como solicitudes de trámite de jubilación, constancias y
              anexos institucionales) en favor de las personas agremiadas y del personal
              administrativo autorizado.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              3. Cuentas de acceso, credenciales y roles
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              El acceso a las funciones de la Plataforma se realiza mediante credenciales
              personales vinculadas al número de empleado y al rol asignado dentro del sistema:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600">
              <li>
                <strong className="font-medium text-zinc-800">Uso personal e intransferible:</strong>{' '}
                cada persona usuaria es responsable de mantener la confidencialidad de sus datos de
                acceso y de toda actividad realizada desde su sesión.
              </li>
              <li>
                <strong className="font-medium text-zinc-800">Perfiles administrativos:</strong>{' '}
                quienes cuenten con permisos de administración deberán tratar la información y
                documentos generados bajo estricta reserva y únicamente para fines institucionales.
              </li>
              <li>
                <strong className="font-medium text-zinc-800">Notificación de incidentes:</strong>{' '}
                cualquier sospecha de acceso no autorizado deberá reportarse de inmediato al área
                administrativa correspondiente.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              4. Veracidad de la información y validez documental
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Los documentos generados automáticamente por la Plataforma se elaboran a partir de los registros existentes en la base de
              datos institucional. La persona usuaria reconoce que la validez formal de cualquier
              trámite queda sujeta a la revisión documental, firmas autógrafas en original y
              dictamen de las autoridades o instancias competentes conforme a la legislación laboral
              aplicable.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              5. Conductas prohibidas
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              Queda estrictamente prohibido utilizar la Plataforma para:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-zinc-600">
              <li>
                Suplantar la identidad de otra persona trabajadora o acceder a información sin
                autorización.
              </li>
              <li>
                Alterar, extraer masivamente, divulgar o comercializar datos personales o
                documentos internos obtenidos del sistema.
              </li>
              <li>
                Ejecutar acciones técnicas que afecten la disponibilidad, integridad o seguridad de
                la infraestructura tecnológica de la Plataforma.
              </li>
            </ul>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              6. Propiedad intelectual y disponibilidad del servicio
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              El diseño, código fuente, logotipos, formatos institucionales y demás elementos de la
              Plataforma pertenecen a{' '}
              <strong className="font-medium text-zinc-800">Sindicato de Trabajadores al Servicio del Municipio de Querétaro</strong>
              . Se procura la disponibilidad continua del sistema; no obstante, podrán realizarse
              interrupciones temporales por mantenimiento, actualizaciones técnicas o causas de
              fuerza mayor sin que ello genere responsabilidad por retrasos operativos.
            </p>
          </section>

          <section className="space-y-2.5 py-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              7. Protección de datos personales
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              El tratamiento de los datos personales recabados a través de la Plataforma se rige por
              lo dispuesto en nuestro{' '}
              <Link
                href="/aviso-de-privacidad"
                className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 transition hover:decoration-zinc-700"
              >
                Aviso de Privacidad
              </Link>
              , disponible para consulta permanente en este mismo portal.
            </p>
          </section>

          <section className="space-y-2.5 pt-6">
            <h2 className="text-sm font-semibold text-zinc-900">
              8. Modificaciones y jurisdicción aplicable
            </h2>
            <p className="text-sm leading-relaxed text-zinc-600">
              La administración se reserva el derecho de actualizar los presentes Términos y
              Condiciones en cualquier momento. Para
              la interpretación y cumplimiento de estas disposiciones serán aplicables las leyes
              vigentes en los Estados Unidos Mexicanos, sometiéndose a la jurisdicción de los
              tribunales competentes en la ciudad de{' '}
              <strong className="font-medium text-zinc-800">Santiago de Querétaro, Querétaro</strong>.
            </p>
          </section>
        </article>
      </div>
    </main>
  )
}