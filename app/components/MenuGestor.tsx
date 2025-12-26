'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useProfile } from '../contexts/ProfileContext'

export default function MenuGestor() {
  const pathname = usePathname()
  const router = useRouter()
  const { setProfile } = useProfile()

  const menuSections = [
    {
      title: 'DASHBOARDS',
      items: [
        { label: 'Visão Geral', href: '/dashboard', icon: '📊' },
        { label: 'Painel Global', href: '/dashboard/global', icon: '🌐' },
      ],
    },
    {
      title: 'GESTÃO E CADASTRO',
      items: [
        { label: 'Obras', href: '/obras', icon: '🏗️' },
        { label: 'Contratos', href: '/contratos/ativos', icon: '📄' },
        { label: 'Responsáveis', href: '/responsaveis', icon: '👤' },
        { label: 'Documentos', href: '/documentos/contratos', icon: '📁' },
      ],
    },
    {
      title: 'GOVERNANÇA & LEI 14.133',
      items: [
        { label: 'Catálogo de Padronização', href: '/governanca/catalogo', icon: '📋' },
        { label: 'Transparência (PNCP)', href: '/governanca/transparencia', icon: '👁️' },
        { label: 'Integridade & Compliance', href: '/governanca/integridade', icon: '🛡️' },
      ],
    },
    {
      title: 'FISCALIZAÇÃO E CAMPO',
      items: [
        { label: 'Fiscalização', href: '/fiscalizacao/contratos', icon: '🔍' },
        { label: 'Fiscalização Visual', href: '/fiscalizacao/visual', icon: '📷' },
        { label: 'NC - Não Conform.', href: '/fiscalizacao/nao-conformidades', icon: '⚠️' },
        { label: 'Checklists', href: '/fiscalizacao/checklists', icon: '✅' },
        { label: 'Análise IA', href: '/fiscalizacao/analise-ia', icon: '🤖' },
      ],
    },
    {
      title: 'ADMINISTRATIVO E LEGAL',
      items: [
        { label: 'Medição & Pagamentos', href: '/administrativo/medicao-pagamento', icon: '📏' },
        { label: 'RANFS & ReCOM', href: '/administrativo/ranfs-recom', icon: '📝' },
        { label: 'Limite de Crédito', href: '/credito/limite', icon: '💳' },
        { label: 'Custo & ROI', href: '/administrativo/custo-roi', icon: '📊' },
        { label: 'Relatórios', href: '/administrativo/relatorios', icon: '📈' },
        { label: 'Base Legal', href: '/administrativo/base-legal', icon: '⚖️' },
        { label: 'Doc. Institucional', href: '/administrativo/doc-institucional', icon: '🏛️' },
      ],
    },
    {
      title: 'SISTEMA',
      items: [
        { label: 'Configurações', href: '/configuracoes', icon: '⚙️' },
        { label: 'Caixa de Saída', href: '/sistema/caixa-saida', icon: '📤' },
        { label: 'Capacitação', href: '/sistema/capacitacao', icon: '🎓' },
        { label: 'Tutorial / Ajuda', href: '/sistema/ajuda', icon: '❓' },
        { label: 'Validação do Sistema', href: '/sistema/validacao', icon: '🔍' },
        { label: 'Auditoria de Produção', href: '/sistema/auditoria-producao', icon: '✅' },
      ],
    },
  ]

  const itemStyle = (isActive: boolean) => ({
    padding: '12px 16px',
    cursor: 'pointer',
    marginBottom: '4px',
    backgroundColor: isActive ? '#1e293b' : 'transparent',
    color: isActive ? '#f97316' : '#cbd5e1',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '14px',
    transition: 'all 0.2s',
    borderLeft: isActive ? '4px solid #3b82f6' : '4px solid transparent',
    paddingLeft: isActive ? '12px' : '16px',
  })

  const sectionHeaderStyle = {
    padding: '16px 16px 8px 16px',
    color: '#94a3b8',
    fontSize: '11px',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginTop: '8px',
  }

  const handleLogout = () => {
    setProfile(null)
    router.push('/acessar')
  }

  return (
    <aside
      style={{
        width: '280px',
        backgroundColor: '#020617',
        padding: '0',
        color: '#e5e7eb',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        overflowY: 'auto',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '24px 16px',
          borderBottom: '1px solid #1e293b',
          marginBottom: '8px',
        }}
      >
        <h2
          style={{
            fontSize: '12px',
            color: '#94a3b8',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginBottom: '8px',
          }}
        >
          MENU PRINCIPAL
        </h2>
        <div
          style={{
            fontSize: '11px',
            color: '#64748b',
            fontStyle: 'italic',
          }}
        >
          Lei 14.133/2021
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, overflowY: 'auto', padding: '0 0 16px 0' }}>
        {menuSections.map((section) => (
          <div key={section.title}>
            <div style={sectionHeaderStyle}>{section.title}</div>
            {section.items.map((item) => {
              const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={itemStyle(isActive)}
                  onMouseEnter={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = '#0f172a'
                      e.currentTarget.style.color = '#e5e7eb'
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isActive) {
                      e.currentTarget.style.backgroundColor = 'transparent'
                      e.currentTarget.style.color = '#cbd5e1'
                    }
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div
        style={{
          marginTop: 'auto',
          padding: '16px',
          borderTop: '1px solid #1e293b',
        }}
      >
        <button
          onClick={handleLogout}
          style={{
            width: '100%',
            padding: '12px 16px',
            backgroundColor: '#334155',
            color: '#e5e7eb',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            transition: 'background-color 0.2s',
            fontSize: '14px',
            fontWeight: 'bold',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#475569'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#334155'
          }}
        >
          Trocar Perfil
        </button>
      </div>
    </aside>
  )
}
