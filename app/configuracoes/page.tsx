'use client'

import { useState } from 'react'
import LayoutComMenu from '../components/LayoutComMenu'
import { useProfile } from '../contexts/ProfileContext'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

type ConfigSection = 'geral' | 'documentacao' | 'fiscalizacao' | 'compras-contratos' | 'backup-seguranca' | 'manual-ajuda'

export default function Configuracoes() {
  const { profile } = useProfile()
  const pathname = usePathname()
  const [section, setSection] = useState<ConfigSection>('geral')

  // Apenas administrador pode acessar configurações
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
    {
      id: 'geral' as ConfigSection,
      label: 'Geral & Identidade',
      icon: '🏢',
      subtitle: 'Dados do Órgão e Acessos',
      href: '/configuracoes/geral',
    },
    {
      id: 'documentacao' as ConfigSection,
      label: 'Documentação',
      icon: '📄',
      subtitle: 'Modelos e Numeração',
      href: '/configuracoes/documentacao',
    },
    {
      id: 'fiscalizacao' as ConfigSection,
      label: 'Fiscalização',
      icon: '🔍',
      subtitle: 'Alertas e Fluxos',
      href: '/configuracoes/fiscalizacao',
    },
    {
      id: 'compras-contratos' as ConfigSection,
      label: 'Compras & Contratos',
      icon: '🛒',
      subtitle: 'Lei 14.133 e ReCOM',
      href: '/configuracoes/compras-contratos',
    },
    {
      id: 'backup-seguranca' as ConfigSection,
      label: 'Backup & Segurança',
      icon: '💾',
      subtitle: 'Logs e Exportação',
      href: '/configuracoes/backup-seguranca',
    },
    {
      id: 'manual-ajuda' as ConfigSection,
      label: 'Manual & Ajuda',
      icon: '❓',
      subtitle: 'Tutoriais e Suporte',
      href: '/configuracoes/manual-ajuda',
    },
  ]

  return (
    <LayoutComMenu>
      <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: '#000000' }}>
        {/* Sidebar de Navegação */}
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
                    transition: 'all 0.2s',
                  }}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#1e293b'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                    }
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
        <main style={{ flex: 1, padding: '32px', backgroundColor: '#000000', color: '#e5e7eb' }}>
          <div style={{ marginBottom: '24px' }}>
            <nav style={{ marginBottom: '24px', fontSize: '14px', color: '#94a3b8' }}>
              <Link href="/" style={{ color: '#94a3b8', textDecoration: 'none' }}>
                Início
              </Link>
              <span style={{ margin: '0 8px' }}>›</span>
              <span style={{ color: '#3b82f6', textDecoration: 'underline' }}>Configurações</span>
            </nav>
          </div>
        </main>
      </div>
    </LayoutComMenu>
  )
}
