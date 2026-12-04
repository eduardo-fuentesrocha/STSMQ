'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'

interface EgresoItem {
  id: string
  categoria: string
  concepto: string
  monto: number
  fecha: string
  registradoPor?: string | null
}

const CATEGORIAS_EGRESO = [
  'Nómina y Honorarios',
  'Operación y Oficina',
  'Apoyos y Prestaciones',
  'Eventos y Logística',
  'Servicios y Tecnología',
  'Otros Gastos',
]

function formatoMXN(valor: number) {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(valor)
}

export function AdquisicionesAdminView() {
  const [mes, setMes] = useState(() => new Date().toISOString().slice(0, 7))
  const [egresos, setEgresos] = useState<EgresoItem[]>([])
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('TODAS')
  const [cargando, setCargando] = useState(true)
  const [errorCarga, setErrorCarga] = useState<string | null>(null)

  // Formulario exclusivo de egresos
  const [categoria, setCategoria] = useState(CATEGORIAS_EGRESO[0])
  const [concepto, setConcepto] = useState('')
  const [monto, setMonto] = useState('')
  const [fecha, setFecha] = useState(() => new Date().toISOString().slice(0, 10))
  const [guardando, setGuardando] = useState(false)
  const [errorForm, setErrorForm] = useState<string | null>(null)

  // Estado de eliminación por fila
  const [eliminandoId, setEliminandoId] = useState<string | null>(null)

  async function cargarEgresos(mesActual: string) {
    setCargando(true)
    setErrorCarga(null)
    try {
      const res = await fetch(
        `/api/admin/finanzas?mes=${encodeURIComponent(mesActual)}`,
        { credentials: 'include' }
      )
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudieron cargar los egresos')
      }
      const data = await res.json()
      setEgresos(Array.isArray(data.egresos) ? data.egresos : [])
    } catch (err) {
      setErrorCarga(
        err instanceof Error ? err.message : 'Error al cargar los egresos'
      )
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    cargarEgresos(mes)
  }, [mes])

  async function handleRegistrarEgreso(e: React.FormEvent) {
    e.preventDefault()
    setErrorForm(null)

    const montoNum = Number(monto)
    if (!concepto.trim() || Number.isNaN(montoNum) || montoNum <= 0) {
      setErrorForm('Ingresa un concepto y un monto mayor a 0.')
      return
    }

    setGuardando(true)
    try {
      const res = await fetch('/api/admin/finanzas', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          categoria,
          concepto: concepto.trim(),
          monto: montoNum,
          fecha,
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudo registrar el egreso')
      }

      setConcepto('')
      setMonto('')
      await cargarEgresos(mes)
    } catch (err) {
      setErrorForm(
        err instanceof Error ? err.message : 'Error al guardar el egreso'
      )
    } finally {
      setGuardando(false)
    }
  }

  async function handleEliminarEgreso(item: EgresoItem) {
    const mensajeConfirmacion = `¿Deseas eliminar el egreso "${item.concepto}" (${item.categoria}) por ${formatoMXN(item.monto)}? Esta acción no se puede deshacer.`
    if (!window.confirm(mensajeConfirmacion)) {
      return
    }

    setErrorCarga(null)
    setEliminandoId(item.id)

    try {
      const res = await fetch(
        `/api/admin/finanzas?id=${encodeURIComponent(item.id)}`,
        {
          method: 'DELETE',
          credentials: 'include',
        }
      )

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'No se pudo eliminar el egreso')
      }

      await cargarEgresos(mes)
    } catch (err) {
      setErrorCarga(
        err instanceof Error ? err.message : 'Error al eliminar el egreso'
      )
    } finally {
      setEliminandoId(null)
    }
  }

  const opcionesFiltro = useMemo(() => {
    const setCats = new Set<string>(CATEGORIAS_EGRESO)
    for (const item of egresos) {
      if (item.categoria) {
        setCats.add(item.categoria)
      }
    }
    return Array.from(setCats)
  }, [egresos])

  const egresosFiltrados = useMemo(() => {
    if (categoriaFiltro === 'TODAS') {
      return egresos
    }
    return egresos.filter(
      (item) => (item.categoria || 'Otros Gastos') === categoriaFiltro
    )
  }, [egresos, categoriaFiltro])

  const resumenEgresos = useMemo(() => {
    const totalGeneral = egresos.reduce(
      (acc, item) => acc + Number(item.monto),
      0
    )
    const mapa = new Map<string, { total: number; cantidad: number }>()

    for (const item of egresos) {
      const cat = item.categoria || 'Otros Gastos'
      const actual = mapa.get(cat) || { total: 0, cantidad: 0 }
      mapa.set(cat, {
        total: actual.total + Number(item.monto),
        cantidad: actual.cantidad + 1,
      })
    }

    const porCategoria = Array.from(mapa.entries())
      .map(([cat, stats]) => ({
        categoria: cat,
        total: stats.total,
        cantidad: stats.cantidad,
        porcentaje:
          totalGeneral > 0 ? Math.round((stats.total / totalGeneral) * 100) : 0,
      }))
      .sort((a, b) => b.total - a.total)

    return {
      totalGeneral,
      cantidadRegistros: egresos.length,
      porCategoria,
    }
  }, [egresos])

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Barra superior: regreso a /admin y selector de mes */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/admin"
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
            <span>Volver a admin</span>
          </Link>

          <div className="flex items-center gap-2">
            <label
              htmlFor="mes-egresos"
              className="text-xs font-medium text-zinc-500"
            >
              Mes:
            </label>
            <input
              id="mes-egresos"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs focus:border-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Cabecera y total mensual de egresos */}
        <header className="rounded-2xl border border-zinc-200/90 bg-white px-6 py-6 shadow-2xs sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-medium tracking-widest text-zinc-400 uppercase">
                Administración · Egresos
              </span>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
                Control de Adquisiciones
              </h1>
              <p className="mt-1 text-xs text-zinc-500">
                Totales por categoría, responsable de registro y control mensual de egresos.
              </p>
            </div>

            <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/80 px-5 py-3.5 sm:text-right">
              <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                Total egresos ({mes})
              </p>
              <p className="mt-1 text-xl font-semibold text-zinc-900">
                {formatoMXN(resumenEgresos.totalGeneral)}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                {resumenEgresos.cantidadRegistros}{' '}
                {resumenEgresos.cantidadRegistros === 1
                  ? 'registro'
                  : 'registros'}
              </p>
            </div>
          </div>

          {errorCarga && (
            <p className="mt-3 text-xs text-red-600" role="alert">
              {errorCarga}
            </p>
          )}
        </header>

        {/* Cuerpo principal: Totales por categoría + Listado a la izquierda, Formulario a la derecha */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            {/* Totales por categoría */}
            <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
              <h2 className="text-sm font-semibold text-zinc-900">
                Totales por categoría
              </h2>

              {cargando ? (
                <p className="mt-4 text-xs text-zinc-400">Cargando categorías...</p>
              ) : resumenEgresos.porCategoria.length === 0 ? (
                <p className="mt-4 text-xs text-zinc-500">
                  No hay egresos registrados en {mes}.
                </p>
              ) : (
                <div className="mt-4 space-y-4">
                  {resumenEgresos.porCategoria.map((item) => (
                    <div key={item.categoria} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-800">
                          {item.categoria}{' '}
                          <span className="font-normal text-zinc-400">
                            ({item.cantidad})
                          </span>
                        </span>
                        <span className="font-medium text-zinc-800">
                          {formatoMXN(item.total)}{' '}
                          <span className="font-normal text-zinc-400">
                            ({item.porcentaje}%)
                          </span>
                        </span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className="h-full rounded-full bg-zinc-800"
                          style={{ width: `${item.porcentaje}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Egresos registrados con filtro por categoría, quién registró y botón eliminar */}
            <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <h2 className="text-sm font-semibold text-zinc-900">
                  Egresos registrados
                </h2>

                <div className="flex items-center gap-2">
                  <label
                    htmlFor="filtro-categoria-egresos"
                    className="text-xs font-medium text-zinc-500"
                  >
                    Categoría:
                  </label>
                  <select
                    id="filtro-categoria-egresos"
                    value={categoriaFiltro}
                    onChange={(e) => setCategoriaFiltro(e.target.value)}
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 focus:border-zinc-400 focus:outline-none"
                  >
                    <option value="TODAS">Todas las categorías</option>
                    {opcionesFiltro.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {cargando ? (
                <p className="mt-4 text-xs text-zinc-400">Cargando egresos...</p>
              ) : egresosFiltrados.length === 0 ? (
                <p className="mt-4 text-xs text-zinc-500">
                  {categoriaFiltro === 'TODAS'
                    ? 'Sin egresos registrados en este mes.'
                    : `No hay egresos en "${categoriaFiltro}" para este mes.`}
                </p>
              ) : (
                <div className="mt-4 divide-y divide-zinc-100">
                  {egresosFiltrados.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
                    >
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-zinc-900">
                          {item.concepto}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {item.categoria} ·{' '}
                          {new Date(item.fecha).toLocaleDateString('es-MX')}
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Registró:{' '}
                          <span className="font-medium text-zinc-600">
                            {item.registradoPor || 'No especificado'}
                          </span>
                        </p>
                      </div>

                      <div className="flex items-center gap-3 sm:justify-end">
                        <p className="text-xs font-semibold text-zinc-900">
                          {formatoMXN(item.monto)}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleEliminarEgreso(item)}
                          disabled={eliminandoId === item.id}
                          className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-medium text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
                          aria-label={`Eliminar egreso ${item.concepto}`}
                        >
                          {eliminandoId === item.id
                            ? 'Eliminando...'
                            : 'Eliminar'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Columna derecha: Formulario exclusivo para registrar egresos */}
          <aside className="h-fit rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
            <h2 className="text-sm font-semibold text-zinc-900">
              Registrar egreso
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Guarda un nuevo egreso y registra automáticamente tu usuario.
            </p>

            <form onSubmit={handleRegistrarEgreso} className="mt-4 space-y-4">
              <div>
                <label
                  htmlFor="egreso-categoria"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Categoría
                </label>
                <select
                  id="egreso-categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 focus:border-zinc-400 focus:outline-none"
                >
                  {CATEGORIAS_EGRESO.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="egreso-concepto"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Concepto
                </label>
                <input
                  id="egreso-concepto"
                  type="text"
                  required
                  placeholder="Ej. Pago de papelería"
                  value={concepto}
                  onChange={(e) => setConcepto(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="egreso-monto"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Monto (MXN)
                </label>
                <input
                  id="egreso-monto"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  placeholder="0.00"
                  value={monto}
                  onChange={(e) => setMonto(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="egreso-fecha"
                  className="block text-xs font-medium text-zinc-700"
                >
                  Fecha
                </label>
                <input
                  id="egreso-fecha"
                  type="date"
                  required
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs text-zinc-800 focus:border-zinc-400 focus:outline-none"
                />
              </div>

              {errorForm && (
                <p className="text-xs text-red-600" role="alert">
                  {errorForm}
                </p>
              )}

              <button
                type="submit"
                disabled={guardando}
                className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-zinc-800 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Registrar egreso'}
              </button>
            </form>
          </aside>
        </div>
      </div>
    </main>
  )
}