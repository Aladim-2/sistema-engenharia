'use client'

export default function MenuPrincipal() {
  const itemStyle = {
    padding: '12px 16px',
    cursor: 'pointer',
    borderRadius: '6px',
    marginBottom: '6px',
    backgroundColor: '#020617',
  }

  return (
    <aside
      style={{
        width: '260px',
        backgroundColor: '#020617',
        padding: '24px',
        color: '#e5e7eb',
      }}
    >
      <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>
        SIGEF-Obras
      </h2>

      <nav>
        <div style={itemStyle}>Visão Geral</div>
        <div style={itemStyle}>Medição e Pagamento</div>
        <div style={itemStyle}>Não Conformidades</div>
        <div style={itemStyle}>Diário de Obras</div>
        <div style={itemStyle}>Recebimento da Obra</div>
        <div style={itemStyle}>Relatórios</div>
        <div style={itemStyle}>Portarias</div>
        <div style={itemStyle}>Configurações</div>
      </nav>
    </aside>
  )
}
