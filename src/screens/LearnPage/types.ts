import type { ReactNode } from 'react'
import type { TechniqueKind } from 'lisudoku-solver'

export interface ExternalResource {
  name: string
  url: string
}

export interface TechniqueDescription {
  id: TechniqueKind
  akas?: string[]
  summary: ReactNode
  externalResources?: ExternalResource[]
  practicePuzzleIds?: string[]
}
