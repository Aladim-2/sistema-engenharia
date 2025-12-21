'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

export type ProfileType = 'gestor' | 'fiscal' | null

interface ProfileContextType {
  profile: ProfileType
  setProfile: (profile: ProfileType) => void
}

const ProfileContext = createContext<ProfileContextType | undefined>(undefined)

export function ProfileProvider({ children }: { children: ReactNode }) {
  // Por padrão, definir como 'gestor' para desenvolvimento (sem login)
  const [profile, setProfile] = useState<ProfileType>('gestor')

  // Load profile from localStorage on mount (se existir)
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedProfile = localStorage.getItem('sigef-profile') as ProfileType
        if (savedProfile === 'gestor' || savedProfile === 'fiscal') {
          setProfile(savedProfile)
        } else {
          // Se não houver perfil salvo, usar 'gestor' como padrão
          setProfile('gestor')
        }
      } catch (error) {
        console.error('Erro ao carregar perfil do localStorage:', error)
        // Em caso de erro, usar 'gestor' como padrão
        setProfile('gestor')
      }
    }
  }, [])

  // Save profile to localStorage when it changes
  const handleSetProfile = (newProfile: ProfileType) => {
    setProfile(newProfile)
    if (typeof window !== 'undefined') {
      try {
        if (newProfile) {
          localStorage.setItem('sigef-profile', newProfile)
        } else {
          localStorage.removeItem('sigef-profile')
        }
      } catch (error) {
        console.error('Erro ao salvar perfil no localStorage:', error)
      }
    }
  }

  return (
    <ProfileContext.Provider value={{ profile, setProfile: handleSetProfile }}>
      {children}
    </ProfileContext.Provider>
  )
}

export function useProfile() {
  const context = useContext(ProfileContext)
  if (context === undefined) {
    throw new Error('useProfile must be used within a ProfileProvider')
  }
  return context
}

