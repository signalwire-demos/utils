import { Component } from 'react'
import { AlertTriangle } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle size={32} className="text-error mb-3" />
          <h2 className="text-[15px] font-medium text-text-primary mb-2">Something went wrong</h2>
          <p className="text-[13px] text-text-secondary mb-4 max-w-md">
            {this.state.error?.message || 'An unexpected error occurred while rendering this tool.'}
          </p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="bg-accent hover:bg-accent-hover text-white px-4 py-2 rounded-lg text-[13px] font-medium transition-colors duration-150"
          >
            Try Again
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
