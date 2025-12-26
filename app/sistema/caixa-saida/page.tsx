'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import {
  listarDocumentosExpedidos,
  atualizarStatusDocumento,
  enviarParaGoogleDrive,
  baixarDocumento,
  exportarListaExpedicao,
  DocumentoExpedido,
} from '../../lib/services/caixaSaidaService'
import { getAllWorks } from '../../lib/storage'

export default function CaixaSaida() {
  const { profile } = useProfile()
  const [documentos, setDocumentos] = useState<DocumentoExpedido[]>([])
  const [filtros, setFiltros] = useState({
    tipo: '',
    categoria: '',
    obraId: '',
    status: '',
  })
  const [obras, setObras] = useState<any[]>([])
  const [enviando, setEnviando] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const obrasData = getAllWorks()
      setObras(obrasData)
      carregarDocumentos()
    }
  }, [])

  useEffect(() => {
    carregarDocumentos()
  }, [filtros])

  const carregarDocumentos = () => {
    const docs = listarDocumentosExpedidos(filtros)
    setDocumentos(docs)
  }

  const handleEnviarGoogleDrive = async (documentoId: string) => {
    setEnviando(documentoId)
    try {
      const documento = documentos.find((d) => d.id === documentoId)
      if (!documento) {
        alert('Documento não encontrado')
        return
      }

      // Em produção, buscar arquivo real do storage
      // Por enquanto, criar blob simulado
      const blob = new Blob(['Conteúdo do documento'], { type: 'application/pdf' })
      const file = new File([blob], documento.nome, { type: 'application/pdf' })

      const resultado = await enviarParaGoogleDrive(documentoId, file, profile || 'usuario')
      
      if (resultado.success) {
        alert('✅ Documento enviado para Google Drive com sucesso!')
        carregarDocumentos()
      } else {
        alert(`❌ Erro: ${resultado.error}`)
      }
    } catch (error: any) {
      console.error('Erro ao enviar:', error)
      alert(`Erro ao enviar para Google Drive: ${error.message}`)
    } finally {
      setEnviando(null)
    }
  }

  const handleBaixar = (documentoId: string) => {
    const sucesso = baixarDocumento(documentoId)
    if (!sucesso) {
      alert('Erro ao baixar documento. Verifique se o arquivo existe.')
    }
  }

  const handleExportarLista = () => {
    const lista = exportarListaExpedicao(filtros)
    const blob = new Blob([lista], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `caixa-saida-${new Date().toISOString().split('T')[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'gerado':
        return '#3b82f6'
      case 'enviado':
        return '#22c55e'
      case 'assinado':
        return '#f59e0b'
      case 'publicado':
        return '#8b5cf6'
      default:
        return '#64748b'
    }
  }

  const getCategoriaLabel = (categoria: string) => {
    const labels: Record<string, string> = {
      nc: 'Não Conformidade',
      rdo: 'RDO',
      medicao: 'Medição',
      checklist: 'Checklist',
      relatorio: 'Relatório',
      outro: 'Outro',
    }
    return labels[categoria] || categoria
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
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            📤 Caixa de Saída
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Centro de Expedição e Registros - Protocolo Digital Oficial
          </p>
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
          <h2 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>Filtros</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Tipo
              </label>
              <select
                value={filtros.tipo}
                onChange={(e) => setFiltros({ ...filtros, tipo: e.target.value })}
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
                <option value="">Todos</option>
                <option value="pdf">PDF</option>
                <option value="excel">Excel</option>
                <option value="word">Word</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Categoria
              </label>
              <select
                value={filtros.categoria}
                onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}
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
                <option value="">Todas</option>
                <option value="nc">NC</option>
                <option value="rdo">RDO</option>
                <option value="medicao">Medição</option>
                <option value="checklist">Checklist</option>
                <option value="relatorio">Relatório</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Obra
              </label>
              <select
                value={filtros.obraId}
                onChange={(e) => setFiltros({ ...filtros, obraId: e.target.value })}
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
                <option value="">Todas</option>
                {obras.map((obra) => (
                  <option key={obra.id} value={obra.id}>
                    {obra.nome}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Status
              </label>
              <select
                value={filtros.status}
                onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}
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
                <option value="">Todos</option>
                <option value="gerado">Gerado</option>
                <option value="enviado">Enviado</option>
                <option value="assinado">Assinado</option>
                <option value="publicado">Publicado</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button
              onClick={handleExportarLista}
              style={{
                padding: '10px 20px',
                backgroundColor: '#3b82f6',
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
              📥 Exportar Lista
            </button>
          </div>
        </div>

        {/* Lista de Documentos */}
        {documentos.length === 0 ? (
          <div
            style={{
              padding: '48px',
              backgroundColor: '#020617',
              border: '1px dashed #334155',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum documento expedido ainda.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {documentos.map((doc) => (
              <div
                key={doc.id}
                style={{
                  padding: '20px',
                  backgroundColor: '#020617',
                  border: '1px solid #334155',
                  borderRadius: '8px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '16px' }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                      <span
                        style={{
                          padding: '6px 12px',
                          backgroundColor: getStatusColor(doc.status),
                          borderRadius: '4px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          color: '#ffffff',
                          textTransform: 'capitalize',
                        }}
                      >
                        {doc.status}
                      </span>
                      <span style={{ fontSize: '14px', color: '#94a3b8' }}>
                        {getCategoriaLabel(doc.categoria)}
                      </span>
                      <span style={{ fontSize: '14px', color: '#64748b' }}>
                        {doc.tipo.toUpperCase()}
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                      {doc.nome}
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                      {doc.obraNome && (
                        <div>
                          <strong>Obra:</strong> {doc.obraNome}
                        </div>
                      )}
                      {doc.contratoNumero && (
                        <div>
                          <strong>Contrato:</strong> {doc.contratoNumero}
                        </div>
                      )}
                      <div>
                        <strong>Usuário:</strong> {doc.usuario}
                      </div>
                      <div>
                        <strong>Data:</strong> {new Date(doc.dataHora).toLocaleString('pt-BR')}
                      </div>
                    </div>
                    {doc.urlGoogleDrive && (
                      <div style={{ marginTop: '8px', fontSize: '12px', color: '#22c55e' }}>
                        ✅ Enviado para Google Drive
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {doc.url && (
                      <button
                        onClick={() => window.open(doc.url, '_blank')}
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
                        👁️ Visualizar
                      </button>
                    )}
                    <button
                      onClick={() => handleBaixar(doc.id)}
                      style={{
                        padding: '8px 16px',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '6px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      💾 Baixar
                    </button>
                    {!doc.urlGoogleDrive && (
                      <button
                        onClick={() => handleEnviarGoogleDrive(doc.id)}
                        disabled={enviando === doc.id}
                        style={{
                          padding: '8px 16px',
                          backgroundColor: enviando === doc.id ? '#64748b' : '#f59e0b',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '6px',
                          fontSize: '12px',
                          cursor: enviando === doc.id ? 'not-allowed' : 'pointer',
                        }}
                      >
                        {enviando === doc.id ? '⏳ Enviando...' : '☁️ Enviar Drive'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Estatísticas */}
        <div
          style={{
            marginTop: '32px',
            padding: '24px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Estatísticas</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{documentos.length}</div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total de Documentos</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#22c55e' }}>
                {documentos.filter((d) => d.status === 'enviado' || d.status === 'publicado').length}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Enviados/Publicados</div>
            </div>
            <div>
              <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                {documentos.filter((d) => d.status === 'gerado').length}
              </div>
              <div style={{ fontSize: '12px', color: '#94a3b8' }}>Pendentes</div>
            </div>
          </div>
        </div>
      </main>
    </LayoutComMenu>
  )
}




