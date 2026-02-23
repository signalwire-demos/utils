import { Link } from 'react-router'
import categories from '../../data/categories'
import { getToolsByCategory } from '../../data/toolRegistry'

export default function HomePage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-2">Utils</h1>
        <p className="text-text-secondary text-[15px]">
          75 developer utilities, all running client-side in your browser.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {categories.map(category => {
          const Icon = category.icon
          const categoryTools = getToolsByCategory(category.id)
          return (
            <div
              key={category.id}
              className="bg-surface border border-border-subtle rounded-lg p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <Icon size={16} className="text-accent" />
                <h2 className="text-[15px] font-medium text-text-primary">{category.name}</h2>
                <span className="ml-auto text-text-tertiary text-[12px]">{categoryTools.length}</span>
              </div>
              <div className="space-y-1">
                {categoryTools.map(tool => {
                  const ToolIcon = tool.icon
                  return (
                    <Link
                      key={tool.id}
                      to={`/${tool.slug}`}
                      className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[13px] text-text-secondary hover:text-text-primary hover:bg-elevated transition-colors duration-150"
                    >
                      <ToolIcon size={13} className="shrink-0 text-text-tertiary" />
                      <span>{tool.name}</span>
                    </Link>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
