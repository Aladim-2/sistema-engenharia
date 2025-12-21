'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks } from '../../lib/storage'
import { Work } from '../../lib/types'

interface EvidenciaVisual {
  id: string
  data: string
  obraId: string
  obraNome: string
  local: string
  descricao: string
  tipo: 'foto' | 'video'
  arquivoUrl: string
  normas: string[] // NR-18, NR-10, etc.
  baseNormativa: string
  fiscalNome: string
  fiscalId: string
}

const normasDisponiveis = [
  'NR-18 (Construção)',
  'NR-10 (Instalações Elétricas)',
  'NR-06 (EPI)',
  'NR-01 (Gerenciamento de Riscos)',
  'NR-12 (Segurança no Trabalho em Máquinas)',
  'NR-35 (Trabalho em Altura)',
  'Lei 14.133/2021',
  'ABNT NBR',
  'Contrato',
  'Projeto',
]

export default function FiscalizacaoVisual() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [evidencias, setEvidencias] = useState<EvidenciaVisual[]>([])
  const [filtroObra, setFiltroObra] = useState<string>('todas')
  const [filtroNorma, setFiltroNorma] = useState<string>('todas')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      // Carregar evidências do localStorage
      const evidenciasSalvas = localStorage.getItem('evidencias-visuais')
      if (evidenciasSalvas) {
        setEvidencias(JSON.parse(evidenciasSalvas))
      }
    }
  }, [])

  const evidenciasFiltradas = evidencias.filter((evidencia) => {
    if (filtroObra !== 'todas' && evidencia.obraId !== filtroObra) return false
    if (filtroNorma !== 'todas' && !evidencia.normas.includes(filtroNorma)) return false
    return true
  })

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
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
            📷 Fiscalização Visual
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Registrar evidências visuais da obra, vinculadas à conformidade normativa.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174 | Normas Regulamentadoras (NRs)
          </p>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#1e3a8a',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <p style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
              📋 REGRA OBRIGATÓRIA
            </p>
            <p style={{ color: '#cbd5e1', fontSize: '12px', margin: 0, lineHeight: '1.6' }}>
              Cada registro deve conter: data, local da obra, descrição e norma associada (NR, ABNT, contrato, projeto).
              As evidências visuais devem estar vinculadas às normas aplicáveis.
            </p>
          </div>
        </div>

        {/* Filtros */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Filtrar por Obra
              </label>
              <select
                value={filtroObra}
                onChange={(e) => setFiltroObra(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              >
                <option value="todas">Todas as Obras</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Filtrar por Norma
              </label>
              <select
                value={filtroNorma}
                onChange={(e) => setFiltroNorma(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              >
                <option value="todas">Todas as Normas</option>
                {normasDisponiveis.map((norma) => (
                  <option key={norma} value={norma}>
                    {norma}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Evidências */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Evidências Visuais Registradas
          </h2>
          {evidenciasFiltradas.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>
                Nenhuma evidência visual registrada ainda.
              </p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {evidenciasFiltradas.map((evidencia) => (
                <div
                  key={evidencia.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '16px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: evidencia.tipo === 'foto' ? '#3b82f6' : '#22c55e',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {evidencia.tipo === 'foto' ? '📷 Foto' : '🎥 Vídeo'}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {new Date(evidencia.data).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                        {evidencia.obraNome}
                      </h3>
                      <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>
                        <strong>Local:</strong> {evidencia.local}
                      </p>
                      <p style={{ color: '#cbd5e1', fontSize: '13px', marginBottom: '12px' }}>
                        {evidencia.descricao}
                      </p>
                      <div style={{ marginBottom: '12px' }}>
                        <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                          <strong>Normas Associadas:</strong>
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                          {evidencia.normas.map((norma, index) => (
                            <span
                              key={index}
                              style={{
                                padding: '4px 8px',
                                backgroundColor: '#1e3a8a',
                                borderRadius: '4px',
                                fontSize: '11px',
                                color: '#ffffff',
                              }}
                            >
                              {norma}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div style={{ color: '#64748b', fontSize: '12px' }}>
                        <strong>Fiscal:</strong> {evidencia.fiscalNome} | <strong>Base Normativa:</strong>{' '}
                        {evidencia.baseNormativa}
                      </div>
                    </div>
                    {evidencia.arquivoUrl && (
                      <div style={{ width: '200px', height: '150px' }}>
                        {evidencia.tipo === 'foto' ? (
                          <img
                            src={evidencia.arquivoUrl}
                            alt={evidencia.descricao}
                            style={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              borderRadius: '6px',
                              border: '1px solid #334155',
                            }}
                          />
                        ) : (
                          <video
                            src={evidencia.arquivoUrl}
                            controls
                            style={{
                              width: '100%',
                              height: '100%',
                              borderRadius: '6px',
                              border: '1px solid #334155',
                            }}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Frase de Ouro */}
        <div
          style={{
            marginTop: '32px',
            padding: '24px',
            backgroundColor: '#020617',
            border: '2px solid #3b82f6',
            borderRadius: '8px',
            textAlign: 'center',
          }}
        >
          <p style={{ color: '#3b82f6', fontSize: '16px', fontWeight: 'bold', fontStyle: 'italic', margin: 0 }}>
            "Quem executa registra.
            <br />
            Quem fiscaliza evidencia.
            <br />
            Quem gere responde."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}


