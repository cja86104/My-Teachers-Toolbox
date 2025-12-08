// components/plans/subject-card.tsx
'use client'

import { useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ChevronDown, ChevronUp, Clock, Target } from 'lucide-react'

interface SubjectCardProps {
  subject: {
    id: string
    subject_name: string
    duration_minutes: number | null
    standards: string | null
    learning_objectives: string | null
    materials: string | null
    instruction: string | null
    guided_practice: string | null
    independent_practice: string | null
    assessment: string | null
    differentiation: string | null
    homework: string | null
    notes: string | null
  }
}

export default function SubjectCard({ subject }: SubjectCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="bg-gray-700 border-gray-600 overflow-hidden print:border print:border-gray-400 print:bg-gray-50 print:break-inside-avoid">
      {/* Subject Header - Always Visible */}
      <div
        className="p-4 cursor-pointer hover:bg-gray-600 transition-colors print:cursor-default print:hover:bg-gray-50"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h4 className="text-lg font-semibold text-white print:text-black">
              {subject.subject_name}
            </h4>
            <div className="flex items-center gap-4 mt-1">
              {subject.duration_minutes && (
                <div className="flex items-center gap-1 text-sm text-gray-300 print:text-gray-600">
                  <Clock className="h-3 w-3" />
                  <span>{subject.duration_minutes} min</span>
                </div>
              )}
              {subject.standards && (
                <div className="flex items-center gap-1 text-sm text-gray-300 print:text-gray-600">
                  <Target className="h-3 w-3" />
                  <span className="truncate max-w-md">{subject.standards}</span>
                </div>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="print:hidden"
            onClick={(e) => {
              e.stopPropagation()
              setIsExpanded(!isExpanded)
            }}
          >
            {isExpanded ? (
              <ChevronUp className="h-5 w-5" />
            ) : (
              <ChevronDown className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="px-4 pb-4 space-y-4 print:block">
          {subject.learning_objectives && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Learning Objectives
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.learning_objectives}
              </p>
            </div>
          )}

          {subject.materials && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Materials
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.materials}
              </p>
            </div>
          )}

          {subject.instruction && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Direct Instruction
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.instruction}
              </p>
            </div>
          )}

          {subject.guided_practice && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Guided Practice
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.guided_practice}
              </p>
            </div>
          )}

          {subject.independent_practice && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Independent Practice
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.independent_practice}
              </p>
            </div>
          )}

          {subject.assessment && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Assessment
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.assessment}
              </p>
            </div>
          )}

          {subject.differentiation && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Differentiation
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.differentiation}
              </p>
            </div>
          )}

          {subject.homework && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Homework
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.homework}
              </p>
            </div>
          )}

          {subject.notes && (
            <div>
              <h5 className="text-sm font-semibold text-blue-400 mb-2 print:text-blue-600">
                Notes
              </h5>
              <p className="text-gray-300 text-sm whitespace-pre-wrap print:text-gray-700">
                {subject.notes}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Print Version - Always Show Full Content */}
      <div className="hidden print:block px-4 pb-4 space-y-4">
        {subject.learning_objectives && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Learning Objectives
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.learning_objectives}
            </p>
          </div>
        )}

        {subject.materials && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Materials
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.materials}
            </p>
          </div>
        )}

        {subject.instruction && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Direct Instruction
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.instruction}
            </p>
          </div>
        )}

        {subject.guided_practice && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Guided Practice
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.guided_practice}
            </p>
          </div>
        )}

        {subject.independent_practice && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Independent Practice
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.independent_practice}
            </p>
          </div>
        )}

        {subject.assessment && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Assessment
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.assessment}
            </p>
          </div>
        )}

        {subject.differentiation && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Differentiation
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.differentiation}
            </p>
          </div>
        )}

        {subject.homework && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">
              Homework
            </h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.homework}
            </p>
          </div>
        )}

        {subject.notes && (
          <div>
            <h5 className="text-sm font-semibold text-blue-600 mb-2">Notes</h5>
            <p className="text-gray-700 text-sm whitespace-pre-wrap">
              {subject.notes}
            </p>
          </div>
        )}
      </div>
    </Card>
  )
}