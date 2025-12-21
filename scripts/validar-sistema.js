// Script de Validação do Sistema
// Executa varredura completa de todas as páginas

const fs = require('fs')
const path = require('path')

const rotasMenu = [
  { rota: '/dashboard', arquivo: 'app/dashboard/page.tsx' },
  { rota: '/dashboard/global', arquivo: 'app/dashboard/global/page.tsx' },
  { rota: '/obras', arquivo: 'app/obras/page.tsx' },
  { rota: '/contratos/ativos', arquivo: 'app/contratos/ativos/page.tsx' },
  { rota: '/responsaveis', arquivo: 'app/responsaveis/page.tsx' },
  { rota: '/documentos/contratos', arquivo: 'app/documentos/contratos/page.tsx' },
  { rota: '/governanca/catalogo', arquivo: 'app/governanca/catalogo/page.tsx' },
  { rota: '/governanca/transparencia', arquivo: 'app/governanca/transparencia/page.tsx' },
  { rota: '/governanca/integridade', arquivo: 'app/governanca/integridade/page.tsx' },
  { rota: '/fiscalizacao/contratos', arquivo: 'app/fiscalizacao/contratos/page.tsx' },
  { rota: '/fiscalizacao/visual', arquivo: 'app/fiscalizacao/visual/page.tsx' },
  { rota: '/fiscalizacao/nao-conformidades', arquivo: 'app/fiscalizacao/nao-conformidades/page.tsx' },
  { rota: '/fiscalizacao/checklists', arquivo: 'app/fiscalizacao/checklists/page.tsx' },
  { rota: '/fiscalizacao/analise-ia', arquivo: 'app/fiscalizacao/analise-ia/page.tsx' },
  { rota: '/administrativo/medicao-pagamento', arquivo: 'app/administrativo/medicao-pagamento/page.tsx' },
  { rota: '/administrativo/ranfs-recom', arquivo: 'app/administrativo/ranfs-recom/page.tsx' },
  { rota: '/administrativo/custo-roi', arquivo: 'app/administrativo/custo-roi/page.tsx' },
  { rota: '/administrativo/relatorios', arquivo: 'app/administrativo/relatorios/page.tsx' },
  { rota: '/administrativo/base-legal', arquivo: 'app/administrativo/base-legal/page.tsx' },
  { rota: '/administrativo/doc-institucional', arquivo: 'app/administrativo/doc-institucional/page.tsx' },
  { rota: '/configuracoes', arquivo: 'app/configuracoes/page.tsx' },
  { rota: '/sistema/caixa-saida', arquivo: 'app/sistema/caixa-saida/page.tsx' },
  { rota: '/sistema/capacitacao', arquivo: 'app/sistema/capacitacao/page.tsx' },
  { rota: '/sistema/ajuda', arquivo: 'app/sistema/ajuda/page.tsx' },
  { rota: '/sistema/validacao', arquivo: 'app/sistema/validacao/page.tsx' },
]

function validarArquivo(arquivoPath) {
  const erros = []
  const avisos = []
  
  try {
    if (!fs.existsSync(arquivoPath)) {
      return {
        existe: false,
        erros: [`Arquivo não encontrado: ${arquivoPath}`],
        avisos: [],
      }
    }

    const conteudo = fs.readFileSync(arquivoPath, 'utf-8')
    
    // Verificar 'use client'
    if ((conteudo.includes('useState') || conteudo.includes('useEffect') || conteudo.includes('onClick')) 
        && !conteudo.includes("'use client'") && !conteudo.includes('"use client"')) {
      avisos.push("Componente usa hooks mas não tem 'use client'")
    }

    // Verificar imports relativos longos
    const importsLongos = conteudo.match(/import\s+.*from\s+['"]\.\.\/\.\.\/\.\.\/.*['"]/g)
    if (importsLongos) {
      erros.push(`Imports relativos longos encontrados (use alias @/): ${importsLongos.length} ocorrências`)
    }

    // Verificar imports quebrados
    const importsQuebrados = conteudo.match(/import\s+.*from\s+['"]\.\.\/\.\.\/\.\.\/\.\.\/.*['"]/g)
    if (importsQuebrados) {
      erros.push(`Imports muito longos encontrados (4+ níveis): ${importsQuebrados.length} ocorrências`)
    }

    // Verificar LayoutComMenu
    if (!conteudo.includes('LayoutComMenu') && !conteudo.includes('MenuGestor') && !conteudo.includes('MenuFiscal')) {
      avisos.push('Página pode não estar usando layout com menu')
    }

    return {
      existe: true,
      erros,
      avisos,
    }
  } catch (error) {
    return {
      existe: false,
      erros: [`Erro ao ler arquivo: ${error.message}`],
      avisos: [],
    }
  }
}

function executarValidacao() {
  console.log('🔍 Iniciando validação do sistema...\n')
  
  const resultados = []
  let totalErros = 0
  let totalAvisos = 0
  let arquivosNaoEncontrados = 0

  rotasMenu.forEach((item) => {
    const arquivoPath = path.join(process.cwd(), item.arquivo)
    const validacao = validarArquivo(arquivoPath)
    
    resultados.push({
      rota: item.rota,
      arquivo: item.arquivo,
      ...validacao,
    })

    if (!validacao.existe) {
      arquivosNaoEncontrados++
    }
    totalErros += validacao.erros.length
    totalAvisos += validacao.avisos.length
  })

  // Relatório
  console.log('📊 RELATÓRIO DE VALIDAÇÃO\n')
  console.log(`Total de rotas verificadas: ${rotasMenu.length}`)
  console.log(`Arquivos não encontrados: ${arquivosNaoEncontrados}`)
  console.log(`Total de erros: ${totalErros}`)
  console.log(`Total de avisos: ${totalAvisos}\n`)

  // Detalhamento
  console.log('📋 DETALHAMENTO POR ROTA:\n')
  resultados.forEach((resultado) => {
    const status = resultado.existe 
      ? (resultado.erros.length === 0 ? '✅' : '⚠️')
      : '❌'
    
    console.log(`${status} ${resultado.rota}`)
    console.log(`   Arquivo: ${resultado.arquivo}`)
    
    if (!resultado.existe) {
      console.log(`   ❌ ${resultado.erros[0]}`)
    } else {
      if (resultado.erros.length > 0) {
        resultado.erros.forEach(erro => console.log(`   ❌ ${erro}`))
      }
      if (resultado.avisos.length > 0) {
        resultado.avisos.forEach(aviso => console.log(`   ⚠️  ${aviso}`))
      }
      if (resultado.erros.length === 0 && resultado.avisos.length === 0) {
        console.log(`   ✅ Sem problemas encontrados`)
      }
    }
    console.log('')
  })

  // Status final
  const sistemaApto = arquivosNaoEncontrados === 0 && totalErros === 0
  
  console.log('🎯 STATUS DO SISTEMA:\n')
  if (sistemaApto) {
    console.log('✅ SISTEMA APTO PARA PRODUÇÃO')
  } else {
    console.log('❌ SISTEMA NÃO APTO PARA PRODUÇÃO')
    console.log('   Corrija os erros antes de prosseguir.')
  }
  
  return {
    sistemaApto,
    totalErros,
    totalAvisos,
    arquivosNaoEncontrados,
    resultados,
  }
}

// Executar se chamado diretamente
if (require.main === module) {
  executarValidacao()
}

module.exports = { executarValidacao, validarArquivo }




