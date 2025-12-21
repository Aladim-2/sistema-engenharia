'use client'

import LayoutComMenu from '../components/LayoutComMenu'
import { useProfile } from '../contexts/ProfileContext'

export default function VisaoGeral() {
  const { profile } = useProfile()

  const cardStyle = {
    backgroundColor: '#020617',
    padding: '20px',
    borderRadius: '8px',
    border: '1px solid #1e293b',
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
          Visão Geral da Obra
        </h1>

        <p style={{ marginBottom: '32px', color: '#cbd5e1' }}>
          Painel consolidado com indicadores gerais da obra.
        </p>

        <section
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '16px',
          }}
        >
          <div style={cardStyle}>
            <h3 style={{ marginBottom: '8px', color: '#94a3b8' }}>
              Total de Obras
            </h3>
            <strong style={{ fontSize: '24px' }}>0</strong>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginBottom: '8px', color: '#94a3b8' }}>
              Obras em Andamento
            </h3>
            <strong style={{ fontSize: '24px' }}>0</strong>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginBottom: '8px', color: '#94a3b8' }}>
              Não Conformidades
            </h3>
            <strong style={{ fontSize: '24px' }}>0</strong>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginBottom: '8px', color: '#94a3b8' }}>
              Valor Contratado
            </h3>
            <strong style={{ fontSize: '24px' }}>R$ 0,00</strong>
          </div>
        </section>
      </main>
    </LayoutComMenu>
  )
}
