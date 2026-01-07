'use client'

import { useState, useEffect } from 'react'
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

  const fetchActivities = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams()
      
      if (filters.search) {
        params.append('search', filters.search)
      }
      if (filters.type && filters.type.length > 0) {
        params.append('type', filters.type.join(','))
      }
      if (filters.grade_levels && filters.grade_levels.length > 0) {
        params.append('grade_levels', filters.grade_levels.join(','))
      }
      if (filters.energy_level && filters.energy_level.length > 0) {
        params.append('energy_level', filters.energy_level.join(','))
      }
      if (filters.duration_min) {
        params.append('duration_min', filters.duration_min.toString())
      }
      if (filters.duration_max) {
        params.append('duration_max', filters.duration_max.toString())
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
  }

  useEffect(() => {
    fetchActivities()
  }, [
    filters.search,
    filters.type?.join(','),
    filters.grade_levels?.join(','),
    filters.energy_level?.join(','),
    filters.duration_min,
    filters.duration_max,
  ])

  return {
    activities,
    loading,
    error,
    refetch: fetchActivities,
  }
}
