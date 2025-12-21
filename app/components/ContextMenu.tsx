'use client'

import { useEffect, useRef, useState } from 'react'

interface ContextMenuProps {
  x: number
  y: number
  onClose: () => void
  items: Array<{
    label: string
    icon?: string
    onClick: () => void
    disabled?: boolean
    danger?: boolean
  }>
}

export default function ContextMenu({ x, y, onClose, items }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        onClose()
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onClose])

  // Ajustar posição se o menu sair da tela
  const [adjustedPosition, setAdjustedPosition] = useState({ x, y })

  useEffect(() => {
    if (menuRef.current) {
      const rect = menuRef.current.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight

      let newX = x
      let newY = y

      if (x + rect.width > viewportWidth) {
        newX = viewportWidth - rect.width - 10
      }
      if (y + rect.height > viewportHeight) {
        newY = viewportHeight - rect.height - 10
      }

      setAdjustedPosition({ x: newX, y: newY })
    }
  }, [x, y])

  return (
    <div
      ref={menuRef}
      style={{
        position: 'fixed',
        left: `${adjustedPosition.x}px`,
        top: `${adjustedPosition.y}px`,
        backgroundColor: '#020617',
        border: '1px solid #334155',
        borderRadius: '8px',
        padding: '4px',
        minWidth: '180px',
        boxShadow: '0 8px 16px rgba(0, 0, 0, 0.5)',
        zIndex: 10000,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      {items.map((item, index) => (
        <button
          key={index}
          onClick={() => {
            if (!item.disabled) {
              item.onClick()
              onClose()
            }
          }}
          disabled={item.disabled}
          style={{
            width: '100%',
            padding: '10px 12px',
            backgroundColor: 'transparent',
            border: 'none',
            borderRadius: '4px',
            color: item.disabled ? '#64748b' : item.danger ? '#dc2626' : '#cbd5e1',
            fontSize: '14px',
            textAlign: 'left',
            cursor: item.disabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            transition: 'background-color 0.2s',
          }}
          onMouseEnter={(e) => {
            if (!item.disabled) {
              e.currentTarget.style.backgroundColor = item.danger ? '#7f1d1d' : '#1e293b'
            }
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent'
          }}
        >
          {item.icon && <span style={{ fontSize: '16px' }}>{item.icon}</span>}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  )
}















