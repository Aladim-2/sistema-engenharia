'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  getConfiguracaoDocumentacao,
  ConfiguracaoDocumentacao,
} from '../../lib/configStorage'
import {
  saveNumeracaoConfig,
} from '../../lib/services/configService'

export default function ConfiguracoesDocumentacao() {
  const { profile } = useProfile()
  const pathname = usePathname()
  const [config, setConfig] = useState<ConfiguracaoDocumentacao | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const configCarregada = getConfiguracaoDocumentacao()
      setConfig(configCarregada)
    }
  }, [])

  const handleSalvar = async () => {
    if (!config) return

    setSalvando(true)
    try {
      const resultado = await saveNumeracaoConfig(config.numeracao, profile || 'admin')
      if (!resultado.success) {
        throw new Error(resultado.error || 'Erro ao salvar configurações')
      }
      setMensagemSucesso(resultado.message || 'Configurações salvas com sucesso!')
      setTimeout(() => setMensagemSucesso(null), 3000)
    } catch (error: any) {
      console.error('Erro ao salvar configurações:', error)
      alert(`Erro ao salvar configurações: ${error.message || 'Tente novamente.'}`)
    } finally {
      setSalvando(false)
    }
  }

  const modelosOficiais = [
    { id: 'tr', nome: 'Termo de Referência (TR)', descricao: 'Modelo padrão Lei 14.133/2021' },
    { id: 'etp', nome: 'Estudo Técnico Preliminar (ETP)', descricao: 'Art. 18 da Lei 14.133' },
    { id: 'matriz-riscos', nome: 'Matriz de Riscos', descricao: 'Gestão de equilíbrio econômico' },
    { id: 'tenc', nome: 'Termo de Encerramento de NC (TENC)', descricao: 'Formalização da correção e situação final da NC.' },
    { id: 'edital', nome: 'Minuta de Edital Padrão', descricao: 'Concorrência Eletrônica' },
    { id: 'os', nome: 'Ordem de Serviço (OS)', descricao: 'Autorização de Início' },
    { id: 'ata-fiscalizacao', nome: 'Ata de Reunião de Fiscalização', descricao: 'Registro de alinhamento' },
    { id: 'relatorio-nc', nome: 'Relatório Gerencial Mensal de NCs', descricao: 'Compilação estatística de qualidade e prazos.' },
  ]

  const handleVisualizarModelo = (modeloId: string) => {
    // Em produção, abrir editor de documentos
    alert(`Visualizar modelo: ${modeloId}\n\nEm produção, abrir editor de documentos.`)
  }

  const handleBaixarWord = (modeloId: string) => {
    // Em produção, gerar e baixar arquivo Word
    const link = document.createElement('a')
    link.href = `#` // URL do modelo
    link.download = `${modeloId}.docx`
    link.click()
    alert(`Download do modelo ${modeloId} iniciado.\n\nEm produção, arquivo Word será gerado e baixado.`)
  }

  if (profile !== 'gestor') {
    return (
      <LayoutComMenu>
        <main
          style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            fontFamily: 'Arial, sans-serif',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px', color: '#dc2626' }}>Acesso Negado</h1>
            <p style={{ color: '#94a3b8' }}>Apenas administradores podem acessar as configurações do sistema.</p>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  if (!config) {
    return (
      <LayoutComMenu>
        <main style={{ flex: 1, padding: '32px', backgroundColor: '#000000', color: '#e5e7eb' }}>
          <p>Carregando...</p>
        </main>
      </LayoutComMenu>
    )
  }

  const menuItems = [
    { id: 'geral', label: 'Geral & Identidade', icon: '🏢', subtitle: 'Dados do Órgão e Acessos', href: '/configuracoes/geral' },
    { id: 'documentacao', label: 'Documentação', icon: '📄', subtitle: 'Modelos e Numeração', href: '/configuracoes/documentacao' },
    { id: 'fiscalizacao', label: 'Fiscalização', icon: '🔍', subtitle: 'Alertas e Fluxos', href: '/configuracoes/fiscalizacao' },
    { id: 'compras-contratos', label: 'Compras & Contratos', icon: '🛒', subtitle: 'Lei 14.133 e ReCOM', href: '/configuracoes/compras-contratos' },
    { id: 'backup-seguranca', label: 'Backup & Segurança', icon: '💾', subtitle: 'Logs e Exportação', href: '/configuracoes/backup-seguranca' },
    { id: 'manual-ajuda', label: 'Manual & Ajuda', icon: '❓', subtitle: 'Tutoriais e Suporte', href: '/configuracoes/manual-ajuda' },
  ]

  return (
    <LayoutComMenu>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#000000' }}>
        {/* Sidebar - Reutilizar código do geral */}
        <aside
          style={{
            width: '280px',
            backgroundColor: '#0f172a',
            borderRight: '1px solid #334155',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '4px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ⚙️ Configurações
            </h2>
            <p style={{ fontSize: '12px', color: '#64748b' }}>Centro Administrativo</p>
          </div>

          <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1 }}>
            {menuItems.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  style={{
                    padding: '12px 16px',
                    backgroundColor: isActive ? '#1e3a8a' : 'transparent',
                    color: isActive ? '#ffffff' : '#94a3b8',
                    borderRadius: '6px',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    fontSize: '14px',
                    fontWeight: isActive ? 'bold' : 'normal',
                    border: isActive ? '1px solid #3b82f6' : '1px solid transparent',
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '14px' }}>{item.label}</div>
                    <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>{item.subtitle}</div>
                  </div>
                  {isActive && <span style={{ fontSize: '12px' }}>→</span>}
                </Link>
              )
            })}
          </nav>

          <div
            style={{
              marginTop: 'auto',
              padding: '16px',
              backgroundColor: '#020617',
              borderRadius: '6px',
              border: '1px solid #334155',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
            }}
          >
            <span style={{ fontSize: '16px' }}>🛡️</span>
            <div>
              <div style={{ fontSize: '12px', fontWeight: 'bold' }}>Ambiente Seguro</div>
              <div style={{ fontSize: '10px', color: '#64748b' }}>v2.5.0 (Build 2025)</div>
            </div>
          </div>
        </aside>

        {/* Conteúdo Principal */}
        <main style={{ flex: 1, padding: '32px', backgroundColor: '#000000', color: '#e5e7eb', overflowY: 'auto' }}>
          <nav style={{ marginBottom: '24px', fontSize: '14px', color: '#94a3b8' }}>
            <Link href="/" style={{ color: '#94a3b8', textDecoration: 'none' }}>
              Início
            </Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <Link href="/configuracoes" style={{ color: '#94a3b8', textDecoration: 'none' }}>
              Configurações
            </Link>
            <span style={{ margin: '0 8px' }}>›</span>
            <span style={{ color: '#3b82f6' }}>Documentação</span>
          </nav>

          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>Documentação</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>
            Modelos e Numeração
          </p>

          {mensagemSucesso && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                borderRadius: '6px',
                marginBottom: '24px',
                fontSize: '14px',
              }}
            >
              ✅ {mensagemSucesso}
            </div>
          )}

          {/* Numeração Automática e Assinaturas */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
            {/* Numeração Automática */}
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>NUMERAÇÃO AUTOMÁTICA</h2>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <span style={{ fontSize: '14px' }}>Ativar Sequencial Automático</span>
                <button
                  onClick={() =>
                    setConfig({
                      ...config,
                      numeracao: { ...config.numeracao, ativo: !config.numeracao.ativo },
                    })
                  }
                  style={{
                    width: '50px',
                    height: '26px',
                    backgroundColor: config.numeracao.ativo ? '#22c55e' : '#64748b',
                    borderRadius: '13px',
                    border: 'none',
                    cursor: 'pointer',
                    position: 'relative',
                  }}
                >
                  <div
                    style={{
                      width: '22px',
                      height: '22px',
                      backgroundColor: '#ffffff',
                      borderRadius: '50%',
                      position: 'absolute',
                      top: '2px',
                      left: config.numeracao.ativo ? '26px' : '2px',
                      transition: 'left 0.2s',
                    }}
                  />
                </button>
              </div>
              <div style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                    Prefixo NCs
                  </label>
                  <input
                    type="text"
                    value={config.numeracao.prefixos.nc}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        numeracao: {
                          ...config.numeracao,
                          prefixos: { ...config.numeracao.prefixos, nc: e.target.value },
                        },
                      })
                    }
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
                    Prefixo Relatórios
                  </label>
                  <input
                    type="text"
                    value={config.numeracao.prefixos.relatorios}
                    onChange={(e) =>
                      setConfig({
                        ...config,
                        numeracao: {
                          ...config.numeracao,
                          prefixos: { ...config.numeracao.prefixos, relatorios: e.target.value },
                        },
                      })
                    }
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
              </div>
            </div>

            {/* Assinaturas Digitais */}
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>ASSINATURAS DIGITAIS</h2>
              <div style={{ display: 'grid', gap: '20px' }}>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px' }}>Integração ICP-Brasil</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Validar assinaturas gov.br</div>
                  <button
                    onClick={() =>
                      setConfig({
                        ...config,
                        assinaturas: { ...config.assinaturas, icpBrasil: !config.assinaturas.icpBrasil },
                      })
                    }
                    style={{
                      width: '50px',
                      height: '26px',
                      backgroundColor: config.assinaturas.icpBrasil ? '#22c55e' : '#64748b',
                      borderRadius: '13px',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        backgroundColor: '#ffffff',
                        borderRadius: '50%',
                        position: 'absolute',
                        top: '2px',
                        left: config.assinaturas.icpBrasil ? '26px' : '2px',
                        transition: 'left 0.2s',
                      }}
                    />
                  </button>
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px' }}>Rubrica Eletrônica Interna</div>
                  <div style={{ fontSize: '12px', color: '#94a3b8', marginBottom: '8px' }}>Assinatura simples do sistema</div>
                  <button
                    onClick={() =>
                      setConfig({
                        ...config,
                        assinaturas: { ...config.assinaturas, rubricaEletronica: !config.assinaturas.rubricaEletronica },
                      })
                    }
                    style={{
                      width: '50px',
                      height: '26px',
                      backgroundColor: config.assinaturas.rubricaEletronica ? '#22c55e' : '#64748b',
                      borderRadius: '13px',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: '22px',
                        height: '22px',
                        backgroundColor: '#ffffff',
                        borderRadius: '50%',
                        position: 'absolute',
                        top: '2px',
                        left: config.assinaturas.rubricaEletronica ? '26px' : '2px',
                        transition: 'left 0.2s',
                      }}
                    />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Biblioteca de Modelos */}
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 'bold' }}>Biblioteca de Modelos Oficiais (Templates)</h2>
              <span style={{ fontSize: '12px', color: '#94a3b8' }}>Clique para Editar ou Baixar</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px' }}>
              {modelosOficiais.map((modelo) => (
                <div
                  key={modelo.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px',
                  }}
                >
                  <div style={{ fontSize: '32px', textAlign: 'center' }}>📄</div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', textAlign: 'center' }}>{modelo.nome}</div>
                  <div style={{ fontSize: '11px', color: '#94a3b8', textAlign: 'center' }}>{modelo.descricao}</div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: 'auto' }}>
                    <button
                      onClick={() => handleVisualizarModelo(modelo.id)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#3b82f6',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      &lt;&gt; Visualizar/Editar
                    </button>
                    <button
                      onClick={() => handleBaixarWord(modelo.id)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        backgroundColor: '#22c55e',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '11px',
                        cursor: 'pointer',
                      }}
                    >
                      Baixar Word
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Botão Salvar */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '32px' }}>
            <button
              onClick={handleSalvar}
              disabled={salvando}
              style={{
                padding: '12px 24px',
                backgroundColor: salvando ? '#64748b' : '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: salvando ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              {salvando ? '⏳ Salvando...' : '💾 Salvar Alterações'}
            </button>
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: '48px',
              padding: '16px',
              textAlign: 'center',
              fontSize: '11px',
              color: '#64748b',
              borderTop: '1px solid #334155',
            }}
          >
            IGEC - SISTEMA DE GESTÃO DE CONTRATOS E OBRAS • LEI 14.133/2021 • © 2025
          </div>
        </main>
      </div>
    </LayoutComMenu>
  )
}

