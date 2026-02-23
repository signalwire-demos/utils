import { useState, useMemo } from 'react'
import { Search } from 'lucide-react'

const HTTP_STATUS_CODES = [
  // 1xx Informational
  { code: 100, name: 'Continue', description: 'The server has received the request headers and the client should proceed to send the request body.', category: '1xx Informational' },
  { code: 101, name: 'Switching Protocols', description: 'The server is switching protocols as requested by the client.', category: '1xx Informational' },
  { code: 102, name: 'Processing', description: 'The server has received and is processing the request, but no response is available yet.', category: '1xx Informational' },
  { code: 103, name: 'Early Hints', description: 'Used to return some response headers before final HTTP message.', category: '1xx Informational' },

  // 2xx Success
  { code: 200, name: 'OK', description: 'The request has succeeded.', category: '2xx Success' },
  { code: 201, name: 'Created', description: 'The request has been fulfilled and a new resource has been created.', category: '2xx Success' },
  { code: 202, name: 'Accepted', description: 'The request has been accepted for processing, but the processing has not been completed.', category: '2xx Success' },
  { code: 203, name: 'Non-Authoritative Information', description: 'The returned metadata is not exactly the same as available from the origin server.', category: '2xx Success' },
  { code: 204, name: 'No Content', description: 'The server has fulfilled the request but does not need to return a response body.', category: '2xx Success' },
  { code: 205, name: 'Reset Content', description: 'The server has fulfilled the request and the client should reset the document view.', category: '2xx Success' },
  { code: 206, name: 'Partial Content', description: 'The server is delivering only part of the resource due to a range header sent by the client.', category: '2xx Success' },
  { code: 207, name: 'Multi-Status', description: 'The message body contains multiple status codes for multiple independent operations.', category: '2xx Success' },
  { code: 208, name: 'Already Reported', description: 'The members of a DAV binding have already been enumerated in a previous reply.', category: '2xx Success' },
  { code: 226, name: 'IM Used', description: 'The server has fulfilled a GET request and the response is a representation of one or more instance-manipulations applied to the current instance.', category: '2xx Success' },

  // 3xx Redirection
  { code: 300, name: 'Multiple Choices', description: 'The request has more than one possible response. The client should choose one of them.', category: '3xx Redirection' },
  { code: 301, name: 'Moved Permanently', description: 'The URL of the requested resource has been changed permanently.', category: '3xx Redirection' },
  { code: 302, name: 'Found', description: 'The URI of requested resource has been changed temporarily.', category: '3xx Redirection' },
  { code: 303, name: 'See Other', description: 'The server sent this response to direct the client to get the resource at another URI with a GET request.', category: '3xx Redirection' },
  { code: 304, name: 'Not Modified', description: 'The response has not been modified, so the client can continue to use the cached version.', category: '3xx Redirection' },
  { code: 305, name: 'Use Proxy', description: 'The requested resource must be accessed through the proxy given by the Location field.', category: '3xx Redirection' },
  { code: 307, name: 'Temporary Redirect', description: 'The server sends this response to direct the client to get the requested resource at another URI with the same method.', category: '3xx Redirection' },
  { code: 308, name: 'Permanent Redirect', description: 'The resource is now permanently located at another URI, specified by the Location header.', category: '3xx Redirection' },

  // 4xx Client Error
  { code: 400, name: 'Bad Request', description: 'The server could not understand the request due to invalid syntax.', category: '4xx Client Error' },
  { code: 401, name: 'Unauthorized', description: 'The client must authenticate itself to get the requested response.', category: '4xx Client Error' },
  { code: 402, name: 'Payment Required', description: 'Reserved for future use. Originally intended for digital payment systems.', category: '4xx Client Error' },
  { code: 403, name: 'Forbidden', description: 'The client does not have access rights to the content.', category: '4xx Client Error' },
  { code: 404, name: 'Not Found', description: 'The server cannot find the requested resource.', category: '4xx Client Error' },
  { code: 405, name: 'Method Not Allowed', description: 'The request method is known by the server but not supported by the target resource.', category: '4xx Client Error' },
  { code: 406, name: 'Not Acceptable', description: 'The server cannot produce a response matching the list of acceptable values defined in the request headers.', category: '4xx Client Error' },
  { code: 407, name: 'Proxy Authentication Required', description: 'Authentication is needed to be done by a proxy.', category: '4xx Client Error' },
  { code: 408, name: 'Request Timeout', description: 'The server timed out waiting for the request.', category: '4xx Client Error' },
  { code: 409, name: 'Conflict', description: 'The request conflicts with the current state of the server.', category: '4xx Client Error' },
  { code: 410, name: 'Gone', description: 'The requested content has been permanently deleted from the server.', category: '4xx Client Error' },
  { code: 411, name: 'Length Required', description: 'The server rejected the request because the Content-Length header is not defined.', category: '4xx Client Error' },
  { code: 412, name: 'Precondition Failed', description: 'The client has indicated preconditions in its headers which the server does not meet.', category: '4xx Client Error' },
  { code: 413, name: 'Payload Too Large', description: 'The request entity is larger than limits defined by the server.', category: '4xx Client Error' },
  { code: 414, name: 'URI Too Long', description: 'The URI requested by the client is longer than the server is willing to interpret.', category: '4xx Client Error' },
  { code: 415, name: 'Unsupported Media Type', description: 'The media format of the requested data is not supported by the server.', category: '4xx Client Error' },
  { code: 416, name: 'Range Not Satisfiable', description: 'The range specified by the Range header in the request cannot be fulfilled.', category: '4xx Client Error' },
  { code: 417, name: 'Expectation Failed', description: 'The expectation indicated by the Expect request header cannot be met by the server.', category: '4xx Client Error' },
  { code: 418, name: "I'm a Teapot", description: 'The server refuses the attempt to brew coffee with a teapot.', category: '4xx Client Error' },
  { code: 421, name: 'Misdirected Request', description: 'The request was directed at a server that is not able to produce a response.', category: '4xx Client Error' },
  { code: 422, name: 'Unprocessable Entity', description: 'The request was well-formed but was unable to be followed due to semantic errors.', category: '4xx Client Error' },
  { code: 423, name: 'Locked', description: 'The resource that is being accessed is locked.', category: '4xx Client Error' },
  { code: 424, name: 'Failed Dependency', description: 'The request failed because it depended on another request that failed.', category: '4xx Client Error' },
  { code: 425, name: 'Too Early', description: 'The server is unwilling to risk processing a request that might be replayed.', category: '4xx Client Error' },
  { code: 426, name: 'Upgrade Required', description: 'The server refuses to perform the request using the current protocol.', category: '4xx Client Error' },
  { code: 428, name: 'Precondition Required', description: 'The origin server requires the request to be conditional.', category: '4xx Client Error' },
  { code: 429, name: 'Too Many Requests', description: 'The user has sent too many requests in a given amount of time.', category: '4xx Client Error' },
  { code: 431, name: 'Request Header Fields Too Large', description: 'The server is unwilling to process the request because its header fields are too large.', category: '4xx Client Error' },
  { code: 451, name: 'Unavailable For Legal Reasons', description: 'The user-agent requested a resource that cannot legally be provided.', category: '4xx Client Error' },

  // 5xx Server Error
  { code: 500, name: 'Internal Server Error', description: 'The server has encountered a situation it does not know how to handle.', category: '5xx Server Error' },
  { code: 501, name: 'Not Implemented', description: 'The request method is not supported by the server and cannot be handled.', category: '5xx Server Error' },
  { code: 502, name: 'Bad Gateway', description: 'The server got an invalid response while working as a gateway.', category: '5xx Server Error' },
  { code: 503, name: 'Service Unavailable', description: 'The server is not ready to handle the request, commonly due to maintenance or overload.', category: '5xx Server Error' },
  { code: 504, name: 'Gateway Timeout', description: 'The server is acting as a gateway and cannot get a response in time.', category: '5xx Server Error' },
  { code: 505, name: 'HTTP Version Not Supported', description: 'The HTTP version used in the request is not supported by the server.', category: '5xx Server Error' },
  { code: 506, name: 'Variant Also Negotiates', description: 'The server has an internal configuration error in transparent content negotiation.', category: '5xx Server Error' },
  { code: 507, name: 'Insufficient Storage', description: 'The server is unable to store the representation needed to complete the request.', category: '5xx Server Error' },
  { code: 508, name: 'Loop Detected', description: 'The server detected an infinite loop while processing the request.', category: '5xx Server Error' },
  { code: 510, name: 'Not Extended', description: 'Further extensions to the request are required for the server to fulfill it.', category: '5xx Server Error' },
  { code: 511, name: 'Network Authentication Required', description: 'The client needs to authenticate to gain network access.', category: '5xx Server Error' },
]

const CATEGORY_ORDER = [
  '1xx Informational',
  '2xx Success',
  '3xx Redirection',
  '4xx Client Error',
  '5xx Server Error',
]

const CATEGORY_COLORS = {
  '1xx Informational': 'bg-blue-500/15 text-blue-400',
  '2xx Success': 'bg-green-500/15 text-green-400',
  '3xx Redirection': 'bg-yellow-500/15 text-yellow-400',
  '4xx Client Error': 'bg-orange-500/15 text-orange-400',
  '5xx Server Error': 'bg-red-500/15 text-red-400',
}

export default function HttpStatusTool() {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    if (!q) return HTTP_STATUS_CODES
    return HTTP_STATUS_CODES.filter(
      (s) =>
        String(s.code).includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q)
    )
  }, [search])

  const grouped = useMemo(() => {
    const groups = {}
    for (const cat of CATEGORY_ORDER) {
      const items = filtered.filter((s) => s.category === cat)
      if (items.length > 0) {
        groups[cat] = items
      }
    }
    return groups
  }, [filtered])

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by status code or name..."
          className="w-full bg-elevated border border-border-subtle rounded-lg pl-9 pr-3 py-2 text-[13px] text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent transition-colors duration-150"
        />
      </div>

      {/* Results */}
      {Object.keys(grouped).length === 0 ? (
        <div className="text-center py-12 text-text-tertiary text-[13px]">
          No status codes match your search
        </div>
      ) : (
        <div className="space-y-6">
          {CATEGORY_ORDER.map((category) => {
            const items = grouped[category]
            if (!items) return null
            return (
              <div key={category}>
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${CATEGORY_COLORS[category]}`}
                  >
                    {category}
                  </span>
                  <span className="text-[12px] text-text-tertiary">
                    {items.length} {items.length === 1 ? 'code' : 'codes'}
                  </span>
                </div>
                <div className="rounded-lg border border-border-subtle overflow-hidden">
                  {items.map((status, idx) => (
                    <div
                      key={status.code}
                      className={`flex items-start gap-3 px-4 py-3 border-b border-border-subtle last:border-b-0 hover:bg-elevated transition-colors duration-100 ${
                        idx % 2 === 0 ? 'bg-surface' : 'bg-surface'
                      }`}
                    >
                      <span className="font-mono text-[13px] font-semibold text-text-primary w-10 shrink-0">
                        {status.code}
                      </span>
                      <div className="min-w-0">
                        <span className="text-[13px] font-medium text-text-primary">
                          {status.name}
                        </span>
                        <p className="text-[12px] text-text-secondary mt-0.5 leading-relaxed">
                          {status.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
