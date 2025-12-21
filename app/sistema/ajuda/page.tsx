'use client'

import { useState, useEffect } from 'react'
import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import {
  listarTutoriais,
  buscarTutorial,
  listarFAQ,
  buscarFAQ,
  registrarVisualizacaoFAQ,
  enviarDuvida,
  listarDuvidas,
  inicializarFAQPadrao,
  Tutorial,
  FAQ,
} from '../../lib/services/ajudaService'

export default function Ajuda() {
  const { profile } = useProfile()
  const [tutoriais, setTutoriais] = useState<Tutorial[]>([])
  const [faqs, setFaqs] = useState<FAQ[]>([])
  const [busca, setBusca] = useState('')
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<string>('')
  const [mostrarFormularioDuvida, setMostrarFormularioDuvida] = useState(false)
  const [novaDuvida, setNovaDuvida] = useState({
    pergunta: '',
    categoria: 'geral',
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      inicializarFAQPadrao()
      carregarDados()
    }
  }, [])

  useEffect(() => {
    if (busca) {
      const tutoriaisEncontrados = buscarTutorial(busca)
      const faqsEncontrados = buscarFAQ(busca)
      setTutoriais(tutoriaisEncontrados)
      setFaqs(faqsEncontrados)
    } else {
      carregarDados()
    }
  }, [busca])

  const carregarDados = () => {
    const tuts = listarTutoriais(categoriaSelecionada ? { categoria: categoriaSelecionada as any } : undefined)
    const faqsList = listarFAQ(categoriaSelecionada ? { categoria: categoriaSelecionada } : undefined)
    setTutoriais(tuts)
    setFaqs(faqsList)
  }

  const handleEnviarDuvida = async () => {
    if (!novaDuvida.pergunta.trim()) {
      alert('Por favor, preencha a pergunta.')
      return
    }

    try {
      enviarDuvida(
        {
          usuario: profile || 'usuario',
          perfil: profile || 'usuario',
          pergunta: novaDuvida.pergunta,
          categoria: novaDuvida.categoria,
        },
        '192.168.1.5'
      )
      setNovaDuvida({ pergunta: '', categoria: 'geral' })
      setMostrarFormularioDuvida(false)
      alert('✅ Dúvida enviada com sucesso! Você receberá uma resposta em breve.')
    } catch (error: any) {
      alert(`Erro ao enviar dúvida: ${error.message}`)
    }
  }

  const handleVisualizarFAQ = (faqId: string) => {
    registrarVisualizacaoFAQ(faqId)
    carregarDados()
  }

  const categorias = [
    { id: '', label: 'Todas' },
    { id: 'perfil', label: 'Perfil' },
    { id: 'registro', label: 'Registro' },
    { id: 'configuracoes', label: 'Configurações' },
    { id: 'medicao', label: 'Medição' },
    { id: 'fiscalizacao', label: 'Fiscalização' },
    { id: 'recom', label: 'ReCOM' },
    { id: 'geral', label: 'Geral' },
  ]

  return (
    <LayoutComMenu>
      <main
        style={{
          flex: 1,
          padding: '32px',
          backgroundColor: '#0f172a',
          color: '#e5e7eb',
          fontFamily: 'Arial, sans-serif',
        }}
      >
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontSize: '32px', fontWeight: 'bold', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '12px' }}>
            ❓ Tutorial / Ajuda
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '14px' }}>
            Manual Vivo do Sistema - Suporte Operacional
          </p>
        </div>

        {/* Busca */}
        <div
          style={{
            padding: '20px',
            backgroundColor: '#020617',
            border: '1px solid #334155',
            borderRadius: '8px',
            marginBottom: '24px',
          }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '12px', alignItems: 'end' }}>
            <div>
              <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                Buscar por palavra-chave
              </label>
              <input
                type="text"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                placeholder="Digite sua dúvida ou palavra-chave..."
                style={{
                  width: '100%',
                  padding: '10px',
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
                Categoria
              </label>
              <select
                value={categoriaSelecionada}
                onChange={(e) => {
                  setCategoriaSelecionada(e.target.value)
                  carregarDados()
                }}
                style={{
                  padding: '10px',
                  backgroundColor: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: '6px',
                  color: '#ffffff',
                  fontSize: '14px',
                }}
              >
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => setMostrarFormularioDuvida(!mostrarFormularioDuvida)}
              style={{
                padding: '10px 20px',
                backgroundColor: '#3b82f6',
                color: '#ffffff',
                border: 'none',
                borderRadius: '6px',
                fontSize: '14px',
                fontWeight: 'bold',
                cursor: 'pointer',
                height: 'fit-content',
              }}
            >
              💬 Enviar Dúvida
            </button>
          </div>
        </div>

        {/* Formulário de Dúvida */}
        {mostrarFormularioDuvida && (
          <div
            style={{
              padding: '24px',
              backgroundColor: '#020617',
              border: '2px solid #3b82f6',
              borderRadius: '8px',
              marginBottom: '24px',
            }}
          >
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '16px' }}>Enviar Dúvida</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Categoria
                </label>
                <select
                  value={novaDuvida.categoria}
                  onChange={(e) => setNovaDuvida({ ...novaDuvida, categoria: e.target.value })}
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                  }}
                >
                  {categorias.filter((c) => c.id).map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', color: '#94a3b8', fontSize: '12px', marginBottom: '8px' }}>
                  Sua Pergunta
                </label>
                <textarea
                  value={novaDuvida.pergunta}
                  onChange={(e) => setNovaDuvida({ ...novaDuvida, pergunta: e.target.value })}
                  rows={4}
                  placeholder="Descreva sua dúvida detalhadamente..."
                  style={{
                    width: '100%',
                    padding: '10px',
                    backgroundColor: '#0f172a',
                    border: '1px solid #334155',
                    borderRadius: '6px',
                    color: '#ffffff',
                    fontSize: '14px',
                    resize: 'vertical',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
                <button
                  onClick={() => setMostrarFormularioDuvida(false)}
                  style={{
                    padding: '10px 20px',
                    backgroundColor: '#64748b',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '14px',
                    cursor: 'pointer',
                  }}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleEnviarDuvida}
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
                  Enviar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tutoriais */}
        {tutoriais.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>Tutoriais</h2>
            <div style={{ display: 'grid', gap: '16px' }}>
              {tutoriais.map((tutorial) => (
                <div
                  key={tutorial.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                  }}
                >
                  <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '8px', color: '#ffffff' }}>
                    {tutorial.titulo}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '12px' }}>{tutorial.descricao}</p>
                  {tutorial.passos.length > 0 && (
                    <div style={{ marginTop: '16px' }}>
                      <div style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '8px', color: '#3b82f6' }}>
                        Passos:
                      </div>
                      <ol style={{ margin: 0, paddingLeft: '24px', color: '#cbd5e1', fontSize: '13px', lineHeight: '1.8' }}>
                        {tutorial.passos.map((passo, index) => (
                          <li key={index}>
                            <strong>{passo.titulo}:</strong> {passo.descricao}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
          <div>
            <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '16px' }}>
              Perguntas Frequentes (FAQ)
            </h2>
            <div style={{ display: 'grid', gap: '12px' }}>
              {faqs.map((faq) => (
                <div
                  key={faq.id}
                  style={{
                    padding: '20px',
                    backgroundColor: '#020617',
                    border: '1px solid #334155',
                    borderRadius: '8px',
                    cursor: 'pointer',
                  }}
                  onClick={() => handleVisualizarFAQ(faq.id)}
                >
                  <h3 style={{ fontSize: '16px', fontWeight: 'bold', marginBottom: '8px', color: '#3b82f6' }}>
                    {faq.pergunta}
                  </h3>
                  <p style={{ fontSize: '14px', color: '#cbd5e1', lineHeight: '1.6' }}>{faq.resposta}</p>
                  <div style={{ marginTop: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {faq.tags.map((tag, index) => (
                      <span
                        key={index}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#1e293b',
                          borderRadius: '4px',
                          fontSize: '11px',
                          color: '#94a3b8',
                        }}
                      >
                        #{tag}
                      </span>
                    ))}
                    <span style={{ fontSize: '11px', color: '#64748b', marginLeft: 'auto' }}>
                      👁️ {faq.visualizacoes} visualizações
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mensagem quando não há resultados */}
        {tutoriais.length === 0 && faqs.length === 0 && (
          <div
            style={{
              padding: '48px',
              backgroundColor: '#020617',
              border: '1px dashed #334155',
              borderRadius: '8px',
              textAlign: 'center',
            }}
          >
            <p style={{ color: '#64748b', fontSize: '14px' }}>
              {busca ? 'Nenhum resultado encontrado para sua busca.' : 'Nenhum tutorial ou FAQ disponível ainda.'}
            </p>
          </div>
        )}
      </main>
    </LayoutComMenu>
  )
}




