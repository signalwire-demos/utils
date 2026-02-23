import { Lock, Hash, Database, Globe, Type, Wrench } from 'lucide-react'

const categories = [
  {
    id: 'encoding',
    name: 'Encoding & Decoding',
    icon: Lock,
    slug: 'encoding',
  },
  {
    id: 'hashing',
    name: 'Hashing & Generation',
    icon: Hash,
    slug: 'hashing',
  },
  {
    id: 'data-formats',
    name: 'Data Formats',
    icon: Database,
    slug: 'data-formats',
  },
  {
    id: 'web-dev',
    name: 'Web Development',
    icon: Globe,
    slug: 'web-dev',
  },
  {
    id: 'text-processing',
    name: 'Text Processing',
    icon: Type,
    slug: 'text-processing',
  },
  {
    id: 'dev-utilities',
    name: 'Developer Utilities',
    icon: Wrench,
    slug: 'dev-utilities',
  },
]

export default categories
