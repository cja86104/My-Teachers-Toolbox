// components/plans/day-view.tsx
import { Card } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import SubjectCard from './subject-card'
import ActivitySection from './activity-section'
import type { DailyLesson } from '@/lib/types/database'

interface DayViewProps {
  dailyLesson: DailyLesson & {
    bell_ringers: any[]
    morning_circle_activities: any[]
    subject_lessons: any[]
    brain_breaks: any[]
    transition_activities: any[]
    closing_circle_activities: any[]
  }
  dayNumber: number
  weekStartDate: string
}

export default function DayView({
  dailyLesson,
  dayNumber,
  weekStartDate,
}: DayViewProps) {
  const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']
  const dayName = dayNames[dayNumber - 1]

  // Calculate the actual date for this day
  const date = new Date(weekStartDate)
  date.setDate(date.getDate() + (dayNumber - 1))
  const dateString = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  })

  return (
    <Card
      id={`day-${dayNumber}`}
      className="bg-gray-800 border-gray-700 p-6 print:border print:border-gray-300 print:bg-white"
    >
      {/* Day Header */}
      <div className="mb-6">
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl font-bold text-blue-400 print:text-blue-600">
            {dayName}
          </h2>
          <span className="text-gray-400 print:text-gray-600">{dateString}</span>
        </div>
        {dailyLesson.notes && (
          <p className="text-gray-300 mt-2 print:text-gray-700">
            {dailyLesson.notes}
          </p>
        )}
      </div>

      {/* Bell Ringer */}
      {dailyLesson.bell_ringers && dailyLesson.bell_ringers.length > 0 && (
        <>
          <ActivitySection
            title="🔔 Bell Ringer"
            activities={dailyLesson.bell_ringers}
            type="bell_ringer"
          />
          <Separator className="my-6 bg-gray-700 print:bg-gray-300" />
        </>
      )}

      {/* Morning Circle */}
      {dailyLesson.morning_circle_activities &&
        dailyLesson.morning_circle_activities.length > 0 && (
          <>
            <ActivitySection
              title="☀️ Morning Circle"
              activities={dailyLesson.morning_circle_activities}
              type="morning_circle"
            />
            <Separator className="my-6 bg-gray-700 print:bg-gray-300" />
          </>
        )}

      {/* Subject Lessons */}
      {dailyLesson.subject_lessons && dailyLesson.subject_lessons.length > 0 && (
        <div className="space-y-6">
          <h3 className="text-lg font-semibold text-white print:text-black">
            📚 Lessons
          </h3>
          {dailyLesson.subject_lessons
            .sort((a, b) => (a.order_index || 0) - (b.order_index || 0))
            .map((subject) => (
              <SubjectCard key={subject.id} subject={subject} />
            ))}
        </div>
      )}

      {/* Brain Breaks */}
      {dailyLesson.brain_breaks && dailyLesson.brain_breaks.length > 0 && (
        <>
          <Separator className="my-6 bg-gray-700 print:bg-gray-300" />
          <ActivitySection
            title="🧠 Brain Breaks"
            activities={dailyLesson.brain_breaks}
            type="brain_break"
          />
        </>
      )}

      {/* Transitions */}
      {dailyLesson.transition_activities &&
        dailyLesson.transition_activities.length > 0 && (
          <>
            <Separator className="my-6 bg-gray-700 print:bg-gray-300" />
            <ActivitySection
              title="🔄 Transitions"
              activities={dailyLesson.transition_activities}
              type="transition"
            />
          </>
        )}

      {/* Closing Circle */}
      {dailyLesson.closing_circle_activities &&
        dailyLesson.closing_circle_activities.length > 0 && (
          <>
            <Separator className="my-6 bg-gray-700 print:bg-gray-300" />
            <ActivitySection
              title="🌙 Closing Circle"
              activities={dailyLesson.closing_circle_activities}
              type="closing_circle"
            />
          </>
        )}
    </Card>
  )
}