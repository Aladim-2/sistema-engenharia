// Tipos para o sistema de obras e documentos

export type WorkStatus = 'rascunho' | 'em-validacao' | 'consolidada' | 'inativa' | 'arquivada'
export type DocumentType =
  | 'DFD_DOD'
  | 'ETP'
  | 'RISCOS'
  | 'DOTACAO'
  | 'PORTARIA_GESTOR'
  | 'PORTARIA_FISCAL'
  | 'CONTRATO'
  | 'TR_PROJETO'
export type DocumentStatus = 'pendente' | 'enviado' | 'validado' | 'rejeitado'
export type MeasurementType = 'unica' | 'parcial'
export type Discipline = 'civil' | 'eletrica' | 'mecanica' | 'hidraulica' | 'telecom' | 'outras'

export interface Work {
  id: string
  nome: string
  unidade: string
  local: string
  endereco?: string
  gestor?: string
  fiscal?: string
  disciplinas: Discipline[]
  dataInicioPrevista?: string
  dataTerminoPrevista?: string
  tipoMedicao: MeasurementType
  latitude?: number
  longitude?: number
  fonteCoordenada?: string
  dataRegistroCoordenada?: string
  estruturaFinanceira?: string
  estruturaTecnica?: string
  facts?: WorkFacts
  status: WorkStatus
  createdAt: string
  updatedAt: string
}

export interface WorkDocument {
  id: string
  workId: string
  type: DocumentType
  arquivoUrl?: string
  fileName?: string
  version: string
  issuedAt?: string
  issuer?: string
  numero?: string
  observacao?: string
  status: DocumentStatus
  createdAt: string
  updatedAt: string
}

export interface WorkDocumentField {
  id: string
  workId: string
  documentId: string
  key: string // ex: "contract.startDate", "contract.endDate"
  value: string | number | boolean
  confidence?: number
  source: 'manual' | 'extracted'
  createdAt: string
}

export interface WorkFacts {
  workId: string
  contract?: {
    startDate?: string
    endDate?: string
    number?: string
    value?: number
  }
  portariaGestor?: {
    number?: string
    issuedAt?: string
  }
  portariaFiscal?: {
    number?: string
    issuedAt?: string
  }
  [key: string]: any
}

// Diário de Obra
export type DiarioTipo = 'diario' | 'semanal' | 'mensal'
export type DiarioStatus = 'rascunho' | 'oficializado' | 'retificado' | 'validado' | 'homologado' | 'assinado'
export type PeriodoDiario = 'manha' | 'tarde' | 'integral'
export type SituacaoObra = 'normal' | 'paralisada' | 'suspensa' | 'concluida'

export interface DiarioObra {
  id: string
  workId: string
  tipo: DiarioTipo // 'diario', 'semanal', 'mensal'
  // Para diários semanais e mensais
  diariosVinculados?: string[] // IDs dos diários que compõem este
  periodoInicio?: string // Data de início do período
  periodoFim?: string // Data de fim do período
  mesAno?: string // Para diários mensais (formato: "2024-01")
  semanaAno?: string // Para diários semanais (formato: "2024-W01")
  // Bloco A - Identificação
  dataRegistro: string
  horaInicial?: string
  horaFinal?: string
  periodo: PeriodoDiario
  localObra?: string
  numeroContrato?: string
  nomeObra?: string
  nomeGestor?: string
  fiscalResponsavel: string
  creaArt?: string // CREA/ART do responsável
  tipoObra?: string // automático pela obra
  
  // Bloco B - Execução dos Serviços
  servicosExecutados: string
  quantitativosRelevantes?: string
  frentesTrabalho?: string
  localFrenteServico?: string // Mantido para compatibilidade (PDFs antigos)
  equipamentosUtilizados?: string
  materiaisEmpregados?: string
  
  // Bloco C - Mão de Obra
  equipePresente?: string
  quantidadeTrabalhadores?: string
  empresasEnvolvidas?: string
  
  // Bloco D - Condições Operacionais
  condicoesClimaticas?: string
  interferenciasTecnicas?: string
  interrupcoesParalisacoes?: string
  justificativaParalisacao?: string
  
  // Bloco E - Ocorrências e Não Conformidades
  ocorrenciasRegistradas?: string
  riscosIdentificados?: string
  naoConformidadesDetectadas?: string
  acoesCorretivasPropostas?: string
  ocorrenciasTecnicas?: string // Mantido para compatibilidade
  ocorrenciasAdministrativas?: string // Mantido para compatibilidade
  paralisações?: string // Mantido para compatibilidade
  interferenciaTerceiros?: string // Mantido para compatibilidade
  fatosRelevantes?: string // Mantido para compatibilidade
  
  // Bloco F - Documentos e Anexos
  fotos?: string[] // URLs ou base64
  videos?: string[]
  croquis?: string[]
  laudos?: string[]
  ordensServico?: string[]
  comunicacoesFormais?: string[]
  
  // Bloco G - Assinatura e Responsabilidade
  responsavelRegistro?: string
  validacaoGestorFiscal?: string
  dataOficializacao?: string
  horaOficializacao?: string
  usuarioOficializacao?: string
  hashOficializacao?: string // Hash para integridade
  // Para diários semanais e mensais
  sinteseExecucao?: string // Síntese automática gerada
  validadoPor?: string // Nome do gestor que validou
  dataValidacao?: string
  homologadoPor?: string // Nome do gestor que homologou (mensal)
  dataHomologacao?: string
  assinaturaFiscal?: string // Mantido para compatibilidade
  assinaturaGestor?: string // Mantido para compatibilidade
  cienciaContratada?: string // Mantido para compatibilidade
  situacaoObraFinal?: SituacaoObra // Mantido para compatibilidade
  observacoesFinais?: string // Mantido para compatibilidade
  proximasAcoes?: string // Mantido para compatibilidade
  houveNC?: boolean // Mantido para compatibilidade
  ncId?: string // Mantido para compatibilidade
  
  // Campos extras/legados usados por alguns geradores/relatórios
  [key: string]: any

  // Metadados
  status: DiarioStatus
  createdAt: string
  updatedAt: string
  createdBy: string
}

// Medições e Pagamentos
export type TipoMedicao = 'parcial' | 'final'
export type StatusMedicao = 'em-elaboracao' | 'aguardando-fiscalizacao' | 'aprovada' | 'reprovada' | 'paga'
export type StatusContrato = 'vigente' | 'suspenso' | 'encerrado'

export interface ItemMedicao {
  id: string
  codigoServico: string
  descricao: string
  unidade: string
  quantidadeContratada: number
  quantidadeExecutadaPeriodo: number // Apenas para medição (percentual aplicado)
  quantidadeAcumulada: number
  percentualAvancoFisico: number // Percentual de execução aplicado na medição
  valorUnitario: number // Da planilha - NÃO RECALCULAR
  totalDoItem: number // Da planilha - NÃO RECALCULAR (Quantidade Contratada × Valor Unitário)
  pesoPercentual?: number // Da planilha - NÃO RECALCULAR (se existir)
  valorExecutadoPeriodo: number // Calculado apenas na medição (Quantidade Executada × Valor Unitário)
  valorAcumulado: number
  saldoContratual: number
  observacoesTecnicas?: string
}

export interface RetencaoMedicao {
  tipo: 'INSS' | 'ISS' | 'garantia-contratual' | 'multa' | 'glosa-tecnica' | 'outro'
  descricao: string
  percentual?: number
  valor: number
  observacao?: string
}

export interface DocumentoMedicao {
  id: string
  tipo: 'boletim-medicao' | 'atesto-fiscal' | 'relatorio-fotografico' | 'relatorio-tecnico' | 'art-rrt' | 'diario-obra' | 'laudo-conformidade' | 'nota-fiscal' | 'outro'
  obrigatorio: boolean
  arquivoUrl?: string
  fileName?: string
  version: string
  status: 'pendente' | 'enviado' | 'validado' | 'rejeitado'
  uploadedAt?: string
  uploadedBy?: string
  observacao?: string
}

export interface Medicao {
  id: string
  workId: string
  numero: string // Número automático da medição
  tipo: TipoMedicao
  
  // Identificação
  competencia: string // Formato: "2024-01" (mês/ano)
  periodoExecutadoInicio: string
  periodoExecutadoFim: string
  numeroContrato?: string
  numeroProcesso?: string
  
  // Medição Física
  itens: ItemMedicao[]
  observacoesTecnicasFiscal?: string
  modoMedicao?: 'analitico' | 'sintetico'
  formaCalculo?: 'percentual' | 'fixo'
  
  // Cabeçalho do Orçamento (Valores Contratuais - Obrigatórios)
  orcamento?: {
    valorContratadoSemBDI: number // Valor sem BDI (obrigatório)
    percentualBDI: number // Percentual de BDI (obrigatório)
    valorBDI: number // Valor do BDI calculado (obrigatório)
    valorTotalComBDI: number // Valor total com BDI (obrigatório)
  }
  
  // Medição Financeira
  valorBruto: number
  valorAcumulado: number
  saldoContratual: number
  
  // Retenções
  retencoes: RetencaoMedicao[]
  valorLiquido: number
  
  // Documentação
  documentos: DocumentoMedicao[]
  
  // Workflow
  status: StatusMedicao
  criadoPor: string
  criadoEm: string
  validadoPor?: string
  validadoEm?: string
  aprovadoPor?: string
  aprovadoEm?: string
  pagoEm?: string
  observacoesAprovacao?: string
  motivoReprovacao?: string
  
  // PDF Oficial
  pdfUrl?: string
  pdfHash?: string
  pdfGeradoEm?: string
  
  // Integrações
  diariosVinculados?: string[] // IDs dos diários de obra do período
  cronogramaVinculado?: string // ID do item do cronograma
  
  // Status do Contrato
  statusContrato?: StatusContrato
  
  // Orçamento
  tipoOrcamento?: 'sintetico' | 'analitico'
  planilhaSinteticaUrl?: string
  planilhaAnaliticaUrl?: string
  
  // Checklist Documental
  checklist?: {
    contratoVigente: boolean
    ordemServico: boolean
    diarioObraPeriodo: boolean
    relatorioFotografico: boolean
    medicaoFisicaCompativel: boolean
    cronogramaAtualizado: boolean
    ausenciaNCImpeditivas: boolean
  }
  
  // Pareceres
  parecerTecnico?: string
  parecerAdministrativo?: string
  
  // Assinaturas
  assinaturas?: {
    gestor?: {
      nome: string
      cargo: string
      data: string
      hora: string
      ip?: string
      hash?: string
    }
    fiscal?: {
      nome: string
      cargo: string
      data: string
      hora: string
      ip?: string
      hash?: string
    }
  }
  
  // Google Drive
  googleDriveUrl?: string
  googleDriveFileId?: string
  
  // Metadados
  createdAt: string
  updatedAt: string
}

// Responsáveis
export type TipoDesignacao = 'fiscal' | 'gestor' | 'FISCAL_CONTRATO' | 'GESTOR_CONTRATO'
export type TipoResponsavel = 'fiscal' | 'gestor' | 'FISCAL_CONTRATO' | 'GESTOR_CONTRATO'

export interface Responsavel {
  id: string
  workId: string
  nome: string
  cargo: string
  tipo: TipoResponsavel
  tipoDesignacao: TipoDesignacao
  matricula?: string
  orgao?: string
  secretaria?: string
  dataPortaria?: string
  numeroPortaria?: string
  createdAt: string
  updatedAt: string
}

// Norma Regulamentadora (NR)
export type TipoAplicacaoNR = 'obras-publicas' | 'obras-privadas' | 'ambas'
export type SituacaoNR = 'ativa' | 'revogada'

export interface NormaRegulamentadora {
  id: string
  codigo: string // Ex: NR-18, NR-10
  titulo: string
  orgaoEmissor: string // MTE, ABNT, etc.
  descricao: string
  itensSubitens: Array<{
    item: string
    subitem?: string
    descricao: string
  }>
  tipoAplicacao: TipoAplicacaoNR
  dataVigencia: string
  situacao: SituacaoNR
  observacoesTecnicas?: string
  historicoVersoes: Array<{
    versao: string
    data: string
    responsavel: string
    alteracoes: string
  }>
  createdAt: string
  updatedAt: string
}

// Não Conformidade (NC) - Versão Completa
export type CategoriaNC = 'leve' | 'media' | 'grave' | 'critica'
export type StatusNC = 'aberta' | 'em-correcao' | 'encerrada'
export type TipoNC = 'tecnica' | 'administrativa' | 'seguranca' | 'ambiental' | 'qualidade'

export interface NormaVioladaNC {
  nrId: string // ID da NR cadastrada
  codigoNR: string // Ex: NR-18
  tituloNR: string
  itemSubitem?: string // Item/subitem específico violado
  descricaoViolacao: string
}

export interface EvidenciaNC {
  id: string
  tipo: 'foto' | 'documento' | 'video'
  url: string
  descricao: string
  dataUpload: string
  uploadedBy: string
}

export interface NaoConformidade {
  id: string
  numeroRegistro: string // Ex: NC-2025-001 (automático)
  obraId: string
  obraNome: string
  dataOcorrencia: string
  categoria: CategoriaNC
  tipo: TipoNC
  localizacaoEspecifica: string
  descricaoFato: string
  normasVioladas: NormaVioladaNC[] // Array de NRs violadas
  evidencias: EvidenciaNC[]
  prazoCorrecao: string
  responsavelCorrecao: string
  status: StatusNC
  dataAbertura: string
  dataEncerramento?: string
  vinculadoRDO?: string
  vinculadoVistoria?: string
  vinculadoChecklist?: string
  fiscalNome: string
  fiscalId: string
  gestorNome?: string
  gestorId?: string
  assinaturas?: {
    fiscal?: {
      nome: string
      cargo: string
      data: string
      hora: string
      hash?: string
    }
    gestor?: {
      nome: string
      cargo: string
      data: string
      hora: string
      hash?: string
    }
  }
  pdfUrl?: string
  pdfHash?: string
  pdfGeradoEm?: string
  logs: Array<{
    id: string
    usuario: string
    acao: 'criacao' | 'edicao' | 'encerramento' | 'assinatura'
    data: string
    detalhes?: string
  }>
  createdAt: string
  updatedAt: string
}

// EMR - Exigência Mínima de Referência
export type TipoEngenharia =
  | 'civil'
  | 'eletrica'
  | 'mecanica'
  | 'hospitalar'
  | 'seguranca-trabalho'
  | 'arquitetura'
  | 'sanitaria-ambiental'
  | 'outras'

export interface EMR {
  id: string
  codigo: string // Ex: EMR-CIV-001, EMR-ELE-001
  titulo: string
  engenharia: TipoEngenharia
  descricao: string
  requisitos: Array<{
    id: string
    descricao: string
    obrigatorio: boolean
  }>
  normasAplicaveis: string[] // NRs, ABNT, etc.
  versao: string
  dataVigencia: string
  situacao: 'ativa' | 'revogada'
  historicoVersoes: Array<{
    versao: string
    data: string
    responsavel: string
    alteracoes: string
  }>
  createdAt: string
  updatedAt: string
}

// Modelo de Inspeção
export interface ModeloInspecao {
  id: string
  codigo: string // Ex: VIST-INICIAL, NR-18-DIARIO
  titulo: string
  descricao: string
  tipo: 'vistoria-inicial' | 'mobilizacao' | 'nr' | 'nbr' | 'emr' | 'padrao'
  normasAplicaveis: string[] // NRs vinculadas
  emrsAplicaveis: string[] // EMRs vinculadas
  itens: Array<{
    id: string
    descricao: string
    nivel: number // Nível hierárquico (1, 2, 3...)
    obrigatorio: boolean
    observacao?: string
  }>
  versao: string
  situacao: 'ativa' | 'revogada'
  historicoVersoes: Array<{
    versao: string
    data: string
    responsavel: string
    alteracoes: string
  }>
  createdAt: string
  updatedAt: string
}

// Item de Checklist
export type StatusItemChecklist = 'conforme' | 'nao-conforme' | 'nao-aplicavel'

export interface ItemChecklist {
  id: string
  descricao: string
  status: StatusItemChecklist
  observacao?: string
  evidencias?: EvidenciaNC[] // Fotos, documentos
  vinculadoEMR?: string // ID da EMR
  vinculadoNR?: string // ID da NR
  nivel: number
}

// Checklist Completo
export interface Checklist {
  id: string
  numeroRegistro: string // Ex: CHK-2025-001
  obraId: string
  obraNome: string
  ambienteLocal: string // Ex: Térreo - Sala 01, Fachada Norte
  modeloInspecaoId: string
  modeloInspecaoTitulo: string
  normasAplicaveis: string[] // NRs
  emrsAplicaveis: string[] // EMRs
  itens: ItemChecklist[]
  observacoesGerais?: string
  assinaturaInspetor?: {
    nome: string
    cargo: string
    crea?: string
    data: string
    hora: string
    assinaturaUrl?: string // URL da imagem da assinatura
    hash?: string
  }
  dataInspecao: string
  dataVencimento?: string
  preenchido: boolean
  fiscalNome: string
  fiscalId: string
  responsavelTecnico?: string
  pdfUrl?: string
  pdfHash?: string
  pdfGeradoEm?: string
  logs: Array<{
    id: string
    usuario: string
    acao: 'criacao' | 'edicao' | 'preenchimento' | 'assinatura' | 'geracao-pdf'
    data: string
    detalhes?: string
  }>
  createdAt: string
  updatedAt: string
}

// ADITIVOS - Lei 14.133/2021
export type TipoAditivo = 'prazo' | 'valor' | 'escopo' | 'quantitativo' | 'supressao' | 'acrescimo'
export type StatusAditivo = 'rascunho' | 'em-analise' | 'aprovado' | 'rejeitado' | 'arquivado'
export type EtapaAditivo = 'identificacao' | 'natureza' | 'motivacao' | 'impacto' | 'dossie-final'

export interface AnexoAditivo {
  id: string
  tipo: 'laudo' | 'foto' | 'parecer' | 'rdo' | 'nc' | 'medicao' | 'checklist' | 'outro'
  nome: string
  arquivoUrl?: string
  fileName?: string
  descricao?: string
  dataUpload: string
  uploadedBy: string
}

export interface VinculacaoAditivo {
  tipo: 'rdo' | 'nc' | 'medicao' | 'checklist' | 'evento'
  id: string
  descricao: string
}

export interface ImpactoAditivo {
  prazoDias?: number
  impactoFinanceiro?: {
    valor: number
    origem: 'importado' | 'anexado' | 'manual'
    documentoOrigem?: string
  }
  clausulasAfetadas?: string[]
  observacoes?: string
}

export interface Aditivo {
  id: string
  obraId: string
  obraNome: string
  contratoId?: string
  contratoNumero?: string
  
  // Etapa 1: Identificação
  numeroAditivo: string // Numeração automática
  data: string
  responsavelTecnico: string
  responsavelTecnicoRegistro?: string // CREA, etc.
  
  // Etapa 2: Natureza
  tipo: TipoAditivo
  baseLegal: string // Lei 14.133/2021 + artigo
  artigoLei?: string
  
  // Etapa 3: Motivação
  justificativaTecnica: string
  anexos: AnexoAditivo[]
  vinculacoes: VinculacaoAditivo[]
  
  // Etapa 4: Impacto
  impacto: ImpactoAditivo
  
  // Etapa 5: Dossiê Final
  documentosGerados?: {
    minuta?: string // URL do PDF
    parecer?: string
    checklist?: string
    extratoPNCP?: string
    oficio?: string
  }
  
  // Status e controle
  etapaAtual: EtapaAditivo
  status: StatusAditivo
  dataCriacao: string
  dataAtualizacao: string
  criadoPor: string
  atualizadoPor: string
  
  // Auditoria
  logs: Array<{
    data: string
    usuario: string
    acao: string
    detalhes?: string
  }>
}





