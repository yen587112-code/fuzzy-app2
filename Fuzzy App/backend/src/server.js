import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { dirname, join } from 'node:path'

const PORT = Number(process.env.PORT || 4000)
const JWT_SECRET = process.env.JWT_SECRET || 'replace-this-secret-in-production'
const JWT_EXPIRES_IN_SECONDS = Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 24 * 7)
const BASE_URL = process.env.BASE_URL || `http://localhost:${PORT}`
const ADMIN_API_KEY = process.env.ADMIN_API_KEY || 'fuzzy-admin-dev-key'
const ADMIN_EMAIL = normalizeEmail(process.env.ADMIN_EMAIL || 'admin@fuzzy.local')
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@123456'
const DB_PATH = process.env.DB_PATH || join(process.cwd(), 'data', 'db.json')

const defaultDatabase = {
  users: [],
  categories: [
    {
      id: 'sofa',
      name: 'Sofa',
      slug: 'sofa',
      description: 'Comfortable sofas for modern living rooms',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'chair',
      name: 'Chair',
      slug: 'chair',
      description: 'Accent chairs, lounge chairs and dining chairs',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'table',
      name: 'Table',
      slug: 'table',
      description: 'Coffee tables, side tables and work tables',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'cabinets',
      name: 'Cabinets',
      slug: 'cabinets',
      description: 'Storage cabinets for home organization',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'cupboard',
      name: 'Cupboard',
      slug: 'cupboard',
      description: 'Cupboards for kitchen and living spaces',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'lamp',
      name: 'Lamp',
      slug: 'lamp',
      description: 'Lighting for warm interior details',
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
  ],
  products: [
    {
      id: 'buddy-chair',
      slug: 'buddy-chair',
      name: 'Buddy Chair',
      subtitle: 'Modern saddle arms',
      description: 'A compact chair with a soft profile for mobile-first product browsing.',
      price: 14,
      previousPrice: 20,
      stock: 32,
      rating: 4.5,
      images: [
        {
          url: '/assets/images/product/1.png',
          alt: 'Buddy Chair',
          width: 720,
          height: 720,
        },
      ],
      categoryId: 'chair',
      sizes: ['S', 'M', 'L'],
      colors: [
        { name: 'Gray', hex: '#8E8E8E' },
        { name: 'Black', hex: '#222222' },
      ],
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'wingback-chair',
      slug: 'wingback-chair',
      name: 'Wingback Chair',
      subtitle: 'Modern arms chairs',
      description: 'A wingback lounge chair with mobile-optimized product imagery.',
      price: 25,
      previousPrice: 35,
      stock: 18,
      rating: 4.5,
      images: [
        {
          url: '/assets/images/product/3.png',
          alt: 'Wingback Chair',
          width: 720,
          height: 720,
        },
      ],
      categoryId: 'chair',
      sizes: ['M', 'L'],
      colors: [
        { name: 'Brown', hex: '#7A5230' },
        { name: 'Cream', hex: '#E7DDC8' },
      ],
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
    {
      id: 'mid-century-sofa',
      slug: 'mid-century-sofa',
      name: 'Mid Century Sofa',
      subtitle: 'Modern arms Sofa',
      description: 'A statement sofa with configurable color and stock data.',
      price: 999,
      previousPrice: null,
      stock: 7,
      rating: 4.5,
      images: [
        {
          url: '/assets/images/product/4.png',
          alt: 'Mid Century Sofa',
          width: 960,
          height: 720,
        },
      ],
      categoryId: 'sofa',
      sizes: ['2 seats', '3 seats'],
      colors: [
        { name: 'Olive', hex: '#6F7B4B' },
        { name: 'Charcoal', hex: '#30343B' },
      ],
      isActive: true,
      createdAt: '2026-06-29T00:00:00.000Z',
      updatedAt: '2026-06-29T00:00:00.000Z',
    },
  ],
  orders: [
    {
      id: 'ORD-1001',
      customerName: 'Nguyen An',
      customerEmail: 'an.nguyen@example.com',
      customerPhone: '+84 901 234 567',
      shippingAddress: '790 Hyde Park Rd, Ontario',
      paymentMethod: 'Cash on delivery',
      status: 'processing',
      items: [
        {
          productId: 'buddy-chair',
          name: 'Buddy Chair',
          image: '/assets/images/product/1.png',
          price: 14,
          quantity: 2,
        },
        {
          productId: 'wingback-chair',
          name: 'Wingback Chair',
          image: '/assets/images/product/3.png',
          price: 25,
          quantity: 1,
        },
      ],
      subtotal: 53,
      shippingFee: 20,
      discount: 0,
      total: 73,
      note: 'Call before delivery',
      createdAt: '2026-06-29T09:30:00.000Z',
      updatedAt: '2026-06-29T09:30:00.000Z',
    },
    {
      id: 'ORD-1002',
      customerName: 'Linh Tran',
      customerEmail: 'linh.tran@example.com',
      customerPhone: '+84 902 345 678',
      shippingAddress: '221 Queen St, Toronto',
      paymentMethod: 'Visa',
      status: 'shipped',
      items: [
        {
          productId: 'mid-century-sofa',
          name: 'Mid Century Sofa',
          image: '/assets/images/product/4.png',
          price: 999,
          quantity: 1,
        },
      ],
      subtotal: 999,
      shippingFee: 20,
      discount: 0,
      total: 1019,
      note: '',
      createdAt: '2026-06-28T14:10:00.000Z',
      updatedAt: '2026-06-29T07:45:00.000Z',
    },
  ],
}

function loadDatabase() {
  if (!existsSync(DB_PATH)) {
    mkdirSync(dirname(DB_PATH), { recursive: true })
    writeFileSync(DB_PATH, JSON.stringify(defaultDatabase, null, 2))
    return structuredClone(defaultDatabase)
  }

  const parsed = JSON.parse(readFileSync(DB_PATH, 'utf8'))

  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    categories: Array.isArray(parsed.categories) ? parsed.categories : defaultDatabase.categories,
    products: Array.isArray(parsed.products) ? parsed.products : defaultDatabase.products,
    orders: Array.isArray(parsed.orders) ? parsed.orders : defaultDatabase.orders,
  }
}

const db = loadDatabase()
const users = new Map(db.users.map((user) => [user.id, user]))
const oauthStates = new Map()

const oauthProviders = {
  google: {
    authUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
    scope: 'openid email profile',
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: process.env.GOOGLE_REDIRECT_URI || `${BASE_URL}/api/auth/oauth/google/callback`,
  },
  facebook: {
    authUrl: 'https://www.facebook.com/v20.0/dialog/oauth',
    tokenUrl: 'https://graph.facebook.com/v20.0/oauth/access_token',
    userInfoUrl: 'https://graph.facebook.com/me?fields=id,name,email,picture',
    scope: 'email,public_profile',
    clientId: process.env.FACEBOOK_CLIENT_ID,
    clientSecret: process.env.FACEBOOK_CLIENT_SECRET,
    redirectUri: process.env.FACEBOOK_REDIRECT_URI || `${BASE_URL}/api/auth/oauth/facebook/callback`,
  },
}

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization,X-Admin-Key',
    'Content-Type': 'application/json; charset=utf-8',
  })

  if (statusCode === 204) {
    response.end()
    return
  }

  response.end(JSON.stringify(payload))
}

function sendHtml(response, statusCode, html) {
  response.writeHead(statusCode, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
  })
  response.end(html)
}

function saveDatabase() {
  db.users = Array.from(users.values())
  mkdirSync(dirname(DB_PATH), { recursive: true })
  writeFileSync(DB_PATH, JSON.stringify(db, null, 2))
}

function readBody(request) {
  return new Promise((resolve, reject) => {
    let body = ''

    request.on('data', (chunk) => {
      body += chunk

      if (body.length > 1_000_000) {
        request.destroy()
        reject(new Error('Request body is too large'))
      }
    })

    request.on('end', () => {
      if (!body) {
        resolve({})
        return
      }

      try {
        resolve(JSON.parse(body))
      } catch {
        reject(new Error('Request body must be valid JSON'))
      }
    })
  })
}

function slugify(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parseNumber(value, field, errors, options = {}) {
  if (value === undefined || value === null || value === '') {
    if (options.required) {
      errors[field] = `${field} is required`
    }

    return undefined
  }

  const number = Number(value)

  if (!Number.isFinite(number) || number < (options.min ?? 0)) {
    errors[field] = `${field} must be a valid number`
    return undefined
  }

  return number
}

function publicCategory(category) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
  }
}

function findCategory(idOrSlug) {
  return db.categories.find((category) => category.id === idOrSlug || category.slug === idOrSlug)
}

function publicProduct(product) {
  const category = findCategory(product.categoryId)

  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle,
    description: product.description,
    price: product.price,
    previousPrice: product.previousPrice,
    stock: product.stock,
    rating: product.rating,
    image: product.images?.[0]?.url || '',
    images: product.images || [],
    category: category?.name || product.categoryId,
    categoryId: product.categoryId,
    sizes: product.sizes || [],
    colors: product.colors || [],
    isActive: product.isActive,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  }
}

function publicOrder(order) {
  return {
    id: order.id,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingAddress: order.shippingAddress,
    paymentMethod: order.paymentMethod,
    status: order.status,
    items: Array.isArray(order.items) ? order.items : [],
    subtotal: Number(order.subtotal || 0),
    shippingFee: Number(order.shippingFee || 0),
    discount: Number(order.discount || 0),
    total: Number(order.total || 0),
    note: order.note || '',
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  }
}

function validateImageInput(image, index, errors) {
  const url = String(image?.url || '').trim()

  if (!url) {
    errors[`images.${index}.url`] = 'Image URL is required'
  }

  return {
    url,
    alt: String(image?.alt || '').trim(),
    width: parseNumber(image?.width, `images.${index}.width`, errors, { min: 1 }) || null,
    height: parseNumber(image?.height, `images.${index}.height`, errors, { min: 1 }) || null,
  }
}

function validateColorsInput(colors, errors) {
  if (!Array.isArray(colors)) {
    errors.colors = 'Colors must be an array'
    return []
  }

  return colors.map((color, index) => {
    const name = String(color?.name || '').trim()
    const hex = String(color?.hex || '').trim()

    if (!name) {
      errors[`colors.${index}.name`] = 'Color name is required'
    }

    if (!/^#[0-9A-Fa-f]{6}$/.test(hex)) {
      errors[`colors.${index}.hex`] = 'Color hex must use #RRGGBB format'
    }

    return { name, hex }
  })
}

function validateProductInput(input, options = { partial: false, currentId: null }) {
  const errors = {}
  const product = {}

  if (!options.partial || input.name !== undefined) {
    const name = String(input.name || '').trim()

    if (name.length < 2) {
      errors.name = 'Product name must contain at least 2 characters'
    } else {
      product.name = name
    }
  }

  if (!options.partial || input.price !== undefined) {
    const price = parseNumber(input.price, 'price', errors, { required: !options.partial, min: 0 })

    if (price !== undefined) {
      product.price = price
    }
  }

  if (!options.partial || input.stock !== undefined) {
    const stock = parseNumber(input.stock, 'stock', errors, { required: !options.partial, min: 0 })

    if (stock !== undefined) {
      product.stock = Math.floor(stock)
    }
  }

  if (!options.partial || input.categoryId !== undefined) {
    const categoryId = String(input.categoryId || '').trim()

    if (!findCategory(categoryId)) {
      errors.categoryId = 'Category does not exist'
    } else {
      product.categoryId = categoryId
    }
  }

  if (input.slug !== undefined || (!options.partial && input.name !== undefined)) {
    const slug = slugify(input.slug || input.name)
    const duplicate = db.products.find((item) => item.slug === slug && item.id !== options.currentId)

    if (!slug) {
      errors.slug = 'Slug is required'
    } else if (duplicate) {
      errors.slug = 'Slug is already used by another product'
    } else {
      product.slug = slug
    }
  }

  for (const field of ['subtitle', 'description']) {
    if (input[field] !== undefined) {
      product[field] = String(input[field] || '').trim()
    }
  }

  if (input.previousPrice !== undefined) {
    product.previousPrice = input.previousPrice === null ? null : parseNumber(input.previousPrice, 'previousPrice', errors, { min: 0 })
  }

  if (input.rating !== undefined) {
    product.rating = parseNumber(input.rating, 'rating', errors, { min: 0 })
  }

  if (!options.partial || input.images !== undefined) {
    if (!Array.isArray(input.images) || input.images.length === 0) {
      errors.images = 'At least one image is required'
    } else {
      product.images = input.images.map((image, index) => validateImageInput(image, index, errors))
    }
  }

  if (input.sizes !== undefined) {
    if (!Array.isArray(input.sizes)) {
      errors.sizes = 'Sizes must be an array'
    } else {
      product.sizes = input.sizes.map((size) => String(size || '').trim()).filter(Boolean)
    }
  }

  if (input.colors !== undefined) {
    product.colors = validateColorsInput(input.colors, errors)
  }

  if (input.isActive !== undefined) {
    product.isActive = Boolean(input.isActive)
  }

  return { errors, product }
}

function validateCategoryInput(input, options = { partial: false, currentId: null }) {
  const errors = {}
  const category = {}

  if (!options.partial || input.name !== undefined) {
    const name = String(input.name || '').trim()

    if (name.length < 2) {
      errors.name = 'Category name must contain at least 2 characters'
    } else {
      category.name = name
    }
  }

  if (input.slug !== undefined || (!options.partial && input.name !== undefined)) {
    const slug = slugify(input.slug || input.name)
    const duplicate = db.categories.find((item) => item.slug === slug && item.id !== options.currentId)

    if (!slug) {
      errors.slug = 'Slug is required'
    } else if (duplicate) {
      errors.slug = 'Slug is already used by another category'
    } else {
      category.slug = slug
    }
  }

  if (input.description !== undefined) {
    category.description = String(input.description || '').trim()
  }

  if (input.isActive !== undefined) {
    category.isActive = Boolean(input.isActive)
  }

  return { errors, category }
}

function validateOrderInput(input) {
  const errors = {}
  const order = {}
  const allowedStatuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled']

  if (input.status !== undefined) {
    const status = String(input.status || '').trim()

    if (!allowedStatuses.includes(status)) {
      errors.status = 'Order status is invalid'
    } else {
      order.status = status
    }
  }

  if (input.note !== undefined) {
    order.note = String(input.note || '').trim()
  }

  return { errors, order }
}

function base64UrlEncode(value) {
  return Buffer.from(value).toString('base64url')
}

function base64UrlJson(value) {
  return base64UrlEncode(JSON.stringify(value))
}

function signToken(payload) {
  const now = Math.floor(Date.now() / 1000)
  const tokenPayload = {
    ...payload,
    iat: now,
    exp: now + JWT_EXPIRES_IN_SECONDS,
  }
  const header = base64UrlJson({ alg: 'HS256', typ: 'JWT' })
  const body = base64UrlJson(tokenPayload)
  const signature = createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url')

  return `${header}.${body}.${signature}`
}

function verifyToken(token) {
  const [header, body, signature] = token.split('.')

  if (!header || !body || !signature) {
    throw authError('INVALID_TOKEN', 'Token is malformed')
  }

  const expectedSignature = createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url')
  const provided = Buffer.from(signature)
  const expected = Buffer.from(expectedSignature)

  if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) {
    throw authError('INVALID_TOKEN', 'Token signature is invalid')
  }

  const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'))

  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
    throw authError('TOKEN_EXPIRED', 'Token has expired')
  }

  return payload
}

function authError(code, message) {
  const error = new Error(message)
  error.statusCode = 401
  error.code = code
  return error
}

function hashPassword(password, salt = randomBytes(16).toString('base64url')) {
  const hash = pbkdf2Sync(password, salt, 120_000, 64, 'sha512').toString('base64url')
  return `${salt}:${hash}`
}

function verifyPassword(password, storedPassword) {
  const [salt, storedHash] = storedPassword.split(':')

  if (!salt || !storedHash) {
    return false
  }

  const hash = hashPassword(password, salt).split(':')[1]
  const provided = Buffer.from(hash)
  const expected = Buffer.from(storedHash)

  return provided.length === expected.length && timingSafeEqual(provided, expected)
}

function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase()
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

function isStrongPassword(password) {
  return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/.test(password)
}

function validateProfileInput(input, options = { requireName: false }) {
  const errors = {}
  const profile = {}

  if (options.requireName || input.fullName !== undefined) {
    const fullName = String(input.fullName || '').trim()

    if (fullName.length < 2) {
      errors.fullName = 'Full name must contain at least 2 characters'
    } else {
      profile.fullName = fullName
    }
  }

  if (input.phone !== undefined) {
    const phone = String(input.phone || '').trim()

    if (phone && !/^\+?[0-9\s.-]{8,20}$/.test(phone)) {
      errors.phone = 'Phone number is invalid'
    } else {
      profile.phone = phone
    }
  }

  if (input.birthDate !== undefined) {
    const birthDate = String(input.birthDate || '').trim()
    const date = new Date(`${birthDate}T00:00:00.000Z`)

    if (birthDate && (Number.isNaN(date.getTime()) || date > new Date())) {
      errors.birthDate = 'Birth date must be a valid date in the past'
    } else {
      profile.birthDate = birthDate
    }
  }

  if (input.avatarUrl !== undefined) {
    const avatarUrl = String(input.avatarUrl || '').trim()

    if (avatarUrl) {
      try {
        new URL(avatarUrl)
      } catch {
        errors.avatarUrl = 'Avatar URL is invalid'
      }
    }

    profile.avatarUrl = avatarUrl
  }

  return { errors, profile }
}

function validateAddressInput(input, options = { partial: false }) {
  const errors = {}
  const address = {}
  const requiredFields = ['recipientName', 'phone', 'line1', 'ward', 'district', 'city']

  for (const field of requiredFields) {
    if (!options.partial || input[field] !== undefined) {
      const value = String(input[field] || '').trim()

      if (!value) {
        errors[field] = `${field} is required`
      } else {
        address[field] = value
      }
    }
  }

  if (address.phone && !/^\+?[0-9\s.-]{8,20}$/.test(address.phone)) {
    errors.phone = 'Phone number is invalid'
  }

  for (const optionalField of ['line2', 'postalCode', 'note']) {
    if (input[optionalField] !== undefined) {
      address[optionalField] = String(input[optionalField] || '').trim()
    }
  }

  if (input.isDefault !== undefined) {
    address.isDefault = Boolean(input.isDefault)
  }

  return { errors, address }
}

function hasErrors(errors) {
  return Object.keys(errors).length > 0
}

function publicUser(user) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    birthDate: user.birthDate,
    avatarUrl: user.avatarUrl,
    authProvider: user.authProvider,
    role: user.role || 'user',
    addresses: user.addresses,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

function createSession(user) {
  const token = signToken({
    sub: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role || 'user',
  })

  return {
    tokenType: 'Bearer',
    accessToken: token,
    expiresIn: JWT_EXPIRES_IN_SECONDS,
    user: publicUser(user),
  }
}

function findUserByEmail(email) {
  for (const user of users.values()) {
    if (user.email === email) {
      return user
    }
  }

  return null
}

function createUser({ email, password, fullName, avatarUrl = '', authProvider = 'local', providerId = null, role = 'user' }) {
  const now = new Date().toISOString()
  const user = {
    id: randomBytes(12).toString('base64url'),
    email,
    passwordHash: password ? hashPassword(password) : null,
    fullName,
    phone: '',
    birthDate: '',
    avatarUrl,
    authProvider,
    providerId,
    role,
    addresses: [],
    createdAt: now,
    updatedAt: now,
  }

  users.set(user.id, user)
  saveDatabase()
  return user
}

function ensureAdminUser() {
  const existingAdmin = findUserByEmail(ADMIN_EMAIL)

  if (!existingAdmin) {
    createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      fullName: 'Fuzzy Admin',
      role: 'admin',
    })
    return
  }

  let changed = false

  if (existingAdmin.role !== 'admin') {
    existingAdmin.role = 'admin'
    changed = true
  }

  if (!existingAdmin.passwordHash) {
    existingAdmin.passwordHash = hashPassword(ADMIN_PASSWORD)
    changed = true
  }

  if (changed) {
    existingAdmin.updatedAt = new Date().toISOString()
    saveDatabase()
  }
}

function authenticate(request) {
  const authHeader = request.headers.authorization || ''
  const [scheme, token] = authHeader.split(' ')

  if (scheme !== 'Bearer' || !token) {
    throw authError('MISSING_TOKEN', 'Bearer token is required')
  }

  const payload = verifyToken(token)
  const user = users.get(payload.sub)

  if (!user) {
    throw authError('INVALID_TOKEN', 'Token user no longer exists')
  }

  return user
}

function requireAdmin(request) {
  if (request.headers['x-admin-key'] === ADMIN_API_KEY) {
    return
  }

  const user = authenticate(request)

  if (user.role !== 'admin') {
    const error = new Error('Admin permission is required')
    error.statusCode = 403
    error.code = 'FORBIDDEN'
    throw error
  }
}

function setDefaultAddress(user, addressId) {
  user.addresses = user.addresses.map((address) => ({
    ...address,
    isDefault: address.id === addressId,
  }))
}

function isConfiguredProvider(provider) {
  return Boolean(provider?.clientId && provider?.clientSecret)
}

async function exchangeOAuthCode(providerName, provider, code) {
  const tokenResponse = await fetch(provider.tokenUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: provider.clientId,
      client_secret: provider.clientSecret,
      redirect_uri: provider.redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  const tokenPayload = await tokenResponse.json()

  if (!tokenResponse.ok || !tokenPayload.access_token) {
    throw new Error(tokenPayload.error_description || tokenPayload.error || 'OAuth token exchange failed')
  }

  const profileResponse = await fetch(provider.userInfoUrl, {
    headers: { Authorization: `Bearer ${tokenPayload.access_token}` },
  })
  const profile = await profileResponse.json()

  if (!profileResponse.ok) {
    throw new Error(profile.error?.message || 'OAuth profile request failed')
  }

  if (providerName === 'facebook') {
    return {
      providerId: profile.id,
      email: normalizeEmail(profile.email),
      fullName: profile.name || 'Facebook User',
      avatarUrl: profile.picture?.data?.url || '',
    }
  }

  return {
    providerId: profile.sub,
    email: normalizeEmail(profile.email),
    fullName: profile.name || 'Google User',
    avatarUrl: profile.picture || '',
  }
}

function routeAddress(pathname) {
  const match = pathname.match(/^\/api\/users\/me\/addresses\/([^/]+)$/)
  return match?.[1] || null
}

function renderAdminLoginPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fuzzy Admin Login</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      font-family: Arial, sans-serif;
      color: #202124;
      background: #f6f7f9;
      display: grid;
      place-items: center;
      padding: 24px;
    }
    main {
      width: min(420px, 100%);
      background: #ffffff;
      border: 1px solid #d9dee7;
      border-radius: 8px;
      padding: 28px;
      box-shadow: 0 14px 36px rgba(29, 35, 46, 0.08);
    }
    h1 { margin: 0 0 8px; font-size: 28px; letter-spacing: 0; }
    p { margin: 0 0 22px; color: #667085; line-height: 1.5; }
    label { display: block; margin: 14px 0 6px; font-weight: 700; font-size: 14px; }
    input {
      width: 100%;
      height: 44px;
      border: 1px solid #cdd5df;
      border-radius: 6px;
      padding: 0 12px;
      font-size: 15px;
    }
    .password-row { position: relative; }
    .password-row button {
      position: absolute;
      right: 6px;
      top: 6px;
      height: 32px;
      border: 0;
      background: #eef2f6;
      border-radius: 5px;
      padding: 0 10px;
      cursor: pointer;
    }
    .submit {
      width: 100%;
      height: 44px;
      margin-top: 20px;
      border: 0;
      border-radius: 6px;
      background: #1f6feb;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }
    .message { min-height: 22px; margin-top: 14px; color: #b42318; font-size: 14px; }
    .hint { margin-top: 18px; padding: 12px; background: #f2f4f7; border-radius: 6px; font-size: 13px; color: #475467; }
  </style>
</head>
<body>
  <main>
    <h1>Fuzzy Admin</h1>
    <p>Sign in to manage products, categories, stock, sizes and colors.</p>
    <form id="loginForm">
      <label for="email">Email</label>
      <input id="email" name="email" type="email" value="${ADMIN_EMAIL}" autocomplete="username" required>
      <label for="password">Password</label>
      <div class="password-row">
        <input id="password" name="password" type="password" autocomplete="current-password" required>
        <button id="togglePassword" type="button">Show</button>
      </div>
      <button class="submit" type="submit">Sign in</button>
      <div id="message" class="message"></div>
    </form>
    <div class="hint">Default dev account: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}</div>
  </main>
  <script>
    const token = localStorage.getItem('fuzzy_admin_token')
    if (token) {
      location.href = '/admin/dashboard'
    }

    const form = document.getElementById('loginForm')
    const message = document.getElementById('message')
    const password = document.getElementById('password')
    const togglePassword = document.getElementById('togglePassword')

    togglePassword.addEventListener('click', () => {
      const isPassword = password.type === 'password'
      password.type = isPassword ? 'text' : 'password'
      togglePassword.textContent = isPassword ? 'Hide' : 'Show'
    })

    form.addEventListener('submit', async (event) => {
      event.preventDefault()
      message.textContent = ''

      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: form.email.value,
          password: form.password.value,
        }),
      })
      const payload = await response.json()

      if (!response.ok) {
        message.textContent = payload.error || 'Sign in failed'
        return
      }

      if (payload.user.role !== 'admin') {
        message.textContent = 'This account does not have admin permission.'
        return
      }

      localStorage.setItem('fuzzy_admin_token', payload.accessToken)
      location.href = payload.redirectTo || '/admin/dashboard'
    })
  </script>
</body>
</html>`
}

function renderAdminDashboardPage() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Fuzzy Admin Dashboard</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      color: #202124;
      background: #f6f7f9;
    }
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 18px 24px;
      background: #ffffff;
      border-bottom: 1px solid #d9dee7;
    }
    h1 { margin: 0; font-size: 24px; letter-spacing: 0; }
    button {
      border: 0;
      border-radius: 6px;
      background: #1f6feb;
      color: #ffffff;
      font-weight: 700;
      padding: 10px 14px;
      cursor: pointer;
    }
    button.secondary { background: #eef2f6; color: #344054; }
    main { max-width: 1180px; margin: 0 auto; padding: 24px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 12px;
      margin-bottom: 20px;
    }
    .metric {
      background: #ffffff;
      border: 1px solid #d9dee7;
      border-radius: 8px;
      padding: 16px;
    }
    .metric span { display: block; color: #667085; font-size: 13px; margin-bottom: 8px; }
    .metric strong { display: block; font-size: 26px; }
    section {
      background: #ffffff;
      border: 1px solid #d9dee7;
      border-radius: 8px;
      margin-top: 16px;
      overflow: hidden;
    }
    .section-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 14px 16px;
      border-bottom: 1px solid #e4e7ec;
    }
    h2 { margin: 0; font-size: 18px; }
    table { width: 100%; border-collapse: collapse; }
    th, td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid #eef2f6;
      font-size: 14px;
      vertical-align: top;
    }
    th { color: #475467; background: #f9fafb; font-size: 12px; text-transform: uppercase; }
    .swatches { display: flex; gap: 6px; flex-wrap: wrap; }
    .swatch {
      width: 18px;
      height: 18px;
      border-radius: 50%;
      border: 1px solid #cdd5df;
      display: inline-block;
    }
    .status { font-weight: 700; color: #067647; }
    .status.hidden { color: #b42318; }
    .message { color: #b42318; padding: 16px; }
    @media (max-width: 760px) {
      header { align-items: flex-start; flex-direction: column; }
      main { padding: 16px; }
      .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
      table { display: block; overflow-x: auto; white-space: nowrap; }
    }
  </style>
</head>
<body>
  <header>
    <div>
      <h1>Admin Dashboard</h1>
      <div id="adminEmail"></div>
    </div>
    <div>
      <button class="secondary" id="refreshButton" type="button">Refresh</button>
      <button id="logoutButton" type="button">Logout</button>
    </div>
  </header>
  <main>
    <div class="grid">
      <div class="metric"><span>Total products</span><strong id="totalProducts">0</strong></div>
      <div class="metric"><span>Active products</span><strong id="activeProducts">0</strong></div>
      <div class="metric"><span>Total stock</span><strong id="totalStock">0</strong></div>
      <div class="metric"><span>Categories</span><strong id="totalCategories">0</strong></div>
    </div>
    <section>
      <div class="section-head">
        <h2>Products</h2>
      </div>
      <div id="productsMessage" class="message"></div>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Stock</th>
            <th>Sizes</th>
            <th>Colors</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="productsBody"></tbody>
      </table>
    </section>
    <section>
      <div class="section-head">
        <h2>Categories</h2>
      </div>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Slug</th>
            <th>Description</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody id="categoriesBody"></tbody>
      </table>
    </section>
  </main>
  <script>
    const token = localStorage.getItem('fuzzy_admin_token')
    const adminEmail = document.getElementById('adminEmail')
    const productsMessage = document.getElementById('productsMessage')

    if (!token) {
      location.href = '/admin/login'
    }

    async function requestAdmin(path) {
      const response = await fetch(path, {
        headers: { Authorization: 'Bearer ' + token },
      })

      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('fuzzy_admin_token')
        location.href = '/admin/login'
        return null
      }

      return response.json()
    }

    function money(value) {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value || 0)
    }

    function escapeHtml(value) {
      return String(value || '')
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;')
    }

    function renderProducts(products) {
      const rows = products.map((product) => {
        const colors = (product.colors || []).map((color) =>
          '<span class="swatch" title="' + escapeHtml(color.name) + '" style="background:' + color.hex + '"></span>'
        ).join('')
        return '<tr>' +
          '<td><strong>' + escapeHtml(product.name) + '</strong><br>' + escapeHtml(product.slug) + '</td>' +
          '<td>' + escapeHtml(product.category) + '</td>' +
          '<td>' + money(product.price) + '</td>' +
          '<td>' + product.stock + '</td>' +
          '<td>' + escapeHtml((product.sizes || []).join(', ')) + '</td>' +
          '<td><div class="swatches">' + colors + '</div></td>' +
          '<td><span class="status ' + (product.isActive ? '' : 'hidden') + '">' + (product.isActive ? 'Active' : 'Hidden') + '</span></td>' +
        '</tr>'
      })
      document.getElementById('productsBody').innerHTML = rows.join('')
    }

    function renderCategories(categories) {
      const rows = categories.map((category) =>
        '<tr>' +
          '<td><strong>' + escapeHtml(category.name) + '</strong></td>' +
          '<td>' + escapeHtml(category.slug) + '</td>' +
          '<td>' + escapeHtml(category.description || '') + '</td>' +
          '<td><span class="status ' + (category.isActive ? '' : 'hidden') + '">' + (category.isActive ? 'Active' : 'Hidden') + '</span></td>' +
        '</tr>'
      )
      document.getElementById('categoriesBody').innerHTML = rows.join('')
    }

    async function loadDashboard() {
      productsMessage.textContent = ''
      const me = await requestAdmin('/api/users/me')
      if (!me) return

      if (me.user.role !== 'admin') {
        localStorage.removeItem('fuzzy_admin_token')
        location.href = '/admin/login'
        return
      }

      adminEmail.textContent = me.user.email
      const productsPayload = await requestAdmin('/api/admin/products')
      const categoriesPayload = await requestAdmin('/api/admin/categories')
      if (!productsPayload || !categoriesPayload) return

      const products = productsPayload.products || []
      const categories = categoriesPayload.categories || []
      const activeProducts = products.filter((product) => product.isActive)

      document.getElementById('totalProducts').textContent = products.length
      document.getElementById('activeProducts').textContent = activeProducts.length
      document.getElementById('totalStock').textContent = activeProducts.reduce((sum, product) => sum + Number(product.stock || 0), 0)
      document.getElementById('totalCategories').textContent = categories.length

      renderProducts(products)
      renderCategories(categories)
    }

    document.getElementById('refreshButton').addEventListener('click', loadDashboard)
    document.getElementById('logoutButton').addEventListener('click', () => {
      localStorage.removeItem('fuzzy_admin_token')
      location.href = '/admin/login'
    })
    loadDashboard().catch((error) => {
      productsMessage.textContent = error.message || 'Dashboard failed to load.'
    })
  </script>
</body>
</html>`
}

async function handleRequest(request, response) {
  if (request.method === 'OPTIONS') {
    sendJson(response, 204, {})
    return
  }

  const url = new URL(request.url || '/', `http://${request.headers.host}`)

  if ((url.pathname === '/admin' || url.pathname === '/admin/') && request.method === 'GET') {
    response.writeHead(302, { Location: '/admin/login' })
    response.end()
    return
  }

  if (url.pathname === '/admin/login' && request.method === 'GET') {
    sendHtml(response, 200, renderAdminLoginPage())
    return
  }

  if (url.pathname === '/admin/dashboard' && request.method === 'GET') {
    sendHtml(response, 200, renderAdminDashboardPage())
    return
  }

  if (url.pathname === '/api/health' && request.method === 'GET') {
    sendJson(response, 200, {
      ok: true,
      service: 'fuzzy-backend',
      timestamp: new Date().toISOString(),
    })
    return
  }

  if (url.pathname === '/api/products' && request.method === 'GET') {
    const category = url.searchParams.get('category')
    const search = String(url.searchParams.get('search') || '').trim().toLowerCase()
    const includeHidden = url.searchParams.get('includeHidden') === 'true'
    let products = db.products

    if (!includeHidden) {
      products = products.filter((product) => product.isActive)
    }

    if (category) {
      const selectedCategory = findCategory(category)
      products = products.filter((product) => product.categoryId === selectedCategory?.id || product.categoryId === category)
    }

    if (search) {
      products = products.filter((product) => {
        return [product.name, product.subtitle, product.description].some((value) =>
          String(value || '').toLowerCase().includes(search),
        )
      })
    }

    sendJson(response, 200, { products: products.map(publicProduct) })
    return
  }

  const productDetailMatch = url.pathname.match(/^\/api\/products\/([^/]+)$/)

  if (productDetailMatch && request.method === 'GET') {
    const product = db.products.find((item) => item.id === productDetailMatch[1] || item.slug === productDetailMatch[1])

    if (!product || !product.isActive) {
      sendJson(response, 404, { error: 'Product not found' })
      return
    }

    sendJson(response, 200, { product: publicProduct(product) })
    return
  }

  if (url.pathname === '/api/categories' && request.method === 'GET') {
    sendJson(response, 200, {
      categories: db.categories.filter((category) => category.isActive).map(publicCategory),
    })
    return
  }

  if (url.pathname === '/api/admin/products') {
    requireAdmin(request)

    if (request.method === 'GET') {
      sendJson(response, 200, { products: db.products.map(publicProduct) })
      return
    }

    if (request.method === 'POST') {
      const body = await readBody(request)
      const { errors, product } = validateProductInput(body)

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      const now = new Date().toISOString()
      const newProduct = {
        id: product.slug || slugify(product.name) || randomBytes(8).toString('base64url'),
        subtitle: '',
        description: '',
        previousPrice: null,
        rating: 0,
        images: [],
        sizes: [],
        colors: [],
        isActive: true,
        ...product,
        createdAt: now,
        updatedAt: now,
      }

      while (db.products.some((item) => item.id === newProduct.id)) {
        newProduct.id = `${newProduct.slug}-${randomBytes(3).toString('base64url')}`
      }

      db.products.push(newProduct)
      saveDatabase()
      sendJson(response, 201, { product: publicProduct(newProduct) })
      return
    }
  }

  const adminProductMatch = url.pathname.match(/^\/api\/admin\/products\/([^/]+)$/)

  if (adminProductMatch) {
    requireAdmin(request)
    const productIndex = db.products.findIndex(
      (product) => product.id === adminProductMatch[1] || product.slug === adminProductMatch[1],
    )

    if (productIndex === -1) {
      sendJson(response, 404, { error: 'Product not found' })
      return
    }

    if (request.method === 'GET') {
      sendJson(response, 200, { product: publicProduct(db.products[productIndex]) })
      return
    }

    if (request.method === 'PATCH') {
      const body = await readBody(request)
      const { errors, product } = validateProductInput(body, {
        partial: true,
        currentId: db.products[productIndex].id,
      })

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      db.products[productIndex] = {
        ...db.products[productIndex],
        ...product,
        updatedAt: new Date().toISOString(),
      }

      saveDatabase()
      sendJson(response, 200, { product: publicProduct(db.products[productIndex]) })
      return
    }

    if (request.method === 'DELETE') {
      db.products[productIndex] = {
        ...db.products[productIndex],
        isActive: false,
        updatedAt: new Date().toISOString(),
      }

      saveDatabase()
      sendJson(response, 200, { ok: true, product: publicProduct(db.products[productIndex]) })
      return
    }
  }

  if (url.pathname === '/api/admin/categories') {
    requireAdmin(request)

    if (request.method === 'GET') {
      sendJson(response, 200, { categories: db.categories })
      return
    }

    if (request.method === 'POST') {
      const body = await readBody(request)
      const { errors, category } = validateCategoryInput(body)

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      const now = new Date().toISOString()
      const newCategory = {
        id: category.slug,
        description: '',
        isActive: true,
        ...category,
        createdAt: now,
        updatedAt: now,
      }

      while (db.categories.some((item) => item.id === newCategory.id)) {
        newCategory.id = `${newCategory.slug}-${randomBytes(3).toString('base64url')}`
      }

      db.categories.push(newCategory)
      saveDatabase()
      sendJson(response, 201, { category: newCategory })
      return
    }
  }

  const adminCategoryMatch = url.pathname.match(/^\/api\/admin\/categories\/([^/]+)$/)

  if (adminCategoryMatch) {
    requireAdmin(request)
    const categoryIndex = db.categories.findIndex(
      (category) => category.id === adminCategoryMatch[1] || category.slug === adminCategoryMatch[1],
    )

    if (categoryIndex === -1) {
      sendJson(response, 404, { error: 'Category not found' })
      return
    }

    if (request.method === 'GET') {
      sendJson(response, 200, { category: db.categories[categoryIndex] })
      return
    }

    if (request.method === 'PATCH') {
      const body = await readBody(request)
      const { errors, category } = validateCategoryInput(body, {
        partial: true,
        currentId: db.categories[categoryIndex].id,
      })

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      db.categories[categoryIndex] = {
        ...db.categories[categoryIndex],
        ...category,
        updatedAt: new Date().toISOString(),
      }

      saveDatabase()
      sendJson(response, 200, { category: db.categories[categoryIndex] })
      return
    }

    if (request.method === 'DELETE') {
      const categoryId = db.categories[categoryIndex].id
      const hasProducts = db.products.some((product) => product.categoryId === categoryId && product.isActive)

      if (hasProducts) {
        sendJson(response, 409, { error: 'Category still has active products' })
        return
      }

      db.categories[categoryIndex] = {
        ...db.categories[categoryIndex],
        isActive: false,
        updatedAt: new Date().toISOString(),
      }

      saveDatabase()
      sendJson(response, 200, { ok: true, category: db.categories[categoryIndex] })
      return
    }
  }

  if (url.pathname === '/api/admin/orders') {
    requireAdmin(request)

    if (request.method === 'GET') {
      sendJson(response, 200, { orders: db.orders.map(publicOrder) })
      return
    }
  }

  const adminOrderMatch = url.pathname.match(/^\/api\/admin\/orders\/([^/]+)$/)

  if (adminOrderMatch) {
    requireAdmin(request)
    const orderIndex = db.orders.findIndex((order) => order.id === adminOrderMatch[1])

    if (orderIndex === -1) {
      sendJson(response, 404, { error: 'Order not found' })
      return
    }

    if (request.method === 'GET') {
      sendJson(response, 200, { order: publicOrder(db.orders[orderIndex]) })
      return
    }

    if (request.method === 'PATCH') {
      const body = await readBody(request)
      const { errors, order } = validateOrderInput(body)

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      db.orders[orderIndex] = {
        ...db.orders[orderIndex],
        ...order,
        updatedAt: new Date().toISOString(),
      }

      saveDatabase()
      sendJson(response, 200, { order: publicOrder(db.orders[orderIndex]) })
      return
    }
  }

  if (url.pathname === '/api/auth/register' && request.method === 'POST') {
    const body = await readBody(request)
    const email = normalizeEmail(body.email)
    const password = String(body.password || '')
    const errors = {}
    const { errors: profileErrors, profile } = validateProfileInput(body, { requireName: true })

    if (!isValidEmail(email)) {
      errors.email = 'Email is invalid'
    }

    if (!isStrongPassword(password)) {
      errors.password = 'Password must contain at least 8 characters, uppercase, lowercase, number and symbol'
    }

    if (findUserByEmail(email)) {
      errors.email = 'Email is already registered'
    }

    Object.assign(errors, profileErrors)

    if (hasErrors(errors)) {
      sendJson(response, 422, { error: 'Validation failed', fields: errors })
      return
    }

    const user = createUser({
      email,
      password,
      fullName: profile.fullName,
      avatarUrl: profile.avatarUrl,
    })

    sendJson(response, 201, createSession(user))
    return
  }

  if (url.pathname === '/api/auth/login' && request.method === 'POST') {
    const body = await readBody(request)
    const email = normalizeEmail(body.email)
    const password = String(body.password || '')
    const user = findUserByEmail(email)

    if (!user || !user.passwordHash || !verifyPassword(password, user.passwordHash)) {
      sendJson(response, 401, {
        error: 'Invalid credentials',
        code: 'INVALID_CREDENTIALS',
      })
      return
    }

    const session = createSession(user)
    sendJson(response, 200, {
      ...session,
      redirectTo: user.role === 'admin' ? '/admin/dashboard' : null,
    })
    return
  }

  const oauthUrlMatch = url.pathname.match(/^\/api\/auth\/oauth\/(google|facebook)\/url$/)

  if (oauthUrlMatch && request.method === 'GET') {
    const providerName = oauthUrlMatch[1]
    const provider = oauthProviders[providerName]

    if (!isConfiguredProvider(provider)) {
      sendJson(response, 501, {
        error: `${providerName} OAuth is not configured`,
        requiredEnv: [
          `${providerName.toUpperCase()}_CLIENT_ID`,
          `${providerName.toUpperCase()}_CLIENT_SECRET`,
        ],
      })
      return
    }

    const state = randomBytes(18).toString('base64url')
    oauthStates.set(state, { providerName, expiresAt: Date.now() + 10 * 60 * 1000 })

    const authUrl = new URL(provider.authUrl)
    authUrl.searchParams.set('client_id', provider.clientId)
    authUrl.searchParams.set('redirect_uri', provider.redirectUri)
    authUrl.searchParams.set('response_type', 'code')
    authUrl.searchParams.set('scope', provider.scope)
    authUrl.searchParams.set('state', state)

    sendJson(response, 200, { provider: providerName, authUrl: authUrl.toString(), state })
    return
  }

  const oauthCallbackMatch = url.pathname.match(/^\/api\/auth\/oauth\/(google|facebook)\/callback$/)

  if (oauthCallbackMatch && request.method === 'GET') {
    const providerName = oauthCallbackMatch[1]
    const provider = oauthProviders[providerName]
    const code = url.searchParams.get('code')
    const state = url.searchParams.get('state')
    const storedState = oauthStates.get(state)

    if (!isConfiguredProvider(provider)) {
      sendJson(response, 501, { error: `${providerName} OAuth is not configured` })
      return
    }

    if (!code || !storedState || storedState.providerName !== providerName || storedState.expiresAt < Date.now()) {
      sendJson(response, 400, { error: 'OAuth state is invalid or expired' })
      return
    }

    oauthStates.delete(state)

    const profile = await exchangeOAuthCode(providerName, provider, code)

    if (!profile.email) {
      sendJson(response, 422, { error: 'OAuth account did not return an email address' })
      return
    }

    let user = findUserByEmail(profile.email)

    if (!user) {
      user = createUser({
        email: profile.email,
        fullName: profile.fullName,
        avatarUrl: profile.avatarUrl,
        authProvider: providerName,
        providerId: profile.providerId,
      })
    } else {
      user.fullName = user.fullName || profile.fullName
      user.avatarUrl = user.avatarUrl || profile.avatarUrl
      user.authProvider = user.authProvider === 'local' ? 'local' : providerName
      user.providerId = user.providerId || profile.providerId
      user.updatedAt = new Date().toISOString()
      saveDatabase()
    }

    sendJson(response, 200, createSession(user))
    return
  }

  if (url.pathname === '/api/users/me') {
    const user = authenticate(request)

    if (request.method === 'GET') {
      sendJson(response, 200, { user: publicUser(user) })
      return
    }

    if (request.method === 'PATCH') {
      const body = await readBody(request)
      const { errors, profile } = validateProfileInput(body)

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      Object.assign(user, profile, { updatedAt: new Date().toISOString() })
      saveDatabase()
      sendJson(response, 200, { user: publicUser(user) })
      return
    }

    if (request.method === 'DELETE') {
      users.delete(user.id)
      saveDatabase()
      sendJson(response, 200, { ok: true })
      return
    }
  }

  if (url.pathname === '/api/users/me/addresses') {
    const user = authenticate(request)

    if (request.method === 'GET') {
      sendJson(response, 200, { addresses: user.addresses })
      return
    }

    if (request.method === 'POST') {
      const body = await readBody(request)
      const { errors, address } = validateAddressInput(body)

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      const now = new Date().toISOString()
      const newAddress = {
        id: randomBytes(10).toString('base64url'),
        line2: '',
        postalCode: '',
        note: '',
        ...address,
        isDefault: Boolean(address.isDefault || user.addresses.length === 0),
        createdAt: now,
        updatedAt: now,
      }

      user.addresses.push(newAddress)

      if (newAddress.isDefault) {
        setDefaultAddress(user, newAddress.id)
      }

      user.updatedAt = now
      saveDatabase()
      sendJson(response, 201, { address: user.addresses.find((item) => item.id === newAddress.id) })
      return
    }
  }

  const addressId = routeAddress(url.pathname)

  if (addressId) {
    const user = authenticate(request)
    const addressIndex = user.addresses.findIndex((address) => address.id === addressId)

    if (addressIndex === -1) {
      sendJson(response, 404, { error: 'Address not found' })
      return
    }

    if (request.method === 'PATCH') {
      const body = await readBody(request)
      const { errors, address } = validateAddressInput(body, { partial: true })

      if (hasErrors(errors)) {
        sendJson(response, 422, { error: 'Validation failed', fields: errors })
        return
      }

      const updatedAddress = {
        ...user.addresses[addressIndex],
        ...address,
        updatedAt: new Date().toISOString(),
      }

      user.addresses[addressIndex] = updatedAddress

      if (updatedAddress.isDefault) {
        setDefaultAddress(user, updatedAddress.id)
      }

      user.updatedAt = new Date().toISOString()
      saveDatabase()
      sendJson(response, 200, { address: user.addresses.find((item) => item.id === updatedAddress.id) })
      return
    }

    if (request.method === 'DELETE') {
      const [removedAddress] = user.addresses.splice(addressIndex, 1)

      if (removedAddress.isDefault && user.addresses[0]) {
        setDefaultAddress(user, user.addresses[0].id)
      }

      user.updatedAt = new Date().toISOString()
      saveDatabase()
      sendJson(response, 200, { ok: true })
      return
    }
  }

  sendJson(response, 404, {
    error: 'Not found',
    availableEndpoints: [
      'GET /api/health',
      'GET /api/products',
      'GET /api/products/:idOrSlug',
      'GET /api/categories',
      'GET /api/admin/products',
      'POST /api/admin/products',
      'GET /api/admin/products/:idOrSlug',
      'PATCH /api/admin/products/:idOrSlug',
      'DELETE /api/admin/products/:idOrSlug',
      'GET /api/admin/categories',
      'POST /api/admin/categories',
      'GET /api/admin/categories/:idOrSlug',
      'PATCH /api/admin/categories/:idOrSlug',
      'DELETE /api/admin/categories/:idOrSlug',
      'GET /api/admin/orders',
      'GET /api/admin/orders/:id',
      'PATCH /api/admin/orders/:id',
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/oauth/google/url',
      'GET /api/auth/oauth/facebook/url',
      'GET /api/users/me',
      'PATCH /api/users/me',
      'DELETE /api/users/me',
      'GET /api/users/me/addresses',
      'POST /api/users/me/addresses',
      'PATCH /api/users/me/addresses/:id',
      'DELETE /api/users/me/addresses/:id',
    ],
  })
}

ensureAdminUser()

const server = createServer(async (request, response) => {
  try {
    await handleRequest(request, response)
  } catch (error) {
    sendJson(response, error.statusCode || 500, {
      error: error.message || 'Internal server error',
      code: error.code || 'INTERNAL_ERROR',
    })
  }
})

server.listen(PORT, () => {
  console.log(`Fuzzy backend running at http://localhost:${PORT}`)
})
