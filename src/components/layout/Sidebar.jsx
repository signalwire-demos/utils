import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { Search, ChevronDown, ChevronRight, PanelLeftClose, PanelLeft } from 'lucide-react'
import categories from '../../data/categories'
import tools, { getToolsByCategory, searchTools } from '../../data/toolRegistry'

export default function Sidebar({ collapsed, onToggle }) {
  const [query, setQuery] = useState('')
  const [expandedCategories, setExpandedCategories] = useState(
    Object.fromEntries(categories.map(c => [c.id, true]))
  )
  const navigate = useNavigate()

  const filteredTools = query ? searchTools(query) : null

  const toggleCategory = (id) => {
    setExpandedCategories(prev => ({ ...prev, [id]: !prev[id] }))
  }

  if (collapsed) {
    return (
      <aside className="w-12 bg-surface border-r border-border-subtle flex flex-col items-center py-3 shrink-0">
        <button
          onClick={onToggle}
          className="p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-elevated transition-colors duration-150"
        >
          <PanelLeft size={18} />
        </button>
      </aside>
    )
  }

  return (
    <aside className="w-[280px] bg-surface border-r border-border-subtle flex flex-col shrink-0 h-screen">
      <div className="p-3 border-b border-border-subtle">
        <div className="flex items-center justify-between mb-3">
          <NavLink to="/" className="flex items-center gap-2 group">
            <span className="text-base font-semibold text-text-primary group-hover:text-accent transition-colors duration-150">Utils</span>
          </NavLink>
          <button
            onClick={onToggle}
            className="p-1.5 rounded-md text-text-tertiary hover:text-text-secondary hover:bg-elevated transition-colors duration-150"
          >
            <PanelLeftClose size={16} />
          </button>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Search tools..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-elevated border border-border-subtle rounded-lg pl-8 pr-3 py-1.5 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary text-xs"
            >
              ESC
            </button>
          )}
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {filteredTools ? (
          <div className="space-y-0.5">
            {filteredTools.length === 0 ? (
              <p className="text-text-tertiary text-[13px] px-2 py-4 text-center">No tools found</p>
            ) : (
              filteredTools.map(tool => (
                <ToolLink key={tool.id} tool={tool} onClick={() => setQuery('')} />
              ))
            )}
          </div>
        ) : (
          categories.map(category => {
            const categoryTools = getToolsByCategory(category.id)
            const isExpanded = expandedCategories[category.id]
            const Icon = category.icon
            return (
              <div key={category.id} className="mb-1">
                <button
                  onClick={() => toggleCategory(category.id)}
                  className="flex items-center gap-2 w-full px-2 py-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-elevated transition-colors duration-150 text-[13px] font-medium"
                >
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                  <Icon size={14} />
                  <span>{category.name}</span>
                  <span className="ml-auto text-text-tertiary text-[11px]">{categoryTools.length}</span>
                </button>
                {isExpanded && (
                  <div className="ml-4 space-y-0.5 mt-0.5">
                    {categoryTools.map(tool => (
                      <ToolLink key={tool.id} tool={tool} />
                    ))}
                  </div>
                )}
              </div>
            )
          })
        )}
      </nav>
    </aside>
  )
}

function ToolLink({ tool, onClick }) {
  const Icon = tool.icon
  return (
    <NavLink
      to={`/${tool.slug}`}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] transition-colors duration-150 ${
          isActive
            ? 'bg-accent-muted text-accent'
            : 'text-text-secondary hover:text-text-primary hover:bg-elevated'
        }`
      }
    >
      <Icon size={14} className="shrink-0" />
      <span className="truncate">{tool.name}</span>
    </NavLink>
  )
}
