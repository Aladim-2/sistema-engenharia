'use client'

import LayoutComMenu from '../../../../../components/LayoutComMenu'
import { useProfile } from '../../../../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getWorkFacts, saveDiarioObra } from '../../../../../lib/storage'
import { DiarioObra, PeriodoDiario, SituacaoObra } from '../../../../../lib/types'
import { generateDiarioPDF } from '../../../../../lib/pdfGenerator'
import { verificarEGerarDiariosConsolidados } from '../../../../../lib/diarioGenerator'
import { useState } from 'react'

export default function NovoDiarioObra() {
  const { profile } = useProfile()
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const obra = getWork(id)
  const facts = getWorkFacts(id)
  const currentUser = profile === 'gestor' ? 'Gestor' : 'Fiscal'

  const [formData, setFormData] = useState<Partial<DiarioObra>>({
    workId: id,
    dataRegistro: new Date().toISOString().split('T')[0],
    periodo: 'integral',
    fiscalResponsavel: currentUser,
    tipoObra: obra?.disciplinas?.join(', ') || '',
    servicosExecutados: '',
    conformidadeProjeto: null,
    houveNC: false,
    situacaoObraFinal: 'normal',
    status: 'rascunho',
  })

  const [fotos, setFotos] = useState<string[]>([])
  const [videos, setVideos] = useState<string[]>([])
  const [croquis, setCroquis] = useState<string[]>([])

  if (!obra) {
    return (
      <LayoutComMenu>
        <main
          style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Obra não encontrada</h1>
            <Link href="/obras/consolidadas" style={{ color: '#3b82f6', textDecoration: 'none' }}>
              ← Voltar
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  const handleOficializar = () => {
    if (!formData.dataRegistro || !formData.servicosExecutados) {
      alert('Preencha os campos obrigatórios: Data do Registro e Serviços Executados')
      return
    }

    const now = new Date()
    const hash = btoa(`${id}-${formData.dataRegistro}-${now.getTime()}`).substring(0, 16)

    const diario: DiarioObra = {
      id: `diario-${Date.now()}`,
      workId: id,
      tipo: 'diario', // Sempre diário diário quando criado manualmente
      dataRegistro: formData.dataRegistro,
      horaInicial: formData.horaInicial,
      horaFinal: formData.horaFinal,
      periodo: formData.periodo || 'integral',
      clima: formData.clima,
      condicoesAmbientais: formData.condicoesAmbientais,
      localFrenteServico: formData.localFrenteServico,
      fiscalResponsavel: formData.fiscalResponsavel || currentUser,
      tipoObra: formData.tipoObra || obra.disciplinas?.join(', '),
      servicosExecutados: formData.servicosExecutados,
      quantitativosRelevantes: formData.quantitativosRelevantes,
      conformidadeProjeto: formData.conformidadeProjeto,
      ncVinculada: formData.ncVinculada,
      equipePresente: formData.equipePresente,
      equipamentosUso: formData.equipamentosUso,
      interferenciasParalisacoes: formData.interferenciasParalisacoes,
      ocorrenciasTecnicas: formData.ocorrenciasTecnicas,
      ocorrenciasAdministrativas: formData.ocorrenciasAdministrativas,
      paralisações: formData.paralisações,
      interferenciaTerceiros: formData.interferenciaTerceiros,
      fatosRelevantes: formData.fatosRelevantes,
      condicoesSeguranca: formData.condicoesSeguranca,
      usoEPI: formData.usoEPI,
      incidentesAcidentes: formData.incidentesAcidentes,
      impactosAmbientais: formData.impactosAmbientais,
      houveNC: formData.houveNC || false,
      ncId: formData.ncId,
      fotos: fotos.length > 0 ? fotos : undefined,
      videos: videos.length > 0 ? videos : undefined,
      croquis: croquis.length > 0 ? croquis : undefined,
      documentosAnexos: formData.documentosAnexos,
      situacaoObraFinal: formData.situacaoObraFinal || 'normal',
      observacoesFinais: formData.observacoesFinais,
      proximasAcoes: formData.proximasAcoes,
      assinaturaFiscal: formData.assinaturaFiscal,
      assinaturaGestor: formData.assinaturaGestor,
      cienciaContratada: formData.cienciaContratada,
      status: 'oficializado',
      dataOficializacao: now.toISOString().split('T')[0],
      horaOficializacao: now.toLocaleTimeString('pt-BR'),
      usuarioOficializacao: currentUser,
      hashOficializacao: hash,
      createdAt: new Date().toISOString(),
      updatedAt: now.toISOString(),
      createdBy: currentUser,
      // Preencher campos automáticos da obra
      localObra: obra.local,
      numeroContrato: facts?.contract?.number,
      nomeObra: obra.nome,
      nomeGestor: currentUser,
    }

    saveDiarioObra(diario)
    
    // Gerar diários consolidados automaticamente
    verificarEGerarDiariosConsolidados(id, diario.dataRegistro)
    
    // Gerar PDF automaticamente
    try {
      generateDiarioPDF({ obra, facts, diario })
      alert('✅ Diário oficializado com sucesso!\n\nPDF gerado automaticamente.\n\nDiários semanais e mensais foram atualizados automaticamente.')
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('Diário oficializado, mas houve erro ao gerar PDF. Tente gerar manualmente.')
    }
    
    router.push(`/obras/${id}/ambiente/diario`)
  }

  const handleSave = () => {
    if (!formData.dataRegistro || !formData.servicosExecutados) {
      alert('Preencha os campos obrigatórios: Data do Registro e Serviços Executados')
      return
    }

    const diario: DiarioObra = {
      id: `diario-${Date.now()}`,
      workId: id,
      tipo: 'diario', // Sempre diário diário quando criado manualmente
      dataRegistro: formData.dataRegistro,
      horaInicial: formData.horaInicial,
      horaFinal: formData.horaFinal,
      periodo: formData.periodo || 'integral',
      clima: formData.clima,
      condicoesAmbientais: formData.condicoesAmbientais,
      localFrenteServico: formData.localFrenteServico,
      fiscalResponsavel: formData.fiscalResponsavel || currentUser,
      tipoObra: formData.tipoObra || obra.disciplinas?.join(', '),
      servicosExecutados: formData.servicosExecutados,
      quantitativosRelevantes: formData.quantitativosRelevantes,
      conformidadeProjeto: formData.conformidadeProjeto,
      ncVinculada: formData.ncVinculada,
      equipePresente: formData.equipePresente,
      equipamentosUso: formData.equipamentosUso,
      interferenciasParalisacoes: formData.interferenciasParalisacoes,
      ocorrenciasTecnicas: formData.ocorrenciasTecnicas,
      ocorrenciasAdministrativas: formData.ocorrenciasAdministrativas,
      paralisações: formData.paralisações,
      interferenciaTerceiros: formData.interferenciaTerceiros,
      fatosRelevantes: formData.fatosRelevantes,
      condicoesSeguranca: formData.condicoesSeguranca,
      usoEPI: formData.usoEPI,
      incidentesAcidentes: formData.incidentesAcidentes,
      impactosAmbientais: formData.impactosAmbientais,
      houveNC: formData.houveNC || false,
      ncId: formData.ncId,
      fotos: fotos.length > 0 ? fotos : undefined,
      videos: videos.length > 0 ? videos : undefined,
      croquis: croquis.length > 0 ? croquis : undefined,
      documentosAnexos: formData.documentosAnexos,
      situacaoObraFinal: formData.situacaoObraFinal || 'normal',
      observacoesFinais: formData.observacoesFinais,
      proximasAcoes: formData.proximasAcoes,
      assinaturaFiscal: formData.assinaturaFiscal,
      assinaturaGestor: formData.assinaturaGestor,
      cienciaContratada: formData.cienciaContratada,
      status: 'rascunho',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: currentUser,
      // Preencher campos automáticos
      localObra: obra.local,
      numeroContrato: facts?.contract?.number,
      nomeObra: obra.nome,
      nomeGestor: currentUser,
    }

    saveDiarioObra(diario)
    
    // Gerar diários consolidados automaticamente (mesmo para rascunho)
    verificarEGerarDiariosConsolidados(id, diario.dataRegistro)
    
    alert('Rascunho salvo com sucesso!\n\nDiários semanais e mensais foram atualizados automaticamente.')
    router.push(`/obras/${id}/ambiente/diario`)
  }

  const handleFileUpload = (type: 'foto' | 'video' | 'croqui', file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      if (type === 'foto') {
        setFotos([...fotos, result])
      } else if (type === 'video') {
        setVideos([...videos, result])
      } else {
        setCroquis([...croquis, result])
      }
    }
    reader.readAsDataURL(file)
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
          overflowY: 'auto',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <Link
            href={`/obras/${id}/ambiente/diario`}
            style={{
              color: '#3b82f6',
              textDecoration: 'none',
              fontSize: '14px',
              marginBottom: '16px',
              display: 'inline-block',
            }}
          >
            ← Voltar para Lista de Diários
          </Link>
          <h1 style={{ fontSize: '32px', marginBottom: '8px', fontWeight: 'bold' }}>
            ➕ Novo Diário de Obra
          </h1>
          <p style={{ color: '#cbd5e1', marginBottom: '12px' }}>
            {obra.nome} - {obra.unidade}
          </p>
          <div
            style={{
              padding: '8px 12px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#cbd5e1',
              display: 'inline-block',
            }}
          >
            <strong>Base Legal:</strong> Lei 14.133/2021 - Art. 117, Art. 174
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleSave()
          }}
          style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}
        >
          {/* BLOCO 1 - IDENTIFICAÇÃO DO REGISTRO */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 1 – IDENTIFICAÇÃO DO REGISTRO (Obrigatório)
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Data do Registro *
                </label>
                <input
                  type="date"
                  required
                  value={formData.dataRegistro || ''}
                  onChange={(e) => setFormData({ ...formData, dataRegistro: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Hora Inicial
                </label>
                <input
                  type="time"
                  value={formData.horaInicial || ''}
                  onChange={(e) => setFormData({ ...formData, horaInicial: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Hora Final
                </label>
                <input
                  type="time"
                  value={formData.horaFinal || ''}
                  onChange={(e) => setFormData({ ...formData, horaFinal: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Período *
                </label>
                <select
                  required
                  value={formData.periodo || 'integral'}
                  onChange={(e) => setFormData({ ...formData, periodo: e.target.value as PeriodoDiario })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                >
                  <option value="manha">Manhã</option>
                  <option value="tarde">Tarde</option>
                  <option value="integral">Integral</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Clima / Condições Ambientais
                </label>
                <input
                  type="text"
                  value={formData.clima || ''}
                  onChange={(e) => setFormData({ ...formData, clima: e.target.value })}
                  placeholder="Ex: Ensolarado, 28°C"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Local / Frente de Serviço
                </label>
                <input
                  type="text"
                  value={formData.localFrenteServico || ''}
                  onChange={(e) => setFormData({ ...formData, localFrenteServico: e.target.value })}
                  placeholder="Ex: Frente 1 - Pavimentação"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Fiscal Responsável *
                </label>
                <input
                  type="text"
                  required
                  value={formData.fiscalResponsavel || currentUser}
                  onChange={(e) => setFormData({ ...formData, fiscalResponsavel: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Tipo de Obra (Automático)
                </label>
                <input
                  type="text"
                  value={obra.disciplinas?.join(', ') || ''}
                  disabled
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#94a3b8',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 2 - EXECUÇÃO DOS SERVIÇOS */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 2 – EXECUÇÃO DOS SERVIÇOS (Obrigatório)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Serviços Executados no Dia *
                </label>
                <textarea
                  required
                  value={formData.servicosExecutados || ''}
                  onChange={(e) => setFormData({ ...formData, servicosExecutados: e.target.value })}
                  placeholder="Descreva detalhadamente os serviços executados no dia..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '120px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Quantitativos Relevantes Executados
                </label>
                <textarea
                  value={formData.quantitativosRelevantes || ''}
                  onChange={(e) => setFormData({ ...formData, quantitativosRelevantes: e.target.value })}
                  placeholder="Ex: 50m² de pavimentação, 20m de drenagem..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Conformidade com Projeto? *
                </label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="conformidade"
                      checked={formData.conformidadeProjeto === true}
                      onChange={() => setFormData({ ...formData, conformidadeProjeto: true })}
                    />
                    <span>Sim</span>
                  </label>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="conformidade"
                      checked={formData.conformidadeProjeto === false}
                      onChange={() => {
                        setFormData({ ...formData, conformidadeProjeto: false, houveNC: true })
                      }}
                    />
                    <span>Não → gera vínculo com NC</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* BLOCO 3 - MÃO DE OBRA E EQUIPAMENTOS */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 3 – MÃO DE OBRA E EQUIPAMENTOS (Recomendado)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Equipe Presente (Quantidade / Função)
                </label>
                <textarea
                  value={formData.equipePresente || ''}
                  onChange={(e) => setFormData({ ...formData, equipePresente: e.target.value })}
                  placeholder="Ex: 5 operários, 1 encarregado, 1 mestre de obras..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Equipamentos Relevantes em Uso
                </label>
                <textarea
                  value={formData.equipamentosUso || ''}
                  onChange={(e) => setFormData({ ...formData, equipamentosUso: e.target.value })}
                  placeholder="Ex: 1 retroescavadeira, 2 caminhões, 1 betoneira..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Interferências ou Paralisações
                </label>
                <textarea
                  value={formData.interferenciasParalisacoes || ''}
                  onChange={(e) => setFormData({ ...formData, interferenciasParalisacoes: e.target.value })}
                  placeholder="Descreva interferências ou paralisações ocorridas..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 4 - OCORRÊNCIAS */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 4 – OCORRÊNCIAS E INTERCORRÊNCIAS (Obrigatório quando existir)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Ocorrências Técnicas
                </label>
                <textarea
                  value={formData.ocorrenciasTecnicas || ''}
                  onChange={(e) => setFormData({ ...formData, ocorrenciasTecnicas: e.target.value })}
                  placeholder="Descreva ocorrências técnicas..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Ocorrências Administrativas
                </label>
                <textarea
                  value={formData.ocorrenciasAdministrativas || ''}
                  onChange={(e) => setFormData({ ...formData, ocorrenciasAdministrativas: e.target.value })}
                  placeholder="Descreva ocorrências administrativas..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Paralisações (com Motivo)
                </label>
                <textarea
                  value={formData.paralisações || ''}
                  onChange={(e) => setFormData({ ...formData, paralisações: e.target.value })}
                  placeholder="Descreva paralisações e seus motivos..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Interferência de Terceiros
                </label>
                <textarea
                  value={formData.interferenciaTerceiros || ''}
                  onChange={(e) => setFormData({ ...formData, interferenciaTerceiros: e.target.value })}
                  placeholder="Descreva interferências de terceiros..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Fatos Relevantes para o Contrato
                </label>
                <textarea
                  value={formData.fatosRelevantes || ''}
                  onChange={(e) => setFormData({ ...formData, fatosRelevantes: e.target.value })}
                  placeholder="Descreva fatos relevantes para o contrato..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 5 - SEGURANÇA E MEIO AMBIENTE */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 5 – SEGURANÇA E MEIO AMBIENTE (Recomendado / Obrigatório em muitas obras)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Condições de Segurança do Trabalho
                </label>
                <textarea
                  value={formData.condicoesSeguranca || ''}
                  onChange={(e) => setFormData({ ...formData, condicoesSeguranca: e.target.value })}
                  placeholder="Descreva as condições de segurança observadas..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Uso de EPI
                </label>
                <textarea
                  value={formData.usoEPI || ''}
                  onChange={(e) => setFormData({ ...formData, usoEPI: e.target.value })}
                  placeholder="Descreva o uso de EPI observado..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Incidentes / Acidentes (se houver)
                </label>
                <textarea
                  value={formData.incidentesAcidentes || ''}
                  onChange={(e) => setFormData({ ...formData, incidentesAcidentes: e.target.value })}
                  placeholder="Descreva incidentes ou acidentes ocorridos..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Impactos Ambientais Observados
                </label>
                <textarea
                  value={formData.impactosAmbientais || ''}
                  onChange={(e) => setFormData({ ...formData, impactosAmbientais: e.target.value })}
                  placeholder="Descreva impactos ambientais observados..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 6 - NÃO CONFORMIDADES */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 6 – NÃO CONFORMIDADES (Condicional)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Houve não conformidade no dia?
                </label>
                <div style={{ display: 'flex', gap: '16px' }}>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="houveNC"
                      checked={!formData.houveNC}
                      onChange={() => setFormData({ ...formData, houveNC: false, ncId: undefined })}
                    />
                    <span>Não</span>
                  </label>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      cursor: 'pointer',
                    }}
                  >
                    <input
                      type="radio"
                      name="houveNC"
                      checked={formData.houveNC === true}
                      onChange={() => setFormData({ ...formData, houveNC: true })}
                    />
                    <span>Sim → linkar ou criar NC</span>
                  </label>
                </div>
              </div>
              {formData.houveNC && (
                <div>
                  <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                    ID da NC Vinculada (ou criar nova)
                  </label>
                  <input
                    type="text"
                    value={formData.ncId || ''}
                    onChange={(e) => setFormData({ ...formData, ncId: e.target.value })}
                    placeholder="ID da NC ou deixar em branco para criar nova"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      color: '#ffffff',
                      fontSize: '14px',
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* BLOCO 7 - ANEXOS */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 7 – ANEXOS (Fortíssimo Juridicamente)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Fotos do Dia
                </label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    files.forEach((file) => handleFileUpload('foto', file))
                  }}
                  style={{ color: '#ffffff' }}
                />
                {fotos.length > 0 && (
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {fotos.map((foto, idx) => (
                      <div key={idx} style={{ position: 'relative' }}>
                        <img
                          src={foto}
                          alt={`Foto ${idx + 1}`}
                          style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '4px' }}
                        />
                        <button
                          type="button"
                          onClick={() => setFotos(fotos.filter((_, i) => i !== idx))}
                          style={{
                            position: 'absolute',
                            top: '-8px',
                            right: '-8px',
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            backgroundColor: '#dc2626',
                            color: '#ffffff',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: '12px',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Vídeos (Opcional)
                </label>
                <input
                  type="file"
                  accept="video/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    files.forEach((file) => handleFileUpload('video', file))
                  }}
                  style={{ color: '#ffffff' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Croquis / Registros Complementares
                </label>
                <input
                  type="file"
                  accept="image/*,.pdf"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || [])
                    files.forEach((file) => handleFileUpload('croqui', file))
                  }}
                  style={{ color: '#ffffff' }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 8 - CONCLUSÃO DO DIA */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 8 – CONCLUSÃO DO DIA (Obrigatório)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Situação da Obra ao Final do Dia *
                </label>
                <select
                  required
                  value={formData.situacaoObraFinal || 'normal'}
                  onChange={(e) => setFormData({ ...formData, situacaoObraFinal: e.target.value as SituacaoObra })}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                >
                  <option value="normal">Normal</option>
                  <option value="paralisada">Paralisada</option>
                  <option value="suspensa">Suspensa</option>
                  <option value="concluida">Concluída</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Observações Finais do Fiscal
                </label>
                <textarea
                  value={formData.observacoesFinais || ''}
                  onChange={(e) => setFormData({ ...formData, observacoesFinais: e.target.value })}
                  placeholder="Observações finais do fiscal sobre o dia..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '100px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Próximas Ações Previstas
                </label>
                <textarea
                  value={formData.proximasAcoes || ''}
                  onChange={(e) => setFormData({ ...formData, proximasAcoes: e.target.value })}
                  placeholder="Descreva as próximas ações previstas..."
                  style={{
                    width: '100%',
                    padding: '12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    minHeight: '80px',
                    resize: 'vertical',
                  }}
                />
              </div>
            </div>
          </div>

          {/* BLOCO 9 - ASSINATURAS */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              🔹 BLOCO 9 – ASSINATURAS (Essencial)
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Assinatura Digital do Fiscal
                </label>
                <input
                  type="text"
                  value={formData.assinaturaFiscal || ''}
                  onChange={(e) => setFormData({ ...formData, assinaturaFiscal: e.target.value })}
                  placeholder="Assinatura digital do fiscal"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Assinatura do Gestor (se aplicável)
                </label>
                <input
                  type="text"
                  value={formData.assinaturaGestor || ''}
                  onChange={(e) => setFormData({ ...formData, assinaturaGestor: e.target.value })}
                  placeholder="Assinatura do gestor"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Ciência da Contratada (Opcional, mas excelente)
                </label>
                <input
                  type="text"
                  value={formData.cienciaContratada || ''}
                  onChange={(e) => setFormData({ ...formData, cienciaContratada: e.target.value })}
                  placeholder="Ciência da contratada"
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              onClick={() => router.push(`/obras/${id}/ambiente/diario`)}
              style={{
                padding: '12px 24px',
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
              type="button"
              onClick={() => {
                setFormData({ ...formData, status: 'rascunho' })
                handleSave()
              }}
              style={{
                padding: '12px 24px',
                backgroundColor: '#f59e0b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
              }}
            >
              Salvar Rascunho
            </button>
            <button
              type="button"
              onClick={handleOficializar}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontSize: '14px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
              title="Oficializar o diário e gerar PDF automaticamente"
            >
              📄 Oficializar Diário e Gerar PDF
            </button>
          </div>
        </form>
      </main>
    </LayoutComMenu>
  )
}

