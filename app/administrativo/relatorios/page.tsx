'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'
import { getAllWorks } from '../../lib/storage'
import { Work } from '../../lib/types'

interface Relatorio {
  id: string
  tipo: 'medicao' | 'pagamento' | 'fiscalizacao' | 'nc' | 'recom' | 'checklist' | 'compliance'
  titulo: string
  obraId?: string
  obraNome?: string
  dataGeracao: string
  geradoPor: string
  origem: string // Documento de origem
  rastreabilidade: string // Hash ou identificador único
  status: 'gerado' | 'validado' | 'publicado'
  arquivoUrl?: string
}

const tiposRelatorio = {
  medicao: 'Medição',
  pagamento: 'Pagamento',
  fiscalizacao: 'Fiscalização',
  nc: 'Não Conformidades',
  recom: 'ReCOM',
  checklist: 'Checklist',
  compliance: 'Compliance',
}

export default function Relatorios() {
  const { profile } = useProfile()
  const [obras, setObras] = useState<Work[]>([])
  const [relatorios, setRelatorios] = useState<Relatorio[]>([])
  const [filtroTipo, setFiltroTipo] = useState<string>('todos')
  const [filtroObra, setFiltroObra] = useState<string>('todas')

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)

      // Carregar relatórios do localStorage
      const relatoriosSalvos = localStorage.getItem('relatorios-administrativo')
      if (relatoriosSalvos) {
        setRelatorios(JSON.parse(relatoriosSalvos))
      }
    }
  }, [])

  const relatoriosFiltrados = relatorios.filter((rel) => {
    if (filtroTipo !== 'todos' && rel.tipo !== filtroTipo) return false
    if (filtroObra !== 'todas' && rel.obraId !== filtroObra) return false
    return true
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'gerado':
        return '#f59e0b'
      case 'validado':
        return '#22c55e'
      case 'publicado':
        return '#3b82f6'
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'gerado':
        return 'Gerado'
      case 'validado':
        return 'Validado'
      case 'publicado':
        return 'Publicado'
      default:
        return status
    }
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
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px' }}>
            📑 Relatórios
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '16px' }}>
            <strong>Objetivo:</strong> Centralizar relatórios oficiais e gerenciais.
            <br />
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 11, Art. 174, Art. 176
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
              Relatórios devem ser rastreáveis, ter origem clara e estar prontos para auditoria. Proibido: relatórios
              com dados calculados automaticamente sem lastro documental.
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
                Filtrar por Tipo
              </label>
              <select
                value={filtroTipo}
                onChange={(e) => setFiltroTipo(e.target.value)}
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
                <option value="todos">Todos os Tipos</option>
                {Object.entries(tiposRelatorio).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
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
          </div>
        </div>

        {/* Lista de Relatórios */}
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
            Relatórios Disponíveis
          </h2>
          {relatoriosFiltrados.length === 0 ? (
            <div
              style={{
                padding: '48px',
                backgroundColor: '#020617',
                border: '1px dashed #334155',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum relatório gerado ainda.</p>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '12px' }}>
              {relatoriosFiltrados.map((rel) => (
                <div
                  key={rel.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: `2px solid ${getStatusColor(rel.status)}`,
                    borderRadius: '8px',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: '#1e3a8a',
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {tiposRelatorio[rel.tipo as keyof typeof tiposRelatorio]}
                        </span>
                        <span
                          style={{
                            padding: '6px 12px',
                            backgroundColor: getStatusColor(rel.status),
                            borderRadius: '4px',
                            fontSize: '12px',
                            fontWeight: 'bold',
                            color: '#ffffff',
                          }}
                        >
                          {getStatusLabel(rel.status)}
                        </span>
                        <span style={{ color: '#94a3b8', fontSize: '12px' }}>
                          {new Date(rel.dataGeracao).toLocaleDateString('pt-BR')}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                        {rel.titulo}
                      </h3>
                      {rel.obraNome && (
                        <p style={{ color: '#94a3b8', fontSize: '13px', marginBottom: '8px' }}>
                          <strong>Obra:</strong> {rel.obraNome}
                        </p>
                      )}
                      <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>
                        <div>
                          <strong>Gerado por:</strong> {rel.geradoPor}
                        </div>
                        <div>
                          <strong>Origem:</strong> {rel.origem}
                        </div>
                        <div>
                          <strong>Rastreabilidade:</strong> {rel.rastreabilidade.substring(0, 16)}...
                        </div>
                      </div>
                    </div>
                    {rel.arquivoUrl && (
                      <a
                        href={rel.arquivoUrl}
                        download
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#3b82f6',
                          color: '#ffffff',
                          borderRadius: '6px',
                          textDecoration: 'none',
                          fontSize: '12px',
                          fontWeight: 'bold',
                        }}
                      >
                        📥 Download
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tipos de Relatórios Disponíveis */}
        <div
          style={{
            marginTop: '32px',
            padding: '20px',
            backgroundColor: '#1e293b',
            border: '1px solid #334155',
            borderRadius: '8px',
          }}
        >
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
            Tipos de Relatórios Disponíveis
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', fontSize: '13px', color: '#cbd5e1' }}>
            <div>• Medição</div>
            <div>• Pagamento</div>
            <div>• Fiscalização</div>
            <div>• Não Conformidades</div>
            <div>• ReCOM</div>
            <div>• Checklist</div>
            <div>• Compliance</div>
          </div>
        </div>

        {/* Frase de Governança */}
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
            "No módulo Administrativo & Legal,
            <br />
            nenhum valor nasce,
            <br />
            nenhum cálculo é inventado,
            <br />
            nenhum dado é exibido sem respaldo legal."
          </p>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px', margin: 0 }}>
            Documentação Interna - Lei 14.133/2021
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}


