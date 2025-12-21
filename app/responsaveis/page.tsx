'use client'

import LayoutComMenu from '../components/LayoutComMenu'
import { useProfile } from '../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { getAllWorks } from '../lib/storage'
import { getResponsaveisByWork, getAllResponsaveis } from '../lib/storage'
import { Responsavel } from '../lib/types'
import { Work } from '../lib/types'

export default function Responsaveis() {
  const { profile } = useProfile()
  
  const [responsaveis, setResponsaveis] = useState<Responsavel[]>([])
  const [obras, setObras] = useState<Work[]>([])
  const [obraSelecionada, setObraSelecionada] = useState<string>('todas')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const todasObras = getAllWorks()
      setObras(todasObras)
      
      // Verifica se há workId na URL
      const urlParams = new URLSearchParams(window.location.search)
      const workId = urlParams.get('workId')
      if (workId) {
        setObraSelecionada(workId)
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (obraSelecionada === 'todas') {
        const todosResponsaveis = getAllResponsaveis()
        setResponsaveis(todosResponsaveis)
      } else {
        const responsaveisObra = getResponsaveisByWork(obraSelecionada)
        setResponsaveis(responsaveisObra)
      }
    }
  }, [obraSelecionada])

  if (profile !== 'gestor') {
    return null
  }

  const responsaveisFiltrados = obraSelecionada === 'todas' 
    ? responsaveis 
    : responsaveis.filter(r => r.workId === obraSelecionada)

  const obra = obras.find(o => o.id === obraSelecionada)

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
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Responsáveis</h1>
        <p style={{ color: '#cbd5e1', marginBottom: '24px' }}>
          Gerencie os responsáveis técnicos e administrativos das obras
        </p>

        {/* Filtro por Obra */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
            Filtrar por Obra
          </label>
          <select
            value={obraSelecionada}
            onChange={(e) => setObraSelecionada(e.target.value)}
            style={{
              width: '100%',
              maxWidth: '400px',
              padding: '10px 12px',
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

        {/* Lista de Responsáveis */}
        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '24px',
          }}
        >
          {responsaveisFiltrados.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              {obraSelecionada === 'todas' ? (
                <p style={{ color: '#94a3b8' }}>
                  Nenhum responsável cadastrado no sistema.
                  <br />
                  <span style={{ fontSize: '12px', color: '#64748b', marginTop: '8px', display: 'block' }}>
                    Os responsáveis são criados automaticamente quando uma Portaria de Designação é anexada à obra.
                  </span>
                </p>
              ) : (
                <div>
                  <p style={{ color: '#f59e0b', marginBottom: '8px', fontWeight: 'bold' }}>
                    ⚠️ Portaria não anexada. Responsáveis não gerados automaticamente.
                  </p>
                  <p style={{ color: '#94a3b8', fontSize: '12px' }}>
                    Para criar responsáveis automaticamente, anexe a Portaria de Designação na página da obra.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div>
              {obraSelecionada !== 'todas' && obra && (
                <div style={{ marginBottom: '20px', padding: '12px', backgroundColor: '#1e293b', borderRadius: '6px' }}>
                  <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Obra</div>
                  <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold' }}>{obra.nome}</div>
                </div>
              )}

              <div style={{ display: 'grid', gap: '16px' }}>
                {responsaveisFiltrados.map((responsavel) => (
                  <div
                    key={responsavel.id}
                    style={{
                      padding: '20px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      display: 'grid',
                      gridTemplateColumns: '1fr auto',
                      gap: '16px',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
                        <div
                          style={{
                            padding: '6px 12px',
                            backgroundColor: responsavel.tipo === 'fiscal' ? '#3b82f6' : '#22c55e',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {responsavel.tipo === 'fiscal' ? '👷 Fiscal de Contrato' : '👔 Gestor de Contrato'}
                        </div>
                        {responsavel.nome === 'A definir' && (
                          <span
                            style={{
                              padding: '4px 8px',
                              backgroundColor: '#f59e0b',
                              borderRadius: '4px',
                              fontSize: '10px',
                              color: '#ffffff',
                            }}
                          >
                            ⚠️ Dados incompletos
                          </span>
                        )}
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Nome</div>
                          <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                            {responsavel.nome}
                          </div>
                        </div>
                        <div>
                          <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Cargo/Função</div>
                          <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.cargo}</div>
                        </div>
                        {responsavel.matricula && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Matrícula</div>
                            <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.matricula}</div>
                          </div>
                        )}
                        {responsavel.orgao && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Órgão</div>
                            <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.orgao}</div>
                          </div>
                        )}
                        {responsavel.secretaria && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Secretaria</div>
                            <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.secretaria}</div>
                          </div>
                        )}
                        {responsavel.numeroPortaria && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Nº Portaria</div>
                            <div style={{ color: '#ffffff', fontSize: '14px' }}>{responsavel.numeroPortaria}</div>
                          </div>
                        )}
                        {responsavel.dataPortaria && (
                          <div>
                            <div style={{ color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>Data Portaria</div>
                            <div style={{ color: '#ffffff', fontSize: '14px' }}>
                              {new Date(responsavel.dataPortaria).toLocaleDateString('pt-BR')}
                            </div>
                          </div>
                        )}
                      </div>

                      {obraSelecionada === 'todas' && (
                        <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #334155' }}>
                          <div style={{ color: '#64748b', fontSize: '11px' }}>
                            Obra: {obras.find(o => o.id === responsavel.workId)?.nome || 'N/A'}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </LayoutComMenu>
  )
}



















