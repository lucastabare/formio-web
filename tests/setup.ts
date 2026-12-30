import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => cleanup())

vi.mock('server-only', () => ({}))

vi.mock('next/font/local', () => ({
  default: () => ({ className: 'fuente', variable: '--fuente', style: { fontFamily: 'system-ui' } }),
}))

export const router = { push: vi.fn(), replace: vi.fn(), back: vi.fn(), refresh: vi.fn(), prefetch: vi.fn() }
export const ubicacion = { pathname: '/', params: new URLSearchParams() }

vi.mock('next/navigation', () => ({
  useRouter: () => router,
  usePathname: () => ubicacion.pathname,
  useSearchParams: () => ubicacion.params,
  useParams: () => ({}),
  redirect: vi.fn(),
  notFound: vi.fn(),
}))

const enNavegador = typeof window !== 'undefined'

if (enNavegador && !window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  })
}

if (enNavegador && !('ResizeObserver' in window)) {
  class ResizeObserverFalso {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  Object.defineProperty(window, 'ResizeObserver', { writable: true, value: ResizeObserverFalso })
}
