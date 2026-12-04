'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import {
  ArrowUpRight,
  CornerUpLeft,
  TrendingDown,
  TrendingUp,
  Wallet,
} from 'lucide-react'

interface MovimientoItem {
  id: string
  categoria: string
  concepto: string
  monto: number
  fecha: string
}

interface PuntoMensual {
  mes: string
  etiqueta: string
  ingresos: number
  egresos: number
  remanente: number
}

const FUENTES_INGRESO_BASE = [
  'Municipio',
  'Aportaciones Trabajadores',
  'Renta del Salón del Sindicato',
]

const CATEGORIAS_EGRESO_BASE = [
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
    maximumFractionDigits: 2,
  }).format(valor)
}

export function FinanzasDashboardView() {
  const [mes, setMes] = useState(() => new Date().toISOString().slice(0, 7))
  const [ingresos, setIngresos] = useState<MovimientoItem[]>([])
  const [egresos, setEgresos] = useState<MovimientoItem[]>([])
  const [serieMensual, setSerieMensual] = useState<PuntoMensual[]>([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let activo = true

    async function cargarResumen() {
      setCargando(true)
      setError(null)
      try {
        const res = await fetch(
          `/api/admin/finanzas?mes=${encodeURIComponent(mes)}&meses=6`,
          { credentials: 'include' }
        )
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || 'No se pudieron cargar las finanzas')
        }
        const data = await res.json()
        if (!activo) return

        setIngresos(Array.isArray(data.ingresos) ? data.ingresos : [])
        setEgresos(Array.isArray(data.egresos) ? data.egresos : [])
        setSerieMensual(Array.isArray(data.serieMensual) ? data.serieMensual : [])
      } catch (err) {
        if (!activo) return
        setError(
          err instanceof Error ? err.message : 'Error al cargar el dashboard'
        )
      } finally {
        if (activo) setCargando(false)
      }
    }

    cargarResumen()
    return () => {
      activo = false
    }
  }, [mes])

  const kpis = useMemo(() => {
    const totalIngresos = ingresos.reduce(
      (acc, item) => acc + Number(item.monto),
      0
    )
    const totalEgresos = egresos.reduce(
      (acc, item) => acc + Number(item.monto),
      0
    )
    const remanente = totalIngresos - totalEgresos
    const porcentajeRaw =
  totalIngresos > 0 ? (totalEgresos / totalIngresos) * 100 : 0

const porcentajeConsumido =
  porcentajeRaw === 0
    ? '0%'
    : porcentajeRaw < 1
    ? `${porcentajeRaw.toFixed(1)}%`
    : `${Math.round(porcentajeRaw)}%`

    return {
      totalIngresos,
      totalEgresos,
      remanente,
      porcentajeConsumido,
    }
  }, [ingresos, egresos])

  const desgloseIngresos = useMemo(() => {
    const mapa = new Map<string, { total: number; cantidad: number }>()

    for (const fuente of FUENTES_INGRESO_BASE) {
      mapa.set(fuente, { total: 0, cantidad: 0 })
    }

    for (const item of ingresos) {
      const cat = item.categoria?.trim() || 'Otros Ingresos'
      const actual = mapa.get(cat) || { total: 0, cantidad: 0 }
      mapa.set(cat, {
        total: actual.total + Number(item.monto),
        cantidad: actual.cantidad + 1,
      })
    }

    const totalBase = kpis.totalIngresos

    return Array.from(mapa.entries())
      .map(([fuente, stats]) => ({
        fuente,
        total: stats.total,
        cantidad: stats.cantidad,
        porcentaje:
          totalBase > 0 ? Math.round((stats.total / totalBase) * 100) : 0,
      }))
      .sort((a, b) => {
        const idxA = FUENTES_INGRESO_BASE.indexOf(a.fuente)
        const idxB = FUENTES_INGRESO_BASE.indexOf(b.fuente)
        if (idxA !== -1 && idxB !== -1) return idxA - idxB
        if (idxA !== -1) return -1
        if (idxB !== -1) return 1
        return b.total - a.total
      })
  }, [ingresos, kpis.totalIngresos])

  const desgloseEgresos = useMemo(() => {
    const mapa = new Map<string, { total: number; cantidad: number }>()

    for (const item of egresos) {
      const cat = item.categoria?.trim() || 'Otros Gastos'
      const actual = mapa.get(cat) || { total: 0, cantidad: 0 }
      mapa.set(cat, {
        total: actual.total + Number(item.monto),
        cantidad: actual.cantidad + 1,
      })
    }

    // Incluir categorías base solo si no hay registros o mostrar las activas primero
    for (const catBase of CATEGORIAS_EGRESO_BASE) {
      if (!mapa.has(catBase)) {
        mapa.set(catBase, { total: 0, cantidad: 0 })
      }
    }

    const totalBase = kpis.totalEgresos

    return Array.from(mapa.entries())
      .map(([categoria, stats]) => ({
        categoria,
        total: stats.total,
        cantidad: stats.cantidad,
        porcentaje:
          totalBase > 0 ? Math.round((stats.total / totalBase) * 100) : 0,
      }))
      .sort((a, b) => {
        if (b.total !== a.total) return b.total - a.total
        const idxA = CATEGORIAS_EGRESO_BASE.indexOf(a.categoria)
        const idxB = CATEGORIAS_EGRESO_BASE.indexOf(b.categoria)
        if (idxA !== -1 && idxB !== -1) return idxA - idxB
        if (idxA !== -1) return -1
        if (idxB !== -1) return 1
        return a.categoria.localeCompare(b.categoria, 'es')
      })
  }, [egresos, kpis.totalEgresos])

  const maxValorBarras = useMemo(() => {
    const mayor = serieMensual.reduce(
      (max, p) => Math.max(max, p.ingresos, p.egresos),
      0
    )
    return mayor > 0 ? mayor : 1
  }, [serieMensual])

  const puntosRemanente = useMemo(() => {
    if (serieMensual.length === 0) return null
    const width = 600
    const height = 180
    const padX = 36
    const padY = 24

    const valores = serieMensual.map((p) => p.remanente)
    const minVal = Math.min(0, ...valores)
    const maxVal = Math.max(0, ...valores)
    const rango = maxVal - minVal || 1

    const stepX =
      serieMensual.length > 1
        ? (width - padX * 2) / (serieMensual.length - 1)
        : 0

    const ceroY = height - padY - ((0 - minVal) / rango) * (height - padY * 2)

    return {
      width,
      height,
      ceroY,
      items: serieMensual.map((p, idx) => {
        const x = serieMensual.length > 1 ? padX + idx * stepX : width / 2
        const y =
          height - padY - ((p.remanente - minVal) / rango) * (height - padY * 2)
        return { ...p, x, y }
      }),
    }
  }, [serieMensual])

  const lineaRemanentePath = useMemo(() => {
    if (!puntosRemanente || !puntosRemanente.items.length) {
      return ''
    }
    return puntosRemanente.items
      .map(
        (pt, idx) =>
          `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`
      )
      .join(' ')
  }, [puntosRemanente])

  const estadoRemanente = useMemo(() => {
    if (kpis.remanente > 0) {
      return {
        etiqueta: 'Saldo a favor',
        colorTexto: 'text-emerald-700',
        badgeClase: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        iconoColor: 'text-emerald-600',
      }
    }
    if (kpis.remanente < 0) {
      return {
        etiqueta: 'Egresos mayores al ingreso',
        colorTexto: 'text-rose-600',
        badgeClase: 'bg-rose-50 text-rose-700 border-rose-200',
        iconoColor: 'text-rose-600',
      }
    }
    return {
      etiqueta: 'Sin diferencia',
      colorTexto: 'text-zinc-900',
      badgeClase: 'bg-zinc-100 text-zinc-700 border-zinc-200',
      iconoColor: 'text-zinc-600',
    }
  }, [kpis.remanente])

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 text-zinc-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        {/* Navegación superior y filtro de mes */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
            >
              <CornerUpLeft className="h-3.5 w-3.5 text-zinc-500" />
              <span>Volver a admin</span>
            </Link>

            <Link
              href="/admin/adquisiciones"
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 shadow-2xs transition hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
            >
              <span>Ir a adquisiciones</span>
              <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500" />
            </Link>
          </div>

          <div className="flex items-center gap-2">
            <label
              htmlFor="mes-dashboard"
              className="text-xs font-medium text-zinc-500"
            >
              Mes:
            </label>
            <input
              id="mes-dashboard"
              type="month"
              value={mes}
              onChange={(e) => setMes(e.target.value)}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 shadow-2xs focus:border-zinc-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Encabezado */}
        <header className="rounded-2xl border border-zinc-200/90 bg-white px-6 py-6 shadow-2xs sm:px-8">
          <span className="text-[11px] font-medium tracking-widest text-zinc-400 uppercase">
            Administración · Finanzas
          </span>
          <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
            Dashboard Financiero: Ingresos vs. Egresos
          </h1>
          <p className="mt-1 text-xs text-zinc-500">
            Comparativa mensual de ingresos, egresos y remanente disponible.
          </p>

          {error && (
            <p className="mt-3 text-xs text-rose-600" role="alert">
              {error}
            </p>
          )}
        </header>

        {/* Tarjetas KPI: Ingresos, Egresos y Remanente */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-[11px] font-medium tracking-wider uppercase">
                Ingresos ({mes})
              </span>
              <TrendingUp className="h-4 w-4 text-zinc-700" />
            </div>
            <p className="mt-2 text-xl font-semibold text-zinc-900">
              {cargando ? '...' : formatoMXN(kpis.totalIngresos)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              {ingresos.length} {ingresos.length === 1 ? 'ingreso' : 'ingresos'}
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-[11px] font-medium tracking-wider uppercase">
                Egresos ({mes})
              </span>
              <TrendingDown className="h-4 w-4 text-zinc-700" />
            </div>
            <p className="mt-2 text-xl font-semibold text-zinc-900">
              {cargando ? '...' : formatoMXN(kpis.totalEgresos)}
            </p>
            <p className="mt-1 text-[11px] text-zinc-400">
              {kpis.porcentajeConsumido}% del ingreso mensual
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between text-zinc-500">
              <span className="text-[11px] font-medium tracking-wider uppercase">
                Remanente ({mes})
              </span>
              <Wallet className={`h-4 w-4 ${estadoRemanente.iconoColor}`} />
            </div>
            <p
              className={`mt-2 text-xl font-semibold ${estadoRemanente.colorTexto}`}
            >
              {cargando ? '...' : formatoMXN(kpis.remanente)}
            </p>
            <div className="mt-1.5">
              <span
                className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${estadoRemanente.badgeClase}`}
              >
                {estadoRemanente.etiqueta}
              </span>
            </div>
          </div>
        </section>

        {/* Desglose por fuente de ingreso y por categoría de egreso */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Desglose por fuente de ingreso */}
          <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
            <div className="flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
              <h2 className="text-sm font-semibold text-zinc-900">
                Ingresos por fuente ({mes})
              </h2>
              <span className="text-[11px] text-zinc-400">
                Total: {cargando ? '...' : formatoMXN(kpis.totalIngresos)}
              </span>
            </div>

            {cargando ? (
              <p className="mt-4 text-xs text-zinc-400">
                Cargando fuentes de ingreso...
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {desgloseIngresos.map((item) => (
                  <div key={item.fuente} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-zinc-800">
                        {item.fuente}{' '}
                        <span className="font-normal text-zinc-400">
                          ({item.cantidad})
                        </span>
                      </span>
                      <span className="font-medium text-zinc-900">
                        {formatoMXN(item.total)}{' '}
                        <span className="font-normal text-zinc-400">
                          ({item.porcentaje}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-zinc-900 transition-all"
                        style={{ width: `${item.porcentaje}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Desglose por categoría de egreso */}
          <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-900">
                Egresos por categoría ({mes})
              </h2>
              <Link
                href="/admin/adquisiciones"
                className="text-[11px] font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                Gestionar →
              </Link>
            </div>

            {cargando ? (
              <p className="mt-4 text-xs text-zinc-400">
                Cargando categorías de egreso...
              </p>
            ) : (
              <div className="mt-4 space-y-4">
                {desgloseEgresos.map((item) => (
                  <div key={item.categoria} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-zinc-800">
                        {item.categoria}{' '}
                        <span className="font-normal text-zinc-400">
                          ({item.cantidad})
                        </span>
                      </span>
                      <span className="font-medium text-zinc-900">
                        {formatoMXN(item.total)}{' '}
                        <span className="font-normal text-zinc-400">
                          ({item.porcentaje}%)
                        </span>
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                      <div
                        className="h-full rounded-full bg-zinc-500 transition-all"
                        style={{ width: `${item.porcentaje}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Gráficos sencillos: Barras Ingresos vs Egresos + Línea de Remanentes */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Gráfico 1: Barras Ingresos vs Egresos */}
          <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-900">
                Ingresos vs. Egresos (6 meses)
              </h2>
              <div className="flex items-center gap-3 text-[11px] text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-zinc-900" />
                  Ingresos
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-zinc-300" />
                  Egresos
                </span>
              </div>
            </div>

            {cargando ? (
              <p className="mt-8 text-xs text-zinc-400">Cargando gráfico...</p>
            ) : serieMensual.length === 0 ? (
              <p className="mt-8 text-xs text-zinc-500">
                Sin datos mensuales disponibles.
              </p>
            ) : (
              <div className="mt-6">
                <div className="grid h-44 grid-cols-6 items-end gap-3 border-b border-zinc-100 pb-2">
                  {serieMensual.map((punto) => {
                    const hIngreso =
                      punto.ingresos > 0
                        ? Math.max(
                            3,
                            Math.round((punto.ingresos / maxValorBarras) * 100)
                          )
                        : 0
                    const hEgreso =
                      punto.egresos > 0
                        ? Math.max(
                            3,
                            Math.round((punto.egresos / maxValorBarras) * 100)
                          )
                        : 0

                    return (
                      <div
                        key={punto.mes}
                        className="flex h-full flex-col items-center justify-end gap-1"
                        title={`${punto.etiqueta} · Ingresos: ${formatoMXN(
                          punto.ingresos
                        )} · Egresos: ${formatoMXN(punto.egresos)}`}
                      >
                        <div className="flex h-36 w-full items-end justify-center gap-1.5">
                          <div
                            style={{ height: `${hIngreso}%` }}
                            className="w-3 rounded-t-xs bg-zinc-900 transition-all"
                          />
                          <div
                            style={{ height: `${hEgreso}%` }}
                            className="w-3 rounded-t-xs bg-zinc-300 transition-all"
                          />
                        </div>
                        <span className="text-[10px] font-medium text-zinc-500 capitalize">
                          {punto.etiqueta}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </section>

          {/* Gráfico 2: Remanentes mensuales */}
          <section className="rounded-2xl border border-zinc-200/90 bg-white p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-zinc-900">
                Remanente Mensual (Ingresos − Egresos)
              </h2>
              <div className="flex items-center gap-2.5 text-[10px] font-medium">
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  A favor
                </span>
                <span className="inline-flex items-center gap-1 text-rose-600">
                  <span className="h-2 w-2 rounded-full bg-rose-600" />
                  En contra
                </span>
              </div>
            </div>

            {cargando ? (
              <p className="mt-8 text-xs text-zinc-400">Cargando remanentes...</p>
            ) : !puntosRemanente || !puntosRemanente.items.length ? (
              <p className="mt-8 text-xs text-zinc-500">
                Sin remanentes para mostrar.
              </p>
            ) : (
              <div className="mt-4">
                <svg
                  viewBox={`0 0 ${puntosRemanente.width} ${puntosRemanente.height}`}
                  className="h-44 w-full overflow-visible"
                  role="img"
                  aria-label="Gráfico de remanentes mensuales"
                >
                  <line
                    x1={28}
                    y1={puntosRemanente.ceroY}
                    x2={puntosRemanente.width - 28}
                    y2={puntosRemanente.ceroY}
                    stroke="#e4e4e7"
                    strokeDasharray="4 4"
                    strokeWidth="1"
                  />

                  {lineaRemanentePath && (
                    <path
                      d={lineaRemanentePath}
                      fill="none"
                      stroke="#27272a"
                      strokeWidth="2"
                    />
                  )}

                  {puntosRemanente.items.map((pt) => {
                    const colorPunto =
                      pt.remanente > 0
                        ? '#059669'
                        : pt.remanente < 0
                        ? '#e11d48'
                        : '#71717a'

                    return (
                      <g key={pt.mes}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="4.5"
                          fill={colorPunto}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                        />
                        <text
                          x={pt.x}
                          y={puntosRemanente.height - 2}
                          textAnchor="middle"
                          className="fill-zinc-500 text-[10px] capitalize"
                        >
                          {pt.etiqueta}
                        </text>
                      </g>
                    )
                  })}
                </svg>

                <div className="mt-3 grid grid-cols-3 gap-2 border-t border-zinc-100 pt-3">
                  {serieMensual.slice(-3).map((item) => {
                    const claseMonto =
                      item.remanente > 0
                        ? 'text-emerald-700'
                        : item.remanente < 0
                        ? 'text-rose-600'
                        : 'text-zinc-900'

                    return (
                      <div key={item.mes} className="text-center">
                        <p className="text-[10px] text-zinc-400 uppercase">
                          {item.etiqueta}
                        </p>
                        <p className={`text-xs font-semibold ${claseMonto}`}>
                          {formatoMXN(item.remanente)}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}