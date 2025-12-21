'use client'

import LayoutComMenu from '../../../../../components/LayoutComMenu'
import { useProfile } from '../../../../../contexts/ProfileContext'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getWorkFacts, getNextMedicaoNumber, saveMedicao, getDiariosByWork } from '../../../../../lib/storage'
import { Medicao, ItemMedicao, RetencaoMedicao, DocumentoMedicao, TipoMedicao, StatusMedicao } from '../../../../../lib/types'
import { useState } from 'react'

export default function NovaMedicaoPage() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const obra = getWork(id)
  const facts = getWorkFacts(id)
  const diarios = getDiariosByWork(id)

  // Estado do formulário
  const [tipo, setTipo] = useState<TipoMedicao>('parcial')
  const [competencia, setCompetencia] = useState<string>('')
  const [periodoInicio, setPeriodoInicio] = useState<string>('')
  const [periodoFim, setPeriodoFim] = useState<string>('')
  const [numeroContrato, setNumeroContrato] = useState<string>(facts.contract?.number || '')
  const [numeroProcesso, setNumeroProcesso] = useState<string>('')
  
  // Itens da medição
  const [itens, setItens] = useState<ItemMedicao[]>([])
  
  // Retenções
  const [retencoes, setRetencoes] = useState<RetencaoMedicao[]>([])
  
  // Documentos
  const [documentos, setDocumentos] = useState<DocumentoMedicao[]>([])
  
  // Observações
  const [observacoesTecnicasFiscal, setObservacoesTecnicasFiscal] = useState<string>('')

  // Removido useEffect que causava loop infinito - cálculos são feitos diretamente nos handlers

  if (!obra) {
    return (
      <LayoutComMenu>
        <main
          style={{
            flex: 1,
            padding: '32px',
            backgroundColor: '#0f172a',
            color: '#e5e7eb',
            fontFamily: 'Arial, sans-serif',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Obra não encontrada</h1>
            <Link
              href="/obras/consolidadas"
              style={{
                color: '#3b82f6',
                textDecoration: 'none',
                fontSize: '14px',
              }}
            >
              ← Voltar para Obras Consolidadas
            </Link>
          </div>
        </main>
      </LayoutComMenu>
    )
  }

  const handleAddItem = () => {
    const newItem: ItemMedicao = {
      id: `item-${Date.now()}`,
      codigoServico: '',
      descricao: '',
      unidade: '',
      quantidadeContratada: 0,
      quantidadeExecutadaPeriodo: 0,
      quantidadeAcumulada: 0,
      percentualAvancoFisico: 0,
      valorUnitario: 0,
      totalDoItem: 0,
      valorExecutadoPeriodo: 0,
      valorAcumulado: 0,
      saldoContratual: 0,
    }
    setItens([...itens, newItem])
  }

  const handleUpdateItem = (itemId: string, field: keyof ItemMedicao, value: any) => {
    setItens((prevItens) =>
      prevItens.map((item) => {
        if (item.id === itemId) {
          const updated = { ...item, [field]: value }
          // Recalcular valores quando quantidade ou valor unitário mudar
          if (field === 'quantidadeExecutadaPeriodo' || field === 'valorUnitario') {
            updated.valorExecutadoPeriodo = updated.valorUnitario * updated.quantidadeExecutadaPeriodo
            updated.valorAcumulado = updated.valorExecutadoPeriodo
            if (updated.quantidadeContratada > 0) {
              updated.percentualAvancoFisico = (updated.quantidadeExecutadaPeriodo / updated.quantidadeContratada) * 100
              updated.quantidadeAcumulada = updated.quantidadeExecutadaPeriodo
            }
            updated.saldoContratual = (updated.quantidadeContratada - updated.quantidadeExecutadaPeriodo) * updated.valorUnitario
          }
          return updated
        }
        return item
      })
    )
  }

  const handleRemoveItem = (itemId: string) => {
    setItens((prevItens) => prevItens.filter((item) => item.id !== itemId))
  }

  const handleAddRetencao = () => {
    const newRetencao: RetencaoMedicao = {
      tipo: 'INSS',
      descricao: '',
      valor: 0,
    }
    setRetencoes([...retencoes, newRetencao])
  }

  const handleUpdateRetencao = (index: number, field: keyof RetencaoMedicao, value: any) => {
    setRetencoes((prevRetencoes) =>
      prevRetencoes.map((ret, i) => (i === index ? { ...ret, [field]: value } : ret))
    )
  }

  const handleRemoveRetencao = (index: number) => {
    setRetencoes((prevRetencoes) => prevRetencoes.filter((_, i) => i !== index))
  }

  const handleAddDocumento = (tipo: DocumentoMedicao['tipo'], obrigatorio: boolean) => {
    const newDoc: DocumentoMedicao = {
      id: `doc-${Date.now()}`,
      tipo,
      obrigatorio,
      version: '1.0',
      status: 'pendente',
    }
    setDocumentos([...documentos, newDoc])
  }

  const handleSave = () => {
    if (!competencia || !periodoInicio || !periodoFim || itens.length === 0) {
      alert('⚠️ Preencha todos os campos obrigatórios!')
      return
    }

    const valorBruto = itens.reduce((sum, item) => sum + item.valorExecutadoPeriodo, 0)
    const valorRetencoes = retencoes.reduce((sum, ret) => sum + ret.valor, 0)
    const valorLiquido = valorBruto - valorRetencoes

    const novaMedicao: Medicao = {
      id: `medicao-${Date.now()}`,
      workId: id,
      numero: getNextMedicaoNumber(id),
      tipo,
      competencia,
      periodoExecutadoInicio: periodoInicio,
      periodoExecutadoFim: periodoFim,
      numeroContrato: numeroContrato || undefined,
      numeroProcesso: numeroProcesso || undefined,
      itens,
      observacoesTecnicasFiscal: observacoesTecnicasFiscal || undefined,
      valorBruto,
      valorAcumulado: valorBruto,
      saldoContratual: itens.reduce((sum, item) => sum + item.saldoContratual, 0),
      retencoes,
      valorLiquido,
      documentos,
      status: 'em-elaboracao',
      criadoPor: currentProfile,
      criadoEm: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveMedicao(novaMedicao)
    alert('✅ Medição salva com sucesso!')
    router.push(`/obras/${id}/ambiente/medicoes`)
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value)
  }

  const valorBruto = itens.reduce((sum, item) => sum + item.valorExecutadoPeriodo, 0)
  const valorRetencoes = retencoes.reduce((sum, ret) => sum + ret.valor, 0)
  const valorLiquido = valorBruto - valorRetencoes

  return (
    <LayoutComMenu>
      <main
        style={{
          flex: 1,
          padding: '32px',
          backgroundColor: '#0f172a',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
          minHeight: '100vh',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
                ➕ Nova Medição
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                {obra.nome} • Medição #{getNextMedicaoNumber(id)}
              </p>
            </div>
            <button
              onClick={() => router.push(`/obras/${id}/ambiente/medicoes`)}
              style={{
                padding: '12px 24px',
                backgroundColor: '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              ← Cancelar
            </button>
          </div>

          {/* Base Legal */}
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#94a3b8',
            }}
          >
            📚 Base Legal: Lei 14.133/2021 - Arts. 6º (XXIII), 117, 141-145, 147, 169, 174
          </div>
        </div>

        {/* Formulário */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* 3.1 Identificação da Medição */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
              3.1 Identificação da Medição
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '16px',
              }}
            >
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Tipo de Medição *
                </label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as TipoMedicao)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                >
                  <option value="parcial">Medição Parcial</option>
                  <option value="final">Medição Final</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Competência (Mês/Ano) *
                </label>
                <input
                  type="month"
                  value={competencia}
                  onChange={(e) => setCompetencia(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Data Inicial do Período *
                </label>
                <input
                  type="date"
                  value={periodoInicio}
                  onChange={(e) => setPeriodoInicio(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Data Final do Período *
                </label>
                <input
                  type="date"
                  value={periodoFim}
                  onChange={(e) => setPeriodoFim(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Nº do Contrato
                </label>
                <input
                  type="text"
                  value={numeroContrato}
                  onChange={(e) => setNumeroContrato(e.target.value)}
                  placeholder="Preenchido automaticamente"
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Nº do Processo
                </label>
                <input
                  type="text"
                  value={numeroProcesso}
                  onChange={(e) => setNumeroProcesso(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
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

          {/* 3.2 Medição Física */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>3.2 Medição Física (Execução)</h2>
              <button
                onClick={handleAddItem}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#22c55e',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ➕ Adicionar Item
              </button>
            </div>

            {itens.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                Nenhum item adicionado. Clique em "Adicionar Item" para começar.
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '12px',
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #1e293b' }}>
                      <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Código</th>
                      <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Descrição</th>
                      <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Unidade</th>
                      <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Qtd. Contratada</th>
                      <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Qtd. Executada</th>
                      <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>% Avanço</th>
                      <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Valor Unit.</th>
                      <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Valor Executado</th>
                      <th style={{ padding: '8px', textAlign: 'center', color: '#94a3b8' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {itens.map((item, index) => (
                      <tr key={item.id} style={{ borderBottom: '1px solid #1e293b' }}>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            value={item.codigoServico}
                            onChange={(e) => handleUpdateItem(item.id, 'codigoServico', e.target.value)}
                            placeholder="Ex: SINAPI 12345"
                            style={{
                              width: '100px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            value={item.descricao}
                            onChange={(e) => handleUpdateItem(item.id, 'descricao', e.target.value)}
                            placeholder="Descrição do serviço"
                            style={{
                              width: '200px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px' }}>
                          <input
                            type="text"
                            value={item.unidade}
                            onChange={(e) => handleUpdateItem(item.id, 'unidade', e.target.value)}
                            placeholder="m², m, un"
                            style={{
                              width: '60px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          <input
                            type="number"
                            value={item.quantidadeContratada}
                            onChange={(e) => handleUpdateItem(item.id, 'quantidadeContratada', parseFloat(e.target.value) || 0)}
                            style={{
                              width: '100px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          <input
                            type="number"
                            value={item.quantidadeExecutadaPeriodo}
                            onChange={(e) => handleUpdateItem(item.id, 'quantidadeExecutadaPeriodo', parseFloat(e.target.value) || 0)}
                            style={{
                              width: '100px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right', color: '#22c55e', fontWeight: 'bold' }}>
                          {item.percentualAvancoFisico.toFixed(2)}%
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right' }}>
                          <input
                            type="number"
                            step="0.01"
                            value={item.valorUnitario}
                            onChange={(e) => handleUpdateItem(item.id, 'valorUnitario', parseFloat(e.target.value) || 0)}
                            style={{
                              width: '120px',
                              padding: '6px',
                              backgroundColor: '#0f172a',
                              border: '1px solid #334155',
                              borderRadius: '4px',
                              color: '#ffffff',
                              fontSize: '12px',
                            }}
                          />
                        </td>
                        <td style={{ padding: '8px', textAlign: 'right', color: '#22c55e', fontWeight: 'bold' }}>
                          {formatCurrency(item.valorExecutadoPeriodo)}
                        </td>
                        <td style={{ padding: '8px', textAlign: 'center' }}>
                          <button
                            onClick={() => handleRemoveItem(item.id)}
                            style={{
                              padding: '4px 8px',
                              backgroundColor: '#dc2626',
                              color: '#ffffff',
                              border: 'none',
                              borderRadius: '4px',
                              fontSize: '12px',
                              cursor: 'pointer',
                            }}
                          >
                            🗑️
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Observações Técnicas do Fiscal */}
            <div style={{ marginTop: '20px' }}>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Observações Técnicas do Fiscal
              </label>
              <textarea
                value={observacoesTecnicasFiscal}
                onChange={(e) => setObservacoesTecnicasFiscal(e.target.value)}
                rows={4}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          </div>

          {/* 3.3 Medição Financeira (Resumo) */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
              3.3 Medição Financeira (Resumo)
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
              }}
            >
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Bruto</div>
                <div style={{ color: '#ffffff', fontSize: '18px', fontWeight: 'bold' }}>
                  {formatCurrency(valorBruto)}
                </div>
              </div>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Retenções</div>
                <div style={{ color: '#f59e0b', fontSize: '18px', fontWeight: 'bold' }}>
                  {formatCurrency(valorRetencoes)}
                </div>
              </div>
              <div
                style={{
                  padding: '16px',
                  backgroundColor: '#1e293b',
                  borderRadius: '6px',
                  border: '1px solid #334155',
                }}
              >
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Líquido</div>
                <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                  {formatCurrency(valorLiquido)}
                </div>
              </div>
            </div>
          </div>

          {/* 3.4 Retenções */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '20px', fontWeight: 'bold' }}>3.4 Retenções Obrigatórias</h2>
              <button
                onClick={handleAddRetencao}
                style={{
                  padding: '8px 16px',
                  backgroundColor: '#f59e0b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                }}
              >
                ➕ Adicionar Retenção
              </button>
            </div>

            {retencoes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                Nenhuma retenção adicionada. Clique em "Adicionar Retenção" se necessário.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {retencoes.map((retencao, index) => (
                  <div
                    key={index}
                    style={{
                      padding: '16px',
                      backgroundColor: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: '6px',
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr 1fr 100px auto',
                      gap: '12px',
                      alignItems: 'center',
                    }}
                  >
                    <select
                      value={retencao.tipo}
                      onChange={(e) => handleUpdateRetencao(index, 'tipo', e.target.value)}
                      style={{
                        padding: '8px',
                        backgroundColor: '#020617',
                        border: '1px solid #334155',
                        borderRadius: '4px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    >
                      <option value="INSS">INSS</option>
                      <option value="ISS">ISS</option>
                      <option value="garantia-contratual">Garantia Contratual</option>
                      <option value="multa">Multa</option>
                      <option value="glosa-tecnica">Glosa Técnica</option>
                      <option value="outro">Outro</option>
                    </select>
                    <input
                      type="text"
                      value={retencao.descricao}
                      onChange={(e) => handleUpdateRetencao(index, 'descricao', e.target.value)}
                      placeholder="Descrição"
                      style={{
                        padding: '8px',
                        backgroundColor: '#020617',
                        border: '1px solid #334155',
                        borderRadius: '4px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={retencao.valor}
                      onChange={(e) => handleUpdateRetencao(index, 'valor', parseFloat(e.target.value) || 0)}
                      placeholder="Valor"
                      style={{
                        padding: '8px',
                        backgroundColor: '#020617',
                        border: '1px solid #334155',
                        borderRadius: '4px',
                        color: '#ffffff',
                        fontSize: '12px',
                      }}
                    />
                    <div style={{ color: '#22c55e', fontWeight: 'bold', textAlign: 'right' }}>
                      {formatCurrency(retencao.valor)}
                    </div>
                    <button
                      onClick={() => handleRemoveRetencao(index)}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: 'pointer',
                      }}
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 3.5 Documentação */}
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
              3.5 Documentações Obrigatórias da Medição
            </h2>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                gap: '12px',
                marginBottom: '20px',
              }}
            >
              <button
                onClick={() => handleAddDocumento('boletim-medicao', true)}
                style={{
                  padding: '12px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                📄 Boletim de Medição (Obrigatório)
              </button>
              <button
                onClick={() => handleAddDocumento('atesto-fiscal', true)}
                style={{
                  padding: '12px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                ✍️ Atesto do Fiscal (Obrigatório)
              </button>
              <button
                onClick={() => handleAddDocumento('relatorio-fotografico', true)}
                style={{
                  padding: '12px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                📷 Relatório Fotográfico (Obrigatório)
              </button>
              <button
                onClick={() => handleAddDocumento('relatorio-tecnico', true)}
                style={{
                  padding: '12px',
                  backgroundColor: '#1e293b',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                📋 Relatório Técnico (Obrigatório)
              </button>
            </div>

            {documentos.length > 0 && (
              <div style={{ marginTop: '20px' }}>
                <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>Documentos Adicionados</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {documentos.map((doc) => (
                    <div
                      key={doc.id}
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
                        <div style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                          {doc.tipo.replace('-', ' ').toUpperCase()}
                        </div>
                        <div style={{ color: '#94a3b8', fontSize: '12px' }}>
                          Status: {doc.status} {doc.obrigatorio && '(Obrigatório)'}
                        </div>
                      </div>
                      <div style={{ color: doc.obrigatorio ? '#f59e0b' : '#64748b', fontSize: '12px' }}>
                        {doc.obrigatorio ? '⚠️ Obrigatório' : 'Opcional'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Botões de Ação */}
          <div
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              paddingTop: '24px',
              borderTop: '1px solid #1e293b',
            }}
          >
            <button
              onClick={() => router.push(`/obras/${id}/ambiente/medicoes`)}
              style={{
                padding: '12px 24px',
                backgroundColor: '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                textDecoration: 'none',
                display: 'inline-block',
              }}
            >
              Cancelar
            </button>
            <button
              onClick={handleSave}
              style={{
                padding: '12px 24px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              💾 Salvar Medição
            </button>
          </div>
        </div>
      </main>
    </LayoutComMenu>
  )
}

