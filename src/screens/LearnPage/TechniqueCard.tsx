import { useEffect, useRef } from 'react'
import { isEmpty } from 'es-toolkit/compat'
import ExternalLink from 'src/components/ExternalLink'
import { TechniqueDisplay } from 'src/utils/constants'
import { getPuzzleRelativeUrl, pluralize } from 'src/utils/misc'
import type { TechniqueDescription } from './types'
import { Card, CardBody } from 'src/design_system/Card'
import Typography from 'src/design_system/Typography'

interface TechniqueCardProps {
  technique: TechniqueDescription
  selected: boolean
}

const TechniqueCard = ({ technique, selected }: TechniqueCardProps) => {
  const { id, akas, summary, externalResources, practicePuzzleIds } = technique
  const ref = useRef<null | HTMLDivElement>(null)

  useEffect(() => {
    if (selected && ref.current) {
      ref.current.scrollIntoView({ behavior: 'smooth' })
    }
  }, [selected])

  return (
    <div ref={ref} className="w-full lg:w-1/2 p-1 flex">
      <Card className="bg-tertiary flex-grow">
        <CardBody>
          <Typography variant="h5">
            <a href={`#${id}`}>{TechniqueDisplay[id]}</a>
          </Typography>
          {akas && !isEmpty(akas) && (
            <Typography variant="paragraph">
              <b>Also known as</b>: {akas.join(', ')}.
            </Typography>
          )}
          <Typography variant="paragraph">
            <b>Summary</b>: {summary}
          </Typography>
          {externalResources && !isEmpty(externalResources) && (
            <Typography variant="paragraph">
              <b>Detailed explanations</b>: {' '}
              {externalResources.map((resource, index: number) => (
                <span key={index}>
                  <ExternalLink url={resource.url}>
                    {resource.name}
                  </ExternalLink>
                  {index + 1 < externalResources.length && ', '}
                </span>
              ))}
              .
            </Typography>
          )}
          {practicePuzzleIds && !isEmpty(practicePuzzleIds) && (
            <Typography variant="paragraph">
              <b>Practice {pluralize(practicePuzzleIds.length, 'puzzle')}</b>: {' '}
              {practicePuzzleIds.map((publicId, index) => (
                <span key={publicId}>
                  <ExternalLink url={getPuzzleRelativeUrl(publicId)}>
                    {index + 1}
                  </ExternalLink>
                  {index + 1 < practicePuzzleIds.length && ' '}
                </span>
              ))}
              .
            </Typography>
          )}
        </CardBody>
      </Card>
    </div>
  )
}

export default TechniqueCard
