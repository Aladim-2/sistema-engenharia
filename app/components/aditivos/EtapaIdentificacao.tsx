'use client'

import { Aditivo, Work } from '../../lib/types'
import { getDocumentsByWork } from '../../lib/storage'

interface EtapaIdentificacaoProps {
  aditivo: Aditivo
  obra: Work
  onUpdate: (updates: Partial<Aditivo>) => void
}

export function EtapaIdentificacao({ aditivo, obra, onUpdate }: EtapaIdentificacaoProps) {
  const documentos = getDocumentsByWork(obra.id)
  const contratos = documentos.filter((d) => d.type === 'CONTRATO')

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>1. Identificação</h2>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            TÍTULO DO ADITIVO
          </label>
          <input
            type="text"
            value={`Aditivo ${aditivo.numeroAditivo}`}
            disabled
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#cbd5e1',
              fontSize: '14px',
            }}
          />
          <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
            Numeração automática: {aditivo.numeroAditivo}
          </p>
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            PROCESSO ADMINISTRATIVO <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            placeholder="000.000/2025"
            value={aditivo.contratoNumero || ''}
            onChange={(e) => onUpdate({ contratoNumero: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            DATA <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="date"
            value={aditivo.data}
            onChange={(e) => onUpdate({ data: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            RESPONSÁVEL TÉCNICO <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            placeholder="Nome completo do responsável técnico"
            value={aditivo.responsavelTecnico}
            onChange={(e) => onUpdate({ responsavelTecnico: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            REGISTRO PROFISSIONAL (CREA, etc.)
          </label>
          <input
            type="text"
            placeholder="Ex: CREA-BA 12345-D"
            value={aditivo.responsavelTecnicoRegistro || ''}
            onChange={(e) => onUpdate({ responsavelTecnicoRegistro: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            OBRA VINCULADA
          </label>
          <input
            type="text"
            value={obra.nome}
            disabled
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#64748b',
              fontSize: '14px',
            }}
          />
        </div>
      </div>
    </div>
  )
}




