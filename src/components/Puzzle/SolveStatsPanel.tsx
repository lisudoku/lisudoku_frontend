import { isNil } from 'es-toolkit/compat'
import { useSelector } from 'src/hooks'
import Alert from '../../design_system/Alert'
import Typography from 'src/design_system/Typography'
import { formatTimer } from 'src/utils/sudoku'

// https://leancrew.com/all-this/2020/06/ordinal-numerals-and-javascript/
function ordinal(n: number) {
  var s = ["th", "st", "nd", "rd"];
  var v = n%100;
  return n + (s[(v-20)%10] || s[v] || s[0]);
}

const SolveStatsPanel = () => {
  const solveStats = useSelector(state => state.puzzle.solveStats)
  if (isNil(solveStats)) {
    return null
  }

  return (
    <Alert
      className="absolute h-full"
      open
    >
      <div className="h-full flex flex-col justify-evenly px-1" data-hb-name="solve-stats">
        <Typography variant="paragraph" className="font-normal leading-normal">
          Your solve time was the <b>{ordinal(solveStats.rank)}</b> fastest out of <b>{solveStats.count}</b> total solves.
        </Typography>
        <Typography variant="paragraph" className="font-normal leading-normal">
          The best time is <b>{formatTimer(solveStats.bestTime)}</b>.
        </Typography>
      </div>
    </Alert>
  )
}

export default SolveStatsPanel
