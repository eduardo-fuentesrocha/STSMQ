import fs from 'fs'
import path from 'path'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'
import PizZip from 'pizzip'
import Docxtemplater from 'docxtemplater'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const connectionString = process.env.DATABASE_URL
const pool = new Pool({ connectionString })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

function formatearFechaLargaMX(fecha: Date): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'America/Mexico_City',
  }).format(fecha)
}

function calcularAntiguedadTexto(fechaIngresoStr: string | null): string {
  if (!fechaIngresoStr) return 'N/A'

  let inicio: Date | null = null
  const limpio = fechaIngresoStr.trim()

  if (/^\d{4}-\d{2}-\d{2}/.test(limpio)) {
    inicio = new Date(`${limpio.slice(0, 10)}T00:00:00`)
  } else if (/^\d{2}\/\d{2}\/\d{4}$/.test(limpio)) {
    const [dia, mes, anio] = limpio.split('/')
    inicio = new Date(`${anio}-${mes}-${dia}T00:00:00`)
  }

  if (!inicio || Number.isNaN(inicio.getTime())) {
    return 'N/A'
  }

  const hoy = new Date()
  let anios = hoy.getFullYear() - inicio.getFullYear()
  let meses = hoy.getMonth() - inicio.getMonth()
  let dias = hoy.getDate() - inicio.getDate()

  if (dias < 0) {
    meses -= 1
    const ultimoDiaMesAnterior = new Date(hoy.getFullYear(), hoy.getMonth(), 0).getDate()
    dias += ultimoDiaMesAnterior
  }
  if (meses < 0) {
    anios -= 1
    meses += 12
  }

  return `${anios} años, ${meses} meses y ${dias} días`
}

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const sesionNum = cookieStore.get('usuario_num')?.value

    if (!sesionNum) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    // Verificar rol admin directamente en base de datos
    const solicitante = await prisma.usuario.findUnique({
      where: { numeroEmpleado: sesionNum },
      select: { rol: true },
    })

    if (!solicitante || solicitante.rol?.toLowerCase() !== 'admin') {
      return NextResponse.json(
        { error: 'Acceso restringido: solo administradores pueden generar este documento' },
        { status: 403 }
      )
    }

    const numeroEmpleado = request.nextUrl.searchParams.get('numeroEmpleado')?.trim()
    if (!numeroEmpleado) {
      return NextResponse.json(
        { error: 'Falta el parámetro numeroEmpleado' },
        { status: 400 }
      )
    }

    const trabajador = await prisma.usuario.findUnique({
      where: { numeroEmpleado },
    })

    if (!trabajador) {
      return NextResponse.json(
        { error: 'Trabajador no encontrado' },
        { status: 404 }
      )
    }

    const templatePath = path.join(process.cwd(), 'templates', 'Anexo 3 Solicitud de Inicio de Trámite de Jubilación.docx')
    const content = fs.readFileSync(templatePath, 'binary')

    const zip = new PizZip(content)
    const doc = new Docxtemplater(zip, {
      paragraphLoop: true,
      linebreaks: true,
    })

    const departamentoLimpio =
      trabajador.departamento?.replace(/^DEPARTAMENTO\s+(DE\s+)?/i, '').trim() || 'N/A'

    doc.render({
      fechaActual: formatearFechaLargaMX(new Date()),
      nombreCompleto: trabajador.nombreCompleto.toUpperCase(),
      fechaIngreso: trabajador.fechaIngreso || 'N/A',
      antiguedad: calcularAntiguedadTexto(trabajador.fechaIngreso),
      departamento: departamentoLimpio,
      puesto: trabajador.puesto || 'N/A',
      numeroEmpleado: trabajador.numeroEmpleado,
    })

    const buffer = doc.getZip().generate({
      type: 'nodebuffer',
      compression: 'DEFLATE',
    })

    const nombreArchivo = `Anexo_3_Jubilacion_${trabajador.numeroEmpleado}.docx`

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${nombreArchivo}"`,
      },
    })
  } catch (error) {
    console.error('Error al generar Anexo 3 desde admin:', error)
    return NextResponse.json(
      { error: 'Error interno al generar el documento' },
      { status: 500 }
    )
  }
}