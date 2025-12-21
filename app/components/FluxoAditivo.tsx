'use client'

import { useState } from 'react'
import { Aditivo, Work, EtapaAditivo } from '../lib/types'
import { useProfile } from '../contexts/ProfileContext'
import { EtapaIdentificacao } from './aditivos/EtapaIdentificacao'
import { EtapaNatureza } from './aditivos/EtapaNatureza'
import { EtapaMotivacao } from './aditivos/EtapaMotivacao'
import { EtapaImpacto } from './aditivos/EtapaImpacto'
import { EtapaDossieFinal } from './aditivos/EtapaDossieFinal'

interface FluxoAditivoProps {
  aditivo: Aditivo
  obra: Work
  onSave: (aditivo: Aditivo) => void
  onClose: () => void
}

const etapas: Array<{ id: EtapaAditivo; label: string; numero: number }> = [
  { id: 'identificacao', label: 'IDENTIFICAÇÃO', numero: 1 },
  { id: 'natureza', label: 'NATUREZA', numero: 2 },
  { id: 'motivacao', label: 'MOTIVAÇÃO', numero: 3 },
  { id: 'impacto', label: 'IMPACTO', numero: 4 },
  { id: 'dossie-final', label: 'DOSSIÊ FINAL', numero: 5 },
]

export function FluxoAditivo({ aditivo: aditivoInicial, obra, onSave, onClose }: FluxoAditivoProps) {
  const { profile } = useProfile()
  const [aditivo, setAditivo] = useState<Aditivo>(aditivoInicial)
  const [etapaAtual, setEtapaAtual] = useState<EtapaAditivo>(aditivoInicial.etapaAtual)

  const atualizarAditivo = (updates: Partial<Aditivo>) => {
    setAditivo((prev) => ({
      ...prev,
      ...updates,
      dataAtualizacao: new Date().toISOString(),
      atualizadoPor: profile || 'sistema',
      logs: [
        ...prev.logs,
        {
          data: new Date().toISOString(),
          usuario: profile || 'sistema',
          acao: 'edicao',
          detalhes: `Etapa ${etapaAtual} atualizada`,
        },
      ],
    }))
  }

  const validarEtapa = (etapa: EtapaAditivo): boolean => {
    switch (etapa) {
      case 'identificacao':
        return !!(aditivo.numeroAditivo && aditivo.data && aditivo.responsavelTecnico)
      case 'natureza':
        return !!(aditivo.tipo && aditivo.baseLegal)
      case 'motivacao':
        return !!(aditivo.justificativaTecnica && aditivo.justificativaTecnica.length >= 50)
      case 'impacto':
        return true // Impacto é opcional
      case 'dossie-final':
        return aditivo.anexos.length > 0 // Pelo menos um anexo obrigatório
      default:
        return false
    }
  }

  const avancarEtapa = () => {
    if (!validarEtapa(etapaAtual)) {
      alert('Por favor, preencha todos os campos obrigatórios antes de avançar.')
      return
    }

    const indexAtual = etapas.findIndex((e) => e.id === etapaAtual)
    if (indexAtual < etapas.length - 1) {
      const proximaEtapa = etapas[indexAtual + 1].id
      setEtapaAtual(proximaEtapa)
      atualizarAditivo({ etapaAtual: proximaEtapa })
    }
  }

  const voltarEtapa = () => {
    const indexAtual = etapas.findIndex((e) => e.id === etapaAtual)
    if (indexAtual > 0) {
      const etapaAnterior = etapas[indexAtual - 1].id
      setEtapaAtual(etapaAnterior)
      atualizarAditivo({ etapaAtual: etapaAnterior })
    }
  }

  const salvarRascunho = () => {
    atualizarAditivo({ status: 'rascunho' })
    onSave(aditivo)
    alert('✅ Rascunho salvo com sucesso!')
  }

  const getEtapaIndex = () => etapas.findIndex((e) => e.id === etapaAtual)

  return (
    <main
      style={{
        flex: 1,
        padding: '32px',
        backgroundColor: '#0f172a',
        color: '#e5e7eb',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      {/* Header */}
      <div
        style={{
          position: 'relative',
          padding: '24px',
          backgroundColor: '#020617',
          border: '1px solid #334155',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '20px' }}>
          <div>
            <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '28px' }}>📄</span>
              Estágio {getEtapaIndex() + 1}: {etapas[getEtapaIndex()].numero}. {etapas[getEtapaIndex()].label}
            </h1>
            <p style={{ color: '#94a3b8', fontSize: '12px' }}>
              Lei 14.133/2021 - Conformidade Legal Obrigatória
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '8px',
              backgroundColor: 'transparent',
              border: 'none',
              color: '#94a3b8',
              fontSize: '24px',
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>

        {/* Progress Steps */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px' }}>
          {etapas.map((etapa, index) => {
            const isAtual = etapa.id === etapaAtual
            const isCompleta = etapas.findIndex((e) => e.id === etapaAtual) > index
            return (
              <div key={etapa.id} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      backgroundColor: isAtual ? '#3b82f6' : isCompleta ? '#22c55e' : '#334155',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontWeight: 'bold',
                      fontSize: '14px',
                      marginBottom: '8px',
                    }}
                  >
                    {isCompleta ? '✓' : etapa.numero}
                  </div>
                  <span
                    style={{
                      fontSize: '11px',
                      color: isAtual ? '#3b82f6' : isCompleta ? '#22c55e' : '#64748b',
                      fontWeight: isAtual ? 'bold' : 'normal',
                      textAlign: 'center',
                    }}
                  >
                    {etapa.numero}. {etapa.label}
                  </span>
                </div>
                {index < etapas.length - 1 && (
                  <div
                    style={{
                      flex: 1,
                      height: '2px',
                      backgroundColor: isCompleta ? '#22c55e' : '#334155',
                      margin: '0 8px',
                      marginTop: '-20px',
                    }}
                  />
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Conteúdo da Etapa */}
      <div
        style={{
          padding: '24px',
          backgroundColor: '#020617',
          border: '1px solid #334155',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
      >
        {etapaAtual === 'identificacao' && (
          <EtapaIdentificacao aditivo={aditivo} obra={obra} onUpdate={atualizarAditivo} />
        )}
        {etapaAtual === 'natureza' && (
          <EtapaNatureza aditivo={aditivo} onUpdate={atualizarAditivo} />
        )}
        {etapaAtual === 'motivacao' && (
          <EtapaMotivacao aditivo={aditivo} obra={obra} onUpdate={atualizarAditivo} />
        )}
        {etapaAtual === 'impacto' && (
          <EtapaImpacto aditivo={aditivo} onUpdate={atualizarAditivo} />
        )}
        {etapaAtual === 'dossie-final' && (
          <EtapaDossieFinal aditivo={aditivo} obra={obra} onUpdate={atualizarAditivo} />
        )}
      </div>

      {/* Botões de Navegação */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <button
            onClick={salvarRascunho}
            style={{
              padding: '12px 24px',
              backgroundColor: '#64748b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            💾 Salvar Rascunho
          </button>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={voltarEtapa}
            disabled={getEtapaIndex() === 0}
            style={{
              padding: '12px 24px',
              backgroundColor: getEtapaIndex() === 0 ? '#334155' : '#64748b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: getEtapaIndex() === 0 ? 'not-allowed' : 'pointer',
            }}
          >
            ← Voltar
          </button>
          {etapaAtual !== 'dossie-final' ? (
            <button
              onClick={avancarEtapa}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              → Próxima Etapa
            </button>
          ) : (
            <button
              onClick={() => {
                atualizarAditivo({ status: 'arquivado' })
                onSave(aditivo)
                alert('✅ Aditivo finalizado e arquivado com sucesso!')
                onClose()
              }}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ✅ Finalizar e Arquivar
            </button>
          )}
        </div>
      </div>
    </main>
  )
}




