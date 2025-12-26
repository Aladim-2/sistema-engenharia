'use client'

import LayoutComMenu from '../../../../../components/LayoutComMenu'
import { useProfile } from '../../../../../contexts/ProfileContext'
import Tabs from '../../../../../components/Tabs'
import DocumentCard, { DocumentStatus } from '../../../../../components/DocumentCard'
import PlanilhaImport, { OrcamentoBDI } from '../../../../../components/PlanilhaImport'
import { useParams, useRouter } from 'next/navigation'
import { getWork, getWorkFacts, getNextMedicaoNumber, saveMedicao, getDiariosByWork } from '../../../../../lib/storage'
import { saveAuditLog } from '../../../../../lib/auditLog'
import { Medicao, ItemMedicao, RetencaoMedicao, DocumentoMedicao, TipoMedicao, StatusMedicao, StatusContrato } from '../../../../../lib/types'
import { generateFolhaMedicaoPDF } from '../../../../../lib/folhaMedicaoPDFGenerator'
import { generatePlanilhaAnaliticaPDF } from '../../../../../lib/planilhaAnaliticaPDFGenerator'
import { useState, useEffect, useMemo } from 'react'

export default function NovaMedicaoCompletaPage() {
  const { profile } = useProfile()
  const currentProfile = profile || 'gestor'
  const params = useParams()
  const router = useRouter()
  const id = params.id as string

  const obra = getWork(id)
  const facts = getWorkFacts(id)
  const diarios = getDiariosByWork(id)

  // Estado da aba ativa
  const [activeTab, setActiveTab] = useState<string>('visao-geral')

  // Estado do formulário
  const [tipo, setTipo] = useState<TipoMedicao>('parcial')
  const [competencia, setCompetencia] = useState<string>('')
  const [periodoInicio, setPeriodoInicio] = useState<string>('')
  const [periodoFim, setPeriodoFim] = useState<string>('')
  const [numeroContrato, setNumeroContrato] = useState<string>(facts.contract?.number || '')
  const [statusContrato, setStatusContrato] = useState<StatusContrato>('vigente')
  const [numeroProcesso, setNumeroProcesso] = useState<string>('')
  
  // Itens da medição
  const [itens, setItens] = useState<ItemMedicao[]>([])
  
  // Retenções
  const [retencoes, setRetencoes] = useState<RetencaoMedicao[]>([])
  
  // Documentos
  const [documentos, setDocumentos] = useState<DocumentoMedicao[]>([])
  
  // Documentos Obrigatórios da Medição
  const [documentosObrigatorios, setDocumentosObrigatorios] = useState<{
    boletimMedicao: { status: DocumentStatus; arquivoUrl?: string; fileName?: string; uploadedAt?: string; uploadedBy?: string; observacao?: string }
    atestoFiscal: { status: DocumentStatus; arquivoUrl?: string; fileName?: string; uploadedAt?: string; uploadedBy?: string; observacao?: string }
    relatorioFotografico: { status: DocumentStatus; arquivoUrl?: string; fileName?: string; uploadedAt?: string; uploadedBy?: string; observacao?: string }
    relatorioTecnico: { status: DocumentStatus; arquivoUrl?: string; fileName?: string; uploadedAt?: string; uploadedBy?: string; observacao?: string }
  }>({
    boletimMedicao: { status: 'pendente' },
    atestoFiscal: { status: 'pendente' },
    relatorioFotografico: { status: 'pendente' },
    relatorioTecnico: { status: 'pendente' },
  })
  
  // Observações
  const [observacoesTecnicasFiscal, setObservacoesTecnicasFiscal] = useState<string>('')
  
  // Medição
  const [modoMedicao, setModoMedicao] = useState<'analitico' | 'sintetico'>('analitico')
  const [formaCalculo, setFormaCalculo] = useState<'percentual' | 'fixo'>('percentual')
  const [planilhaImportada, setPlanilhaImportada] = useState(false)
  
  // Cabeçalho do Orçamento (Valores Contratuais - Obrigatórios)
  const [valorContratadoSemBDI, setValorContratadoSemBDI] = useState<number>(0)
  const [percentualBDI, setPercentualBDI] = useState<number>(0)
  const [valorBDI, setValorBDI] = useState<number>(0)
  const [valorTotalComBDI, setValorTotalComBDI] = useState<number>(0)
  
  // Valores da Medição (calculados a partir dos itens)
  const [valorROO, setValorROO] = useState<number>(0)
  const [valorMedicaoBase, setValorMedicaoBase] = useState<number>(0)
  const [totalComDIB, setTotalComDIB] = useState<number>(0)
  
  // LEI 14.133/2021 - PROIBIÇÃO: Não reaplicar BDI/DIB
  // Removido: funcionalidade de reaplicar BDI (dibDed, percentualDIB)
  // O BDI já está incluído nos valores contratuais da planilha
  
  // Checklist
  const [checklist, setChecklist] = useState({
    contratoVigente: false,
    ordemServico: false,
    diarioObraPeriodo: false,
    relatorioFotografico: false,
    medicaoFisicaCompativel: false,
    cronogramaAtualizado: false,
    ausenciaNCImpeditivas: false,
  })
  
  // Pareceres
  const [parecerTecnico, setParecerTecnico] = useState<string>('')
  const [parecerAdministrativo, setParecerAdministrativo] = useState<string>('')
  
  // Assinaturas
  const [assinaturas, setAssinaturas] = useState({
    gestor: {
      nome: 'Valter Alves',
      cargo: 'Gestor de Contrato',
      data: '',
      hora: '',
    },
    fiscal: {
      nome: '',
      cargo: 'Fiscal de Obra',
      data: '',
      hora: '',
    },
  })

  // Verificar se pode criar nova medição
  const podeCriarMedicao = statusContrato === 'vigente'
  
  // Validar se valores contratuais estão definidos e consistentes
  const validarValoresContratuais = (): { valido: boolean; mensagem?: string } => {
    // Validação 1: Valor Contratado Global não existe
    if (valorContratadoSemBDI <= 0) {
      return { valido: false, mensagem: 'Valor Contratado Global não definido' }
    }
    
    // Validação 2: BDI não está definido (zero ou nulo)
    if (percentualBDI <= 0 && valorBDI <= 0) {
      return { valido: false, mensagem: 'BDI não definido (percentual ou valor deve ser maior que zero)' }
    }
    
    // Validação 3: Total do Contrato inconsistente
    const totalCalculado = valorContratadoSemBDI + valorBDI
    const diferenca = Math.abs(valorTotalComBDI - totalCalculado)
    const tolerancia = 0.01 // Tolerância de 1 centavo para arredondamentos
    if (valorTotalComBDI > 0 && diferenca > tolerancia) {
      return { 
        valido: false, 
        mensagem: `Total do Contrato inconsistente. Esperado: ${totalCalculado.toFixed(2)}, Informado: ${valorTotalComBDI.toFixed(2)}` 
      }
    }
    
    return { valido: true }
  }
  
  const validacaoContratual = validarValoresContratuais()
  const valoresContratuaisDefinidos = validacaoContratual.valido
  const inconformidadeLegal =
    !validacaoContratual.valido &&
    (validacaoContratual.mensagem?.toLowerCase().includes('inconsistente') ?? false)
  
  // Função para calcular BDI quando valores são inseridos
  const calcularBDI = (valorSemBDI: number, percentual: number) => {
    const bdi = (valorSemBDI * percentual) / 100
    const totalComBDI = valorSemBDI + bdi
    setValorBDI(bdi)
    setValorTotalComBDI(totalComBDI)
  }
  
  // Função para calcular BDI a partir do valor total
  const calcularBDIAPartirDoTotal = (valorSemBDI: number, valorTotal: number) => {
    const bdi = valorTotal - valorSemBDI
    const percentual = valorSemBDI > 0 ? (bdi / valorSemBDI) * 100 : 0
    setValorBDI(bdi)
    setPercentualBDI(percentual)
  }

  // Handlers
  // Função helper para validar entrada numérica (aceita números, vírgula e ponto)
  const validarEntradaNumerica = (valor: string): boolean => {
    // Remove espaços
    const limpo = valor.trim()
    // Permite string vazia
    if (limpo === '') return true
    // Permite apenas números, vírgula e ponto (não permite começar com vírgula/ponto)
    if (/^[.,-]/.test(limpo)) return false
    // Verifica se contém apenas caracteres válidos
    if (!/^[0-9,.]*$/.test(limpo)) return false
    // Não permite múltiplas vírgulas ou pontos
    const partes = limpo.split(/[,.]/)
    if (partes.length > 2) return false
    // Não permite vírgula e ponto juntos
    if (limpo.includes(',') && limpo.includes('.')) return false
    return true
  }

  // Função helper para converter string para número (trata vírgula como separador decimal)
  const stringParaNumero = (valorString: string): number => {
    if (!valorString || valorString.trim() === '') return 0
    // Substitui vírgula por ponto
    const normalizado = valorString.trim().replace(',', '.')
    const numero = parseFloat(normalizado)
    return isNaN(numero) ? 0 : numero
  }

  // REGRA: Itens só podem vir da planilha importada
  // Este método é bloqueado até a importação
  const handleAddItem = () => {
    if (!planilhaImportada) {
      alert('⚠️ Itens devem vir exclusivamente da planilha importada.')
      return
    }
    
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

  // REGRA FUNDAMENTAL: Não recalcular valores da planilha
  // Apenas permitir edição de campos de MEDIÇÃO (percentual de execução)
  const handleUpdateItem = (itemId: string, field: keyof ItemMedicao, value: any) => {
    setItens((prevItens) =>
      prevItens.map((item) => {
        if (item.id === itemId) {
          // PROIBIÇÃO: Não permitir edição de valores da planilha após importação
          if (planilhaImportada && (field === 'valorUnitario' || field === 'totalDoItem' || field === 'pesoPercentual' || field === 'quantidadeContratada')) {
            // Valores da planilha são bloqueados após importação
            return item
          }
          
          // Apenas atualizar o campo - o useEffect vai recalcular a medição
          return { ...item, [field]: value }
        }
        return item
      })
    )
  }

  const handleRemoveItem = (itemId: string) => {
    setItens((prevItens) => prevItens.filter((item) => item.id !== itemId))
  }

  // LEI 14.133/2021 - CONFORMIDADE LEGAL OBRIGATÓRIA
  // REGRA FUNDAMENTAL: O valor do contrato, BDI e preços unitários são definidos EXCLUSIVAMENTE
  // pelo instrumento contratual e NÃO PODEM ser recalculados pelo sistema.
  // 
  // ÚNICA OPERAÇÃO PERMITIDA:
  // Valor Medido = Quantidade Executada × Preço Unitário Contratual
  //
  // PROIBIÇÕES ABSOLUTAS:
  // - Calcular média de valores
  // - Criar base de cálculo automática
  // - Reaplicar BDI
  // - Gerar valor global a partir da medição
  const recalcularMedicao = (itensParaCalcular: ItemMedicao[]) => {
    // Aplica percentual de execução sobre os itens importados
    // PROIBIÇÃO LEGAL: Não recalcular totalDoItem, valorUnitario, pesoPercentual, BDI - vêm da planilha contratual
    const itensComMedicao = itensParaCalcular.map((item) => {
      let qtdExecutada = 0
      
      // ÚNICA OPERAÇÃO PERMITIDA: Aplicar percentual de execução
      if (formaCalculo === 'percentual') {
        // Modo percentual: qtdExecutada = qtdContratada * (percentual / 100)
        const percentual = Math.min(item.percentualAvancoFisico, 100)
        qtdExecutada = (item.quantidadeContratada * percentual) / 100
      } else {
        // Modo fixo: qtdExecutada = quantidade informada diretamente
        qtdExecutada = item.quantidadeExecutadaPeriodo
      }
      
      // LEI 14.133/2021 - CÁLCULO PERMITIDO:
      // Valor Medido = Quantidade Executada × Preço Unitário Contratual
      // IMPORTANTE: valorUnitario vem EXCLUSIVAMENTE da planilha contratual - NÃO RECALCULAR
      const valorMedido = qtdExecutada * item.valorUnitario
      
      // PROIBIÇÃO LEGAL: Não reaplicar BDI na medição
      // O BDI já está incluído no preço unitário contratual (se aplicável)
      // O valor medido é o valor final (sem reaplicação de BDI)
      const valorFinalMedido = valorMedido
      
      // Calcula percentual de avanço físico (apenas no modo fixo)
      const percentualCalculado = item.quantidadeContratada > 0 
        ? (qtdExecutada / item.quantidadeContratada) * 100 
        : 0
      
      // Saldo contratual (baseado no totalDoItem da planilha contratual)
      const totalItemPlanilha = item.totalDoItem || (item.quantidadeContratada * item.valorUnitario)
      const saldoContratual = totalItemPlanilha - valorMedido
      
      // Retorna item com medição aplicada, preservando valores contratuais
      return {
        ...item,
        // Campos CONTRATUAIS são PRESERVADOS (NÃO RECALCULADOS) - Lei 14.133/2021:
        // - totalDoItem: vem EXCLUSIVAMENTE da planilha contratual
        // - valorUnitario: vem EXCLUSIVAMENTE da planilha contratual
        // - pesoPercentual: vem EXCLUSIVAMENTE da planilha contratual (se existir)
        
        // Campos de MEDIÇÃO (calculados conforme Lei 14.133/2021):
        quantidadeAcumulada: qtdExecutada,
        valorExecutadoPeriodo: valorFinalMedido, // Valor medido = Qtd Executada × Preço Unitário Contratual
        valorAcumulado: valorFinalMedido, // Sem reaplicação de BDI (conforme Lei)
        saldoContratual,
        quantidadeExecutadaPeriodo: formaCalculo === 'percentual' ? qtdExecutada : item.quantidadeExecutadaPeriodo,
        percentualAvancoFisico: formaCalculo === 'fixo' ? percentualCalculado : Math.min(item.percentualAvancoFisico, 100),
      }
    })
    
    // Calcula totais da MEDIÇÃO (não do contrato)
    // LEI 14.133/2021: Apenas soma dos valores medidos
    const valorMedicaoTotal = itensComMedicao.reduce((sum, item) => sum + item.valorExecutadoPeriodo, 0)
    
    // ROO: soma dos totais dos itens da planilha contratual (apenas referência descritiva)
    // PROIBIÇÃO LEGAL: Este valor NÃO define o valor do contrato
    const roo = itensComMedicao.reduce((sum, item) => {
      return sum + (item.totalDoItem || (item.quantidadeContratada * item.valorUnitario))
    }, 0)
    
    // PROIBIÇÃO EXPLÍCITA - Lei 14.133/2021:
    // NUNCA calcular valor do contrato pela soma dos itens
    // O valor do contrato vem APENAS do cabeçalho (valorTotalComBDI do estado)
    // NUNCA reaplicar BDI
    // NUNCA gerar valor global a partir da medição
    
    return {
      itens: itensComMedicao,
      valorROO: roo, // Apenas referência descritiva, não define contrato
      valorMedicaoBase: valorMedicaoTotal, // Valor da medição (conforme Lei 14.133/2021)
      totalComDIB: valorMedicaoTotal, // Sem reaplicação de BDI (conforme Lei)
    }
  }
  
  // Cria uma chave estável baseada nos campos de ENTRADA do usuário (não calculados)
  // Dependendo do formaCalculo, o campo de entrada é diferente:
  // - percentual: percentualAvancoFisico é entrada
  // - fixo: quantidadeExecutadaPeriodo é entrada
  const itensKey = useMemo(() => {
    return itens.map(i => {
      // Campos sempre de entrada (usando valores numéricos para comparação)
      const camposEntrada = `${i.id}:${i.valorUnitario}:${i.quantidadeContratada}`
      
      // Campo de entrada varia conforme formaCalculo
      const campoVariavel = formaCalculo === 'percentual' 
        ? `p:${i.percentualAvancoFisico}` 
        : `q:${i.quantidadeExecutadaPeriodo}`
      
      return `${camposEntrada}:${campoVariavel}`
    }).join('|')
  }, [itens, formaCalculo])
  
  // LEI 14.133/2021 - useEffect para recalcular automaticamente quando itens ou formaCalculo mudarem
  // PROIBIÇÃO: Não depende de percentualDIB (BDI não pode ser reaplicado)
  useEffect(() => {
    if (itens.length === 0) {
      setValorROO(0)
      setValorMedicaoBase(0)
      setTotalComDIB(0)
      return
    }
    
    const resultado = recalcularMedicao(itens)
    
    // Atualiza itens com valores recalculados (apenas campos calculados)
    // IMPORTANTE: Preserva os campos de ENTRADA do usuário e atualiza apenas os campos CALCULADOS
    setItens(prevItens => {
      const novosItens = prevItens.map((item, idx) => {
        const itemCalculado = resultado.itens[idx]
        if (!itemCalculado) return item
        
        // Mantém os campos de ENTRADA do usuário (que podem ter sido digitados)
        // e atualiza apenas os campos CALCULADOS
        const itemAtualizado = {
          ...item,
          // Campos calculados (sempre atualizados pelo recálculo)
          quantidadeAcumulada: itemCalculado.quantidadeAcumulada,
          valorExecutadoPeriodo: itemCalculado.valorExecutadoPeriodo,
          valorAcumulado: itemCalculado.valorAcumulado,
          saldoContratual: itemCalculado.saldoContratual,
        }
        
        // Atualiza quantidadeExecutadaPeriodo e percentualAvancoFisico dependendo do modo
        // A função recalcularMedicao já preserva os campos de entrada, então podemos atualizar diretamente
        itemAtualizado.quantidadeExecutadaPeriodo = itemCalculado.quantidadeExecutadaPeriodo
        itemAtualizado.percentualAvancoFisico = itemCalculado.percentualAvancoFisico
        
        return itemAtualizado
      })
      
      return novosItens
    })
    
    // Atualiza totais (apenas valores calculados a partir dos itens)
    // IMPORTANTE: valorTotalComBDI do cabeçalho NÃO é recalculado - é obrigatório e fixo
    setValorROO(resultado.valorROO)
    setValorMedicaoBase(resultado.valorMedicaoBase)
    setTotalComDIB(resultado.totalComDIB)
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itensKey, formaCalculo, modoMedicao])
  
  // Handler para receber valores de BDI do cabeçalho
  const handleOrcamentoBDI = (orcamento: OrcamentoBDI) => {
    setValorContratadoSemBDI(orcamento.valorContratadoSemBDI)
    setPercentualBDI(orcamento.percentualBDI)
    setValorBDI(orcamento.valorBDI)
    setValorTotalComBDI(orcamento.valorTotalComBDI)
  }

  // Handler para importação de planilha
  // REGRA FUNDAMENTAL: A planilha importada é a FONTE ÚNICA DA VERDADE
  // O sistema NÃO recalcula valores - apenas reproduz os dados importados
  const handleImportPlanilha = (itensImportados: ItemMedicao[]) => {
    // IMPORTANTE: Os itens já vêm com todos os valores da planilha
    // totalDoItem, pesoPercentual, valorUnitario - todos vêm da planilha
    // Apenas zeramos campos de MEDIÇÃO (execução)
    const itensComMedicaoZerada = itensImportados.map((item) => ({
      ...item,
      // Campos de medição (zerados inicialmente - serão preenchidos na medição)
      quantidadeExecutadaPeriodo: 0,
      quantidadeAcumulada: 0,
      percentualAvancoFisico: 0,
      valorExecutadoPeriodo: 0,
      valorAcumulado: 0,
      saldoContratual: item.totalDoItem || (item.quantidadeContratada * item.valorUnitario),
      // Campos da planilha são preservados (NÃO RECALCULADOS):
      // - totalDoItem: vem da planilha
      // - pesoPercentual: vem da planilha (se existir)
      // - valorUnitario: vem da planilha
    }))
    
    setItens(itensComMedicaoZerada)
    setPlanilhaImportada(true)
    
    // Força o modo de cálculo para percentual após importação
    setFormaCalculo('percentual')
    
    // PROIBIÇÃO ABSOLUTA: Não recalcular valores do contrato
    // O useEffect NÃO deve recalcular valores da planilha
    
    saveAuditLog({
      id: `audit-${Date.now()}-${Math.random()}`,
      userId: currentProfile,
      userProfile: currentProfile as 'gestor' | 'fiscal',
      action: 'criacao',
      entityType: 'documento',
      entityId: `planilha-${Date.now()}`,
      entityName: 'Importação de Planilha',
      details: `${itensImportados.length} itens importados`,
      timestamp: new Date().toISOString(),
    })
  }

  // Handler que valida entrada numérica e converte string para número
  const handleUpdateItemCalculado = (itemId: string, field: keyof ItemMedicao, value: string | number) => {
    setItens((prevItens) =>
      prevItens.map((item) => {
        if (item.id === itemId) {
          // Se planilha foi importada, bloquear alteração de valores unitários e quantidade contratada
          if (planilhaImportada && (field === 'valorUnitario' || field === 'quantidadeContratada')) {
            return item // Não permite alteração
          }
          
          // Se o valor é string, valida e converte para número
          let valorNumerico: number
          if (typeof value === 'string') {
            // Valida entrada numérica
            if (!validarEntradaNumerica(value)) {
              return item // Rejeita entrada inválida
            }
            // Converte string para número
            valorNumerico = stringParaNumero(value)
          } else {
            valorNumerico = value
          }
          
          // Validações específicas por campo
          if (field === 'percentualAvancoFisico') {
            // Não permite % Executado maior que 100
            if (valorNumerico > 100) {
              alert('⚠️ O percentual executado não pode ser maior que 100%')
              return item
            }
            if (valorNumerico < 0) {
              alert('⚠️ O percentual executado não pode ser negativo')
              return item
            }
          }
          
          if (field === 'quantidadeContratada' && valorNumerico <= 0) {
            alert('⚠️ A quantidade contratada deve ser maior que zero')
            return item
          }
          
          if (field === 'valorUnitario' && valorNumerico < 0) {
            alert('⚠️ O valor unitário não pode ser negativo')
            return item
          }
          
          // Atualiza o campo com valor numérico
          return { ...item, [field]: valorNumerico }
        }
        return item
      })
    )
    // O useEffect vai detectar a mudança em itens e recalcular automaticamente
  }
  
  // Handlers para Documentos Obrigatórios
  const handleUploadDocumento = (tipo: keyof typeof documentosObrigatorios, file: File) => {
    const fileUrl = URL.createObjectURL(file)
    const agora = new Date().toISOString()
    
    setDocumentosObrigatorios((prev) => ({
      ...prev,
      [tipo]: {
        status: 'enviado',
        arquivoUrl: fileUrl,
        fileName: file.name,
        uploadedAt: agora,
        uploadedBy: currentProfile,
      },
    }))

    saveAuditLog({
      id: `audit-${Date.now()}-${Math.random()}`,
      userId: currentProfile,
      userProfile: currentProfile as 'gestor' | 'fiscal',
      action: 'criacao',
      entityType: 'documento',
      entityId: `doc-${tipo}-${Date.now()}`,
      entityName: `Documento ${tipo} - ${file.name}`,
      details: `Upload do documento obrigatório: ${tipo}`,
      timestamp: agora,
    })

    alert(`✅ Documento "${file.name}" enviado com sucesso!`)
  }

  const handleValidateDocumento = (tipo: keyof typeof documentosObrigatorios) => {
    const agora = new Date().toISOString()
    
    setDocumentosObrigatorios((prev) => ({
      ...prev,
      [tipo]: {
        ...prev[tipo],
        status: 'validado',
      },
    }))

    saveAuditLog({
      id: `audit-${Date.now()}-${Math.random()}`,
      userId: currentProfile,
      userProfile: currentProfile as 'gestor' | 'fiscal',
      action: 'validacao',
      entityType: 'documento',
      entityId: `doc-${tipo}`,
      entityName: `Documento ${tipo}`,
      details: `Validação do documento obrigatório: ${tipo}`,
      timestamp: agora,
    })

    alert(`✅ Documento validado com sucesso!`)
  }

  const handleRejectDocumento = (tipo: keyof typeof documentosObrigatorios, observacao: string) => {
    const agora = new Date().toISOString()
    
    setDocumentosObrigatorios((prev) => ({
      ...prev,
      [tipo]: {
        ...prev[tipo],
        status: 'rejeitado',
        observacao,
      },
    }))

    saveAuditLog({
      id: `audit-${Date.now()}-${Math.random()}`,
      userId: currentProfile,
      userProfile: currentProfile as 'gestor' | 'fiscal',
      action: 'edicao',
      entityType: 'documento',
      entityId: `doc-${tipo}`,
      entityName: `Documento ${tipo}`,
      details: `Rejeição do documento obrigatório: ${tipo}. Motivo: ${observacao}`,
      timestamp: agora,
    })

    alert(`⚠️ Documento rejeitado. Motivo registrado.`)
  }

  const handleViewDocumento = (tipo: keyof typeof documentosObrigatorios) => {
    const doc = documentosObrigatorios[tipo]
    if (doc.arquivoUrl) {
      window.open(doc.arquivoUrl, '_blank')
    }
  }

  // Verificar se todos os documentos obrigatórios estão validados
  const documentosValidados = Object.values(documentosObrigatorios).every(
    (doc) => doc.status === 'validado'
  )

  // LEI 14.133/2021 - Finalização com validação de conformidade legal
  const handleFinalizar = () => {
    // Validar planilha importada ou itens adicionados
    if (itens.length === 0) {
      alert('⚠️ É necessário importar uma planilha ou adicionar itens ao orçamento!')
      setActiveTab('orcamento')
      return
    }

    // LEI 14.133/2021 - Validar valores contratuais obrigatórios
    if (!valoresContratuaisDefinidos) {
      const mensagemErro = inconformidadeLegal
        ? `🚫 ERRO CRÍTICO DE INCONFORMIDADE LEGAL - Lei 14.133/2021\n\n${validacaoContratual.mensagem}\n\nO pagamento está BLOQUEADO até correção.\n\nValores contratuais devem vir EXCLUSIVAMENTE do instrumento contratual.`
        : `⚠️ Medição bloqueada: valores contratuais não definidos.\n\n${validacaoContratual.mensagem || 'Por favor, preencha os valores do cabeçalho do orçamento:\n• Valor Contratado sem BDI\n• Percentual de BDI ou Valor do BDI\n• Valor Total com BDI'}`
      alert(mensagemErro)
      setActiveTab('orcamento')
      return
    }
    
    // LEI 14.133/2021 - Validação adicional: verificar se valores foram recalculados
    if (inconformidadeLegal) {
      alert('🚫 ERRO CRÍTICO DE INCONFORMIDADE LEGAL\n\nO sistema detectou tentativa de recálculo de valores contratuais.\n\nConforme Lei 14.133/2021:\n• Valores contratuais devem vir EXCLUSIVAMENTE do instrumento contratual\n• Não é permitido recalcular BDI, preços unitários ou valor global\n• Não é permitido gerar valor global a partir da medição\n\nO pagamento está BLOQUEADO até correção.')
      setActiveTab('orcamento')
      return
    }

    // FISCALIZAÇÃO - Validar NCs críticas abertas
    if (typeof window !== 'undefined') {
      const ncsSalvas = localStorage.getItem('nao-conformidades')
      if (ncsSalvas) {
        const ncs = JSON.parse(ncsSalvas)
        const ncsCriticasAbertas = ncs.filter(
          (nc: any) => nc.obraId === id && nc.status !== 'encerrada' && (nc.tipo === 'seguranca' || nc.tipo === 'tecnica')
        )
        if (ncsCriticasAbertas.length > 0) {
          alert(
            `🚫 PAGAMENTO BLOQUEADO\n\nExistem ${ncsCriticasAbertas.length} Não Conformidade(s) crítica(s) aberta(s) para esta obra.\n\nConforme Lei 14.133/2021, o pagamento está bloqueado até correção das NCs.\n\nAcesse a aba "NC - Não Conformidade" para mais detalhes.`
          )
          return
        }
      }

      // FISCALIZAÇÃO - Validar checklists obrigatórios
      const checklistsSalvos = localStorage.getItem('checklists-fiscalizacao')
      if (checklistsSalvos) {
        const checklists = JSON.parse(checklistsSalvos)
        const hoje = new Date()
        const checklistsObrigatoriosVencidos = checklists.filter(
          (checklist: any) =>
            checklist.obraId === id &&
            !checklist.preenchido &&
            new Date(checklist.dataVencimento) < hoje &&
            checklist.tipo === 'mensal' // Checklists mensais são obrigatórios
        )
        if (checklistsObrigatoriosVencidos.length > 0) {
          alert(
            `🚫 PAGAMENTO BLOQUEADO\n\nExistem ${checklistsObrigatoriosVencidos.length} checklist(s) obrigatório(s) não preenchido(s) para esta obra.\n\nConforme Lei 14.133/2021, o encerramento de medição requer checklists obrigatórios preenchidos.\n\nAcesse a aba "Checklists" para mais detalhes.`
          )
          return
        }
      }
    }

    // Validar documentos obrigatórios
    if (!documentosValidados) {
      alert('⚠️ Todos os documentos obrigatórios devem estar validados!')
      setActiveTab('documentacoes')
      return
    }

    // Validar checklist
    const checklistCompleto = Object.values(checklist).every((v) => v === true)
    if (!checklistCompleto) {
      alert('⚠️ O Checklist Documental deve estar 100% concluído!')
      setActiveTab('checklist')
      return
    }

    // Validar assinaturas
    if (!assinaturas.gestor.data) {
      alert('⚠️ A assinatura do Gestor é obrigatória!')
      setActiveTab('assinaturas')
      return
    }

    // LEI 14.133/2021 - Valor medido = Quantidade Executada × Preço Unitário Contratual
    const valorBruto = itens.reduce((sum, item) => sum + item.valorExecutadoPeriodo, 0)
    const valorRetencoes = retencoes.reduce((sum, ret) => sum + ret.valor, 0)
    const valorLiquido = valorBruto - valorRetencoes

    const agora = new Date()
    const assinaturasCompletas = {
      gestor: {
        ...assinaturas.gestor,
        data: agora.toISOString().split('T')[0],
        hora: agora.toTimeString().split(' ')[0],
        hash: `hash-${Date.now()}-${Math.random()}`,
      },
      fiscal: assinaturas.fiscal.nome ? {
        ...assinaturas.fiscal,
        data: agora.toISOString().split('T')[0],
        hora: agora.toTimeString().split(' ')[0],
        hash: `hash-${Date.now()}-${Math.random()}`,
      } : undefined,
    }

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
      documentos: [
        ...documentos,
        {
          id: 'doc-boletim-medicao',
          tipo: 'boletim-medicao',
          obrigatorio: true,
          version: '1.0',
          status: documentosObrigatorios.boletimMedicao.status === 'validado' ? 'validado' : documentosObrigatorios.boletimMedicao.status === 'rejeitado' ? 'rejeitado' : documentosObrigatorios.boletimMedicao.status === 'enviado' ? 'enviado' : 'pendente',
          arquivoUrl: documentosObrigatorios.boletimMedicao.arquivoUrl,
          fileName: documentosObrigatorios.boletimMedicao.fileName,
          uploadedAt: documentosObrigatorios.boletimMedicao.uploadedAt,
          uploadedBy: documentosObrigatorios.boletimMedicao.uploadedBy,
          observacao: documentosObrigatorios.boletimMedicao.observacao,
        },
        {
          id: 'doc-atesto-fiscal',
          tipo: 'atesto-fiscal',
          obrigatorio: true,
          version: '1.0',
          status: documentosObrigatorios.atestoFiscal.status === 'validado' ? 'validado' : documentosObrigatorios.atestoFiscal.status === 'rejeitado' ? 'rejeitado' : documentosObrigatorios.atestoFiscal.status === 'enviado' ? 'enviado' : 'pendente',
          arquivoUrl: documentosObrigatorios.atestoFiscal.arquivoUrl,
          fileName: documentosObrigatorios.atestoFiscal.fileName,
          uploadedAt: documentosObrigatorios.atestoFiscal.uploadedAt,
          uploadedBy: documentosObrigatorios.atestoFiscal.uploadedBy,
          observacao: documentosObrigatorios.atestoFiscal.observacao,
        },
        {
          id: 'doc-relatorio-fotografico',
          tipo: 'relatorio-fotografico',
          obrigatorio: true,
          version: '1.0',
          status: documentosObrigatorios.relatorioFotografico.status === 'validado' ? 'validado' : documentosObrigatorios.relatorioFotografico.status === 'rejeitado' ? 'rejeitado' : documentosObrigatorios.relatorioFotografico.status === 'enviado' ? 'enviado' : 'pendente',
          arquivoUrl: documentosObrigatorios.relatorioFotografico.arquivoUrl,
          fileName: documentosObrigatorios.relatorioFotografico.fileName,
          uploadedAt: documentosObrigatorios.relatorioFotografico.uploadedAt,
          uploadedBy: documentosObrigatorios.relatorioFotografico.uploadedBy,
          observacao: documentosObrigatorios.relatorioFotografico.observacao,
        },
        {
          id: 'doc-relatorio-tecnico',
          tipo: 'relatorio-tecnico',
          obrigatorio: true,
          version: '1.0',
          status: documentosObrigatorios.relatorioTecnico.status === 'validado' ? 'validado' : documentosObrigatorios.relatorioTecnico.status === 'rejeitado' ? 'rejeitado' : documentosObrigatorios.relatorioTecnico.status === 'enviado' ? 'enviado' : 'pendente',
          arquivoUrl: documentosObrigatorios.relatorioTecnico.arquivoUrl,
          fileName: documentosObrigatorios.relatorioTecnico.fileName,
          uploadedAt: documentosObrigatorios.relatorioTecnico.uploadedAt,
          uploadedBy: documentosObrigatorios.relatorioTecnico.uploadedBy,
          observacao: documentosObrigatorios.relatorioTecnico.observacao,
        },
      ],
      status: 'aprovada',
      criadoPor: currentProfile,
      criadoEm: new Date().toISOString(),
      aprovadoPor: currentProfile,
      aprovadoEm: new Date().toISOString(),
      statusContrato,
      modoMedicao,
      checklist,
      parecerTecnico: parecerTecnico || undefined,
      parecerAdministrativo: parecerAdministrativo || undefined,
      assinaturas: assinaturasCompletas,
      orcamento: valoresContratuaisDefinidos ? {
        valorContratadoSemBDI,
        percentualBDI,
        valorBDI,
        valorTotalComBDI,
      } : undefined,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    saveMedicao(novaMedicao)
    alert('✅ Medição finalizada e salva com sucesso!')
    router.push(`/obras/${id}/ambiente/medicoes`)
  }

  // Handler para gerar PDF da Planilha Analítica/Sintética apenas
  const handleGerarPlanilhaPDF = () => {
    if (!obra) {
      alert('Erro: Obra não encontrada.')
      return
    }

    // Validar valores contratuais obrigatórios
    if (!valoresContratuaisDefinidos) {
      alert(`⚠️ Medição bloqueada: valores contratuais não definidos.\n\n${validacaoContratual.mensagem || 'Por favor, preencha os valores do cabeçalho do orçamento:\n• Valor Contratado sem BDI\n• Percentual de BDI ou Valor do BDI\n• Valor Total com BDI'}`)
      return
    }

    // Validar se há dados mínimos
    if (itens.length === 0) {
      alert('⚠️ É necessário ter pelo menos um item no boletim de medição para gerar o PDF.')
      return
    }

    // Obter número da medição (ou gerar um temporário)
    const numeroMedicao = getNextMedicaoNumber(id) || `MED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`

    // Preparar dados da medição para o PDF
    const dadosMedicao = {
      numero: numeroMedicao,
      tipo: tipo,
      competencia: competencia || new Date().toISOString().slice(0, 7),
      periodoInicio: periodoInicio || new Date().toISOString(),
      periodoFim: periodoFim || new Date().toISOString(),
      numeroContrato: numeroContrato || facts?.contract?.number || undefined,
      itens: itens,
      modoMedicao: modoMedicao,
      formaCalculo: formaCalculo,
      valorContratadoGlobal: valorTotalComBDI, // Usa valorTotalComBDI do cabeçalho
      valorROO: valorROO,
      valorMedicaoBase: valorMedicaoBase,
      percentualDIB: '0', // LEI 14.133/2021: Não reaplicar BDI
      totalComDIB: totalComDIB,
      orcamento: valoresContratuaisDefinidos ? {
        valorContratadoSemBDI,
        percentualBDI,
        valorBDI,
        valorTotalComBDI,
      } : undefined,
    }

    try {
      generatePlanilhaAnaliticaPDF({
        obra: {
          nome: obra.nome,
          unidade: obra.unidade,
          local: obra.local,
        },
        medicao: dadosMedicao,
      })

      // Registrar log de auditoria
      saveAuditLog({
        id: `audit-${Date.now()}-${Math.random()}`,
        userId: currentProfile,
        userProfile: currentProfile as 'gestor' | 'fiscal',
        action: 'visualizacao',
        entityType: 'medicao',
        entityId: numeroMedicao,
        entityName: `Geração de PDF - Planilha ${modoMedicao === 'analitico' ? 'Analítica' : 'Sintética'}`,
        details: `PDF da planilha gerado para medição ${numeroMedicao}`,
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Erro ao gerar PDF da planilha:', error)
      alert('❌ Erro ao gerar PDF da planilha. Verifique o console para mais detalhes.')
    }
  }

  // Handler para gerar PDF oficial da Folha de Medição e Pagamento
  // LEI 14.133/2021 - Validação de conformidade legal obrigatória
  const handleGerarPDF = () => {
    if (!obra) {
      alert('Erro: Obra não encontrada.')
      return
    }

    // Validar valores contratuais obrigatórios
    if (!valoresContratuaisDefinidos) {
      const mensagemErro = inconformidadeLegal
        ? `🚫 ERRO CRÍTICO DE INCONFORMIDADE LEGAL - Lei 14.133/2021\n\n${validacaoContratual.mensagem}\n\nO pagamento está BLOQUEADO até correção.\n\nValores contratuais devem vir EXCLUSIVAMENTE do instrumento contratual.`
        : `⚠️ Medição bloqueada: valores contratuais não definidos.\n\n${validacaoContratual.mensagem || 'Por favor, preencha os valores do cabeçalho do orçamento:\n• Valor Contratado sem BDI\n• Percentual de BDI ou Valor do BDI\n• Valor Total com BDI'}`
      alert(mensagemErro)
      return
    }

    // Validar se há dados mínimos
    if (itens.length === 0) {
      alert('⚠️ É necessário ter pelo menos um item no boletim de medição para gerar o PDF.')
      return
    }
    
    // LEI 14.133/2021 - Validação adicional: verificar se valores foram recalculados
    if (inconformidadeLegal) {
      alert('🚫 ERRO CRÍTICO DE INCONFORMIDADE LEGAL\n\nO sistema detectou tentativa de recálculo de valores contratuais.\n\nConforme Lei 14.133/2021:\n• Valores contratuais devem vir EXCLUSIVAMENTE do instrumento contratual\n• Não é permitido recalcular BDI, preços unitários ou valor global\n\nO pagamento está BLOQUEADO.')
      return
    }

    // Obter número da medição (ou gerar um temporário)
    const numeroMedicao = getNextMedicaoNumber(id) || `MED-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`

    // Converter string para número no percentualDIB
    const stringParaNumero = (valorString: string): number => {
      if (!valorString || valorString.trim() === '') return 0
      const normalizado = valorString.trim().replace(',', '.')
      const numero = parseFloat(normalizado)
      return isNaN(numero) ? 0 : numero
    }

    // Preparar dados da medição para o PDF
    const dadosMedicao = {
      numero: numeroMedicao,
      tipo: tipo,
      competencia: competencia || new Date().toISOString().slice(0, 7),
      periodoInicio: periodoInicio || new Date().toISOString(),
      periodoFim: periodoFim || new Date().toISOString(),
      numeroContrato: numeroContrato || facts?.contract?.number || '',
      numeroProcesso: numeroProcesso || '',
      itens: itens,
      modoMedicao: modoMedicao,
      formaCalculo: formaCalculo,
      valorContratadoGlobal: valorTotalComBDI, // Usa valorTotalComBDI do cabeçalho
      valorROO: valorROO,
      valorMedicaoBase: valorMedicaoBase,
      percentualDIB: '0', // LEI 14.133/2021: Não reaplicar BDI
      totalComDIB: totalComDIB,
      retencoes: retencoes,
      orcamento: valoresContratuaisDefinidos ? {
        valorContratadoSemBDI,
        percentualBDI,
        valorBDI,
        valorTotalComBDI,
      } : undefined,
      valorBruto: valorBruto,
      valorLiquido: valorLiquido,
      checklist: checklist,
      parecerTecnico: parecerTecnico || '',
      parecerAdministrativo: parecerAdministrativo || '',
      assinaturas: assinaturas,
      observacoesTecnicasFiscal: observacoesTecnicasFiscal || undefined,
    }

    try {
      generateFolhaMedicaoPDF({
        obra,
        facts,
        medicao: dadosMedicao,
      })

      // Registrar log de auditoria
      saveAuditLog({
        id: `audit-${Date.now()}-${Math.random()}`,
        userId: currentProfile,
        userProfile: currentProfile as 'gestor' | 'fiscal',
        action: 'visualizacao',
        entityType: 'medicao',
        entityId: numeroMedicao,
        entityName: 'Geração de PDF - Folha de Medição e Pagamento',
        details: `PDF gerado para medição ${numeroMedicao}`,
        timestamp: new Date().toISOString(),
      })
    } catch (error) {
      console.error('Erro ao gerar PDF:', error)
      alert('❌ Erro ao gerar PDF. Verifique o console para mais detalhes.')
    }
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
  const checklistCompleto = Object.values(checklist).every((v) => v === true)

  // REGRA FUNDAMENTAL: Tela não calcula, infere ou reutiliza valores financeiros
  // Todos os dados devem vir exclusivamente da planilha importada
  
  // Conteúdo do Boletim de Medição
  const boletimMedicaoContent = (
    <>
      <div key="medicao-content">
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
          📊 Boletim de Medição
        </h2>
        
        {/* AVISO OBRIGATÓRIO: Aguardando importação */}
        {!planilhaImportada && (
          <div
            style={{
              padding: '32px',
              backgroundColor: '#78350f',
              border: '2px solid #f59e0b',
              borderRadius: '8px',
              marginBottom: '24px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#fcd34d', fontSize: '16px', fontWeight: 'bold', marginBottom: '12px' }}>
              ⚠️ Boletim de medição será liberado somente após importação da planilha oficial.
            </p>
            <p style={{ color: '#fcd34d', fontSize: '14px', margin: 0, lineHeight: '1.6' }}>
              Nenhum valor financeiro será calculado ou inferido pelo sistema.
              <br />
              Todos os dados devem vir exclusivamente da planilha importada.
              <br />
              <br />
              <strong style={{ fontSize: '12px', fontStyle: 'italic' }}>
                "Nenhum valor nasce no sistema. Nenhum cálculo é inventado. Tudo vem do contrato. Tudo é rastreável. Tudo é auditável."
              </strong>
            </p>
          </div>
        )}
      
      {/* MODO DE MEDIÇÃO (OBRIGATÓRIO) */}
      <div
        style={{
          padding: '20px',
          backgroundColor: '#020617',
          border: '2px solid #3b82f6',
          borderRadius: '8px',
          marginBottom: '24px',
        }}
      >
        <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '12px', color: '#3b82f6' }}>
          MODO DE MEDIÇÃO (OBRIGATÓRIO)
        </h3>
        <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
          Selecione a base de cálculo. O sistema importa e o orçamento de dados.
        </p>
        
        {/* Seletor de Tipo */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '12px' }}>
            Modo de Medição *
          </label>
          <div style={{ display: 'flex', gap: '16px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: modoMedicao === 'sintetico' ? '#1e293b' : '#0f172a',
                border: `2px solid ${modoMedicao === 'sintetico' ? '#3b82f6' : '#334155'}`,
                borderRadius: '6px',
                cursor: 'pointer',
              }}
            >
              <input
                type="radio"
                value="sintetico"
                checked={modoMedicao === 'sintetico'}
                onChange={(e) => setModoMedicao(e.target.value as 'sintetico')}
                style={{ cursor: 'pointer' }}
              />
              <span>Orçamento Sintético Resumido</span>
            </label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: modoMedicao === 'analitico' ? '#1e3a5f' : '#0f172a',
                border: `2px solid ${modoMedicao === 'analitico' ? '#3b82f6' : '#334155'}`,
                borderRadius: '6px',
                cursor: podeCriarMedicao ? 'pointer' : 'not-allowed',
                opacity: podeCriarMedicao ? 1 : 0.5,
              }}
            >
              <input
                type="radio"
                value="analitico"
                checked={modoMedicao === 'analitico'}
                onChange={(e) => setModoMedicao(e.target.value as 'analitico')}
                disabled={!podeCriarMedicao}
                style={{ cursor: podeCriarMedicao ? 'pointer' : 'not-allowed' }}
              />
              <span>Orçamento Analítico (ROO)</span>
            </label>
          </div>

          {/* Cabeçalho do Orçamento - Valores Contratuais (Obrigatórios) */}
          <div
            style={{
              padding: '20px',
              backgroundColor: valoresContratuaisDefinidos ? '#0f172a' : '#78350f',
              border: `2px solid ${valoresContratuaisDefinidos ? '#334155' : '#f59e0b'}`,
              borderRadius: '8px',
              marginBottom: '20px',
            }}
          >
            <h3 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '16px', color: valoresContratuaisDefinidos ? '#ffffff' : '#fcd34d' }}>
              💰 Cabeçalho do Orçamento - Valores Contratuais (Obrigatório)
            </h3>
            {!valoresContratuaisDefinidos && (
              <div style={{ padding: '12px', backgroundColor: '#78350f', borderRadius: '6px', marginBottom: '16px' }}>
                <p style={{ color: '#fcd34d', fontSize: '12px', margin: 0, fontWeight: 'bold' }}>
                  ⚠️ Medição bloqueada: valores contratuais não definidos.
                </p>
                {validacaoContratual.mensagem && (
                  <p style={{ color: '#fcd34d', fontSize: '11px', margin: '4px 0 0 0' }}>
                    {validacaoContratual.mensagem}
                  </p>
                )}
                <p style={{ color: '#fcd34d', fontSize: '11px', margin: '4px 0 0 0' }}>
                  Preencha os valores abaixo para continuar.
                </p>
              </div>
            )}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '16px',
              }}
            >
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                  Valor Contratado sem BDI *
                </label>
                <input
                  type="text"
                  value={valorContratadoSemBDI > 0 ? formatCurrency(valorContratadoSemBDI).replace('R$', '').trim() : ''}
                  onChange={(e) => {
                    if (planilhaImportada) {
                      // Após importação, valores vêm da planilha - não permitir edição manual
                      return
                    }
                    const valor = e.target.value.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
                    const num = parseFloat(valor) || 0
                    setValorContratadoSemBDI(num)
                    if (percentualBDI > 0) {
                      calcularBDI(num, percentualBDI)
                    } else if (valorTotalComBDI > 0) {
                      calcularBDIAPartirDoTotal(num, valorTotalComBDI)
                    }
                  }}
                  disabled={planilhaImportada}
                  placeholder={planilhaImportada ? "Valor da planilha" : "0,00"}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                    border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                    borderRadius: '6px',
                    color: planilhaImportada ? '#64748b' : '#ffffff',
                    fontSize: '14px',
                    cursor: planilhaImportada ? 'not-allowed' : 'text',
                  }}
                  title={planilhaImportada ? 'Valor bloqueado - vem da planilha importada' : ''}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                  Percentual de BDI (%)
                </label>
                <input
                  type="text"
                  value={percentualBDI > 0 ? percentualBDI.toFixed(2).replace('.', ',') : ''}
                  onChange={(e) => {
                    if (planilhaImportada) {
                      return
                    }
                    const valor = e.target.value.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
                    const num = parseFloat(valor) || 0
                    setPercentualBDI(num)
                    if (valorContratadoSemBDI > 0) {
                      calcularBDI(valorContratadoSemBDI, num)
                    }
                  }}
                  disabled={planilhaImportada}
                  placeholder={planilhaImportada ? "Valor da planilha" : "0,00"}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                    border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                    borderRadius: '6px',
                    color: planilhaImportada ? '#64748b' : '#ffffff',
                    fontSize: '14px',
                    cursor: planilhaImportada ? 'not-allowed' : 'text',
                  }}
                  title={planilhaImportada ? 'Valor bloqueado - vem da planilha importada' : ''}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                  Valor do BDI
                </label>
                <input
                  type="text"
                  value={valorBDI > 0 ? formatCurrency(valorBDI).replace('R$', '').trim() : ''}
                  onChange={(e) => {
                    if (planilhaImportada) {
                      return
                    }
                    const valor = e.target.value.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
                    const num = parseFloat(valor) || 0
                    setValorBDI(num)
                    if (valorContratadoSemBDI > 0) {
                      const percentual = (num / valorContratadoSemBDI) * 100
                      setPercentualBDI(percentual)
                      setValorTotalComBDI(valorContratadoSemBDI + num)
                    }
                  }}
                  disabled={planilhaImportada}
                  placeholder={planilhaImportada ? "Valor da planilha" : "0,00"}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                    border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                    borderRadius: '6px',
                    color: planilhaImportada ? '#64748b' : '#ffffff',
                    fontSize: '14px',
                    cursor: planilhaImportada ? 'not-allowed' : 'text',
                  }}
                  title={planilhaImportada ? 'Valor bloqueado - vem da planilha importada' : ''}
                />
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '6px' }}>
                  Valor Total com BDI *
                </label>
                <input
                  type="text"
                  value={valorTotalComBDI > 0 ? formatCurrency(valorTotalComBDI).replace('R$', '').trim() : ''}
                  onChange={(e) => {
                    if (planilhaImportada) {
                      return
                    }
                    const valor = e.target.value.replace(/[^\d,.-]/g, '').replace(/\./g, '').replace(',', '.')
                    const num = parseFloat(valor) || 0
                    setValorTotalComBDI(num)
                    if (valorContratadoSemBDI > 0) {
                      calcularBDIAPartirDoTotal(valorContratadoSemBDI, num)
                    }
                  }}
                  disabled={planilhaImportada}
                  placeholder={planilhaImportada ? "Valor da planilha" : "0,00"}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: planilhaImportada ? '#1e293b' : '#020617',
                    border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                    borderRadius: '6px',
                    color: planilhaImportada ? '#64748b' : '#ffffff',
                    fontSize: '14px',
                    fontWeight: 'bold',
                    cursor: planilhaImportada ? 'not-allowed' : 'text',
                  }}
                  title={planilhaImportada ? 'Valor bloqueado - vem da planilha importada' : ''}
                />
              </div>
            </div>
          </div>

          {/* LEI 14.133/2021 - Valores da Medição */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '20px',
            }}
          >
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                ROO (Referência - Não define contrato)
              </label>
              <div style={{ color: '#64748b', fontSize: '14px', fontStyle: 'italic' }}>
                {formatCurrency(valorROO)}
              </div>
              <p style={{ color: '#64748b', fontSize: '9px', margin: '4px 0 0 0' }}>
                Apenas referência descritiva
              </p>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                Valor Medido (Lei 14.133/2021)
              </label>
              <div style={{ color: '#22c55e', fontSize: '16px', fontWeight: 'bold' }}>
                {formatCurrency(valorMedicaoBase)}
              </div>
              <p style={{ color: '#64748b', fontSize: '9px', margin: '4px 0 0 0' }}>
                Qtd Executada × Preço Unitário Contratual
              </p>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '11px', marginBottom: '4px' }}>
                Valor Total do Contrato
              </label>
              <div style={{ color: '#3b82f6', fontSize: '16px', fontWeight: 'bold' }}>
                {formatCurrency(valorTotalComBDI)}
              </div>
              <p style={{ color: '#64748b', fontSize: '9px', margin: '4px 0 0 0' }}>
                Do instrumento contratual (não recalculado)
              </p>
            </div>
          </div>

          {/* LEI 14.133/2021 - INFORMAÇÃO SOBRE BDI */}
          {/* PROIBIÇÃO ABSOLUTA: Não reaplicar BDI - valores já vêm do instrumento contratual */}
          <div
            style={{
              padding: '16px',
              backgroundColor: '#0f172a',
              border: '2px solid #dc2626',
              borderRadius: '6px',
            }}
          >
            <label style={{ display: 'block', color: '#fca5a5', fontSize: '12px', marginBottom: '8px', fontWeight: 'bold' }}>
              ⚠️ LEI 14.133/2021 - BDI NÃO PODE SER REAPLICADO
            </label>
            <p style={{ color: '#fca5a5', fontSize: '11px', marginBottom: '8px', lineHeight: '1.5' }}>
              <strong>PROIBIÇÃO LEGAL:</strong> O BDI já está incluído nos valores contratuais da planilha importada.
            </p>
            <p style={{ color: '#94a3b8', fontSize: '10px', margin: 0, fontStyle: 'italic' }}>
              O sistema calcula apenas: <strong>Valor Medido = Quantidade Executada × Preço Unitário Contratual</strong>
              <br />
              Qualquer tentativa de reaplicar BDI resultará em bloqueio do pagamento.
            </p>
          </div>
          </div>
        </div>

        {/* Seletor de Forma de Cálculo */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '12px' }}>
            Forma de Cálculo *
          </label>
          <div style={{ display: 'flex', gap: '16px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: formaCalculo === 'percentual' ? '#1e293b' : '#0f172a',
                border: `2px solid ${formaCalculo === 'percentual' ? '#3b82f6' : '#334155'}`,
                borderRadius: '6px',
                cursor: podeCriarMedicao ? 'pointer' : 'not-allowed',
                opacity: podeCriarMedicao ? 1 : 0.5,
              }}
            >
              <input
                type="radio"
                value="percentual"
                checked={formaCalculo === 'percentual'}
                onChange={(e) => setFormaCalculo(e.target.value as 'percentual')}
                disabled={!podeCriarMedicao}
                style={{ cursor: podeCriarMedicao ? 'pointer' : 'not-allowed' }}
              />
              <span>Cálculo por Percentual (%)</span>
            </label>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 16px',
                backgroundColor: formaCalculo === 'fixo' ? '#1e293b' : '#0f172a',
                border: `2px solid ${formaCalculo === 'fixo' ? '#3b82f6' : '#334155'}`,
                borderRadius: '6px',
                cursor: podeCriarMedicao ? 'pointer' : 'not-allowed',
                opacity: podeCriarMedicao ? 1 : 0.5,
              }}
            >
              <input
                type="radio"
                value="fixo"
                checked={formaCalculo === 'fixo'}
                onChange={(e) => setFormaCalculo(e.target.value as 'fixo')}
                disabled={!podeCriarMedicao}
                style={{ cursor: podeCriarMedicao ? 'pointer' : 'not-allowed' }}
              />
              <span>Cálculo por Valor Fixo (Quantidade)</span>
            </label>
          </div>
          <p style={{ color: '#64748b', fontSize: '11px', marginTop: '8px' }}>
            {formaCalculo === 'percentual'
              ? 'Você informará o percentual executado e o sistema calculará automaticamente a quantidade e o valor.'
              : 'Você informará a quantidade executada e o sistema calculará automaticamente o percentual e o valor.'}
          </p>
        </div>

      {/* Botão Adicionar Item - BLOQUEADO até importação */}
      {/* REGRA: Itens só podem vir da planilha importada */}
      <div style={{ marginBottom: '20px' }}>
        <button
          onClick={handleAddItem}
          disabled={!podeCriarMedicao || !planilhaImportada}
          style={{
            padding: '10px 20px',
            backgroundColor: '#22c55e',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: podeCriarMedicao && planilhaImportada ? 'pointer' : 'not-allowed',
            opacity: podeCriarMedicao && planilhaImportada ? 1 : 0.5,
          }}
        >
          ➕ Adicionar Item {!planilhaImportada && '(Bloqueado - Importe a planilha primeiro)'}
        </button>
        {!planilhaImportada && (
          <p style={{ color: '#f59e0b', fontSize: '11px', marginTop: '4px' }}>
            ⚠️ Itens devem vir exclusivamente da planilha importada.
          </p>
        )}
      </div>

      {/* Tabela de Itens */}
      {!planilhaImportada ? (
        <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
          <p style={{ fontSize: '14px', marginBottom: '8px' }}>Aguardando importação da planilha</p>
          <p style={{ fontSize: '12px', fontStyle: 'italic' }}>—</p>
        </div>
      ) : itens.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
          Nenhum item encontrado na planilha importada.
        </div>
      ) : (
        <div style={{ overflowX: 'auto', marginBottom: '20px' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '12px',
            }}
          >
            <thead>
              <tr style={{ backgroundColor: '#0f172a', borderBottom: '2px solid #1e293b' }}>
                {modoMedicao === 'analitico' && (
                  <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Código</th>
                )}
                <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Descrição</th>
                <th style={{ padding: '8px', textAlign: 'left', color: '#94a3b8' }}>Unidade</th>
                {modoMedicao === 'analitico' && (
                  <>
                    <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Qtd. Contratada</th>
                    <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Qtd. Acumulada</th>
                  </>
                )}
                <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>
                  {formaCalculo === 'percentual' ? '% Executado' : 'Qtd. Executada'}
                </th>
                <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Valor Unit.</th>
                {modoMedicao === 'analitico' && (
                  <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Valor Acumulado</th>
                )}
                <th style={{ padding: '8px', textAlign: 'right', color: '#94a3b8' }}>Valor Total</th>
                <th style={{ padding: '8px', textAlign: 'center', color: '#94a3b8' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, index) => (
                <tr key={item.id} style={{ borderBottom: '1px solid #1e293b' }}>
                  {modoMedicao === 'analitico' && (
                    <td style={{ padding: '8px' }}>
                      <input
                        type="text"
                        value={item.codigoServico}
                        onChange={(e) => handleUpdateItem(item.id, 'codigoServico', e.target.value)}
                        placeholder="Ex: SINAPI 12345"
                        disabled={!podeCriarMedicao}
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
                  )}
                  <td style={{ padding: '8px' }}>
                    <input
                      type="text"
                      value={item.descricao}
                      onChange={(e) => handleUpdateItem(item.id, 'descricao', e.target.value)}
                      placeholder="Descrição do serviço"
                      disabled={!podeCriarMedicao}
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
                      disabled={!podeCriarMedicao}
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
                  {modoMedicao === 'analitico' && (
                    <>
                      <td style={{ padding: '8px', textAlign: 'right' }}>
                        <input
                          type="text"
                          value={item.quantidadeContratada === 0 ? '' : item.quantidadeContratada.toString().replace('.', ',')}
                          onChange={(e) => {
                            const valor = e.target.value
                            if (validarEntradaNumerica(valor)) {
                              handleUpdateItemCalculado(item.id, 'quantidadeContratada', valor)
                            }
                          }}
                          disabled={!podeCriarMedicao || planilhaImportada}
                          placeholder=""
                          style={{
                            width: '100px',
                            padding: '6px',
                            backgroundColor: planilhaImportada ? '#1e293b' : '#0f172a',
                            border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                            borderRadius: '4px',
                            color: planilhaImportada ? '#64748b' : '#ffffff',
                            fontSize: '12px',
                            cursor: planilhaImportada ? 'not-allowed' : 'text',
                          }}
                          title={planilhaImportada ? 'Quantidade contratada bloqueada após importação' : ''}
                        />
                      </td>
                      <td style={{ padding: '8px', textAlign: 'right', color: '#22c55e', fontWeight: 'bold' }}>
                        {item.quantidadeAcumulada.toFixed(2)}
                      </td>
                    </>
                  )}
                  {formaCalculo === 'percentual' ? (
                    <td style={{ padding: '8px', textAlign: 'right' }}>
                      <input
                        type="text"
                        value={item.percentualAvancoFisico === 0 ? '' : item.percentualAvancoFisico.toString().replace('.', ',')}
                        onChange={(e) => {
                          const valor = e.target.value
                          if (validarEntradaNumerica(valor)) {
                            handleUpdateItemCalculado(item.id, 'percentualAvancoFisico', valor)
                          }
                        }}
                        disabled={!podeCriarMedicao}
                        placeholder="%"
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
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                        Qtd: {item.quantidadeExecutadaPeriodo.toFixed(2)}
                      </div>
                    </td>
                  ) : (
                    <td style={{ padding: '8px', textAlign: 'right' }}>
                      <input
                        type="text"
                        value={item.quantidadeExecutadaPeriodo === 0 ? '' : item.quantidadeExecutadaPeriodo.toString().replace('.', ',')}
                        onChange={(e) => {
                          const valor = e.target.value
                          if (validarEntradaNumerica(valor)) {
                            handleUpdateItemCalculado(item.id, 'quantidadeExecutadaPeriodo', valor)
                          }
                        }}
                        disabled={!podeCriarMedicao}
                        placeholder=""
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
                      <div style={{ fontSize: '10px', color: '#64748b', marginTop: '2px' }}>
                        {item.quantidadeContratada > 0 ? `${item.percentualAvancoFisico.toFixed(2)}%` : '0%'}
                      </div>
                    </td>
                  )}
                  <td style={{ padding: '8px', textAlign: 'right' }}>
                    <input
                      type="text"
                      value={item.valorUnitario === 0 ? '' : item.valorUnitario.toString().replace('.', ',')}
                      onChange={(e) => {
                        const valor = e.target.value
                        if (validarEntradaNumerica(valor)) {
                          handleUpdateItemCalculado(item.id, 'valorUnitario', valor)
                        }
                      }}
                      disabled={!podeCriarMedicao || planilhaImportada}
                      placeholder=""
                      style={{
                        width: '120px',
                        padding: '6px',
                        backgroundColor: planilhaImportada ? '#1e293b' : '#0f172a',
                        border: `1px solid ${planilhaImportada ? '#475569' : '#334155'}`,
                        borderRadius: '4px',
                        color: planilhaImportada ? '#64748b' : '#ffffff',
                        fontSize: '12px',
                        cursor: planilhaImportada ? 'not-allowed' : 'text',
                      }}
                      title={planilhaImportada ? 'Valor unitário bloqueado após importação' : ''}
                    />
                  </td>
                  {modoMedicao === 'analitico' && (
                    <td style={{ padding: '8px', textAlign: 'right', color: '#22c55e', fontWeight: 'bold' }}>
                      {formatCurrency(item.valorAcumulado)}
                    </td>
                  )}
                  <td style={{ padding: '8px', textAlign: 'right', color: '#22c55e', fontWeight: 'bold' }}>
                    {formatCurrency(item.valorExecutadoPeriodo)}
                  </td>
                  <td style={{ padding: '8px', textAlign: 'center' }}>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      disabled={!podeCriarMedicao}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#dc2626',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '4px',
                        fontSize: '12px',
                        cursor: podeCriarMedicao ? 'pointer' : 'not-allowed',
                        opacity: podeCriarMedicao ? 1 : 0.5,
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

      {/* Botão Gerar PDF */}
      <div style={{ marginTop: '20px' }}>
        <button
          onClick={handleGerarPlanilhaPDF}
          disabled={itens.length === 0 || !podeCriarMedicao || !valoresContratuaisDefinidos}
          style={{
            padding: '12px 24px',
            backgroundColor: itens.length > 0 && podeCriarMedicao && valoresContratuaisDefinidos ? '#3b82f6' : '#64748b',
            color: '#ffffff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '14px',
            fontWeight: 'bold',
            cursor: itens.length > 0 && podeCriarMedicao ? 'pointer' : 'not-allowed',
            opacity: itens.length > 0 && podeCriarMedicao ? 1 : 0.5,
          }}
        >
          📄 Gerar Planilha {modoMedicao === 'sintetico' ? 'Sintética' : 'Analítica'} em PDF
        </button>
      </div>
      </div>

      {/* Componente de Importação */}
      <PlanilhaImport
        onImport={handleImportPlanilha}
        onOrcamentoBDI={handleOrcamentoBDI}
        modoMedicao={modoMedicao}
      />
    </>
  )

  // Definir as abas
  const tabs = [
    {
      id: 'visao-geral',
      label: 'Visão Geral',
      icon: '📊',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            1️⃣ Visão Geral das Medições
          </h2>
          <div
            style={{
              padding: '16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
              marginBottom: '16px',
            }}
          >
            <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>Número da Medição</div>
            <div style={{ color: '#ffffff', fontSize: '18px', fontWeight: 'bold' }}>
              #{getNextMedicaoNumber(id)}
            </div>
          </div>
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
                border: '1px solid #334155',
                borderRadius: '6px',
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
                border: '1px solid #334155',
                borderRadius: '6px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Valor Líquido</div>
              <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                {formatCurrency(valorLiquido)}
              </div>
            </div>
            <div
              style={{
                padding: '16px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Status do Contrato</div>
              <div
                style={{
                  color: statusContrato === 'vigente' ? '#22c55e' : '#dc2626',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}
              >
                {statusContrato === 'vigente' ? '✓ Vigente' : statusContrato === 'suspenso' ? '⏸ Suspenso' : '✗ Encerrado'}
              </div>
            </div>
            <div
              style={{
                padding: '16px',
                backgroundColor: '#1e293b',
                border: '1px solid #334155',
                borderRadius: '6px',
              }}
            >
              <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>Checklist</div>
              <div
                style={{
                  color: checklistCompleto ? '#22c55e' : '#f59e0b',
                  fontSize: '14px',
                  fontWeight: 'bold',
                }}
              >
                {checklistCompleto ? '✓ Completo' : '⚠️ Incompleto'}
              </div>
            </div>
          </div>
          {!podeCriarMedicao && (
            <div
              style={{
                marginTop: '20px',
                padding: '16px',
                backgroundColor: '#7f1d1d',
                border: '1px solid #dc2626',
                borderRadius: '6px',
                color: '#fca5a5',
              }}
            >
              ⚠️ <strong>Atenção:</strong> O contrato está {statusContrato === 'suspenso' ? 'suspenso' : 'encerrado'}. Não é possível criar nova medição.
            </div>
          )}
        </div>
      ),
    },
    {
      id: 'dados',
      label: 'Dados da Medição',
      icon: '📋',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            2️⃣ Dados da Medição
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
                disabled={!podeCriarMedicao}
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
                disabled={!podeCriarMedicao}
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
                disabled={!podeCriarMedicao}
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
                disabled={!podeCriarMedicao}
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
                disabled={!podeCriarMedicao}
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
                Status do Contrato *
              </label>
              <select
                value={statusContrato}
                onChange={(e) => setStatusContrato(e.target.value as StatusContrato)}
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
                <option value="vigente">Vigente</option>
                <option value="suspenso">Suspenso</option>
                <option value="encerrado">Encerrado</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Nº do Processo
              </label>
              <input
                type="text"
                value={numeroProcesso}
                onChange={(e) => setNumeroProcesso(e.target.value)}
                disabled={!podeCriarMedicao}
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
      ),
    },
    {
      id: 'medicao',
      label: 'Boletim de Medição',
      icon: '📊',
      content: boletimMedicaoContent,
    },
    {
      id: 'documentacoes',
      label: 'Documentações',
      icon: '📎',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            📎 Documentações Obrigatórias da Medição
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
            Esta aba recebe, organiza, valida e consolida a documentação entregue pelo fiscal da obra ao gestor,
            servindo como lastro documental obrigatório para a medição, liquidação da despesa e pagamento.
            <br />
            <strong style={{ color: '#f59e0b' }}>
              ⚠️ Todos os documentos obrigatórios devem estar validados para finalizar a medição.
            </strong>
          </p>

          {/* Resumo de Status */}
          <div
            style={{
              padding: '16px',
              backgroundColor: documentosValidados ? '#1e3a2f' : '#78350f',
              border: `1px solid ${documentosValidados ? '#22c55e' : '#f59e0b'}`,
              borderRadius: '6px',
              marginBottom: '24px',
            }}
          >
            <div style={{ color: documentosValidados ? '#22c55e' : '#fcd34d', fontSize: '14px', fontWeight: 'bold' }}>
              {documentosValidados
                ? '✓ Todos os documentos obrigatórios estão validados'
                : `⚠️ ${Object.values(documentosObrigatorios).filter((d) => d.status !== 'validado').length} documento(s) pendente(s) de validação`}
            </div>
          </div>

          {/* Cards de Documentos */}
          <DocumentCard
            id="boletim-medicao"
            titulo="Boletim de Medição"
            descricao="Documento que apresenta a medição física e financeira dos serviços executados no período."
            obrigatorio={true}
            status={documentosObrigatorios.boletimMedicao.status}
            arquivoUrl={documentosObrigatorios.boletimMedicao.arquivoUrl}
            fileName={documentosObrigatorios.boletimMedicao.fileName}
            uploadedAt={documentosObrigatorios.boletimMedicao.uploadedAt}
            uploadedBy={documentosObrigatorios.boletimMedicao.uploadedBy}
            observacao={documentosObrigatorios.boletimMedicao.observacao}
            onUpload={(file) => handleUploadDocumento('boletimMedicao', file)}
            onValidate={() => handleValidateDocumento('boletimMedicao')}
            onReject={(obs) => handleRejectDocumento('boletimMedicao', obs)}
            onView={() => handleViewDocumento('boletimMedicao')}
            canEdit={podeCriarMedicao}
          />

          <DocumentCard
            id="atesto-fiscal"
            titulo="Atesto do Fiscal"
            descricao="Documento em que o fiscal atesta a execução dos serviços conforme o projeto e as especificações técnicas."
            obrigatorio={true}
            status={documentosObrigatorios.atestoFiscal.status}
            arquivoUrl={documentosObrigatorios.atestoFiscal.arquivoUrl}
            fileName={documentosObrigatorios.atestoFiscal.fileName}
            uploadedAt={documentosObrigatorios.atestoFiscal.uploadedAt}
            uploadedBy={documentosObrigatorios.atestoFiscal.uploadedBy}
            observacao={documentosObrigatorios.atestoFiscal.observacao}
            onUpload={(file) => handleUploadDocumento('atestoFiscal', file)}
            onValidate={() => handleValidateDocumento('atestoFiscal')}
            onReject={(obs) => handleRejectDocumento('atestoFiscal', obs)}
            onView={() => handleViewDocumento('atestoFiscal')}
            canEdit={podeCriarMedicao}
          />

          <DocumentCard
            id="relatorio-fotografico"
            titulo="Relatório Fotográfico"
            descricao="Registro fotográfico da execução dos serviços no período, demonstrando o avanço físico da obra."
            obrigatorio={true}
            status={documentosObrigatorios.relatorioFotografico.status}
            arquivoUrl={documentosObrigatorios.relatorioFotografico.arquivoUrl}
            fileName={documentosObrigatorios.relatorioFotografico.fileName}
            uploadedAt={documentosObrigatorios.relatorioFotografico.uploadedAt}
            uploadedBy={documentosObrigatorios.relatorioFotografico.uploadedBy}
            observacao={documentosObrigatorios.relatorioFotografico.observacao}
            onUpload={(file) => handleUploadDocumento('relatorioFotografico', file)}
            onValidate={() => handleValidateDocumento('relatorioFotografico')}
            onReject={(obs) => handleRejectDocumento('relatorioFotografico', obs)}
            onView={() => handleViewDocumento('relatorioFotografico')}
            canEdit={podeCriarMedicao}
          />

          <DocumentCard
            id="relatorio-tecnico"
            titulo="Relatório Técnico"
            descricao="Relatório técnico detalhado da execução, incluindo observações, ocorrências e conformidade técnica."
            obrigatorio={true}
            status={documentosObrigatorios.relatorioTecnico.status}
            arquivoUrl={documentosObrigatorios.relatorioTecnico.arquivoUrl}
            fileName={documentosObrigatorios.relatorioTecnico.fileName}
            uploadedAt={documentosObrigatorios.relatorioTecnico.uploadedAt}
            uploadedBy={documentosObrigatorios.relatorioTecnico.uploadedBy}
            observacao={documentosObrigatorios.relatorioTecnico.observacao}
            onUpload={(file) => handleUploadDocumento('relatorioTecnico', file)}
            onValidate={() => handleValidateDocumento('relatorioTecnico')}
            onReject={(obs) => handleRejectDocumento('relatorioTecnico', obs)}
            onView={() => handleViewDocumento('relatorioTecnico')}
            canEdit={podeCriarMedicao}
          />

          {/* Botões de Ação */}
          <div
            style={{
              marginTop: '32px',
              padding: '20px',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
              Ações Disponíveis
            </h3>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <button
                disabled={!documentosValidados}
                onClick={() => {
                  alert('📄 PDF da Medição será gerado na aba Finalização')
                  setActiveTab('finalizacao')
                }}
                style={{
                  padding: '12px 24px',
                  backgroundColor: documentosValidados ? '#3b82f6' : '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: documentosValidados ? 'pointer' : 'not-allowed',
                  opacity: documentosValidados ? 1 : 0.5,
                }}
              >
                📄 Gerar PDF da Medição
              </button>
              <button
                disabled={!documentosValidados}
                style={{
                  padding: '12px 24px',
                  backgroundColor: documentosValidados ? '#64748b' : '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: documentosValidados ? 'pointer' : 'not-allowed',
                  opacity: documentosValidados ? 1 : 0.5,
                }}
              >
                ☁ Enviar para Google Drive
              </button>
              <button
                disabled={!documentosValidados}
                style={{
                  padding: '12px 24px',
                  backgroundColor: documentosValidados ? '#64748b' : '#64748b',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  fontSize: '14px',
                  fontWeight: 'bold',
                  cursor: documentosValidados ? 'pointer' : 'not-allowed',
                  opacity: documentosValidados ? 1 : 0.5,
                }}
              >
                💾 Registrar no Repositório Oficial
              </button>
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'checklist',
      label: 'Checklist Documental',
      icon: '✅',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            4️⃣ Checklist Documental (Obrigatório)
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
            O checklist deve estar 100% concluído para finalizar a medição.
          </p>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[
              { key: 'contratoVigente', label: 'Contrato vigente' },
              { key: 'ordemServico', label: 'Ordem de serviço' },
              { key: 'diarioObraPeriodo', label: 'Diário de obra do período' },
              { key: 'relatorioFotografico', label: 'Relatório fotográfico' },
              { key: 'medicaoFisicaCompativel', label: 'Medição física compatível' },
              { key: 'cronogramaAtualizado', label: 'Cronograma atualizado' },
              { key: 'ausenciaNCImpeditivas', label: 'Ausência de não conformidades impeditivas' },
            ].map((item) => (
              <label
                key={item.key}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  backgroundColor: checklist[item.key as keyof typeof checklist] ? '#1e293b' : '#0f172a',
                  border: `2px solid ${checklist[item.key as keyof typeof checklist] ? '#22c55e' : '#334155'}`,
                  borderRadius: '6px',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                <input
                  type="checkbox"
                  checked={checklist[item.key as keyof typeof checklist]}
                  onChange={(e) =>
                    setChecklist({
                      ...checklist,
                      [item.key]: e.target.checked,
                    })
                  }
                  style={{
                    width: '20px',
                    height: '20px',
                    cursor: 'pointer',
                  }}
                />
                <span style={{ color: '#ffffff', fontSize: '14px', fontWeight: 'bold' }}>
                  {item.label}
                </span>
                {checklist[item.key as keyof typeof checklist] && (
                  <span style={{ color: '#22c55e', fontSize: '18px' }}>✓</span>
                )}
              </label>
            ))}
          </div>

          <div
            style={{
              marginTop: '24px',
              padding: '16px',
              backgroundColor: checklistCompleto ? '#1e3a2f' : '#78350f',
              border: `1px solid ${checklistCompleto ? '#22c55e' : '#f59e0b'}`,
              borderRadius: '6px',
            }}
          >
            <div style={{ color: checklistCompleto ? '#22c55e' : '#fcd34d', fontSize: '14px', fontWeight: 'bold' }}>
              {checklistCompleto
                ? '✓ Checklist 100% completo - Pronto para finalização'
                : '⚠️ Checklist incompleto - Finalize todos os itens obrigatórios'}
            </div>
          </div>
        </div>
      ),
    },
    {
      id: 'parecer-tecnico',
      label: 'Parecer Técnico',
      icon: '🔬',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            5️⃣ Parecer Técnico do Gestor
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
            📚 Base Legal: Art. 117 – Lei 14.133/2021
          </p>
          <textarea
            value={parecerTecnico}
            onChange={(e) => setParecerTecnico(e.target.value)}
            placeholder="Avaliação técnica da execução, compatibilidade com projeto, conformidade com cronograma, observações técnicas relevantes..."
            rows={12}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              fontFamily: 'inherit',
              lineHeight: '1.6',
            }}
          />
        </div>
      ),
    },
    {
      id: 'parecer-administrativo',
      label: 'Parecer Administrativo',
      icon: '📝',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            6️⃣ Parecer Administrativo do Gestor
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '16px' }}>
            Análise administrativa, regularidade documental, adequação financeira, autorização para prosseguimento do pagamento.
          </p>
          <textarea
            value={parecerAdministrativo}
            onChange={(e) => setParecerAdministrativo(e.target.value)}
            placeholder="Análise administrativa, regularidade documental, adequação financeira, autorização para prosseguimento do pagamento..."
            rows={12}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: '#0f172a',
              border: '1px solid #334155',
              borderRadius: '6px',
              color: '#ffffff',
              fontSize: '14px',
              fontFamily: 'inherit',
              lineHeight: '1.6',
            }}
          />
        </div>
      ),
    },
    {
      id: 'assinaturas',
      label: 'Assinaturas',
      icon: '✍️',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            7️⃣ Assinaturas
          </h2>
          <p style={{ color: '#94a3b8', fontSize: '14px', marginBottom: '24px' }}>
            As assinaturas são obrigatórias para finalizar a medição.
          </p>

          {/* Assinatura do Gestor */}
          <div
            style={{
              padding: '20px',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              marginBottom: '20px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
              Gestor do Contrato (Obrigatório)
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '16px',
              }}
            >
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Nome
                </label>
                <input
                  type="text"
                  value={assinaturas.gestor.nome}
                  onChange={(e) =>
                    setAssinaturas({
                      ...assinaturas,
                      gestor: { ...assinaturas.gestor, nome: e.target.value },
                    })
                  }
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
                  Cargo
                </label>
                <input
                  type="text"
                  value={assinaturas.gestor.cargo}
                  onChange={(e) =>
                    setAssinaturas({
                      ...assinaturas,
                      gestor: { ...assinaturas.gestor, cargo: e.target.value },
                    })
                  }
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
            <button
              onClick={() => {
                const agora = new Date()
                setAssinaturas({
                  ...assinaturas,
                  gestor: {
                    ...assinaturas.gestor,
                    data: agora.toISOString().split('T')[0],
                    hora: agora.toTimeString().split(' ')[0],
                  },
                })
                alert('✓ Assinatura do Gestor registrada!')
              }}
              style={{
                padding: '10px 20px',
                backgroundColor: '#22c55e',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ✍️ Assinar como Gestor
            </button>
            {assinaturas.gestor.data && (
              <div style={{ marginTop: '12px', color: '#22c55e', fontSize: '12px' }}>
                ✓ Assinado em {assinaturas.gestor.data} às {assinaturas.gestor.hora}
              </div>
            )}
          </div>

          {/* Assinatura do Fiscal */}
          <div
            style={{
              padding: '20px',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>
              Fiscal (Opcional)
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
                marginBottom: '16px',
              }}
            >
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Nome
                </label>
                <input
                  type="text"
                  value={assinaturas.fiscal.nome}
                  onChange={(e) =>
                    setAssinaturas({
                      ...assinaturas,
                      fiscal: { ...assinaturas.fiscal, nome: e.target.value },
                    })
                  }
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
                  Cargo
                </label>
                <input
                  type="text"
                  value={assinaturas.fiscal.cargo}
                  onChange={(e) =>
                    setAssinaturas({
                      ...assinaturas,
                      fiscal: { ...assinaturas.fiscal, cargo: e.target.value },
                    })
                  }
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
            <button
              onClick={() => {
                if (!assinaturas.fiscal.nome) {
                  alert('⚠️ Preencha o nome do fiscal!')
                  return
                }
                const agora = new Date()
                setAssinaturas({
                  ...assinaturas,
                  fiscal: {
                    ...assinaturas.fiscal,
                    data: agora.toISOString().split('T')[0],
                    hora: agora.toTimeString().split(' ')[0],
                  },
                })
                alert('✓ Assinatura do Fiscal registrada!')
              }}
              disabled={!assinaturas.fiscal.nome}
              style={{
                padding: '10px 20px',
                backgroundColor: assinaturas.fiscal.nome ? '#3b82f6' : '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: assinaturas.fiscal.nome ? 'pointer' : 'not-allowed',
                opacity: assinaturas.fiscal.nome ? 1 : 0.5,
              }}
            >
              ✍️ Assinar como Fiscal
            </button>
            {assinaturas.fiscal.data && (
              <div style={{ marginTop: '12px', color: '#22c55e', fontSize: '12px' }}>
                ✓ Assinado em {assinaturas.fiscal.data} às {assinaturas.fiscal.hora}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      id: 'finalizacao',
      label: 'Finalização',
      icon: '🏁',
      content: (
        <div>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '20px' }}>
            8️⃣ Finalização, PDF e Integrações
          </h2>

          {/* Resumo */}
          <div
            style={{
              padding: '20px',
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '16px' }}>Resumo da Medição</h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '16px',
              }}
            >
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Valor Bruto</div>
                <div style={{ color: '#ffffff', fontSize: '18px', fontWeight: 'bold' }}>
                  {formatCurrency(valorBruto)}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Valor Líquido</div>
                <div style={{ color: '#22c55e', fontSize: '18px', fontWeight: 'bold' }}>
                  {formatCurrency(valorLiquido)}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Documentos</div>
                <div
                  style={{
                    color: documentosValidados ? '#22c55e' : '#f59e0b',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {documentosValidados ? '✓ Validados' : '⚠️ Pendentes'}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Checklist</div>
                <div
                  style={{
                    color: checklistCompleto ? '#22c55e' : '#f59e0b',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {checklistCompleto ? '✓ Completo' : '⚠️ Incompleto'}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px' }}>Assinatura Gestor</div>
                <div
                  style={{
                    color: assinaturas.gestor.data ? '#22c55e' : '#f59e0b',
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {assinaturas.gestor.data ? '✓ Assinado' : '⚠️ Pendente'}
                </div>
              </div>
            </div>
          </div>

          {/* Botões de Ação */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '24px',
            }}
          >
            <button
              onClick={handleFinalizar}
              disabled={!checklistCompleto || !assinaturas.gestor.data || !podeCriarMedicao || !documentosValidados || !valoresContratuaisDefinidos || inconformidadeLegal}
              style={{
                padding: '12px 24px',
                backgroundColor: checklistCompleto && assinaturas.gestor.data && podeCriarMedicao && documentosValidados && valoresContratuaisDefinidos && !inconformidadeLegal ? '#22c55e' : '#64748b',
                color: '#ffffff',
                border: inconformidadeLegal ? '2px solid #dc2626' : 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: checklistCompleto && assinaturas.gestor.data && podeCriarMedicao && documentosValidados && valoresContratuaisDefinidos && !inconformidadeLegal ? 'pointer' : 'not-allowed',
                opacity: checklistCompleto && assinaturas.gestor.data && podeCriarMedicao && documentosValidados && valoresContratuaisDefinidos && !inconformidadeLegal ? 1 : 0.5,
              }}
              title={inconformidadeLegal ? 'PAGAMENTO BLOQUEADO - Inconformidade Legal (Lei 14.133/2021)' : ''}
            >
              {inconformidadeLegal ? '🚫 Pagamento Bloqueado' : '✔ Finalizar Medição'}
            </button>
            <button
              onClick={handleGerarPDF}
              disabled={itens.length === 0 || !valoresContratuaisDefinidos}
              style={{
                padding: '12px 24px',
                backgroundColor: itens.length > 0 && valoresContratuaisDefinidos ? '#3b82f6' : '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: itens.length > 0 ? 'pointer' : 'not-allowed',
                opacity: itens.length > 0 ? 1 : 0.5,
              }}
            >
              📄 Gerar PDF Oficial
            </button>
            <button
              style={{
                padding: '12px 24px',
                backgroundColor: '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ☁ Enviar para Google Drive
            </button>
            <button
              style={{
                padding: '12px 24px',
                backgroundColor: '#64748b',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
              }}
            >
              ⬇ Exportar do Google Drive
            </button>
          </div>

          {/* Informações sobre PDF */}
          <div
            style={{
              padding: '16px',
              backgroundColor: '#1e293b',
              border: '1px solid #334155',
              borderRadius: '6px',
            }}
          >
            <h4 style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px' }}>
              📄 Estrutura do PDF Oficial
            </h4>
            <ul style={{ color: '#94a3b8', fontSize: '12px', lineHeight: '1.8', paddingLeft: '20px' }}>
              <li>Cabeçalho institucional</li>
              <li>Dados da obra e contrato</li>
              <li>Dados da medição</li>
              <li>Planilha ({modoMedicao === 'sintetico' ? 'Sintética' : 'Analítica'})</li>
              <li>Checklist</li>
              <li>Parecer técnico</li>
              <li>Parecer administrativo</li>
              <li>Assinaturas</li>
              <li>Rodapé com data, versão e hash</li>
            </ul>
          </div>
        </div>
      ),
    },
  ]

  // Importante: este retorno fica no final para não quebrar a regra de hooks do React.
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
            minHeight: '100vh',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ fontSize: '24px', marginBottom: '16px' }}>Obra não encontrada</h1>
          </div>
        </main>
      </LayoutComMenu>
    )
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
          minHeight: '100vh',
        }}
      >
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', marginBottom: '8px' }}>
                💰 Medições e Pagamentos
              </h1>
              <p style={{ color: '#94a3b8', fontSize: '14px' }}>
                {obra.nome} • Nova Medição #{getNextMedicaoNumber(id)}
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
              }}
            >
              ← Voltar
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

        {/* Tabs */}
        <Tabs tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
      </main>
    </LayoutComMenu>
  )
}

