'use client'

import { useState } from 'react'
import { Aditivo, Work, AnexoAditivo, VinculacaoAditivo } from '../../lib/types'
import { getDiariosByWork, getNaoConformidadesByWork, getMedicoesByWork, getChecklistsByWork } from '../../lib/storage'

interface EtapaMotivacaoProps {
  aditivo: Aditivo
  obra: Work
  onUpdate: (updates: Partial<Aditivo>) => void
}

export function EtapaMotivacao({ aditivo, obra, onUpdate }: EtapaMotivacaoProps) {
  const [novoAnexo, setNovoAnexo] = useState({ tipo: 'outro' as AnexoAditivo['tipo'], nome: '', descricao: '' })
  const [novaVinculacao, setNovaVinculacao] = useState({ tipo: 'rdo' as VinculacaoAditivo['tipo'], id: '', descricao: '' })

  const diarios = getDiariosByWork(obra.id)
  const ncs = getNaoConformidadesByWork(obra.id)
  const medicoes = getMedicoesByWork(obra.id)
  const checklists = getChecklistsByWork(obra.id)

  const adicionarAnexo = () => {
    if (!novoAnexo.nome) {
      alert('Por favor, informe o nome do anexo.')
      return
    }

    const anexo: AnexoAditivo = {
      id: `anexo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      tipo: novoAnexo.tipo,
      nome: novoAnexo.nome,
      descricao: novoAnexo.descricao,
      dataUpload: new Date().toISOString(),
      uploadedBy: 'usuario', // Em produção, obter do contexto
    }

    onUpdate({ anexos: [...aditivo.anexos, anexo] })
    setNovoAnexo({ tipo: 'outro', nome: '', descricao: '' })
  }

  const removerAnexo = (anexoId: string) => {
    onUpdate({ anexos: aditivo.anexos.filter((a) => a.id !== anexoId) })
  }

  const adicionarVinculacao = () => {
    if (!novaVinculacao.id || !novaVinculacao.descricao) {
      alert('Por favor, preencha todos os campos da vinculação.')
      return
    }

    const vinculacao: VinculacaoAditivo = {
      tipo: novaVinculacao.tipo,
      id: novaVinculacao.id,
      descricao: novaVinculacao.descricao,
    }

    onUpdate({ vinculacoes: [...aditivo.vinculacoes, vinculacao] })
    setNovaVinculacao({ tipo: 'rdo', id: '', descricao: '' })
  }

  const removerVinculacao = (vinculacaoId: string) => {
    onUpdate({ vinculacoes: aditivo.vinculacoes.filter((v) => v.id !== vinculacaoId) })
  }

  return (
    <div>
      <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '20px' }}>3. Motivação</h2>
      
      <div style={{ display: 'grid', gap: '24px' }}>
        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            JUSTIFICATIVA TÉCNICA DETALHADA <span style={{ color: '#ef4444' }}>*</span>
          </label>
          <textarea
            value={aditivo.justificativaTecnica}
            onChange={(e) => onUpdate({ justificativaTecnica: e.target.value })}
            placeholder="Descreva detalhadamente a justificativa técnica para o aditivo. Mínimo de 50 caracteres."
            rows={8}
            style={{
              width: '100%',
              padding: '12px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              resize: 'vertical',
            }}
          />
          <p style={{ fontSize: '11px', color: '#64748b', marginTop: '4px' }}>
            {aditivo.justificativaTecnica.length} caracteres (mínimo: 50)
          </p>
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            ANEXOS OBRIGATÓRIOS
          </label>
          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            {aditivo.anexos.map((anexo) => (
              <div
                key={anexo.id}
                style={{
                  padding: '12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff' }}>{anexo.nome}</div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>
                    Tipo: {anexo.tipo} • {new Date(anexo.dataUpload).toLocaleDateString('pt-BR')}
                  </div>
                  {anexo.descricao && (
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>{anexo.descricao}</div>
                  )}
                </div>
                <button
                  onClick={() => removerAnexo(anexo.id)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: '8px', marginBottom: '8px' }}>
            <select
              value={novoAnexo.tipo}
              onChange={(e) => setNovoAnexo({ ...novoAnexo, tipo: e.target.value as AnexoAditivo['tipo'] })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            >
              <option value="laudo">Laudo</option>
              <option value="foto">Foto</option>
              <option value="parecer">Parecer</option>
              <option value="rdo">RDO</option>
              <option value="nc">NC</option>
              <option value="medicao">Medição</option>
              <option value="checklist">Checklist</option>
              <option value="outro">Outro</option>
            </select>
            <input
              type="text"
              placeholder="Nome do anexo"
              value={novoAnexo.nome}
              onChange={(e) => setNovoAnexo({ ...novoAnexo, nome: e.target.value })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <input
              type="text"
              placeholder="Descrição (opcional)"
              value={novoAnexo.descricao}
              onChange={(e) => setNovoAnexo({ ...novoAnexo, descricao: e.target.value })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <button
              onClick={adicionarAnexo}
              style={{
                padding: '10px 16px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              ➕ Adicionar
            </button>
          </div>
        </div>

        <div>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
            VINCULAÇÕES (RDO, NC, Medição, Checklist)
          </label>
          <div style={{ display: 'grid', gap: '12px', marginBottom: '16px' }}>
            {aditivo.vinculacoes.map((vinculacao) => (
              <div
                key={vinculacao.id}
                style={{
                  padding: '12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: '#ffffff' }}>
                    {vinculacao.tipo.toUpperCase()}: {vinculacao.descricao}
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b' }}>ID: {vinculacao.id}</div>
                </div>
                <button
                  onClick={() => removerVinculacao(vinculacao.id)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#ef4444',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '4px',
                    fontSize: '12px',
                    cursor: 'pointer',
                  }}
                >
                  Remover
                </button>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 2fr auto', gap: '8px' }}>
            <select
              value={novaVinculacao.tipo}
              onChange={(e) => setNovaVinculacao({ ...novaVinculacao, tipo: e.target.value as VinculacaoAditivo['tipo'] })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            >
              <option value="rdo">RDO</option>
              <option value="nc">NC</option>
              <option value="medicao">Medição</option>
              <option value="checklist">Checklist</option>
              <option value="evento">Evento</option>
            </select>
            <input
              type="text"
              placeholder="ID"
              value={novaVinculacao.id}
              onChange={(e) => setNovaVinculacao({ ...novaVinculacao, id: e.target.value })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <input
              type="text"
              placeholder="Descrição"
              value={novaVinculacao.descricao}
              onChange={(e) => setNovaVinculacao({ ...novaVinculacao, descricao: e.target.value })}
              style={{
                padding: '10px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '12px',
              }}
            />
            <button
              onClick={adicionarVinculacao}
              style={{
                padding: '10px 16px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '12px',
                cursor: 'pointer',
              }}
            >
              ➕ Adicionar
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

