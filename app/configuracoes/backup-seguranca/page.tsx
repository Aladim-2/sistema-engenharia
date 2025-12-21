'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { gerarBackupCompleto, restaurarBackupCompleto } from '../../lib/services/configService'
import { getRecentAuditLogs } from '../../lib/configStorage'

export default function ConfiguracoesBackupSeguranca() {
  const { profile } = useProfile()
  const pathname = usePathname()
  const [logs, setLogs] = useState<any[]>([])
  const [gerandoBackup, setGerandoBackup] = useState(false)
  const [restaurando, setRestaurando] = useState(false)
  const [mensagem, setMensagem] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const logsRecentes = getRecentAuditLogs(10)
      setLogs(logsRecentes)
    }
  }, [])

  const handleGerarBackup = async () => {
    setGerandoBackup(true)
    try {
      const resultado = await gerarBackupCompleto(profile || 'admin')
      
      if (resultado.success && resultado.data) {
        // Criar arquivo para download
        const blob = new Blob([resultado.data], { type: 'application/json' })
        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = `igec-backup-${new Date().toISOString().split('T')[0]}.json`
        link.click()
        URL.revokeObjectURL(url)
        
        setMensagem('✅ Backup gerado e baixado com sucesso!')
        setTimeout(() => setMensagem(null), 3000)
      } else {
        throw new Error(resultado.error || 'Erro ao gerar backup')
      }
    } catch (error: any) {
      console.error('Erro ao gerar backup:', error)
      alert(`Erro ao gerar backup: ${error.message}`)
    } finally {
      setGerandoBackup(false)
    }
  }

  const handleRestaurarBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setRestaurando(true)
    try {
      const text = await file.text()
      const resultado = await restaurarBackupCompleto(text, profile || 'admin')
      
      if (resultado.success) {
        setMensagem('✅ Backup restaurado com sucesso! Recarregue a página.')
        setTimeout(() => {
          window.location.reload()
        }, 2000)
      } else {
        throw new Error(resultado.error || 'Erro ao restaurar backup')
      }
    } catch (error: any) {
      console.error('Erro ao restaurar backup:', error)
      alert(`Erro ao restaurar backup: ${error.message}`)
    } finally {
      setRestaurando(false)
      // Limpar input
      event.target.value = ''
    }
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
            <span style={{ color: '#3b82f6' }}>Backup & Segurança</span>
          </nav>

          <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>Backup & Segurança</h1>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '32px' }}>
            Logs e Exportação
          </p>

          {mensagem && (
            <div
              style={{
                padding: '12px 16px',
                backgroundColor: mensagem.includes('✅') ? '#22c55e' : '#dc2626',
                color: '#ffffff',
                borderRadius: '6px',
                marginBottom: '24px',
                fontSize: '14px',
              }}
            >
              {mensagem}
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '32px' }}>
            {/* Gestão de Backup */}
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                💾 Gestão de Backup
              </h2>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '20px' }}>
                Exporte todos os dados do sistema (Obras, NCs, Contratos) em formato JSON seguro e versionado.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <button
                  onClick={handleGerarBackup}
                  disabled={gerandoBackup}
                  style={{
                    padding: '12px 24px',
                    backgroundColor: gerandoBackup ? '#64748b' : '#22c55e',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: gerandoBackup ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                  }}
                >
                  {gerandoBackup ? '⏳ Gerando...' : '💾 Gerar Backup Seguro'}
                </button>
                <label
                  style={{
                    padding: '12px 24px',
                    backgroundColor: '#3b82f6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: restaurando ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '8px',
                    textAlign: 'center',
                  }}
                >
                  {restaurando ? '⏳ Restaurando...' : '📥 Restaurar de Arquivo'}
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleRestaurarBackup}
                    disabled={restaurando}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            {/* Log de Auditoria */}
            <div
              style={{
                padding: '24px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '8px',
                maxHeight: '400px',
                overflowY: 'auto',
              }}
            >
              <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#22c55e' }}>
                👁️ Log de Auditoria (Recente)
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {logs.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '12px' }}>Nenhum log registrado ainda.</p>
                ) : (
                  logs.map((log) => (
                    <div
                      key={log.id}
                      style={{
                        padding: '12px',
                        backgroundColor: '#020617',
                        borderRadius: '6px',
                        border: '1px solid #334155',
                      }}
                    >
                      <div style={{ fontSize: '12px', fontWeight: 'bold', marginBottom: '4px', color: '#3b82f6' }}>
                        {log.acao}
                      </div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>
                        {log.usuario} • {new Date(log.timestamp).toLocaleString('pt-BR')}
                      </div>
                      {log.ip && (
                        <div style={{ fontSize: '10px', color: '#64748b', marginTop: '4px' }}>
                          IP: {log.ip}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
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




