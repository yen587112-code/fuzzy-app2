import { useEffect, useState } from 'react'
import { defaultPageKey, pages } from './pageRegistry'
import { useAuthStore } from './lib/authStore'
import { navigateTo } from './lib/navigation'
import { addToCart, getWishlist, inferProductFromElement, toggleWishlist } from './lib/shopStore'
import './App.css'

declare global {
  interface Window {
    init_iconsax?: () => void
    Swiper?: new (selector: string, options: Record<string, unknown>) => unknown
    bootstrap?: unknown
  }
}

function normalizeRoute(pathname: string) {
  const clean = pathname
    .replace(/^\/+/, '')
    .replace(/\.html$/, '')
    .replace(/\/$/, '')

  return clean || defaultPageKey
}

function routeToPath(route: string) {
  return route === defaultPageKey ? '/' : `/${route}`
}

function getStoredDarkMode() {
  return window.localStorage.getItem('fuzzy-theme') === 'dark'
}

function App() {
  const [route, setRoute] = useState(() => normalizeRoute(window.location.pathname))
  const [isDarkMode, setIsDarkMode] = useState(getStoredDarkMode)
  const { user } = useAuthStore()
  const isAdmin = user?.role === 'admin'

  const page = pages[route] ?? pages[defaultPageKey]
  const Page = page.Component


  const navigate = (nextRoute: string) => {
    const normalized = normalizeRoute(nextRoute)
    const safeRoute = pages[normalized] ? normalized : defaultPageKey
    window.history.pushState({}, '', routeToPath(safeRoute))
    setRoute(safeRoute)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  useEffect(() => {
    const handlePopState = () => setRoute(normalizeRoute(window.location.pathname))
    const handleRouteChange = (event: Event) => {
      const routeEvent = event as CustomEvent<{ route?: string }>
      setRoute(normalizeRoute(routeEvent.detail?.route || window.location.pathname))
    }
    window.addEventListener('popstate', handlePopState)
    window.addEventListener('fuzzy-route-change', handleRouteChange)
    return () => {
      window.removeEventListener('popstate', handlePopState)
      window.removeEventListener('fuzzy-route-change', handleRouteChange)
    }
  }, [])

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target
      if (!(target instanceof Element)) return

      const link = target.closest<HTMLAnchorElement>('a[href]')
      if (!link) return
      if (link.target === '_blank' || link.hasAttribute('download')) return
      if (link.dataset.bsToggle || link.getAttribute('href')?.startsWith('#')) return

      const href = link.getAttribute('href') || ''
      if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:')) return

      if (href.endsWith('.html')) {
        event.preventDefault()
        navigate(href)
      }
    }

    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  })

  useEffect(() => {
    const bodyClasses = [page.bodyClass, isDarkMode ? 'dark' : ''].filter(Boolean).join(' ')
    document.body.className = bodyClasses
    document.documentElement.classList.toggle('dark', isDarkMode)
    document.documentElement.dataset.bsTheme = isDarkMode ? 'dark' : 'light'
    window.localStorage.setItem('fuzzy-theme', isDarkMode ? 'dark' : 'light')
    document.title = `fuzzy app - ${page.title.replace('.html', '')}`

    const timer = window.setTimeout(() => {
      document.querySelectorAll<HTMLInputElement>('input#dark-switch').forEach((input) => {
        input.checked = isDarkMode
      })

      window.init_iconsax?.()

      if (window.Swiper) {
        new window.Swiper('.categories', {
          slidesPerView: 4,
          spaceBetween: 10,
          loop: true,
          breakpoints: {
            0: { slidesPerView: 3 },
            375: { slidesPerView: 4 },
            767: { slidesPerView: 5 },
          },
        })
        new window.Swiper('.offer', {
          slidesPerView: 1.5,
          spaceBetween: 20,
          loop: true,
          breakpoints: {
            0: { slidesPerView: 1 },
            375: { slidesPerView: 1.2 },
            425: { slidesPerView: 1.5 },
            768: { slidesPerView: 2 },
          },
        })
        new window.Swiper('.similer-product', { slidesPerView: 2, spaceBetween: 15, loop: true })
        new window.Swiper('.slider-1', {
          slidesPerView: 1,
          loop: true,
          autoplay: { delay: 2000, disableOnInteraction: false },
          pagination: { el: '.swiper-pagination', clickable: true },
        })
        new window.Swiper('.product-1', {
          slidesPerView: 1.6,
          loop: true,
          pagination: { el: '.swiper-pagination', type: 'progressbar' },
        })
        new window.Swiper('.product-2', {
          slidesPerView: 3,
          spaceBetween: 30,
          centeredSlides: true,
          loop: true,
          navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
        })
      }
    }, 80)

    return () => window.clearTimeout(timer)
  }, [isDarkMode, page.bodyClass, page.title, route])

  useEffect(() => {
    const handleThemeToggle = (event: Event) => {
      const target = event.target
      if (!(target instanceof HTMLInputElement) || target.id !== 'dark-switch') return
      setIsDarkMode(target.checked)
    }

    document.addEventListener('change', handleThemeToggle)
    return () => document.removeEventListener('change', handleThemeToggle)
  }, [])

  useEffect(() => {
    const cleanup: Array<() => void> = []
    const syncWishlistButtons = () => {
      const wishlistIds = new Set(getWishlist().map((item) => item.id))

      document.querySelectorAll('.like-btn:not([data-wishlist-managed])').forEach((el) => {
        const isActive = wishlistIds.has(inferProductFromElement(el).id)
        el.classList.toggle('animate', isActive)
        el.classList.toggle('active', isActive)
        el.classList.toggle('inactive', !isActive)
      })
    }

    syncWishlistButtons()
    window.addEventListener('fuzzy-store-change', syncWishlistButtons)
    cleanup.push(() => window.removeEventListener('fuzzy-store-change', syncWishlistButtons))

    document.querySelectorAll('.like-btn:not([data-wishlist-managed])').forEach((el) => {
      const handler = (event: Event) => {
        event.preventDefault()
        const target = event.target
        if (!(target instanceof Element)) return
        const button = target.closest('.like-btn')
        if (!button) return

        const isActive = toggleWishlist(inferProductFromElement(button))
        button.classList.toggle('animate', isActive)
        button.classList.toggle('active', isActive)
        button.classList.toggle('inactive', !isActive)
      }
      el.addEventListener('click', handler)
      cleanup.push(() => el.removeEventListener('click', handler))
    })

    document.querySelectorAll('.cart-bag:not([data-cart-managed]), .cart-box-sec').forEach((el) => {
      const handler = () => {
        addToCart(inferProductFromElement(el))
      }
      el.addEventListener('click', handler)
      cleanup.push(() => el.removeEventListener('click', handler))
    })

    document.querySelectorAll('.plus-minus').forEach((box) => {
      const addButton = box.querySelector('.add')
      const subButton = box.querySelector('.sub')
      const addHandler = () => {
        const input = box.querySelector<HTMLInputElement>('input[type="number"]')
        if (input && Number(input.value) < 10) input.value = String(Number(input.value || '0') + 1)
      }
      const subHandler = () => {
        const input = box.querySelector<HTMLInputElement>('input[type="number"]')
        if (input && Number(input.value) >= 1) input.value = String(Number(input.value || '0') - 1)
      }
      addButton?.addEventListener('click', addHandler)
      subButton?.addEventListener('click', subHandler)
      cleanup.push(() => {
        addButton?.removeEventListener('click', addHandler)
        subButton?.removeEventListener('click', subHandler)
      })
    })

    document.querySelectorAll('.cart-product-box').forEach((box) => {
      const deleteButton = box.querySelector('.trash')
      const handler = () => {
        if (box instanceof HTMLElement) box.style.display = 'none'
      }
      deleteButton?.addEventListener('click', handler)
      cleanup.push(() => deleteButton?.removeEventListener('click', handler))
    })

    return () => cleanup.forEach((fn) => fn())
  }, [route])

  return (
    <>
      <Page />
      {isAdmin && route !== 'admin-dashboard' ? (
        <button type="button" className="admin-shortcut" onClick={() => navigateTo('admin-dashboard')} aria-label="Open admin dashboard">
          <i className="iconsax" data-icon="shield-tick"></i>
        </button>
      ) : null}
    </>
  )
}

export default App
