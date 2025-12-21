'use client'

import { useState } from 'react'

export type DocumentStatus = 'pendente' | 'enviado' | 'validado' | 'rejeitado'

interface DocumentCardProps {
  id: string
  titulo: string
  descricao: string
  obrigatorio: boolean
  status: DocumentStatus
  arquivoUrl?: string
  fileName?: string
  uploadedAt?: string
  uploadedBy?: string
  observacao?: string
  onUpload: (file: File) => void
  onValidate: () => void
  onReject: (observacao: string) => void
  onView?: () => void
  canEdit: boolean
}

export default function DocumentCard({
  id,
  titulo,
  descricao,
  obrigatorio,
  status,
  arquivoUrl,
  fileName,
  uploadedAt,
  uploadedBy,
  observacao,
  onUpload,
  onValidate,
  onReject,
  onView,
  canEdit,
}: DocumentCardProps) {
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [rejectObservacao, setRejectObservacao] = useState('')
  const [dragActive, setDragActive] = useState(false)

  const getStatusColor = () => {
    switch (status) {
      case 'pendente':
        return '#64748b'
      case 'enviado':
        return '#f59e0b'
      case 'validado':
        return '#22c55e'
      case 'rejeitado':
        return '#dc2626'
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = () => {
    switch (status) {
      case 'pendente':
        return 'Pendente'
      case 'enviado':
        return 'Enviado'
      case 'validado':
        return 'Validado'
      case 'rejeitado':
        return 'Rejeitado'
      default:
        return 'Pendente'
    }
  }

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0]
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        onUpload(file)
      } else {
        alert('⚠️ Apenas arquivos PDF, JPG ou PNG são permitidos!')
      }
    }
  }

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      if (file.type === 'application/pdf' || file.type.startsWith('image/')) {
        onUpload(file)
      } else {
        alert('⚠️ Apenas arquivos PDF, JPG ou PNG são permitidos!')
      }
    }
  }

  const handleReject = () => {
    if (!rejectObservacao.trim()) {
      alert('⚠️ Informe o motivo da rejeição!')
      return
    }
    onReject(rejectObservacao)
    setRejectObservacao('')
    setShowRejectModal(false)
  }

  return (
    <div
      style={{
        backgroundColor: '#020617',
        border: `2px solid ${getStatusColor()}`,
        borderRadius: '8px',
        padding: '20px',
        marginBottom: '16px',
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
        <div style={{ flex: 1 }}>
          <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '4px', color: '#ffffff' }}>
            {titulo}
            {obrigatorio && <span style={{ color: '#f59e0b', marginLeft: '8px' }}>*</span>}
          </h3>
          <p style={{ color: '#94a3b8', fontSize: '12px' }}>{descricao}</p>
        </div>
        <div
          style={{
            padding: '6px 12px',
            backgroundColor: getStatusColor(),
            borderRadius: '4px',
            fontSize: '12px',
            fontWeight: 'bold',
            color: '#ffffff',
          }}
        >
          {getStatusLabel()}
        </div>
      </div>

      {/* File Info */}
      {fileName && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#0f172a',
            border: '1px solid #334155',
            borderRadius: '6px',
            marginBottom: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span style={{ fontSize: '18px' }}>📄</span>
            <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>{fileName}</span>
          </div>
          {uploadedAt && (
            <div style={{ color: '#94a3b8', fontSize: '12px', marginLeft: '26px' }}>
              Enviado em: {new Date(uploadedAt).toLocaleString('pt-BR')}
              {uploadedBy && ` por ${uploadedBy}`}
            </div>
          )}
        </div>
      )}

      {/* Observação de Rejeição */}
      {status === 'rejeitado' && observacao && (
        <div
          style={{
            padding: '12px',
            backgroundColor: '#7f1d1d',
            border: '1px solid #dc2626',
            borderRadius: '6px',
            marginBottom: '12px',
          }}
        >
          <div style={{ color: '#fca5a5', fontSize: '12px', fontWeight: 'bold', marginBottom: '4px' }}>
            ⚠️ Motivo da Rejeição:
          </div>
          <div style={{ color: '#fca5a5', fontSize: '12px' }}>{observacao}</div>
        </div>
      )}

      {/* Upload Area */}
      {status === 'pendente' && canEdit && (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          style={{
            padding: '24px',
            border: `2px dashed ${dragActive ? '#3b82f6' : '#334155'}`,
            borderRadius: '6px',
            backgroundColor: dragActive ? '#1e293b' : '#0f172a',
            textAlign: 'center',
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
        >
          <div style={{ fontSize: '32px', marginBottom: '8px' }}>📎</div>
          <div style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '12px' }}>
            Arraste e solte o arquivo aqui ou
          </div>
          <label
            style={{
              padding: '8px 16px',
              backgroundColor: '#3b82f6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
              display: 'inline-block',
            }}
          >
            Selecionar Arquivo
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileInput}
              style={{ display: 'none' }}
            />
          </label>
          <div style={{ color: '#64748b', fontSize: '12px', marginTop: '8px' }}>
            Formatos aceitos: PDF, JPG, PNG
          </div>
        </div>
      )}

      {/* Actions */}
      {status === 'enviado' && canEdit && (
        <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
          {onView && (
            <button
              onClick={onView}
              style={{
                flex: 1,
                padding: '10px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              👁️ Visualizar
            </button>
          )}
          <button
            onClick={onValidate}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#22c55e',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            ✓ Validar
          </button>
          <button
            onClick={() => setShowRejectModal(true)}
            style={{
              flex: 1,
              padding: '10px',
              backgroundColor: '#dc2626',
              color: '#ffffff',
              border: 'none',
              borderRadius: '6px',
              fontSize: '14px',
              fontWeight: 'bold',
              cursor: 'pointer',
            }}
          >
            ✗ Rejeitar
          </button>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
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
            zIndex: 10000,
          }}
          onClick={() => setShowRejectModal(false)}
        >
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #334155',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '500px',
              width: '90%',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px', color: '#ffffff' }}>
              Rejeitar Documento
            </h3>
            <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
              Motivo da Rejeição (Obrigatório)
            </label>
            <textarea
              value={rejectObservacao}
              onChange={(e) => setRejectObservacao(e.target.value)}
              rows={4}
              placeholder="Descreva o motivo da rejeição..."
              style={{
                width: '100%',
                padding: '12px',
                backgroundColor: '#0f172a',
                border: '1px solid #334155',
                borderRadius: '6px',
                color: '#ffffff',
                fontSize: '14px',
                fontFamily: 'inherit',
                marginBottom: '16px',
              }}
            />
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowRejectModal(false)
                  setRejectObservacao('')
                }}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Cancelar
              </button>
              <button
                onClick={handleReject}
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#dc2626',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                Confirmar Rejeição
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}















