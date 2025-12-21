// Gerador automático de Diários Semanais e Mensais

import { DiarioObra, DiarioTipo } from './types'
import { getDiariosByWork, saveDiarioObra, getAllDiariosObra } from './storage'

/**
 * Obtém o número da semana do ano (ISO 8601)
 */
function getWeekNumber(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  const year = d.getUTCFullYear()
  return `${year}-W${weekNo.toString().padStart(2, '0')}`
}

/**
 * Obtém o formato mês-ano
 */
function getMonthYear(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  return `${year}-${month}`
}

/**
 * Obtém o início e fim da semana de uma data
 */
function getWeekRange(date: Date): { inicio: Date; fim: Date } {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Ajuste para segunda-feira
  const monday = new Date(d.setDate(diff))
  monday.setHours(0, 0, 0, 0)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  sunday.setHours(23, 59, 59, 999)
  return { inicio: monday, fim: sunday }
}

/**
 * Obtém o início e fim do mês de uma data
 */
function getMonthRange(date: Date): { inicio: Date; fim: Date } {
  const inicio = new Date(date.getFullYear(), date.getMonth(), 1)
  inicio.setHours(0, 0, 0, 0)
  const fim = new Date(date.getFullYear(), date.getMonth() + 1, 0)
  fim.setHours(23, 59, 59, 999)
  return { inicio, fim }
}

/**
 * Gera síntese automática a partir de diários diários
 */
function gerarSintese(diarios: DiarioObra[]): string {
  if (diarios.length === 0) return 'Nenhum diário diário registrado no período.'

  const servicos = diarios
    .map((d) => d.servicosExecutados)
    .filter((s) => s)
    .join(' | ')

  const ocorrencias = diarios
    .filter((d) => d.ocorrenciasTecnicas || d.ocorrenciasAdministrativas)
    .length

  const ncs = diarios.filter((d) => d.houveNC || d.naoConformidadesDetectadas).length

  let sintese = `Período consolidado com ${diarios.length} diário(s) diário(s).\n\n`
  sintese += `Serviços executados: ${servicos.substring(0, 200)}${servicos.length > 200 ? '...' : ''}\n\n`

  if (ocorrencias > 0) {
    sintese += `Ocorrências registradas: ${ocorrencias}\n`
  }

  if (ncs > 0) {
    sintese += `Não conformidades: ${ncs}\n`
  }

  return sintese
}

/**
 * Gera Diário Semanal automaticamente a partir dos diários diários da semana
 */
export function gerarDiarioSemanal(workId: string, dataReferencia: Date): DiarioObra | null {
  const { inicio, fim } = getWeekRange(dataReferencia)
  const semanaAno = getWeekNumber(dataReferencia)

  // Verificar se já existe diário semanal para esta semana
  const diariosExistentes = getAllDiariosObra().filter(
    (d) => d.workId === workId && d.tipo === 'semanal' && d.semanaAno === semanaAno
  )

  if (diariosExistentes.length > 0) {
    return diariosExistentes[0] // Retorna o existente
  }

  // Buscar todos os diários diários da semana
  const todosDiarios = getAllDiariosObra().filter(
    (d) => d.workId === workId && (d.tipo === 'diario' || !d.tipo)
  )

  const diariosDaSemana = todosDiarios.filter((d) => {
    const dataDiario = new Date(d.dataRegistro)
    return dataDiario >= inicio && dataDiario <= fim
  })

  if (diariosDaSemana.length === 0) {
    return null // Não há diários para consolidar
  }

  // Criar diário semanal
  const diarioSemanal: DiarioObra = {
    id: `diario-semanal-${workId}-${semanaAno}`,
    workId: workId,
    tipo: 'semanal',
    diariosVinculados: diariosDaSemana.map((d) => d.id),
    periodoInicio: inicio.toISOString().split('T')[0],
    periodoFim: fim.toISOString().split('T')[0],
    semanaAno: semanaAno,
    dataRegistro: inicio.toISOString().split('T')[0],
    periodo: 'integral',
    fiscalResponsavel: diariosDaSemana[0]?.fiscalResponsavel || 'Sistema',
    servicosExecutados: gerarSintese(diariosDaSemana),
    sinteseExecucao: gerarSintese(diariosDaSemana),
    status: 'rascunho',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'Sistema',
    // Consolidar informações dos diários
    quantitativosRelevantes: diariosDaSemana
      .map((d) => d.quantitativosRelevantes)
      .filter((q) => q)
      .join(' | '),
    ocorrenciasRegistradas: diariosDaSemana
      .map((d) => d.ocorrenciasTecnicas || d.ocorrenciasRegistradas)
      .filter((o) => o)
      .join(' | '),
    naoConformidadesDetectadas: diariosDaSemana
      .filter((d) => d.houveNC || d.naoConformidadesDetectadas)
      .map((d) => `NC do dia ${new Date(d.dataRegistro).toLocaleDateString('pt-BR')}`)
      .join(' | '),
  }

  saveDiarioObra(diarioSemanal)
  return diarioSemanal
}

/**
 * Gera Diário Mensal automaticamente a partir dos diários semanais do mês
 */
export function gerarDiarioMensal(workId: string, dataReferencia: Date): DiarioObra | null {
  const { inicio, fim } = getMonthRange(dataReferencia)
  const mesAno = getMonthYear(dataReferencia)

  // Verificar se já existe diário mensal para este mês
  const diariosExistentes = getAllDiariosObra().filter(
    (d) => d.workId === workId && d.tipo === 'mensal' && d.mesAno === mesAno
  )

  if (diariosExistentes.length > 0) {
    return diariosExistentes[0] // Retorna o existente
  }

  // Buscar todos os diários semanais do mês
  const todosDiarios = getAllDiariosObra().filter((d) => d.workId === workId && d.tipo === 'semanal')

  const diariosDoMes = todosDiarios.filter((d) => {
    if (!d.periodoInicio) return false
    const dataInicio = new Date(d.periodoInicio)
    return dataInicio >= inicio && dataInicio <= fim
  })

  if (diariosDoMes.length === 0) {
    return null // Não há diários semanais para consolidar
  }

  // Buscar todos os diários diários do mês para síntese completa
  const todosDiariosDiarios = getAllDiariosObra().filter((d) => d.workId === workId && (d.tipo === 'diario' || !d.tipo))
  const diariosDiariosDoMes = todosDiariosDiarios.filter((d) => {
    const dataDiario = new Date(d.dataRegistro)
    return dataDiario >= inicio && dataDiario <= fim
  })

  // Criar diário mensal
  const diarioMensal: DiarioObra = {
    id: `diario-mensal-${workId}-${mesAno}`,
    workId: workId,
    tipo: 'mensal',
    diariosVinculados: diariosDoMes.map((d) => d.id),
    periodoInicio: inicio.toISOString().split('T')[0],
    periodoFim: fim.toISOString().split('T')[0],
    mesAno: mesAno,
    dataRegistro: inicio.toISOString().split('T')[0],
    periodo: 'integral',
    fiscalResponsavel: diariosDoMes[0]?.fiscalResponsavel || 'Sistema',
    servicosExecutados: gerarSintese(diariosDiariosDoMes),
    sinteseExecucao: gerarSintese(diariosDiariosDoMes),
    status: 'rascunho',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    createdBy: 'Sistema',
    // Consolidar informações
    quantitativosRelevantes: diariosDiariosDoMes
      .map((d) => d.quantitativosRelevantes)
      .filter((q) => q)
      .join(' | '),
    ocorrenciasRegistradas: diariosDiariosDoMes
      .map((d) => d.ocorrenciasTecnicas || d.ocorrenciasRegistradas)
      .filter((o) => o)
      .join(' | '),
    naoConformidadesDetectadas: diariosDiariosDoMes
      .filter((d) => d.houveNC || d.naoConformidadesDetectadas)
      .map((d) => `NC do dia ${new Date(d.dataRegistro).toLocaleDateString('pt-BR')}`)
      .join(' | '),
  }

  saveDiarioObra(diarioMensal)
  return diarioMensal
}

/**
 * Verifica e gera automaticamente diários semanais e mensais quando necessário
 * Deve ser chamado após salvar um diário diário
 */
export function verificarEGerarDiariosConsolidados(workId: string, dataDiario: string): void {
  const data = new Date(dataDiario)

  // Gerar diário semanal se necessário
  gerarDiarioSemanal(workId, data)

  // Gerar diário mensal se necessário
  gerarDiarioMensal(workId, data)
}

