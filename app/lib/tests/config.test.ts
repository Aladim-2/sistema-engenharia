// Testes básicos de configurações - VALIDAÇÃO CRÍTICA

import {
  saveIdentidadeInstitucional,
  saveInterfaceConfig,
  saveRBACConfig,
  verificarPermissao,
  gerarNumeroAutomatico,
  saveAlertasConfig,
  saveGoogleDriveConfig,
  gerarBackupCompleto,
  restaurarBackupCompleto,
} from '../services/configService'
import { validarPlanilhaImportada } from '../services/importService'
import { validarPDFABNT, obterIdentidadeInstitucional } from '../services/pdfService'
import { ItemMedicao } from '../types'

// Mock do localStorage para testes
const mockLocalStorage = {
  store: {} as Record<string, string>,
  getItem: (key: string) => mockLocalStorage.store[key] || null,
  setItem: (key: string, value: string) => {
    mockLocalStorage.store[key] = value
  },
  removeItem: (key: string) => {
    delete mockLocalStorage.store[key]
  },
  clear: () => {
    mockLocalStorage.store = {}
  },
}

// Teste 1: Salvar identidade institucional
export async function testSalvarIdentidade() {
  console.log('🧪 Teste: Salvar identidade institucional')
  
  const resultado = await saveIdentidadeInstitucional(
    {
      nomeOrgao: 'Secretaria Municipal de Infraestrutura',
      cnpj: '12.345.678/0001-00',
      enderecoOficial: 'Centro Administrativo, Bloco A',
    },
    'admin',
    '192.168.1.5'
  )

  if (resultado.success) {
    console.log('✅ Identidade salva com sucesso')
    return true
  } else {
    console.error('❌ Erro ao salvar identidade:', resultado.error)
    return false
  }
}

// Teste 2: Verificar permissão RBAC
export function testVerificarPermissao() {
  console.log('🧪 Teste: Verificar permissão RBAC')
  
  const podeVisualizar = verificarPermissao('gestor', 'visualizar')
  const podeExcluir = verificarPermissao('fiscal', 'excluir')

  if (podeVisualizar && !podeExcluir) {
    console.log('✅ Permissões RBAC corretas')
    return true
  } else {
    console.error('❌ Permissões RBAC incorretas')
    return false
  }
}

// Teste 3: Gerar número automático
export function testGerarNumeroAutomatico() {
  console.log('🧪 Teste: Gerar número automático')
  
  const numero = gerarNumeroAutomatico('nc')
  
  if (numero && numero.includes('NC-') && numero.includes('2025')) {
    console.log('✅ Número automático gerado:', numero)
    return true
  } else {
    console.error('❌ Erro ao gerar número automático')
    return false
  }
}

// Teste 4: Validar planilha importada
export function testValidarPlanilha() {
  console.log('🧪 Teste: Validar planilha importada')
  
  const itens: ItemMedicao[] = [
    {
      id: '1',
      codigoServico: '001',
      descricao: 'Serviço Teste',
      unidade: 'UN',
      quantidadeContratada: 10,
      quantidadeExecutadaPeriodo: 0,
      quantidadeAcumulada: 0,
      percentualAvancoFisico: 0,
      valorUnitario: 100,
      totalDoItem: 1000,
      valorExecutadoPeriodo: 0,
      valorAcumulado: 0,
      saldoContratual: 1000,
    },
  ]

  const validacao = validarPlanilhaImportada(itens, {
    valorContratadoSemBDI: 1000,
    percentualBDI: 10,
    valorBDI: 100,
    valorTotalComBDI: 1100,
  })

  if (validacao.valido) {
    console.log('✅ Planilha válida')
    return true
  } else {
    console.error('❌ Planilha inválida:', validacao.erros)
    return false
  }
}

// Teste 5: Validar PDF ABNT
export function testValidarPDFABNT() {
  console.log('🧪 Teste: Validar PDF ABNT')
  
  const validacao = validarPDFABNT({
    data: new Date().toISOString(),
    numeroDocumento: 'NC-2025-001',
    obraNome: 'Obra Teste',
  })

  if (validacao.valido) {
    console.log('✅ PDF válido (ABNT)')
    return true
  } else {
    console.error('❌ PDF inválido:', validacao.erros)
    return false
  }
}

// Teste 6: Bloquear cálculo sem base documental
export function testBloquearCalculoSemBase() {
  console.log('🧪 Teste: Bloquear cálculo sem base documental')
  
  const itens: ItemMedicao[] = []
  const validacao = validarPlanilhaImportada(itens)

  if (!validacao.valido && validacao.erros.includes('Planilha não contém itens')) {
    console.log('✅ Cálculo bloqueado corretamente (sem itens)')
    return true
  } else {
    console.error('❌ Cálculo não foi bloqueado')
    return false
  }
}

// Executar todos os testes
export async function executarTodosTestes(): Promise<{ passou: number; total: number }> {
  console.log('🚀 Iniciando testes de validação...\n')
  
  const resultados: boolean[] = []

  resultados.push(await testSalvarIdentidade())
  resultados.push(testVerificarPermissao())
  resultados.push(testGerarNumeroAutomatico())
  resultados.push(testValidarPlanilha())
  resultados.push(testValidarPDFABNT())
  resultados.push(testBloquearCalculoSemBase())

  const passou = resultados.filter((r) => r).length
  const total = resultados.length

  console.log(`\n📊 Resultado: ${passou}/${total} testes passaram`)
  
  if (passou === total) {
    console.log('✅ Todos os testes passaram!')
  } else {
    console.error(`❌ ${total - passou} teste(s) falharam`)
  }

  return { passou, total }
}

// Executar testes se chamado diretamente (desenvolvimento)
if (typeof window !== 'undefined' && (window as any).__TEST_MODE__) {
  executarTodosTestes()
}




