'use client'

import { useEffect, useMemo, useState } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'

type LimiteCreditoResponse = {
  profile: 'gestor' | 'fiscal' | 'desconhecido'
  moeda: 'BRL'
  limiteTotal: number
  limiteDisponivel: number
  atualizadoEm: string
}

export default function LimiteCreditoPage() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'

  const [data, setData] = useState<LimiteCreditoResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const currency = useMemo(() => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
  }, [])

  const carregar = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/credito/limite?profile=${encodeURIComponent(currentProfile)}`, {
        cache: 'no-store',
      })
      if (!res.ok) throw new Error(`Falha ao consultar limite (HTTP ${res.status})`)
      const json = (await res.json()) as LimiteCreditoResponse
      setData(json)
    } catch (e: any) {
      setError(e?.message || 'Erro inesperado ao consultar limite')
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentProfile])

  const limiteUsado =
    data && Number.isFinite(data.limiteTotal) && Number.isFinite(data.limiteDisponivel)
      ? Math.max(0, data.limiteTotal - data.limiteDisponivel)
      : null

  const pctUsado =
    data && data.limiteTotal > 0 && limiteUsado != null ? Math.min(100, (limiteUsado / data.limiteTotal) * 100) : null

  return (
    <LayoutComMenu>
      <main
        style={{
          flex: 1,
          padding: '32px',
          backgroundColor: '#0f172a',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
          overflowY: 'auto',
        }}
      >
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', marginBottom: '8px', fontWeight: 'bold' }}>Limite de crédito</h1>
          <p style={{ color: '#cbd5e1', margin: 0 }}>
            Consulta do limite total e disponível (perfil: <strong>{currentProfile}</strong>)
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '24px',
            maxWidth: '760px',
          }}
        >
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '16px' }}>
            <button
              onClick={() => void carregar()}
              style={{
                padding: '10px 14px',
                backgroundColor: '#334155',
                color: '#e5e7eb',
                border: '1px solid #475569',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
              }}
            >
              Atualizar
            </button>
            {loading && <span style={{ color: '#94a3b8', fontSize: '14px' }}>Consultando…</span>}
            {!loading && data?.atualizadoEm && (
              <span style={{ color: '#64748b', fontSize: '12px' }}>
                Atualizado em {new Date(data.atualizadoEm).toLocaleString('pt-BR')}
              </span>
            )}
          </div>

          {error && (
            <div
              style={{
                padding: '12px',
                backgroundColor: '#7f1d1d',
                border: '1px solid #ef4444',
                borderRadius: '6px',
                marginBottom: '16px',
              }}
            >
              <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>Não foi possível consultar seu limite</div>
              <div style={{ color: '#fecaca', fontSize: '13px' }}>{error}</div>
            </div>
          )}

          {!error && data && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <div style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>Limite total</div>
                  <div style={{ color: '#3b82f6', fontSize: '22px', fontWeight: 'bold' }}>{currency.format(data.limiteTotal)}</div>
                </div>
                <div style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>Limite disponível</div>
                  <div style={{ color: '#22c55e', fontSize: '22px', fontWeight: 'bold' }}>
                    {currency.format(data.limiteDisponivel)}
                  </div>
                </div>
                <div style={{ padding: '16px', backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '8px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '6px' }}>Limite utilizado</div>
                  <div style={{ color: '#f59e0b', fontSize: '22px', fontWeight: 'bold' }}>
                    {currency.format(limiteUsado ?? 0)}
                  </div>
                </div>
              </div>

              {pctUsado != null && (
                <div style={{ marginTop: '16px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                    <span style={{ color: '#cbd5e1', fontSize: '13px' }}>Uso do limite</span>
                    <span style={{ color: '#cbd5e1', fontSize: '13px' }}>{pctUsado.toFixed(0)}%</span>
                  </div>
                  <div style={{ width: '100%', height: '12px', backgroundColor: '#1e293b', borderRadius: '6px', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pctUsado}%`,
                        height: '100%',
                        backgroundColor: pctUsado >= 80 ? '#ef4444' : pctUsado >= 50 ? '#f59e0b' : '#22c55e',
                        transition: 'width 0.2s',
                      }}
                    />
                  </div>
                </div>
              )}

              <div
                style={{
                  marginTop: '16px',
                  padding: '12px',
                  backgroundColor: '#1e3a8a',
                  borderRadius: '6px',
                  fontSize: '12px',
                  color: '#cbd5e1',
                }}
              >
                <strong>Observação:</strong> este retorno está em modo mock. Para usar valores reais, configure{' '}
                <code style={{ color: '#e5e7eb' }}>CREDITO_LIMITE_TOTAL</code> e{' '}
                <code style={{ color: '#e5e7eb' }}>CREDITO_LIMITE_DISPONIVEL</code> no ambiente do servidor.
              </div>
            </>
          )}

          {!error && !loading && !data && (
            <div style={{ color: '#94a3b8' }}>Sem dados para exibir. Clique em “Atualizar”.</div>
          )}
        </div>
      </main>
    </LayoutComMenu>
  )
}

