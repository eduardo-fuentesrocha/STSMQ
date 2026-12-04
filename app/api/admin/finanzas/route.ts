import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { obtenerUsuarioActual } from '@/app/actions/auth'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

async function validarAdmin() {
  const usuario = await obtenerUsuarioActual()

  if (!usuario) {
    return { ok: false as const, status: 401, error: 'Sesión no iniciada.' }
  }

  if (usuario.rol !== 'admin' && usuario.rol !== 'ADMIN') {
    return {
      ok: false as const,
      status: 403,
      error: 'Acceso denegado: Se requieren permisos de administrador.',
    }
  }

  const registradoPor =
    usuario.nombreCompleto && usuario.numeroEmpleado
      ? `${usuario.nombreCompleto} (${usuario.numeroEmpleado})`
      : usuario.nombreCompleto || usuario.email || usuario.id || 'Administrador'

  return { ok: true as const, usuario, registradoPor }
}

function parsearMes(mesParam: string | null) {
  const ahora = new Date()
  let anio = ahora.getUTCFullYear()
  let mes = ahora.getUTCMonth() + 1

  if (mesParam && /^\d{4}-\d{2}$/.test(mesParam)) {
    const [y, m] = mesParam.split('-').map(Number)
    if (m >= 1 && m <= 12) {
      anio = y
      mes = m
    }
  }

  return { anio, mes }
}

function obtenerRangoMes(anio: number, mes: number) {
  const inicioMes = new Date(Date.UTC(anio, mes - 1, 1, 0, 0, 0, 0))
  const finMes = new Date(Date.UTC(anio, mes, 1, 0, 0, 0, 0))
  return { inicioMes, finMes }
}

function claveMes(anio: number, mes: number) {
  return `${anio}-${String(mes).padStart(2, '0')}`
}

function sumarMeses(anio: number, mes: number, delta: number) {
  const fecha = new Date(Date.UTC(anio, mes - 1 + delta, 1))
  return {
    anio: fecha.getUTCFullYear(),
    mes: fecha.getUTCMonth() + 1,
  }
}

export async function GET(request: NextRequest) {
  const auth = await validarAdmin()
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const { anio, mes } = parsearMes(searchParams.get('mes'))
    const mesesParam = Number(searchParams.get('meses') ?? '6')
    const cantidadMeses =
      Number.isFinite(mesesParam) && mesesParam >= 1 && mesesParam <= 12
        ? mesesParam
        : 6

    const inicioVentana = sumarMeses(anio, mes, -(cantidadMeses - 1))
    const { inicioMes: inicioRango } = obtenerRangoMes(
      inicioVentana.anio,
      inicioVentana.mes
    )
    const { finMes: finRango } = obtenerRangoMes(anio, mes)

    const [ingresosRaw, egresosRaw] = await Promise.all([
      prisma.ingreso.findMany({
        where: {
          fecha: {
            gte: inicioRango,
            lt: finRango,
          },
        },
        orderBy: { fecha: 'desc' },
      }),
      prisma.egreso.findMany({
        where: {
          fecha: {
            gte: inicioRango,
            lt: finRango,
          },
        },
        orderBy: { fecha: 'desc' },
      }),
    ])

    const ingresosHistoricos = ingresosRaw.map((item) => ({
      id: String(item.id),
      categoria: item.categoria || 'General',
      concepto: item.concepto || 'Ingreso',
      monto: Number(item.monto),
      fecha: new Date(item.fecha).toISOString(),
    }))

    const egresosHistoricos = egresosRaw.map((item) => ({
      id: String(item.id),
      categoria: item.categoria || 'Otros Gastos',
      concepto: item.concepto || 'Egreso',
      monto: Number(item.monto),
      fecha: new Date(item.fecha).toISOString(),
      registradoPor: item.registradoPor ?? null,
    }))

    const mesActualKey = claveMes(anio, mes)
    const { inicioMes: inicioMesActual, finMes: finMesActual } =
      obtenerRangoMes(anio, mes)

    const ingresos = ingresosHistoricos.filter((item) => {
      const t = new Date(item.fecha).getTime()
      return t >= inicioMesActual.getTime() && t < finMesActual.getTime()
    })

    const egresos = egresosHistoricos.filter((item) => {
      const t = new Date(item.fecha).getTime()
      return t >= inicioMesActual.getTime() && t < finMesActual.getTime()
    })

    // Serie mensual para gráfico comparativo
    const serieMensual = Array.from({ length: cantidadMeses }, (_, idx) => {
      const punto = sumarMeses(inicioVentana.anio, inicioVentana.mes, idx)
      const key = claveMes(punto.anio, punto.mes)
      const { inicioMes: ini, finMes: fin } = obtenerRangoMes(
        punto.anio,
        punto.mes
      )

      const totalIngresos = ingresosHistoricos
        .filter((i) => {
          const t = new Date(i.fecha).getTime()
          return t >= ini.getTime() && t < fin.getTime()
        })
        .reduce((acc, i) => acc + i.monto, 0)

      const totalEgresos = egresosHistoricos
        .filter((e) => {
          const t = new Date(e.fecha).getTime()
          return t >= ini.getTime() && t < fin.getTime()
        })
        .reduce((acc, e) => acc + e.monto, 0)

      const etiqueta = new Date(
        Date.UTC(punto.anio, punto.mes - 1, 15)
      ).toLocaleDateString('es-MX', {
        month: 'short',
        year: '2-digit',
        timeZone: 'UTC',
      })

      return {
        mes: key,
        etiqueta,
        ingresos: totalIngresos,
        egresos: totalEgresos,
        remanente: totalIngresos - totalEgresos,
      }
    })

    return NextResponse.json({
      mes: mesActualKey,
      ingresos,
      egresos,
      serieMensual,
    })
  } catch (error) {
    console.error('Error en GET /api/admin/finanzas:', error)
    return NextResponse.json(
      { error: 'Error al obtener los datos financieros.' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const auth = await validarAdmin()
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const body = await request.json()
    const categoria = String(body?.categoria ?? '').trim()
    const concepto = String(body?.concepto ?? '').trim()
    const montoNum = Number(body?.monto)
    const fechaStr = body?.fecha ? String(body.fecha).trim() : ''

    if (!categoria) {
      return NextResponse.json(
        { error: 'La categoría del egreso es obligatoria.' },
        { status: 400 }
      )
    }

    if (!concepto) {
      return NextResponse.json(
        { error: 'El concepto del egreso es obligatorio.' },
        { status: 400 }
      )
    }

    if (Number.isNaN(montoNum) || montoNum <= 0) {
      return NextResponse.json(
        { error: 'El monto debe ser un número mayor a cero.' },
        { status: 400 }
      )
    }

    const fechaRegistro = fechaStr
      ? new Date(`${fechaStr}T12:00:00.000Z`)
      : new Date()

    if (Number.isNaN(fechaRegistro.getTime())) {
      return NextResponse.json(
        { error: 'La fecha proporcionada no es válida.' },
        { status: 400 }
      )
    }

    const nuevoEgreso = await prisma.egreso.create({
      data: {
        categoria,
        concepto,
        monto: montoNum,
        fecha: fechaRegistro,
        registradoPor: auth.registradoPor,
      },
    })

    return NextResponse.json(
      {
        egreso: {
          id: String(nuevoEgreso.id),
          categoria: nuevoEgreso.categoria,
          concepto: nuevoEgreso.concepto,
          monto: Number(nuevoEgreso.monto),
          fecha: new Date(nuevoEgreso.fecha).toISOString(),
          registradoPor: nuevoEgreso.registradoPor ?? null,
        },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error en POST /api/admin/finanzas:', error)
    return NextResponse.json(
      { error: 'Error al registrar el egreso.' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const auth = await validarAdmin()
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const id = String(searchParams.get('id') ?? '').trim()

    if (!id) {
      return NextResponse.json(
        { error: 'El ID del egreso es obligatorio.' },
        { status: 400 }
      )
    }

    const existente = await prisma.egreso.findUnique({
      where: { id },
      select: { id: true },
    })

    if (!existente) {
      return NextResponse.json(
        { error: 'El egreso indicado no existe.' },
        { status: 404 }
      )
    }

    await prisma.egreso.delete({
      where: { id },
    })

    return NextResponse.json({ deletedId: id })
  } catch (error) {
    console.error('Error en DELETE /api/admin/finanzas:', error)
    return NextResponse.json(
      { error: 'No se pudo eliminar el egreso.' },
      { status: 500 }
    )
  }
}