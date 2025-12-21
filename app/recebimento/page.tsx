'use client'

import LayoutComMenu from '../components/LayoutComMenu'
import { useProfile } from '../contexts/ProfileContext'

export default function Recebimento() {
  const { profile } = useProfile()

  if (profile !== 'fiscal') {
    return null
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
        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
          Recebimento da Obra
        </h1>
        <p style={{ color: '#cbd5e1', marginBottom: '24px' }}>
          Gerencie o recebimento das obras
        </p>
        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '24px',
          }}
        >
          <p style={{ color: '#94a3b8' }}>
            Sistema de recebimento será exibido aqui.
          </p>
        </div>
      </main>
    </LayoutComMenu>
  )
}
























