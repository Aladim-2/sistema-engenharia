import { NextRequest, NextResponse } from 'next/server'

function toNumber(value: string | null | undefined, fallback: number): number {
  if (value == null) return fallback
  const normalized = value.replace(',', '.').trim()
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : fallback
}

export async function GET(req: NextRequest) {
  const url = new URL(req.url)
  const profile = (url.searchParams.get('profile') || 'gestor') as 'gestor' | 'fiscal' | 'desconhecido'

  // Valores padrão (mock) — pode ser sobrescrito por variáveis de ambiente.
  const defaultTotal = profile === 'fiscal' ? 5000 : 10000
  const defaultDisponivel = profile === 'fiscal' ? 2500 : 6500

  const limiteTotal = Math.max(0, toNumber(process.env.CREDITO_LIMITE_TOTAL, defaultTotal))
  const limiteDisponivel = Math.min(
    limiteTotal,
    Math.max(0, toNumber(process.env.CREDITO_LIMITE_DISPONIVEL, defaultDisponivel))
  )

  return NextResponse.json({
    profile,
    moeda: 'BRL',
    limiteTotal,
    limiteDisponivel,
    atualizadoEm: new Date().toISOString(),
  })
}

