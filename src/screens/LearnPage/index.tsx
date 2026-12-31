import { map } from 'es-toolkit/compat'
import { useLocation } from 'react-router-dom'
import TechniqueCard from './TechniqueCard'
import Typography from 'src/design_system/Typography'
import { PageMeta } from 'src/components/PageMeta'
import { techniqueDescriptionsByDifficulty } from './techniques'
import type { TechniqueDescription } from './types'
import { type ETechniqueDifficulty, TechniqueDifficultyDisplay } from 'src/utils/constants'

const LearnPage = () => {
  const { hash } = useLocation()

  return (
    <div className="px-3">
      <PageMeta
        title="Learn Sudoku Techniques & Variants"
        url="https://lisudoku.xyz/learn"
        description="Learn logical Sudoku techniques and how
          to solve Classic, Thermo, Arrow, Kropki (Consecutive), Renban, Killer, and more."
      />
      <Typography variant="h3">
        <a href="/learn#">Solving Techniques</a>
      </Typography>
      {map(techniqueDescriptionsByDifficulty, (techniques: TechniqueDescription[], difficulty: ETechniqueDifficulty) => (
        <div key={difficulty} className="mt-4">
          <Typography variant="h4">
            {TechniqueDifficultyDisplay[difficulty]}
          </Typography>
          <div className="flex flex-wrap w-full">
            {techniques.map(technique => (
              <TechniqueCard
                key={technique.id}
                technique={technique}
                selected={hash === `#${technique.id}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default LearnPage
