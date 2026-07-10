import { useState, useEffect } from 'react'

interface TraitDataState<T> {
  data: T;
  loading: boolean;
  error: Error | null;
}

export function useTraitData<T = Record<string, unknown>>(loader: () => Promise<T>): TraitDataState<T> {
  const [data, setData] = useState<T>({} as T)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    Promise.resolve(loader())
      .then((result) => {
        if (!cancelled) {
          setData(result || ({} as T))
          setLoading(false)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err as Error)
          setLoading(false)
        }
      })

    return () => { cancelled = true }
  }, [loader])

  return { data, loading, error }
}
