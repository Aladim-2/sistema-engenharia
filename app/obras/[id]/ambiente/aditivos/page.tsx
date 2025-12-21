'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../../../components/LayoutComMenu'
import { useProfile } from '../../../../contexts/ProfileContext'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getAditivosByWork, saveAditivo, getNextAditivoNumber, deleteAditivo } from '../../../../lib/storage'
import { Aditivo, EtapaAditivo } from '../../../../lib/types'
import Link from 'next/link'
import { FluxoAditivo } from '../../../../components/FluxoAditivo'

export default function AditivosPage() {
  const { profile } = useProfile()
  const params = useParams()
  const router = useRouter()
  const obraId = params.id as string
  
  const [obra, setObra] = useState(getWork(obraId))
  const [aditivos, setAditivos] = useState<Aditivo[]>([])
  const [mostrarNovoAditivo, setMostrarNovoAditivo] = useState(false)
  const [aditivoEditando, setAditivoEditando] = useState<Aditivo | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined' && obraId) {
      const obraData = getWork(obraId)
      setObra(obraData)
      const aditivosData = getAditivosByWork(obraId)
      setAditivos(aditivosData)
    }
  }, [obraId])

  const handleNovoAditivo = () => {
    if (!obra) return
    
    const novoAditivo: Aditivo = {
      id: `aditivo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      obraId: obra.id,
      obraNome: obra.nome,
      numeroAditivo: getNextAditivoNumber(obra.id),
      data: new Date().toISOString().split('T')[0],
      responsavelTecnico: '',
      tipo: 'prazo',
      baseLegal: 'Lei nº 14.133/2021',
      justificativaTecnica: '',
      anexos: [],
      vinculacoes: [],
      impacto: {},
      etapaAtual: 'identificacao',
      status: 'rascunho',
      dataCriacao: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString(),
      criadoPor: profile || 'sistema',
      atualizadoPor: profile || 'sistema',
      logs: [{
        data: new Date().toISOString(),
        usuario: profile || 'sistema',
        acao: 'criacao',
        detalhes: 'Aditivo criado',
      }],
    }
    
    saveAditivo(novoAditivo)
    setAditivoEditando(novoAditivo)
    setMostrarNovoAditivo(true)
  }

  const handleSalvarAditivo = (aditivo: Aditivo) => {
    saveAditivo(aditivo)
    const aditivosAtualizados = getAditivosByWork(obraId)
    setAditivos(aditivosAtualizados)
    setMostrarNovoAditivo(false)
    setAditivoEditando(null)
  }

  const handleEditarAditivo = (aditivo: Aditivo) => {
    setAditivoEditando(aditivo)
    setMostrarNovoAditivo(true)
  }

  const handleExcluirAditivo = (aditivoId: string) => {
    if (!window.confirm('Tem certeza que deseja excluir este aditivo?')) return
    
    deleteAditivo(aditivoId)
    const aditivosAtualizados = getAditivosByWork(obraId)
    setAditivos(aditivosAtualizados)
  }

  const handleFecharFluxo = () => {
    setMostrarNovoAditivo(false)
    setAditivoEditando(null)
    const aditivosAtualizados = getAditivosByWork(obraId)
    setAditivos(aditivosAtualizados)
  }

  if (!obra) {
    return (
      <LayoutComMenu>
        <main style={{ flex: 1, padding: '32px', backgroundColor: '#0f172a', color: '#e5e7eb' }}>
          <p>Obra não encontrada</p>
        </main>
      </LayoutComMenu>
    )
  }

  if (mostrarNovoAditivo && aditivoEditando) {
    return (
      <LayoutComMenu>
        <FluxoAditivo
          aditivo={aditivoEditando}
          obra={obra}
          onSave={handleSalvarAditivo}
          onClose={handleFecharFluxo}
        />
      </LayoutComMenu>
    )
  }

  return (
    <LayoutComMenu>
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
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                ➕ Fluxo de Aditamentos
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Conformidade Escrita Lei 14.133/2021
              </p>
            </div>
            <button
              onClick={handleNovoAditivo}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              ➕ Novo Aditivo
            </button>
          </div>
        </div>

        {/* Lista de Aditivos */}
        {aditivos.length === 0 ? (
          <div
            style={{
              padding: '48px',
              backgroundColor: '#020617',
              border: '1px dashed #334155',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum aditivo registrado.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {aditivos.map((aditivo) => (
              <div
                key={aditivo.id}
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span
                        style={{
                          padding: '6px 12px',
                          backgroundColor: aditivo.status === 'aprovado' ? '#22c55e' : aditivo.status === 'em-analise' ? '#f59e0b' : '#64748b',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          textTransform: 'capitalize',
                        }}
                      >
                        {aditivo.status}
                      </span>
                      <span
                        style={{
                          padding: '6px 12px',
                          backgroundColor: '#1e3a8a',
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          textTransform: 'capitalize',
                        }}
                      >
                        {aditivo.tipo}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                      Aditivo {aditivo.numeroAditivo} - {aditivo.baseLegal}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px', color: '#64748b', marginBottom: '12px' }}>
                      <div>
                        <strong>Data:</strong> {new Date(aditivo.data).toLocaleDateString('pt-BR')}
                      </div>
                      <div>
                        <strong>Responsável:</strong> {aditivo.responsavelTecnico || 'Não informado'}
                      </div>
                      <div>
                        <strong>Etapa:</strong> {aditivo.etapaAtual.replace('-', ' ').toUpperCase()}
                      </div>
                      {aditivo.impacto.prazoDias && (
                        <div>
                          <strong>Impacto Prazo:</strong> {aditivo.impacto.prazoDias} dias
                        </div>
                      )}
                    </div>
                    {aditivo.justificativaTecnica && (
                      <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '8px', lineHeight: '1.6' }}>
                        {aditivo.justificativaTecnica.substring(0, 200)}
                        {aditivo.justificativaTecnica.length > 200 ? '...' : ''}
                      </p>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    <button
                      onClick={() => handleEditarAditivo(aditivo)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      ✏️ Editar
                    </button>
                    <button
                      onClick={() => handleExcluirAditivo(aditivo.id)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#ef4444',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      🗑️ Excluir
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}




