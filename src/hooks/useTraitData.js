import { useState, useEffect } from 'react'

export function useTraitData(loader) {
  const [data, setData] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.resolve(loader())
      .then((result) => {
        if (!cancelled) {
          setData(result || {})
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err)
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [loader])

  return { data, loading, error }
}
