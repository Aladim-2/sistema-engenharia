'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  getConfiguracaoGeral,
  ConfiguracaoGeral,
} from '../../lib/configStorage'
import {
  saveIdentidadeInstitucional,
  saveInterfaceConfig,
  saveRBACConfig,
} from '../../lib/services/configService'

export default function ConfiguracoesGeral() {
  const { profile } = useProfile()
  const pathname = usePathname()
  const [config, setConfig] = useState<ConfiguracaoGeral | null>(null)
  const [salvando, setSalvando] = useState(false)
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const configCarregada = getConfiguracaoGeral()
      setConfig(configCarregada)
    }
  }, [])

  const handleSalvar = async () => {
    if (!config) return

    setSalvando(true)
    try {
      const ip = typeof window !== 'undefined' ? '192.168.1.5' : undefined // Em produção, obter do servidor
      const usuario = profile || 'admin'

      // Salvar identidade
      const resultadoIdentidade = await saveIdentidadeInstitucional(config.identidade, usuario, ip)
      if (!resultadoIdentidade.success) {
        throw new Error(resultadoIdentidade.error || 'Erro ao salvar identidade')
      }

      // Salvar interface
      const resultadoInterface = await saveInterfaceConfig(config.interface, usuario, ip)
      if (!resultadoInterface.success) {
        throw new Error(resultadoInterface.error || 'Erro ao salvar interface')
      }

      // Salvar RBAC
      const resultadoRBAC = await saveRBACConfig(config.rbac, usuario, ip)
      if (!resultadoRBAC.success) {
        throw new Error(resultadoRBAC.error || 'Erro ao salvar RBAC')
      }

      setMensagemSucesso('Configurações salvas com sucesso!')
      setTimeout(() => setMensagemSucesso(null), 3000)
    } catch (error: any) {
      console.error('Erro ao salvar configurações:', error)
      alert(`Erro ao salvar configurações: ${error.message || 'Tente novamente.'}`)
    } finally {
      setSalvando(false)
    }
  }

  const handleChangeIdentidade = (campo: keyof ConfiguracaoGeral['identidade'], valor: string) => {
    if (!config) return
    setConfig({
      ...config,
      identidade: {
        ...config.identidade,
        [campo]: valor,
      },
    })
  }

  const handleChangeInterface = (campo: keyof ConfiguracaoGeral['interface'], valor: any) => {
    if (!config) return
    setConfig({
      ...config,
      interface: {
        ...config.interface,
        [campo]: valor,
      },
    })
  }

  const handleChangeRBAC = (
    perfil: keyof ConfiguracaoGeral['rbac']['perfis'],
    permissao: keyof ConfiguracaoGeral['rbac']['perfis']['administrador'],
    valor: boolean
  ) => {
    if (!config) return
    setConfig({
      ...config,
      rbac: {
        ...config.rbac,
        perfis: {
          ...config.rbac.perfis,
          [perfil]: {
            ...config.rbac.perfis[perfil],
            [permissao]: valor,
          },
        },
      },
    })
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
        {/* Sidebar */}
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
            <span style={{ color: '#3b82f6' }}>Geral & Identidade</span>
          </nav>

          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>Configurações Gerais do Sistema</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>
            Identidade institucional e controle de acesso (RBAC).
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

          {/* Seção 1: Identidade da Instituição */}
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              🏢 IDENTIDADE DA INSTITUIÇÃO
            </h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Nome do Órgão / Secretaria
                </label>
                <input
                  type="text"
                  value={config.identidade.nomeOrgao}
                  onChange={(e) => handleChangeIdentidade('nomeOrgao', e.target.value)}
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
                  CNPJ Institucional
                </label>
                <input
                  type="text"
                  value={config.identidade.cnpj}
                  onChange={(e) => handleChangeIdentidade('cnpj', e.target.value)}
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
                  Endereço Oficial
                </label>
                <input
                  type="text"
                  value={config.identidade.enderecoOficial}
                  onChange={(e) => handleChangeIdentidade('enderecoOficial', e.target.value)}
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

          {/* Seção 2: Interface & Acessibilidade */}
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>INTERFACE & ACESSIBILIDADE</h2>
            <div style={{ display: 'grid', gap: '20px' }}>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '4px' }}>Modo Escuro (Dark Mode)</div>
                    <div style={{ fontSize: '12px', color: '#94a3b8' }}>Padrão para economia de bateria em campo.</div>
                  </div>
                  <button
                    onClick={() => handleChangeInterface('darkMode', !config.interface.darkMode)}
                    style={{
                      width: '50px',
                      height: '26px',
                      backgroundColor: config.interface.darkMode ? '#3b82f6' : '#64748b',
                      borderRadius: '13px',
                      border: 'none',
                      cursor: 'pointer',
                      position: 'relative',
                      transition: 'background-color 0.2s',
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
                        left: config.interface.darkMode ? '26px' : '2px',
                        transition: 'left 0.2s',
                      }}
                    />
                  </button>
                </div>
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '12px' }}>Tamanho da Fonte</div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {(['pequeno', 'medio', 'grande'] as const).map((tamanho) => (
                    <button
                      key={tamanho}
                      onClick={() => handleChangeInterface('tamanhoFonte', tamanho)}
                      style={{
                        padding: '10px 20px',
                        backgroundColor: config.interface.tamanhoFonte === tamanho ? '#3b82f6' : '#0f172a',
                        color: '#ffffff',
                        border: `1px solid ${config.interface.tamanhoFonte === tamanho ? '#3b82f6' : '#334155'}`,
                        borderRadius: '6px',
                        fontSize: '14px',
                        fontWeight: 'bold',
                        cursor: 'pointer',
                        textTransform: 'capitalize',
                      }}
                    >
                      {tamanho === 'pequeno' ? 'Pequeno' : tamanho === 'medio' ? 'Médio' : 'Grande'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Seção 3: RBAC */}
          <div
            style={{
              padding: '24px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              👥 Perfis de Acesso (RBAC)
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #334155' }}>
                    <th style={{ padding: '12px', textAlign: 'left', fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>
                      PERFIL
                    </th>
                    <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>
                      VISUALIZAR
                    </th>
                    <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>
                      EDITAR/CRIAR
                    </th>
                    <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>
                      APROVAR/ASSINAR
                    </th>
                    <th style={{ padding: '12px', textAlign: 'center', fontSize: '12px', color: '#94a3b8', fontWeight: 'bold' }}>
                      EXCLUIR
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {(['administrador', 'gestor', 'fiscal', 'contratada'] as const).map((perfil) => {
                    const perfilConfig = config.rbac.perfis[perfil]
                    const labels: Record<typeof perfil, string> = {
                      administrador: 'Administrador',
                      gestor: 'Gestor do Contrato',
                      fiscal: 'Fiscal Técnico',
                      contratada: 'Contratada (Externo)',
                    }
                    return (
                      <tr key={perfil} style={{ borderBottom: '1px solid #334155' }}>
                        <td style={{ padding: '12px', fontSize: '14px', fontWeight: 'bold' }}>{labels[perfil]}</td>
                        {(['visualizar', 'editar', 'aprovar', 'excluir'] as const).map((permissao) => {
                          const permissaoKey = permissao === 'editar' ? 'editar' : permissao === 'aprovar' ? 'aprovar' : permissao
                          const temPermissao = perfilConfig[permissaoKey as keyof typeof perfilConfig] as boolean
                          return (
                            <td key={permissao} style={{ padding: '12px', textAlign: 'center' }}>
                              <button
                                onClick={() =>
                                  handleChangeRBAC(
                                    perfil,
                                    permissaoKey as keyof ConfiguracaoGeral['rbac']['perfis']['administrador'],
                                    !temPermissao
                                  )
                                }
                                style={{
                                  width: '24px',
                                  height: '24px',
                                  borderRadius: '50%',
                                  backgroundColor: temPermissao ? '#22c55e' : 'transparent',
                                  border: temPermissao ? 'none' : '2px solid #64748b',
                                  cursor: 'pointer',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  margin: '0 auto',
                                }}
                              >
                                {temPermissao && <span style={{ color: '#ffffff', fontSize: '12px' }}>✓</span>}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    )
                  })}
                </tbody>
              </table>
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

