import { NextResponse } from 'next/server'

function parseDocumento(searchParams: URLSearchParams) {
  const raw =
    searchParams.get('documento') ||
    searchParams.get('cpf') ||
    searchParams.get('cnpj') ||
    searchParams.get('id') ||
    ''

  return raw.trim()
}

function calcularMockLimites(documento: string) {
  // Mock determinístico (para facilitar testes manuais sem banco/autenticação).
  // Se não houver documento, retorna um "perfil" padrão.
  const base = documento
    .split('')
    .map((c) => c.charCodeAt(0))
    .reduce((acc, n) => acc + n, 0)

  const seed = documento ? base : 1234
  const limiteTotal = 1000 + (seed % 9000) // 1.000 a 9.999
  const usado = seed % Math.max(1, Math.floor(limiteTotal * 0.9))
  const limiteDisponivel = Math.max(0, limiteTotal - usado)

  return {
    limiteTotal,
    limiteDisponivel,
    limiteUtilizado: limiteTotal - limiteDisponivel,
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const documento = parseDocumento(searchParams)

  const { limiteTotal, limiteDisponivel, limiteUtilizado } =
    calcularMockLimites(documento)

  return NextResponse.json({
    status: 'ok',
    documento: documento || null,
    moeda: 'BRL',
    limite_total: limiteTotal,
    limite_disponivel: limiteDisponivel,
    limite_utilizado: limiteUtilizado,
    fonte: 'mock',
    observacao:
      'Resposta mock (substituir por integração real com provedor/serviço).',
  })
}

