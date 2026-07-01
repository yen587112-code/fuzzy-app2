export type AuthUser = {
  id: string
  name: string
  email: string
  phone?: string
  avatar?: string
  role?: 'admin' | 'customer'
}

export type LoginPayload = {
  email: string
  password: string
}

export type RegisterPayload = LoginPayload & {
  name: string
}

export type UpdateProfilePayload = {
  name: string
  email: string
  phone?: string
}

type AuthResponse = {
  token: string
  user: AuthUser
}

type ApiEnvelope = {
  token?: string
  accessToken?: string
  data?: {
    token?: string
    accessToken?: string
    user?: AuthUser
  }
  user?: AuthUser
}

type StoredUser = AuthUser & {
  password: string
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || ''
const MOCK_USERS_KEY = 'fuzzy_mock_users'
const MOCK_ADMIN: StoredUser = {
  id: 'admin-root',
  name: 'Admin',
  email: 'nga548833@gmail.com',
  password: '12345678',
  phone: '',
  avatar: '/assets/images/icons/profile1.png',
  role: 'admin',
}

function readMockUsers() {
  try {
    const raw = localStorage.getItem(MOCK_USERS_KEY)
    return raw ? (JSON.parse(raw) as StoredUser[]) : []
  } catch {
    return []
  }
}

function saveMockUsers(users: StoredUser[]) {
  localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users))
}

function publicUser(user: StoredUser): AuthUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    role: user.role || 'customer',
  }
}

function createToken(user: AuthUser) {
  return `mock-${btoa(`${user.id}:${user.email}:${Date.now()}`)}`
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  })

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(data.message || data.error || 'Request failed')
  }

  return data as T
}

function normalizeAuthResponse(response: ApiEnvelope): AuthResponse {
  const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken
  const user = response.user || response.data?.user

  if (!token || !user) {
    throw new Error('Invalid auth response')
  }

  return { token, user }
}

async function mockLogin(payload: LoginPayload): Promise<AuthResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 250))
  const user = [MOCK_ADMIN, ...readMockUsers()].find(
    (item) => item.email.toLowerCase() === payload.email.toLowerCase() && item.password === payload.password,
  )

  if (!user) {
    throw new Error('Email or password is incorrect')
  }

  const safeUser = publicUser(user)
  return { token: createToken(safeUser), user: safeUser }
}

async function mockRegister(payload: RegisterPayload): Promise<AuthResponse> {
  await new Promise((resolve) => window.setTimeout(resolve, 250))
  const users = readMockUsers()
  const email = payload.email.trim().toLowerCase()

  if (users.some((user) => user.email.toLowerCase() === email)) {
    throw new Error('Email is already registered')
  }

  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: payload.name.trim(),
    email,
    password: payload.password,
    phone: '',
    avatar: '/assets/images/icons/profile1.png',
    role: 'customer',
  }

  saveMockUsers([...users, user])
  const safeUser = publicUser(user)
  return { token: createToken(safeUser), user: safeUser }
}

async function mockGetProfile(token: string): Promise<AuthUser> {
  await new Promise((resolve) => window.setTimeout(resolve, 150))
  if (!token) {
    throw new Error('Missing token')
  }

  const lastUser = localStorage.getItem('fuzzy_auth_user')
  if (lastUser) {
    return JSON.parse(lastUser) as AuthUser
  }

  throw new Error('Profile not found')
}

async function mockUpdateProfile(payload: UpdateProfilePayload): Promise<AuthUser> {
  await new Promise((resolve) => window.setTimeout(resolve, 200))
  const users = readMockUsers()
  const current = localStorage.getItem('fuzzy_auth_user')
  const currentUser = current ? (JSON.parse(current) as AuthUser) : null
  const id = currentUser?.id
  const nextUser: AuthUser = {
    id: id || crypto.randomUUID(),
    name: payload.name.trim(),
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone?.trim(),
    avatar: currentUser?.avatar || '/assets/images/icons/profile1.png',
    role: currentUser?.role || 'customer',
  }

  saveMockUsers(
    users.map((user) =>
      user.id === id
        ? {
            ...user,
            name: nextUser.name,
            email: nextUser.email,
            phone: nextUser.phone,
          }
        : user,
    ),
  )

  return nextUser
}

export const authApi = {
  async login(payload: LoginPayload) {
    if (!API_BASE_URL) return mockLogin(payload)
    return normalizeAuthResponse(
      await apiRequest<ApiEnvelope>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    )
  },

  async register(payload: RegisterPayload) {
    if (!API_BASE_URL) return mockRegister(payload)
    return normalizeAuthResponse(
      await apiRequest<ApiEnvelope>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    )
  },

  async getProfile(token: string) {
    if (!API_BASE_URL) return mockGetProfile(token)
    const response = await apiRequest<ApiEnvelope>('/auth/profile', {
      headers: { Authorization: `Bearer ${token}` },
    })
    const user = response.user || response.data?.user
    if (!user) throw new Error('Invalid profile response')
    return user
  },

  async updateProfile(token: string, payload: UpdateProfilePayload) {
    if (!API_BASE_URL) return mockUpdateProfile(payload)
    const response = await apiRequest<ApiEnvelope>('/auth/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload),
    })
    const user = response.user || response.data?.user
    if (!user) throw new Error('Invalid profile response')
    return user
  },
}
