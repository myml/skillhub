import { describe, expect, it, vi } from 'vitest'

// App/providers is a wiring module that sets up QueryClient, RouterProvider,
// and Toaster. It exports only the App component. We verify the export exists.

vi.mock('@tanstack/react-query', () => ({
  // 被测模块以 `new QueryClient(...)` 构造，Vitest 4 会以构造器语义调用 mock，
  // 因此这里用 class 而不是返回箭头函数的 vi.fn()。
  QueryClient: class {
    constructor(_options?: unknown) {}
  },
  QueryClientProvider: ({ children }: { children: unknown }) => children,
  QueryCache: class {
    constructor(_options?: unknown) {}
  },
  MutationCache: class {
    constructor(_options?: unknown) {}
  },
}))

vi.mock('@tanstack/react-router', () => ({
  RouterProvider: () => null,
}))

vi.mock('@/shared/components/toaster', () => ({
  Toaster: () => null,
}))

vi.mock('@/shared/lib/api-error', () => ({
  handleApiError: vi.fn(),
}))

vi.mock('./router', () => ({
  router: {},
}))

import { App } from './providers'

describe('App', () => {
  it('exports a named App component function', () => {
    expect(typeof App).toBe('function')
    expect(App.name).toBe('App')
  })
})
