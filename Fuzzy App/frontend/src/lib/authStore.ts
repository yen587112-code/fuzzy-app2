import { useSyncExternalStore } from 'react'
import { authApi } from './authApi'
import type { AuthUser, LoginPayload, RegisterPayload, UpdateProfilePayload } from './authApi'

type AuthState = {
  token: string | null
  user: AuthUser | null
  loading: boolean
  error: string | null
}

type AuthSnapshot = AuthState & {
  isAuthenticated: boolean
}

const TOKEN_KEY = 'fuzzy_auth_token'
const USER_KEY = 'fuzzy_auth_user'
const subscribers = new Set<() => void>()

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY)
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

let state: AuthState = {
  token: localStorage.getItem(TOKEN_KEY),
  user: readUser(),
  loading: false,
  error: null,
}

let snapshot: AuthSnapshot = {
  ...state,
  isAuthenticated: Boolean(state.token && state.user),
}

function persist(nextState: AuthState) {
  if (nextState.token) {
    localStorage.setItem(TOKEN_KEY, nextState.token)
  } else {
    localStorage.removeItem(TOKEN_KEY)
  }

  if (nextState.user) {
    localStorage.setItem(USER_KEY, JSON.stringify(nextState.user))
  } else {
    localStorage.removeItem(USER_KEY)
  }
}

function emit() {
  subscribers.forEach((subscriber) => subscriber())
  window.dispatchEvent(new CustomEvent('fuzzy-auth-change'))
}

function setAuthState(partial: Partial<AuthState>) {
  state = { ...state, ...partial }
  snapshot = {
    ...state,
    isAuthenticated: Boolean(state.token && state.user),
  }
  persist(state)
  emit()
}

function getSnapshot(): AuthSnapshot {
  return snapshot
}

export function subscribeAuthStore(callback: () => void) {
  subscribers.add(callback)
  return () => subscribers.delete(callback)
}

export function useAuthStore() {
  return useSyncExternalStore(subscribeAuthStore, getSnapshot, getSnapshot)
}

export const authStore = {
  getState: getSnapshot,

  clearError() {
    setAuthState({ error: null })
  },

  async login(payload: LoginPayload) {
    setAuthState({ loading: true, error: null })
    try {
      const { token, user } = await authApi.login(payload)
      setAuthState({ token, user, loading: false, error: null })
      return user
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed'
      setAuthState({ loading: false, error: message })
      throw error
    }
  },

  async register(payload: RegisterPayload) {
    setAuthState({ loading: true, error: null })
    try {
      const { token, user } = await authApi.register(payload)
      setAuthState({ token, user, loading: false, error: null })
      return user
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Register failed'
      setAuthState({ loading: false, error: message })
      throw error
    }
  },

  async loadProfile() {
    if (!state.token) return null

    setAuthState({ loading: true, error: null })
    try {
      const user = await authApi.getProfile(state.token)
      setAuthState({ user, loading: false, error: null })
      return user
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cannot load profile'
      setAuthState({ token: null, user: null, loading: false, error: message })
      throw error
    }
  },

  async updateProfile(payload: UpdateProfilePayload) {
    if (!state.token) {
      const error = new Error('You need to sign in first')
      setAuthState({ error: error.message })
      throw error
    }

    setAuthState({ loading: true, error: null })
    try {
      const user = await authApi.updateProfile(state.token, payload)
      setAuthState({ user, loading: false, error: null })
      return user
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Cannot update profile'
      setAuthState({ loading: false, error: message })
      throw error
    }
  },

  logout() {
    setAuthState({ token: null, user: null, loading: false, error: null })
  },
}
