import { useEffect, useState } from 'react'
import { useSelector } from 'src/hooks'
import LoadingSpinner from 'src/design_system/LoadingSpinner'
import Typography from 'src/design_system/Typography'
import { UserSolution } from 'src/types'
import { fetchAllUserSolutions } from 'src/utils/apiService'
import { camelCaseKeys } from 'src/utils/json'
import SolvesTable from 'src/components/SolvesTable'
import ErrorPage from 'src/components/ErrorPage'

const AdminSolvesPage = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>()
  const [userSolutions, setUserSolutions] = useState<UserSolution[]>()
  const userToken = useSelector(state => state.userData!.token)

  useEffect(() => {
    setLoading(true)
    setError(undefined)
    fetchAllUserSolutions(userToken!).then(data => {
      const userSolutions = camelCaseKeys(data.user_solutions)
      setUserSolutions(userSolutions)
    }).catch((e) => {
      setError(e.message)
    }).finally(() => {
      setLoading(false)
    })
  }, [userToken])

  if (error !== undefined) {
    return (
      <ErrorPage>{error}</ErrorPage>
    )
  }

  if (loading || userSolutions === undefined) {
    return <LoadingSpinner fullPage />
  }

  return (
    <>
      <Typography variant="h3">
        Solves
      </Typography>
      <SolvesTable userSolutions={userSolutions} isAdmin />
    </>
  )
}

export default AdminSolvesPage
