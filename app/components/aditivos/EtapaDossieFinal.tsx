'use client'

import { useState } from 'react'
import { Aditivo, Work } from '../../lib/types'
import { gerarMinutaAditivoPDF, gerarParecerTecnicoPDF, gerarChecklistConformidadePDF, gerarExtratoPNCPPDF, gerarOficioAditivoPDF } from '../../lib/aditivoPDFGenerators'
import { registrarDocumentoExpedido } from '../../lib/services/caixaSaidaService'
import { useProfile } from '../../contexts/ProfileContext'

interface EtapaDossieFinalProps {
  aditivo: Aditivo
  obra: Work
  onUpdate: (updates: Partial<Aditivo>) => void
}

export function EtapaDossieFinal({ aditivo, obra, onUpdate }: EtapaDossieFinalProps) {
  const { profile } = useProfile()
  const [gerando, setGerando] = useState<string | null>(null)

  const gerarDocumento = (tipo: 'minuta' | 'parecer' | 'checklist' | 'extratoPNCP' | 'oficio') => {
    setGerando(tipo)
    try {
      let url: string | undefined

      switch (tipo) {
        case 'minuta':
          url = gerarMinutaAditivoPDF({ aditivo, obra })
          break
        case 'parecer':
          url = gerarParecerTecnicoPDF({ aditivo, obra })
          break
        case 'checklist':
          url = gerarChecklistConformidadePDF({ aditivo, obra })
          break
        case 'extratoPNCP':
          url = gerarExtratoPNCPPDF({ aditivo, obra })
          break
        case 'oficio':
          url = gerarOficioAditivoPDF({ aditivo, obra })
          break
      }

      if (url) {
        const documentosGerados = aditivo.documentosGerados || {}
        documentosGerados[tipo] = url
        onUpdate({ documentosGerados })

        // Registrar na Caixa de Saída
        try {
          registrarDocumentoExpedido(
            {
              tipo: 'pdf',
              categoria: 'relatorio',
              nome: `${tipo}-aditivo-${aditivo.numeroAditivo}.pdf`,
              obraId: obra.id,
              obraNome: obra.nome,
              contratoNumero: aditivo.contratoNumero,
              usuario: profile || 'sistema',
              perfil: profile || 'sistema',
              status: 'gerado',
              url,
            },
            '192.168.1.5'
          )
        } catch (error) {
          console.error('Erro ao registrar na Caixa de Saída:', error)
        }

        alert(`✅ ${tipo.charAt(0).toUpperCase() + tipo.slice(1)} gerado com sucesso!`)
      }
    } catch (error: any) {
      console.error(`Erro ao gerar ${tipo}:`, error)
      alert(`❌ Erro ao gerar ${tipo}: ${error.message}`)
    } finally {
      setGerando(null)
    }
  }

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>5. Dossiê Final</h2>
      
      <div style={{ display: 'grid', gap: '24px' }}>
        {/* Status do Dossiê */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#1e3a8a',
            border: '2px solid #3b82f6',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#ffffff', marginBottom: '8px' }}>
            DOSSIÊ DE CONFORMIDADE GERADO
          </div>
          <p style={{ fontSize: '12px', color: '#cbd5e1' }}>
            Seus documentos estão prontos com redação direta baseada nos dados do sistema.
          </p>
        </div>

        {/* Documentos */}
        <div>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>Documentos do Dossiê</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <button
              onClick={() => gerarDocumento('minuta')}
              disabled={gerando === 'minuta'}
              style={{
                padding: '16px',
                backgroundColor: gerando === 'minuta' ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: gerando === 'minuta' ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '24px' }}>🖨️</span>
              {gerando === 'minuta' ? 'Gerando...' : '1. Imprimir Minuta'}
            </button>

            <button
              onClick={() => gerarDocumento('parecer')}
              disabled={gerando === 'parecer'}
              style={{
                padding: '16px',
                backgroundColor: gerando === 'parecer' ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: gerando === 'parecer' ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '24px' }}>📄</span>
              {gerando === 'parecer' ? 'Gerando...' : '2. Imprimir Parecer'}
            </button>

            <button
              onClick={() => gerarDocumento('checklist')}
              disabled={gerando === 'checklist'}
              style={{
                padding: '16px',
                backgroundColor: gerando === 'checklist' ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: gerando === 'checklist' ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '24px' }}>✅</span>
              {gerando === 'checklist' ? 'Gerando...' : '3. Checklist Instrução'}
            </button>

            <button
              onClick={() => gerarDocumento('extratoPNCP')}
              disabled={gerando === 'extratoPNCP'}
              style={{
                padding: '16px',
                backgroundColor: gerando === 'extratoPNCP' ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: gerando === 'extratoPNCP' ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '24px' }}>📊</span>
              {gerando === 'extratoPNCP' ? 'Gerando...' : '4. Extrato PNCP'}
            </button>

            <button
              onClick={() => gerarDocumento('oficio')}
              disabled={gerando === 'oficio'}
              style={{
                padding: '16px',
                backgroundColor: gerando === 'oficio' ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: gerando === 'oficio' ? 'not-allowed' : 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <span style={{ fontSize: '24px' }}>📧</span>
              {gerando === 'oficio' ? 'Gerando...' : '5. Ofício Envio'}
            </button>
          </div>
        </div>

        {/* Status dos Documentos */}
        {aditivo.documentosGerados && Object.keys(aditivo.documentosGerados).length > 0 && (
          <div>
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>Documentos Gerados</h3>
            <div style={{ display: 'grid', gap: '8px' }}>
              {Object.entries(aditivo.documentosGerados).map(([tipo, url]) => (
                <div
                  key={tipo}
                  style={{
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#22c55e' }}>
                      ✅ {tipo.charAt(0).toUpperCase() + tipo.slice(1)} gerado
                    </div>
                    <div style={{ fontSize: '12px', color: '#64748b' }}>{url}</div>
                  </div>
                  {url && (
                    <button
                      onClick={() => window.open(url, '_blank')}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      Abrir
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Aviso Legal */}
        <div
          style={{
            padding: '16px',
            backgroundColor: '#7f1d1d',
            border: '1px solid #ef4444',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#fca5a5',
          }}
        >
          <strong>⚠️ ATENÇÃO LEGAL:</strong> Todos os documentos gerados são oficiais e devem ser assinados conforme
          Lei 14.133/2021. Nenhum valor financeiro foi calculado automaticamente pelo sistema.
        </div>
      </div>
    </div>
  )
}

