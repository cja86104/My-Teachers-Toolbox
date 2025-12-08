// components/plans/week-navigation.tsx
'use client'

import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface WeekNavigationProps {
  lessonPlanId: string
  currentDay: number
  weekStartDate: string
}

export default function WeekNavigation({
  lessonPlanId,
  currentDay,
  weekStartDate,
}: WeekNavigationProps) {
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

  const scrollToDay = (dayNumber: number) => {
    const element = document.getElementById(`day-${dayNumber}`)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 print:hidden">
      {dayNames.map((day, index) => {
        const dayNumber = index + 1
        const date = new Date(weekStartDate)
        date.setDate(date.getDate() + index)
        const dateString = date.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        })

        return (
          <Button
            key={dayNumber}
            variant={currentDay === dayNumber ? 'default' : 'outline'}
            className={cn(
              'flex-1 min-w-[120px]',
              currentDay === dayNumber &&
                'bg-blue-600 hover:bg-blue-700 text-white'
            )}
            onClick={() => scrollToDay(dayNumber)}
          >
            <div className="text-center">
              <div className="font-semibold">{day}</div>
              <div className="text-xs opacity-80">{dateString}</div>
            </div>
          </Button>
        )
      })}
    </div>
  )
}