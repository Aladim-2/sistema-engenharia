'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import {
  listarMateriais,
  adicionarMaterial,
  registrarProgresso,
  obterProgressoUsuario,
  gerarCertificadoCapacitacao,
  inicializarMateriaisPadrao,
  MaterialCapacitacao,
} from '../../lib/services/capacitacaoService'
import { gerarCertificadoPDF } from '../../lib/certificadoPDFGenerator'
import { registrarDocumentoExpedido } from '../../lib/services/caixaSaidaService'

export default function Capacitacao() {
  const { profile } = useProfile()
  const [materiais, setMateriais] = useState<MaterialCapacitacao[]>([])
  const [progresso, setProgresso] = useState<any[]>([])
  const [filtros, setFiltros] = useState({ tipo: '', categoria: '' })
  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [novoMaterial, setNovoMaterial] = useState({
    tipo: 'pdf' as MaterialCapacitacao['tipo'],
    titulo: '',
    descricao: '',
    categoria: 'geral' as MaterialCapacitacao['categoria'],
    tags: [] as string[],
    versao: '1.0',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      inicializarMateriaisPadrao(profile || 'admin')
      carregarMateriais()
      carregarProgresso()
    }
  }, [profile])

  useEffect(() => {
    carregarMateriais()
  }, [filtros])

  const carregarMateriais = () => {
    const mats = listarMateriais(filtros)
    setMateriais(mats)
  }

  const carregarProgresso = () => {
    const prog = obterProgressoUsuario(profile || 'usuario')
    setProgresso(prog)
  }

  const handleAdicionarMaterial = async () => {
    try {
      adicionarMaterial(novoMaterial, profile || 'admin')
      setMostrarFormulario(false)
      setNovoMaterial({
        tipo: 'pdf',
        titulo: '',
        descricao: '',
        categoria: 'geral',
        tags: [],
        versao: '1.0',
      })
      carregarMateriais()
      alert('✅ Material adicionado com sucesso!')
    } catch (error: any) {
      alert(`Erro ao adicionar material: ${error.message}`)
    }
  }

  const handleMarcarConcluido = (materialId: string) => {
    registrarProgresso(
      {
        usuario: profile || 'usuario',
        materialId,
        concluido: true,
        dataConclusao: new Date().toISOString(),
        progresso: 100,
      },
      profile || 'usuario'
    )
    carregarProgresso()
    alert('✅ Material marcado como concluído!')
  }

  const handleGerarCertificado = () => {
    const certificado = gerarCertificadoCapacitacao(profile || 'usuario')
    if (certificado.success && certificado.data) {
      gerarCertificadoPDF(certificado.data, profile || 'usuario')
      
      // Registrar na Caixa de Saída
      try {
        registrarDocumentoExpedido(
          {
            tipo: 'pdf',
            categoria: 'relatorio',
            nome: `Certificado-Capacitacao-${certificado.data.usuario}.pdf`,
            usuario: profile || 'usuario',
            perfil: profile || 'usuario',
            status: 'gerado',
          },
          '192.168.1.5'
        )
      } catch (error) {
        console.error('Erro ao registrar certificado:', error)
      }
    } else {
      alert('Você precisa concluir pelo menos um material para gerar o certificado.')
    }
  }

  const materialConcluido = (materialId: string) => {
    return progresso.some((p) => p.materialId === materialId && p.concluido)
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
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
            <div>
              <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                🎓 Capacitação
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                Treinamento e Padronização do Sistema
              </p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              {profile === 'gestor' && (
                <button
                  onClick={() => setMostrarFormulario(!mostrarFormulario)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#3b82f6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  ➕ Adicionar Material
                </button>
              )}
              <button
                onClick={handleGerarCertificado}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                📜 Gerar Certificado
              </button>
            </div>
          </div>
        </div>

        {/* Formulário de Novo Material */}
        {mostrarFormulario && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#020617',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Adicionar Material</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Título
                </label>
                <input
                  type="text"
                  value={novoMaterial.titulo}
                  onChange={(e) => setNovoMaterial({ ...novoMaterial, titulo: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Descrição
                </label>
                <textarea
                  value={novoMaterial.descricao}
                  onChange={(e) => setNovoMaterial({ ...novoMaterial, descricao: e.target.value })}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Tipo
                  </label>
                  <select
                    value={novoMaterial.tipo}
                    onChange={(e) => setNovoMaterial({ ...novoMaterial, tipo: e.target.value as any })}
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
                    <option value="pdf">PDF</option>
                    <option value="video">Vídeo</option>
                    <option value="doc">Documento</option>
                    <option value="planilha">Planilha</option>
                    <option value="template">Template</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Categoria
                  </label>
                  <select
                    value={novoMaterial.categoria}
                    onChange={(e) => setNovoMaterial({ ...novoMaterial, categoria: e.target.value as any })}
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
                    <option value="geral">Geral</option>
                    <option value="medicao">Medição</option>
                    <option value="fiscalizacao">Fiscalização</option>
                    <option value="nc">NC</option>
                    <option value="checklist">Checklist</option>
                    <option value="rdo">RDO</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setMostrarFormulario(false)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#64748b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleAdicionarMaterial}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#22c55e',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        )}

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
                <option value="video">Vídeo</option>
                <option value="template">Template</option>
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
                <option value="medicao">Medição</option>
                <option value="fiscalizacao">Fiscalização</option>
                <option value="nc">NC</option>
                <option value="checklist">Checklist</option>
                <option value="rdo">RDO</option>
              </select>
            </div>
          </div>
        </div>

        {/* Lista de Materiais */}
        {materiais.length === 0 ? (
          <div
            style={{
              padding: '48px',
              backgroundColor: '#020617',
              border: '1px dashed #334155',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#64748b', fontSize: '14px' }}>Nenhum material de capacitação disponível.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '16px' }}>
            {materiais.map((material) => (
              <div
                key={material.id}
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
                      <span style={{ fontSize: '24px' }}>
                        {material.tipo === 'pdf' && '📄'}
                        {material.tipo === 'video' && '🎥'}
                        {material.tipo === 'template' && '📋'}
                        {material.tipo === 'doc' && '📝'}
                        {material.tipo === 'planilha' && '📊'}
                      </span>
                      <span
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#1e3a8a',
                          borderRadius: '4px',
                          fontSize: '11px',
                          color: '#ffffff',
                          textTransform: 'capitalize',
                        }}
                      >
                        {material.categoria}
                      </span>
                      {materialConcluido(material.id) && (
                        <span
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#22c55e',
                            borderRadius: '4px',
                            fontSize: '11px',
                            color: '#ffffff',
                          }}
                        >
                          ✅ Concluído
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                      {material.titulo}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '12px' }}>{material.descricao}</p>
                    <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                      {material.tags.map((tag, index) => (
                        <span
                          key={index}
                          style={{
                            padding: '4px 8px',
                            backgroundColor: '#1e293b',
                            borderRadius: '4px',
                            fontSize: '11px',
                            color: '#94a3b8',
                          }}
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                    <div style={{ marginTop: '12px', fontSize: '12px', color: '#64748b' }}>
                      Versão {material.versao} • Criado em {new Date(material.dataCriacao).toLocaleDateString('pt-BR')}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px', flexDirection: 'column' }}>
                    {material.url && (
                      <button
                        onClick={() => window.open(material.url, '_blank')}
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
                    {!materialConcluido(material.id) && (
                      <button
                        onClick={() => handleMarcarConcluido(material.id)}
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
                        ✅ Marcar Concluído
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Progresso do Usuário */}
        {progresso.length > 0 && (
          <div
            style={{
              marginTop: '32px',
              padding: '24px',
              backgroundColor: '#020617',
              border: '1px solid #334155',
              borderRadius: '8px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Seu Progresso</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#22c55e' }}>
                  {progresso.filter((p) => p.concluido).length}
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Materiais Concluídos</div>
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#3b82f6' }}>{materiais.length}</div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Total de Materiais</div>
              </div>
              <div>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#f59e0b' }}>
                  {Math.round((progresso.filter((p) => p.concluido).length / materiais.length) * 100)}%
                </div>
                <div style={{ fontSize: '12px', color: '#94a3b8' }}>Progresso Geral</div>
              </div>
            </div>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}

