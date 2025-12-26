'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useProfile } from '../contexts/ProfileContext'

export default function MenuFiscal() {
  const pathname = usePathname()
  const router = useRouter()
  const { setProfile } = useProfile()

  const menuItems = [
    { label: 'Visão Geral', href: '/dashboard' },
    { label: 'Obras', href: '/obras' },
    { label: 'Fiscalização', href: '/fiscalizacao' },
    { label: 'Não Conformidades', href: '/nao-conformidades' },
    { label: 'Diário de Obras', href: '/diario-obras' },
    { label: 'Vistorias', href: '/vistorias' },
    { label: 'Recebimento da Obra', href: '/recebimento' },
    { label: 'Relatórios Fiscais', href: '/relatorios-fiscais' },
    { label: 'Limite de Crédito', href: '/credito/limite' },
  ]

  const itemStyle = (isActive: boolean) => ({
    padding: '12px 16px',
    cursor: 'pointer',
    borderRadius: '6px',
    marginBottom: '6px',
    backgroundColor: isActive ? '#dc2626' : '#020617',
    color: isActive ? '#ffffff' : '#e5e7eb',
    textDecoration: 'none',
    display: 'block',
    transition: 'background-color 0.2s',
  })

  const handleLogout = () => {
    setProfile(null)
    router.push('/acessar')
  }

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#020617',
        padding: '24px',
        color: '#e5e7eb',
        borderRight: '1px solid #1e293b',
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
      }}
    >
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>
          SIGEF-Obras
        </h2>
        <div
          style={{
            fontSize: '12px',
            color: '#94a3b8',
            padding: '4px 8px',
            backgroundColor: '#dc2626',
            borderRadius: '4px',
            display: 'inline-block',
          }}
        >
          Perfil: Fiscal
        </div>
      </div>

      <nav style={{ flex: 1 }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              style={itemStyle(isActive)}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#1e293b'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = '#020617'
                }
              }}
            >
              {item.label}
            </Link>
          )
        })}
      </nav>

      <button
        onClick={handleLogout}
        style={{
          padding: '12px 16px',
          backgroundColor: '#334155',
          color: '#e5e7eb',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          marginTop: '16px',
          transition: 'background-color 0.2s',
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
    </aside>
  )
}

