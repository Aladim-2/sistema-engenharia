'use client'

import { Aditivo, TipoAditivo } from '../../lib/types'

interface EtapaNaturezaProps {
  aditivo: Aditivo
  onUpdate: (updates: Partial<Aditivo>) => void
}

const tiposAditivo: Array<{ value: TipoAditivo; label: string; descricao: string }> = [
  { value: 'prazo', label: 'Aditivo de Prazo', descricao: 'Alteração no prazo de execução' },
  { value: 'valor', label: 'Aditivo de Valor', descricao: 'Alteração no valor contratual' },
  { value: 'escopo', label: 'Aditivo de Escopo', descricao: 'Alteração no escopo do contrato' },
  { value: 'quantitativo', label: 'Aditivo Quantitativo', descricao: 'Alteração em quantidades' },
  { value: 'supressao', label: 'Supressão', descricao: 'Redução de escopo ou valor' },
  { value: 'acrescimo', label: 'Acréscimo', descricao: 'Aumento de escopo ou valor' },
]

const artigosLei = [
  { artigo: 'Art. 124', descricao: 'Aditivos de Prazo' },
  { artigo: 'Art. 125', descricao: 'Aditivos de Valor' },
  { artigo: 'Art. 134', descricao: 'Reequilíbrio Econômico-Financeiro' },
  { artigo: 'Art. 135', descricao: 'Alteração de Projeto' },
]

export function EtapaNatureza({ aditivo, onUpdate }: EtapaNaturezaProps) {
  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>2. Natureza do Aditivo</h2>
      
      <div style={{ display: 'grid', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            TIPO DE ADITIVO <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <select
            value={aditivo.tipo}
            onChange={(e) => onUpdate({ tipo: e.target.value as TipoAditivo })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          >
            {tiposAditivo.map((tipo) => (
              <option key={tipo.value} value={tipo.value}>
                {tipo.label} - {tipo.descricao}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            BASE LEGAL <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <input
            type="text"
            value={aditivo.baseLegal}
            onChange={(e) => onUpdate({ baseLegal: e.target.value })}
            placeholder="Lei nº 14.133/2021"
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
            ARTIGO APLICÁVEL
          </label>
          <select
            value={aditivo.artigoLei || ''}
            onChange={(e) => onUpdate({ artigoLei: e.target.value })}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
            }}
          >
            <option value="">Selecione o artigo</option>
            {artigosLei.map((art) => (
              <option key={art.artigo} value={art.artigo}>
                {art.artigo} - {art.descricao}
              </option>
            ))}
          </select>
        </div>

        <div
          style={{
            padding: '16px',
            backgroundColor: '#1e3a8a',
            border: '1px solid #3b82f6',
            borderRadius: '6px',
            fontSize: '12px',
            color: '#cbd5e1',
          }}
        >
          <strong>ℹ️ Informação Legal:</strong> Conforme Lei 14.133/2021, todo aditivo deve ter base legal explícita e
          justificativa técnica fundamentada.
        </div>
      </div>
    </div>
  )
}




