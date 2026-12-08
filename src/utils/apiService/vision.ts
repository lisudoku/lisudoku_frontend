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


// const SUDOKU_VISION_API_ENDPOINT = 'http://localhost:8080/parse_sudoku_image'
const SUDOKU_VISION_API_ENDPOINT = 'https://vision.lisudoku.xyz/parse_sudoku_image'

export const requestParseSudokuImage = async (formData: FormData) => {
  return axios.post<ParseSudokuImageResponse>(SUDOKU_VISION_API_ENDPOINT, formData, {
    validateStatus: () => true,
  })
}
