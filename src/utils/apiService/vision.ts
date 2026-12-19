import axios from 'axios'
import type { SudokuConstraints } from 'lisudoku-solver'

type ParseSudokuImageResponse =
  | {
    constraints: SudokuConstraints
    candidates: [];
    error?: never;
  }
  | {
    constraints?: never;
    candidates?: never;
    error: string;
  }


// const SUDOKU_VISION_API_BASE_URL = 'http://localhost:8080'
const SUDOKU_VISION_API_BASE_URL = 'https://vision.lisudoku.xyz'

let warmupPromise: Promise<void> | undefined

export const warmupVisionApi = (): Promise<void> => {
  if (warmupPromise !== undefined) {
    return warmupPromise
  }

  warmupPromise = axios.get(`${SUDOKU_VISION_API_BASE_URL}/`)
    .then(() => undefined)
    .catch(() => undefined)
    .finally(() => {
      warmupPromise = undefined
    })

  return warmupPromise
}

export const requestParseSudokuImage = async (formData: FormData) => {
  return axios.post<ParseSudokuImageResponse>(`${SUDOKU_VISION_API_BASE_URL}/parse_sudoku_image`, formData, {
    validateStatus: () => true,
  })
}
