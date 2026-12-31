import type { Region, SudokuConstraints } from 'lisudoku-solver'

export type Grid = (number | null)[][]

export interface CellMarks {
  cornerMarks?: number[]
  centerMarks?: number[]
}

// These must match the back-end enum for variants
export enum SudokuVariant {
  Classic = 'classic',
  Thermo = 'thermo',
  Killer = 'killer',
  Arrow = 'arrow',
  Irregular = 'irregular',
  Kropki = 'kropki',
  TopBottom = 'topbot',
  Diagonal = 'diagonal',
  Mixed = 'mixed',
  AntiKnight = 'antiknight',
  AntiKing = 'antiking',
  ExtraRegions = 'extraregions',
  OddEven = 'oddeven',
  Renban = 'renban',
  Palindrome = 'palindrome',
  NonConsecutive = 'noncons',
}

export enum SudokuDifficulty {
  Easy4x4 = 'easy4x4',
  Easy6x6 = 'easy6x6',
  Hard6x6 = 'hard6x6',
  Easy9x9 = 'easy9x9',
  Medium9x9 = 'medium9x9',
  Hard9x9 = 'hard9x9',
}

export type BooleanConstraintDataKey = {
  [K in keyof SudokuConstraints]-?: NonNullable<SudokuConstraints[K]> extends boolean ? K : never
}[keyof SudokuConstraints]

export enum ConstraintType {
  FixedNumber = 'fixed_number',
  Regions = 'regions',
  ExtraRegions = 'extraregions',
  Thermo = 'thermo',
  Arrow = 'arrow',
  Renban = 'renban',
  Palindrome = 'palindrome',
  PrimaryDiagonal = 'primary_diagonal',
  SecondaryDiagonal = 'secondary_diagonal',
  AntiKnight = 'anti_knight',
  AntiKing = 'anti_king',
  KillerCage = 'killer_cage',
  KropkiConsecutive = 'kropki_consecutive',
  KropkiDouble = 'kropki_double',
  KropkiNegative = 'kropki_negative',
  Odd = 'odd',
  Even = 'even',
  TopBottom = 'top_bottom',
  NonConsecutive = 'non_consecutive',
}

export interface Puzzle {
  id?: string
  variant?: SudokuVariant
  difficulty?: SudokuDifficulty
  constraints: SudokuConstraints
  publicId?: string
  solution?: Grid
  sourceCollectionId?: number
  sourceCollectionName?: string
  author?: string
  isExternal?: boolean
  externalData?: string
}

export interface ResolvedPuzzle extends Puzzle {
  constraints: ResolvedSudokuConstraints
}

// SudokuConstraints can have undefined `regions` and in ResolvedSudokuConstraints they
// are populated with defaults in that case
export interface ResolvedSudokuConstraints extends SudokuConstraints {
  regions: Region[]
}
