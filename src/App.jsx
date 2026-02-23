import { Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router'
import Layout from './components/layout/Layout'
import HomePage from './components/layout/HomePage'
import ErrorBoundary from './components/shared/ErrorBoundary'
import tools from './data/toolRegistry'

function ToolPage({ tool }) {
  const Component = tool.component
  return (
    <div>
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <tool.icon size={18} className="text-accent" />
          <h1 className="text-lg font-semibold text-text-primary">{tool.name}</h1>
        </div>
      </div>
      <ErrorBoundary>
        <Suspense fallback={<ToolSkeleton />}>
          <Component />
        </Suspense>
      </ErrorBoundary>
    </div>
  )
}

function ToolSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-10 bg-elevated rounded-lg w-full" />
      <div className="h-64 bg-elevated rounded-lg w-full" />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          {tools.map(tool => (
            <Route
              key={tool.id}
              path={tool.slug}
              element={<ToolPage tool={tool} />}
            />
          ))}
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
