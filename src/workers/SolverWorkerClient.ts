import type { SudokuConstraints, TechniqueKind } from 'lisudoku-solver'
import { SolverType } from 'src/types/wasm'
import SolverWorker from 'src/workers/solver.worker?worker'
import type { WorkerSolverRequest, WorkerSolutionResponse } from './types'
import { isAbortError } from 'src/utils/misc'

const INIT_TIMEOUT = 4_000

// Delete after adding es-toolkit
async function withTimeout(promise: Promise<void>, ms: number): Promise<unknown> {
  let timer: NodeJS.Timeout
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms)
  })
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer))
}

export class SolverWorkerClient {
  private solverType: SolverType
  private worker: Worker | null = null
  private readyPromise!: Promise<void>
  private readyReject: ((reason?: unknown) => void) | null = null
  private isReady: boolean = false
  private pendingRunHandlers: { resolve: (value: any) => void, reject: (reason?: any) => void } | null = null

  constructor(solverType: SolverType) {
    this.solverType = solverType
    this.create()
  }

  private create() {
    let resolveReady: () => void
    this.isReady = false
    this.readyPromise = new Promise((resolve, reject) => {
      this.readyReject = reject;
      resolveReady = () => {
        this.isReady = true
        resolve()
      }
    })

    // terminate() may reject this while no run() is awaiting it (e.g. mount/unmount
    // during WASM init). Give it a handler so that case doesn't surface as an
    // unhandled rejection; run() still awaits and handles the promise.
    void this.readyPromise.catch(() => {})

    const _worker = new SolverWorker()

    // Wait for 'ready' message and then mark worker as initialized
    _worker.addEventListener('message', (e) => {
      if (typeof e.data === 'object' && e.data.type === 'ready') {
        resolveReady()
      } else if (e.data.error !== undefined) {
        this.pendingRunHandlers?.reject(new Error('received error from solver', { cause: e.data.error }))
      } else {
        this.pendingRunHandlers?.resolve(e.data)
      }
    })

    _worker.addEventListener('error', (e) => {
      console.error(e)
      this.pendingRunHandlers?.reject(e)
    })

    this.worker = _worker
  }

  async run(constraints: SudokuConstraints, activeTechniqueKinds?: TechniqueKind[]) {
    if (this.pendingRunHandlers !== null) {
      throw new Error(`Solver ${this.solverType} already running`)
    }

    try {
      await withTimeout(this.readyPromise, INIT_TIMEOUT)
    } catch (error) {
      if (isAbortError(error)) {
        // The promise did not time out, we rejected it because this run is outdated
        throw error
      }
      throw new Error(
        'Solver could not start. Try refreshing the page. Will investigate why this happened.',
        { cause: 'handshake' }
      )
    }

    // Send constraints and wait for the solution
    return new Promise<WorkerSolutionResponse>((resolve, reject) => {
      this.pendingRunHandlers = {
        resolve,
        reject,
      }
      if (this.worker === null) {
        throw new Error(`Solver ${this.solverType} has no worker`)
      }
      this.worker.postMessage({
        solverType: this.solverType,
        constraints,
        activeTechniqueKinds,
      } satisfies WorkerSolverRequest)
    }).finally(() => {
      this.pendingRunHandlers = null
    })
  }

  pending() {
    return !this.isReady || this.pendingRunHandlers !== null
  }

  terminate() {
    this.worker?.terminate()
    this.worker = null
    this.pendingRunHandlers?.reject(new DOMException('cancelled', 'AbortError'))
    this.pendingRunHandlers = null
    this.readyReject?.(new DOMException('cancelled', 'AbortError'))
    this.readyReject = null
  }

  terminated() {
    return this.worker === null
  }

  restart() {
    this.terminate()
    this.create()
  }
}
