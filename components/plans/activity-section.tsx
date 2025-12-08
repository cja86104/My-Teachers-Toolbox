// components/plans/activity-section.tsx
interface ActivitySectionProps {
  title: string
  activities: Array<{
    id: string
    activity_name?: string
    duration_minutes?: number | null
    description?: string | null
    instructions?: string | null
    materials?: string | null
    notes?: string | null
  }>
  type: 'bell_ringer' | 'morning_circle' | 'brain_break' | 'transition' | 'closing_circle'
}

export default function ActivitySection({
  title,
  activities,
  type,
}: ActivitySectionProps) {
  if (!activities || activities.length === 0) return null

  return (
    <div className="space-y-3 print:break-inside-avoid">
      <h3 className="text-lg font-semibold text-white print:text-black">
        {title}
      </h3>
      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="bg-gray-700 rounded-lg p-4 print:bg-gray-50 print:border print:border-gray-300"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                {activity.activity_name && (
                  <h4 className="font-medium text-white mb-2 print:text-black">
                    {activity.activity_name}
                  </h4>
                )}
                {activity.description && (
                  <p className="text-gray-300 text-sm mb-2 print:text-gray-700">
                    {activity.description}
                  </p>
                )}
                {activity.instructions && (
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-blue-400 mb-1 print:text-blue-600">
                      Instructions:
                    </p>
                    <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                      {activity.instructions}
                    </p>
                  </div>
                )}
                {activity.materials && (
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-blue-400 mb-1 print:text-blue-600">
                      Materials:
                    </p>
                    <p className="text-gray-300 text-sm print:text-gray-700">
                      {activity.materials}
                    </p>
                  </div>
                )}
                {activity.notes && (
                  <div className="mt-2">
                    <p className="text-xs font-semibold text-blue-400 mb-1 print:text-blue-600">
                      Notes:
                    </p>
                    <p className="text-gray-300 text-sm print:text-gray-700">
                      {activity.notes}
                    </p>
                  </div>
                )}
              </div>
              {activity.duration_minutes && (
                <div className="text-sm text-gray-400 whitespace-nowrap print:text-gray-600">
                  {activity.duration_minutes} min
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}