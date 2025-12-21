'use client'

import { Work } from '../lib/types'

interface DeleteWorkModalProps {
  obra: Work
  canDelete: boolean
  onConfirm: () => void
  onCancel: () => void
}

export default function DeleteWorkModal({ obra, canDelete, onConfirm, onCancel }: DeleteWorkModalProps) {
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10001,
      }}
      onClick={onCancel}
    >
      <div
        style={{
          backgroundColor: '#020617',
          border: '1px solid #334155',
          borderRadius: '12px',
          padding: '24px',
          maxWidth: '500px',
          width: '90%',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          style={{
            fontSize: '20px',
            fontWeight: 'bold',
            marginBottom: '16px',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {canDelete ? '🗑️ Excluir Obra' : '📦 Arquivar Obra'}
        </h2>

        <div style={{ marginBottom: '20px' }}>
          <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Nome da Obra</div>
          <div style={{ color: '#ffffff', fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
            {obra.nome}
          </div>

          <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Status Atual</div>
          <div style={{ marginBottom: '16px' }}>
            <span
              style={{
                padding: '4px 8px',
                backgroundColor:
                  obra.status === 'consolidada'
                    ? '#22c55e'
                    : obra.status === 'em-validacao'
                    ? '#f59e0b'
                    : '#64748b',
                borderRadius: '4px',
                fontSize: '12px',
                fontWeight: 'bold',
                color: '#ffffff',
              }}
            >
              {obra.status === 'consolidada'
                ? 'Consolidada'
                : obra.status === 'em-validacao'
                ? 'Em Validação'
                : 'Rascunho'}
            </span>
          </div>
        </div>

        {canDelete ? (
          <div
            style={{
              padding: '12px',
              backgroundColor: '#7f1d1d',
              border: '1px solid #dc2626',
              borderRadius: '6px',
              marginBottom: '20px',
            }}
          >
            <div style={{ color: '#fca5a5', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              ⚠️ ATENÇÃO: Exclusão Definitiva
            </div>
            <div style={{ color: '#fca5a5', fontSize: '12px' }}>
              Esta ação irá excluir permanentemente:
              <ul style={{ marginTop: '8px', paddingLeft: '20px' }}>
                <li>A obra e todos os seus dados</li>
                <li>Todos os documentos vinculados</li>
                <li>Todos os diários de obra</li>
                <li>Todas as informações relacionadas</li>
              </ul>
              <strong>Esta ação NÃO pode ser desfeita!</strong>
            </div>
          </div>
        ) : (
          <div
            style={{
              padding: '12px',
              backgroundColor: '#78350f',
              border: '1px solid #f59e0b',
              borderRadius: '6px',
              marginBottom: '20px',
            }}
          >
            <div style={{ color: '#fcd34d', fontSize: '13px', fontWeight: 'bold', marginBottom: '4px' }}>
              📦 Arquivamento (Não Exclusão)
            </div>
            <div style={{ color: '#fcd34d', fontSize: '12px' }}>
              Esta obra possui dados importantes (documentos validados, diários, etc.).
              <br />
              <br />
              A obra será <strong>arquivada</strong> (status alterado para "Arquivada") ao invés de excluída.
              <br />
              <br />
              Todos os dados serão preservados para auditoria e histórico.
            </div>
          </div>
        )}

        <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
          <button
            onClick={onCancel}
            style={{
              padding: '10px 20px',
              backgroundColor: '#64748b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            style={{
              padding: '10px 20px',
              backgroundColor: canDelete ? '#dc2626' : '#f59e0b',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '14px',
            }}
          >
            {canDelete ? 'Confirmar Exclusão' : 'Confirmar Arquivamento'}
          </button>
        </div>
      </div>
    </div>
  )
}















