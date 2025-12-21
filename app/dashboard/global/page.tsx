'use client'

import LayoutComMenu from '../../components/LayoutComMenu'
import { useProfile } from '../../contexts/ProfileContext'
import { useState, useEffect } from 'react'

interface Obra {
  id: string
  nome: string
  endereco: string
  lat: number
  lng: number
  unidadeGestora: string
  empresa: string
  gestor: string
  fiscal: string
  status: 'em-andamento' | 'alerta' | 'atrasada' | 'concluida' | 'nao-iniciada'
  avancoFisico: number
  situacaoCronograma: string
  situacaoMedicao: string
  ultimaVistoria: string
  temNC: boolean
}

export default function PainelGlobal() {
  const { profile } = useProfile()
  const [selectedObra, setSelectedObra] = useState<Obra | null>(null)
  const [filtroStatus, setFiltroStatus] = useState<string>('todos')
  const [filtroUnidade, setFiltroUnidade] = useState<string>('todos')
  const [tipoGrafico, setTipoGrafico] = useState<'percentual' | 'categoria'>('percentual')
  const [mapReady, setMapReady] = useState(false)
  const [MapComponent, setMapComponent] = useState<any>(null)

  // Dados de exemplo das obras (coordenadas reais de Itabuna/BA)
  const obras: Obra[] = [
    {
      id: '1',
      nome: 'Pavimentação Av. Principal',
      endereco: 'Av. Principal, 123 - Centro',
      lat: -14.7896,
      lng: -39.2800,
      unidadeGestora: 'Secretaria de Obras',
      empresa: 'Construtora ABC',
      gestor: 'Valter Alves',
      fiscal: 'João Silva',
      status: 'em-andamento',
      avancoFisico: 68,
      situacaoCronograma: 'No prazo',
      situacaoMedicao: 'Pendente',
      ultimaVistoria: '15/11/2024',
      temNC: false,
    },
    {
      id: '2',
      nome: 'Construção Escola Municipal',
      endereco: 'Rua das Flores, 456 - Bairro Novo',
      lat: -14.7850,
      lng: -39.2750,
      unidadeGestora: 'Secretaria de Educação',
      empresa: 'Construtora XYZ',
      gestor: 'Valter Alves',
      fiscal: 'Maria Santos',
      status: 'alerta',
      avancoFisico: 45,
      situacaoCronograma: 'Risco de atraso',
      situacaoMedicao: 'Aprovada',
      ultimaVistoria: '10/11/2024',
      temNC: true,
    },
    {
      id: '3',
      nome: 'Reforma Hospital Central',
      endereco: 'Av. Saúde, 789 - Centro',
      lat: -14.7920,
      lng: -39.2850,
      unidadeGestora: 'Secretaria de Saúde',
      empresa: 'Construtora DEF',
      gestor: 'Valter Alves',
      fiscal: 'Pedro Costa',
      status: 'atrasada',
      avancoFisico: 32,
      situacaoCronograma: 'Atrasado',
      situacaoMedicao: 'Pendente',
      ultimaVistoria: '05/11/2024',
      temNC: true,
    },
    {
      id: '4',
      nome: 'Drenagem Urbana',
      endereco: 'Rua do Comércio, 321 - Centro',
      lat: -14.7870,
      lng: -39.2780,
      unidadeGestora: 'Secretaria de Obras',
      empresa: 'Construtora GHI',
      gestor: 'Valter Alves',
      fiscal: 'Ana Lima',
      status: 'concluida',
      avancoFisico: 100,
      situacaoCronograma: 'Concluído',
      situacaoMedicao: 'Finalizada',
      ultimaVistoria: '20/10/2024',
      temNC: false,
    },
    {
      id: '5',
      nome: 'Iluminação Pública',
      endereco: 'Av. Beira Mar, 654 - Orla',
      lat: -14.7950,
      lng: -39.2700,
      unidadeGestora: 'Secretaria de Obras',
      empresa: 'Construtora JKL',
      gestor: 'Valter Alves',
      fiscal: 'Carlos Mendes',
      status: 'nao-iniciada',
      avancoFisico: 0,
      situacaoCronograma: 'Aguardando OS',
      situacaoMedicao: 'Não iniciada',
      ultimaVistoria: '-',
      temNC: false,
    },
  ]

  // Carregar componentes do mapa apenas no cliente
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('react-leaflet')
        .then((mod) => {
          setMapComponent({
            MapContainer: mod.MapContainer,
            TileLayer: mod.TileLayer,
            Marker: mod.Marker,
            Popup: mod.Popup,
          })
          setMapReady(true)
        })
        .catch((err) => {
          console.error('Erro ao carregar mapa:', err)
          setMapReady(true) // Mesmo com erro, permite renderizar o resto
        })
    }
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'em-andamento':
        return '#22c55e' // Verde
      case 'alerta':
        return '#f59e0b' // Amarelo
      case 'atrasada':
        return '#dc2626' // Vermelho
      case 'concluida':
        return '#3b82f6' // Azul
      case 'nao-iniciada':
        return '#64748b' // Cinza
      default:
        return '#64748b'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'em-andamento':
        return 'Em Execução'
      case 'alerta':
        return 'Atrasada'
      case 'atrasada':
        return 'Atrasada'
      case 'concluida':
        return 'Concluída'
      case 'nao-iniciada':
        return 'Paralisada'
      default:
        return status
    }
  }

  const obrasFiltradas = obras.filter((obra) => {
    if (filtroStatus !== 'todos' && obra.status !== filtroStatus) return false
    if (filtroUnidade !== 'todos' && obra.unidadeGestora !== filtroUnidade) return false
    return true
  })

  const obrasAtrasadas = obras.filter((o) => o.status === 'atrasada').length
  const obrasParalisadas = obras.filter((o) => o.status === 'nao-iniciada').length
  const obrasComNC = obras.filter((o) => o.temNC).length

  // Calcular centro do mapa baseado nas obras
  const centerLat = obras.reduce((sum, o) => sum + o.lat, 0) / obras.length
  const centerLng = obras.reduce((sum, o) => sum + o.lng, 0) / obras.length

  // Componente do mapa (renderizado apenas quando disponível)
  const renderMap = () => {
    if (!mapReady || !MapComponent) {
      return (
        <div
          style={{
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#94a3b8',
            backgroundColor: '#0f172a',
          }}
        >
          Carregando mapa...
        </div>
      )
    }

    const { MapContainer, TileLayer, Marker, Popup } = MapComponent

    // Importar e configurar Leaflet apenas no cliente
    if (typeof window !== 'undefined') {
      const L = require('leaflet')
      delete (L.Icon.Default.prototype as any)._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl:
          'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      const createCustomIcon = (color: string, hasNC: boolean) => {
        return L.divIcon({
          className: 'custom-marker',
          html: `
            <div style="
              width: 32px;
              height: 32px;
              background-color: ${color};
              border: 3px solid #ffffff;
              border-radius: 50%;
              box-shadow: 0 2px 8px rgba(0,0,0,0.3);
              position: relative;
            ">
              ${hasNC ? '<div style="position: absolute; top: -4px; right: -4px; width: 12px; height: 12px; background-color: #dc2626; border: 2px solid #ffffff; border-radius: 50%;"></div>' : ''}
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        })
      }

      return (
        <MapContainer
          key="map-container"
          center={[centerLat, centerLng]}
          zoom={13}
          style={{ height: '100%', width: '100%', zIndex: 1 }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          />
          {obrasFiltradas.map((obra) => {
            const color = getStatusColor(obra.status)
            const icon = createCustomIcon(color, obra.temNC)

            return (
              <Marker
                key={obra.id}
                position={[obra.lat, obra.lng]}
                icon={icon}
                eventHandlers={{
                  click: () => setSelectedObra(obra),
                }}
              >
                <Popup>
                  <div style={{ color: '#000', minWidth: '200px' }}>
                    <h3 style={{ margin: '0 0 8px 0', fontSize: '16px', fontWeight: 'bold' }}>
                      {obra.nome}
                    </h3>
                    <p style={{ margin: '4px 0', fontSize: '12px' }}>
                      <strong>Status:</strong> {getStatusLabel(obra.status)}
                    </p>
                    <p style={{ margin: '4px 0', fontSize: '12px' }}>
                      <strong>Avanço:</strong> {obra.avancoFisico}%
                    </p>
                    <p style={{ margin: '4px 0', fontSize: '12px' }}>
                      <strong>Endereço:</strong> {obra.endereco}
                    </p>
                    {obra.temNC && (
                      <p style={{ margin: '4px 0', fontSize: '12px', color: '#dc2626' }}>
                        ⚠️ Não Conformidade Aberta
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            )
          })}
        </MapContainer>
      )
    }

    return null
  }

  // Usar 'gestor' como padrão se não houver perfil (modo desenvolvimento)
  const currentProfile = profile || 'gestor'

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
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Painel Global</h1>
          <p style={{ color: '#cbd5e1', marginBottom: '16px' }}>
            Visão estratégica consolidada - Lei 14.133/2021
          </p>
          <div
            style={{
              padding: '12px 16px',
              backgroundColor: '#1e3a8a',
              borderRadius: '6px',
              fontSize: '12px',
              color: '#cbd5e1',
            }}
          >
            <strong>Base Legal:</strong> Art. 11 e Art. 117 - Lei 14.133/2021
          </div>
        </div>

        {/* Alertas Visuais Integrados */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: '16px',
            marginBottom: '24px',
          }}
        >
          <div
            style={{
              backgroundColor: '#7f1d1d',
              border: '1px solid #dc2626',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '32px' }}>⚠️</div>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 'bold' }}>Obras Atrasadas</div>
              <div style={{ color: '#fca5a5', fontSize: '24px', fontWeight: 'bold' }}>
                {obrasAtrasadas}
              </div>
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#78350f',
              border: '1px solid #f59e0b',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '32px' }}>⏸️</div>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 'bold' }}>Obras Paralisadas</div>
              <div style={{ color: '#fcd34d', fontSize: '24px', fontWeight: 'bold' }}>
                {obrasParalisadas}
              </div>
            </div>
          </div>
          <div
            style={{
              backgroundColor: '#7f1d1d',
              border: '1px solid #dc2626',
              borderRadius: '8px',
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
            }}
          >
            <div style={{ fontSize: '32px' }}>❌</div>
            <div>
              <div style={{ color: '#ffffff', fontWeight: 'bold' }}>Obras com NC Aberta</div>
              <div style={{ color: '#fca5a5', fontSize: '24px', fontWeight: 'bold' }}>
                {obrasComNC}
              </div>
            </div>
          </div>
        </div>

        {/* Filtros Globais */}
        <div
          style={{
            backgroundColor: '#020617',
            border: '1px solid #1e293b',
            borderRadius: '8px',
            padding: '20px',
            marginBottom: '24px',
          }}
        >
          <h3 style={{ fontSize: '16px', marginBottom: '16px', color: '#ffffff' }}>
            Filtros Globais
          </h3>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Status da Obra
              </label>
              <select
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value)}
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
                <option value="todos">Todos</option>
                <option value="em-andamento">Em Execução</option>
                <option value="alerta">Atrasada</option>
                <option value="atrasada">Atrasada</option>
                <option value="concluida">Concluída</option>
                <option value="nao-iniciada">Paralisada</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Unidade Gestora
              </label>
              <select
                value={filtroUnidade}
                onChange={(e) => setFiltroUnidade(e.target.value)}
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
                <option value="todos">Todas</option>
                <option value="Secretaria de Obras">Secretaria de Obras</option>
                <option value="Secretaria de Educação">Secretaria de Educação</option>
                <option value="Secretaria de Saúde">Secretaria de Saúde</option>
              </select>
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  color: '#94a3b8',
                  fontSize: '12px',
                  marginBottom: '8px',
                }}
              >
                Tipo de Gráfico
              </label>
              <select
                value={tipoGrafico}
                onChange={(e) => setTipoGrafico(e.target.value as 'percentual' | 'categoria')}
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
                <option value="percentual">Percentual de Execução</option>
                <option value="categoria">Status Categórico</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mapa Global Georreferenciado */}
        <div style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            Mapa Global Georreferenciado
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '0',
              position: 'relative',
              height: '600px',
              overflow: 'hidden',
            }}
          >
            {renderMap()}

            {/* Legenda do Mapa - Canto Superior Direito */}
            <div
              style={{
                position: 'absolute',
                top: '16px',
                right: '16px',
                backgroundColor: 'rgba(2, 6, 23, 0.95)',
                border: '1px solid #1e293b',
                borderRadius: '8px',
                padding: '16px',
                zIndex: 1000,
                minWidth: '200px',
              }}
            >
              <div
                style={{
                  fontSize: '14px',
                  fontWeight: 'bold',
                  marginBottom: '12px',
                  color: '#ffffff',
                }}
              >
                Legenda
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#22c55e',
                      border: '2px solid #ffffff',
                    }}
                  />
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Em Execução</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#f59e0b',
                      border: '2px solid #ffffff',
                    }}
                  />
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Atrasada</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div
                    style={{
                      width: '16px',
                      height: '16px',
                      borderRadius: '50%',
                      backgroundColor: '#dc2626',
                      border: '2px solid #ffffff',
                    }}
                  />
                  <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Paralisada</span>
                </div>
                <div
                  style={{
                    marginTop: '8px',
                    paddingTop: '8px',
                    borderTop: '1px solid #334155',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div
                      style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: '#dc2626',
                        border: '2px solid #ffffff',
                      }}
                    />
                    <span style={{ fontSize: '12px', color: '#cbd5e1' }}>Com NC Aberta</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Instrução no canto inferior esquerdo */}
            <div
              style={{
                position: 'absolute',
                bottom: '16px',
                left: '16px',
                backgroundColor: 'rgba(2, 6, 23, 0.95)',
                border: '1px solid #1e293b',
                borderRadius: '6px',
                padding: '12px 16px',
                zIndex: 1000,
                fontSize: '12px',
                color: '#cbd5e1',
              }}
            >
              Selecione uma obra na lista ou no mapa para ver detalhes.
            </div>
          </div>
        </div>

        {/* Gráfico de Barras */}
        <div style={{ marginBottom: '32px' }}>
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginBottom: '16px',
              color: '#ffffff',
            }}
          >
            Gráfico de Barras - Andamento das Obras
          </h2>
          <div
            style={{
              backgroundColor: '#020617',
              border: '1px solid #1e293b',
              borderRadius: '8px',
              padding: '24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-end',
                gap: '16px',
                height: '300px',
                padding: '20px',
              }}
            >
              {obrasFiltradas.map((obra) => {
                const color = getStatusColor(obra.status)
                const height =
                  tipoGrafico === 'percentual'
                    ? (obra.avancoFisico / 100) * 250
                    : obra.status === 'concluida'
                    ? 250
                    : obra.status === 'atrasada'
                    ? 100
                    : obra.status === 'alerta'
                    ? 150
                    : obra.status === 'em-andamento'
                    ? 200
                    : 50

                return (
                  <div
                    key={obra.id}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                    onClick={() => setSelectedObra(obra)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)'
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: `${height}px`,
                        backgroundColor: color,
                        borderRadius: '4px 4px 0 0',
                        marginBottom: '8px',
                        display: 'flex',
                        alignItems: 'flex-end',
                        justifyContent: 'center',
                        paddingBottom: '8px',
                        color: '#ffffff',
                        fontWeight: 'bold',
                        fontSize: '12px',
                      }}
                    >
                      {tipoGrafico === 'percentual' ? `${obra.avancoFisico}%` : ''}
                    </div>
                    <div
                      style={{
                        fontSize: '10px',
                        color: '#94a3b8',
                        textAlign: 'center',
                        writingMode: 'vertical-rl',
                        textOrientation: 'mixed',
                        height: '60px',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {obra.nome}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        {/* Pop-up de Detalhe */}
        {selectedObra && (
          <div
            style={{
              position: 'fixed',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              backgroundColor: '#020617',
              border: '2px solid #1e293b',
              borderRadius: '12px',
              padding: '24px',
              maxWidth: '500px',
              width: '90%',
              zIndex: 2000,
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '16px',
              }}
            >
              <h3 style={{ fontSize: '20px', fontWeight: 'bold', color: '#ffffff' }}>
                {selectedObra.nome}
              </h3>
              <button
                onClick={() => setSelectedObra(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#94a3b8',
                  fontSize: '24px',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Endereço
                </div>
                <div style={{ color: '#ffffff', fontSize: '14px' }}>
                  {selectedObra.endereco}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Status
                </div>
                <div
                  style={{
                    color: getStatusColor(selectedObra.status),
                    fontSize: '14px',
                    fontWeight: 'bold',
                  }}
                >
                  {getStatusLabel(selectedObra.status)}
                </div>
              </div>
              <div>
                <div style={{ color: '#94a3b8', fontSize: '12px', marginBottom: '4px' }}>
                  Avanço Físico
                </div>
                <div style={{ color: '#ffffff', fontSize: '14px' }}>
                  {selectedObra.avancoFisico}%
                </div>
              </div>
              <button
                style={{
                  marginTop: '16px',
                  padding: '12px 24px',
                  backgroundColor: '#3b82f6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                }}
                onClick={() => {
                  setSelectedObra(null)
                  window.location.href = `/contratos/ativos`
                }}
              >
                Acessar Contrato Completo →
              </button>
            </div>
          </div>
        )}

        {/* Overlay para fechar pop-up */}
        {selectedObra && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.7)',
              zIndex: 1999,
            }}
            onClick={() => setSelectedObra(null)}
          />
        )}
      </main>
    </LayoutComMenu>
  )
}
