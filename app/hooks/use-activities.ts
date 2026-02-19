'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Activity, ActivityFilters } from '@/types/activity'

interface UseActivitiesReturn {
  activities: Activity[]
  loading: boolean
  error: Error | null
  refetch: () => Promise<void>
}

export function useActivities(filters: ActivityFilters): UseActivitiesReturn {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  // Extract array deps to stable primitive strings so they can be used
  // safely as useCallback/useEffect dependencies without triggering on
  // every render when the array reference changes but the values haven't.
  const typeKey = filters.type?.join(',') ?? ''
  const gradeLevelsKey = filters.grade_levels?.join(',') ?? ''
  const energyLevelKey = filters.energy_level?.join(',') ?? ''
  const durationMin = filters.duration_min
  const durationMax = filters.duration_max
  const search = filters.search

  const fetchActivities = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()

      if (search) {
        params.append('search', search)
      }
      if (typeKey) {
        params.append('type', typeKey)
      }
      if (gradeLevelsKey) {
        params.append('grade_levels', gradeLevelsKey)
      }
      if (energyLevelKey) {
        params.append('energy_level', energyLevelKey)
      }
      if (durationMin) {
        params.append('duration_min', durationMin.toString())
      }
      if (durationMax) {
        params.append('duration_max', durationMax.toString())
      }

      const queryString = params.toString()
      const url = `/api/activities${queryString ? `?${queryString}` : ''}`

      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to fetch activities')
      }

      const data = await response.json()
      setActivities(data)
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Unknown error'))
      setActivities([])
    } finally {
      setLoading(false)
    }
  }, [search, typeKey, gradeLevelsKey, energyLevelKey, durationMin, durationMax])

  useEffect(() => {
    fetchActivities()
  }, [fetchActivities])

  return {
    activities,
    loading,
    error,
    refetch: fetchActivities,
  }
}
