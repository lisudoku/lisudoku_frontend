/* eslint-disable no-restricted-globals */
import { SolverType } from 'src/types/wasm'
import type { WorkerSolverRequest, WorkerSolutionResponse } from './types'
import { logicalSolve, bruteSolve, ALL_TECHNIQUE_KINDS } from 'src/utils/wasm'

self.onmessage = function(e: { data: WorkerSolverRequest }) {
  const { constraints, solverType, activeTechniqueKinds } = e.data
  const activeTechniqueKindsDisplay = activeTechniqueKinds?.length === ALL_TECHNIQUE_KINDS.length ? '<ALL>' : activeTechniqueKinds
  console.info('Running solver', solverType, constraints, activeTechniqueKindsDisplay)
  try {
    let response: WorkerSolutionResponse
    if (solverType === SolverType.Brute) {
      const solution = bruteSolve(constraints)
      response = {
        solverType,
        solution,
      }
    } else {
      const solution = logicalSolve(constraints, activeTechniqueKinds)
      response = {
        solverType,
        solution,
      }
    }
    self.postMessage(response)
  } catch (error) {
    self.postMessage({
      solverType,
      error: 'Error while running solver 🫠 Not sure why, but I will fix it soon!',
    } satisfies WorkerSolutionResponse)
  }
}

// Send initial message to let parent know the initialization is done.
// Documentation says the incoming messages are queued, but it only worked by waiting
// Apparently it's due to wasm async instantiation
self.postMessage({ type: 'ready' })

export {}
/* eslint-enable no-restricted-globals */
