import classNames from 'classnames'
import { Fragment, useMemo } from 'react'
import { format, formatISO9075, parseISO } from 'date-fns/esm'
import { groupBy, toPairs } from 'es-toolkit/compat'
import { Link } from 'react-router-dom'
import Typography from 'src/design_system/Typography'
import { UserSolution } from 'src/types'
import { SudokuDifficultyDisplay, SudokuVariantDisplay } from 'src/utils/constants'
import { getPuzzleRelativeUrl } from 'src/utils/misc'
import { formatTimer } from 'src/utils/sudoku'

interface SolvesTableProps {
  userSolutions: UserSolution[]
  isAdmin?: boolean
}

const SolvesTable = ({ userSolutions, isAdmin }: SolvesTableProps) => {
  if (userSolutions.length === 0) {
    return <>
      <Typography variant="paragraph">No puzzle solves yet, but I believe in you!</Typography>
    </>
  }

  const userSolutionsByDate = useMemo(() => (
    toPairs(
      groupBy(
        userSolutions,
        userSolution => userSolution.createdAt ? format(parseISO(userSolution.createdAt), 'yyyy-MM-dd') : '',
      )
    )
  ), [userSolutions])

  return (
    <table className="mt-4 border border-collapse">
      <thead className="border-b">
        <tr className="divide-x">
          {isAdmin && (
            <th className="p-2">ID</th>
          )}
          <th className="p-2">Date</th>
          <th className="p-2">Puzzle</th>
          <th className="p-2">Solve time</th>
          <th className="p-2"></th>
        </tr>
      </thead>
      <tbody className="divide-y">
        {userSolutionsByDate.map(([date, dateUserSolutions]) => (
          <Fragment key={date}>
            <tr><td colSpan={5} className="text-center">({dateUserSolutions.length}) {date}</td></tr>
            {dateUserSolutions.map((userSolution, index) => (
              <tr key={userSolution.id ?? index} className={classNames('h-8 divide-x')}>
                {isAdmin && (
                  <td className="p-2 text-center">{userSolution.id ?? '-'}</td>
                )}
                <td className="p-2">
                  {userSolution.createdAt ? formatISO9075(parseISO(userSolution.createdAt)) : '-'}
                </td>
                <td className="p-2">
                  <Link to={getPuzzleRelativeUrl(userSolution.puzzle.publicId ?? '')} target="_blank">
                    {userSolution.puzzle.variant !== undefined && `${SudokuVariantDisplay[userSolution.puzzle.variant]}`}
                    {' '}
                    {userSolution.puzzle.difficulty !== undefined && `${SudokuDifficultyDisplay[userSolution.puzzle.difficulty]}`}
                  </Link>
                </td>
                <td className="p-2">{userSolution.solveTime ? formatTimer(userSolution.solveTime) : '-'}</td>
                <td className="p-2">
                  {userSolution.id ? (
                    <Link to={`/${isAdmin ? 'admin/solves' : 'mysolves'}/${userSolution.id}`}>
                      Play replay
                    </Link>
                  ) : '-'}
                </td>
              </tr>
            ))}
          </Fragment>
        ))}
      </tbody>
    </table>
  )
}

export default SolvesTable
