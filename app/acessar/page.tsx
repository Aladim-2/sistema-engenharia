'use client'

import { useRouter } from 'next/navigation'
import { useProfile } from '../contexts/ProfileContext'

export default function Acessar() {
  const router = useRouter()
  const { setProfile } = useProfile()

  const selecionarPerfil = (perfil: 'gestor' | 'fiscal') => {
    if (perfil === 'gestor') {
      router.push('/login/gestor')
    } else {
      router.push('/login/fiscal')
    }
  }

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#000000',
        backgroundImage: `
          repeating-linear-gradient(
            0deg,
            transparent,
            transparent 2px,
            rgba(30, 41, 59, 0.1) 2px,
            rgba(30, 41, 59, 0.1) 4px
          )
        `,
        color: '#e5e7eb',
        padding: '32px',
      }}
    >
      {/* Main Card */}
      <div
        style={{
          backgroundColor: '#1e293b',
          borderRadius: '12px',
          padding: '48px',
          maxWidth: '600px',
          width: '100%',
          border: '1px solid #334155',
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
        }}
      >
        {/* Title */}
        <h1
          style={{
            fontSize: '28px',
            fontWeight: 'bold',
            color: '#ffffff',
            marginBottom: '12px',
            textAlign: 'center',
          }}
        >
          Selecione seu Perfil de Acesso
        </h1>

        {/* Subtitle */}
        <p
          style={{
            fontSize: '14px',
            color: '#cbd5e1',
            marginBottom: '32px',
            textAlign: 'center',
          }}
        >
          Cada perfil tem acesso a funcionalidades específicas.
        </p>

        {/* Profile Cards */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Gestor de Contratos Card */}
          <button
            onClick={() => selecionarPerfil('gestor')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              padding: '20px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'left',
              width: '100%',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1e293b'
              e.currentTarget.style.borderColor = '#3b82f6'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0f172a'
              e.currentTarget.style.borderColor = '#334155'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            {/* Icon - Briefcase */}
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '8px',
                backgroundColor: '#1e3a8a',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 7C4 6.44772 4.44772 6 5 6H19C19.5523 6 20 6.44772 20 7V19C20 19.5523 19.5523 20 19 20H5C4.44772 20 4 19.5523 4 19V7Z"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 6V4C8 3.44772 8.44772 3 9 3H15C15.5523 3 16 3.44772 16 4V6"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 12H16"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </div>

            {/* Text Content */}
            <div style={{ flex: 1 }}>
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#ffffff',
                  marginBottom: '4px',
                }}
              >
                Gestor de Contratos
              </h2>
              <p
                style={{
                  fontSize: '14px',
                  color: '#cbd5e1',
                  margin: 0,
                }}
              >
                Acesso total: Painéis, finanças e configurações.
              </p>
            </div>
          </button>

          {/* Fiscal de Obra Card */}
          <button
            onClick={() => selecionarPerfil('fiscal')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '20px',
              padding: '20px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              textAlign: 'left',
              width: '100%',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#1e293b'
              e.currentTarget.style.borderColor = '#22c55e'
              e.currentTarget.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#0f172a'
              e.currentTarget.style.borderColor = '#334155'
              e.currentTarget.style.transform = 'translateY(0)'
            }}
          >
            {/* Icon - Hard Hat */}
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '8px',
                backgroundColor: '#166534',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M12 4L4 8V12C4 16.4183 7.58172 20 12 20C16.4183 20 20 16.4183 20 12V8L12 4Z"
                  stroke="#4ade80"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 12H16"
                  stroke="#4ade80"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  d="M12 8V12"
                  stroke="#4ade80"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <circle
                  cx="12"
                  cy="16"
                  r="1"
                  fill="#4ade80"
                />
              </svg>
            </div>

            {/* Text Content */}
            <div style={{ flex: 1 }}>
              <h2
                style={{
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#ffffff',
                  marginBottom: '4px',
                }}
              >
                Fiscal de Obra
              </h2>
              <p
                style={{
                  fontSize: '14px',
                  color: '#cbd5e1',
                  margin: 0,
                }}
              >
                Acesso focado em fiscalização de campo.
              </p>
            </div>
          </button>
        </div>
      </div>
    </main>
  )
}
