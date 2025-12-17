import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { grade_level, reset_type } = body

    // Algorithm-based reset checklists (no AI cost)
    const resetChecklists: Record<string, any> = {
      daily: [
        {
          title: '📚 Student Materials',
          tasks: [
            'Collect papers from turn-in bins',
            'Return graded work to student folders',
            'Clear off student desks',
            'Check floor for dropped items',
            'Empty pencil sharpener',
          ],
        },
        {
          title: '🧹 Classroom Cleanup',
          tasks: [
            'Wipe down whiteboard/smartboard',
            'Straighten desks and chairs',
            'Push in all chairs',
            'Pick up any trash',
            'Quick sweep if needed',
          ],
        },
        {
          title: '📋 Teacher Desk',
          tasks: [
            'Stack papers to grade',
            'File any loose papers',
            'Clear workspace for tomorrow',
            'Prep materials for next day',
            'Write tomorrow\'s date on board',
          ],
        },
        {
          title: '🔒 Security Check',
          tasks: [
            'Turn off lights',
            'Lock windows',
            'Power down computers/devices',
            'Lock cabinets if needed',
            'Close and lock door',
          ],
        },
      ],
      weekly: [
        {
          title: '🗑️ Deep Clean',
          tasks: [
            'Empty all trash cans',
            'Wipe down all desks and tables',
            'Clean sink area thoroughly',
            'Sanitize door handles and light switches',
            'Vacuum or sweep entire room',
            'Dust shelves and surfaces',
          ],
        },
        {
          title: '📚 Organization',
          tasks: [
            'Reorganize supply shelves',
            'Sort through papers on desk',
            'File graded work',
            'Update bulletin boards',
            'Restock supplies that are low',
            'Organize teacher desk drawers',
          ],
        },
        {
          title: '📝 Planning & Prep',
          tasks: [
            'Review next week\'s lessons',
            'Make copies for upcoming week',
            'Prep materials needed',
            'Update lesson plans',
            'Check for needed parent communication',
          ],
        },
        {
          title: '👥 Student Check',
          tasks: [
            'Update behavior charts',
            'File student work in portfolios',
            'Check missing work log',
            'Review grade book',
            'Note students who need check-ins',
          ],
        },
      ],
      break: [
        {
          title: '📦 Pack Away',
          tasks: [
            'File all student work',
            'Store seasonal decorations',
            'Put away materials not needed over break',
            'Clear bulletin boards if changing themes',
            'Pack up any food items',
          ],
        },
        {
          title: '🧹 Deep Clean',
          tasks: [
            'Wipe down every surface',
            'Clean inside desks',
            'Organize all supply cabinets',
            'Sort through papers - recycle what you can',
            'Deep clean sink and floors',
            'Dust everything',
          ],
        },
        {
          title: '🔒 Secure Classroom',
          tasks: [
            'Lock all cabinets',
            'Store valuables securely',
            'Unplug all electronics',
            'Close and lock windows',
            'Set thermostats appropriately',
            'Remove any perishables',
          ],
        },
        {
          title: '📋 Before You Go',
          tasks: [
            'Leave emergency contact info with office',
            'Set email out-of-office reply',
            'Complete any required break forms',
            'Leave sub plans if needed',
            'Make note of priorities for return',
          ],
        },
      ],
      newunit: [
        {
          title: '📚 Materials Prep',
          tasks: [
            'Gather all materials needed for unit',
            'Make copies of worksheets/handouts',
            'Prep anchor charts',
            'Set up any new center activities',
            'Organize materials by lesson',
            'Test any technology/links',
          ],
        },
        {
          title: '🖼️ Classroom Setup',
          tasks: [
            'Update bulletin boards with new unit theme',
            'Create word wall for new vocabulary',
            'Set up learning centers if applicable',
            'Display unit objectives/standards',
            'Post unit calendar/timeline',
          ],
        },
        {
          title: '📖 Student Prep',
          tasks: [
            'Create unit folders/packets for students',
            'Prep pre-assessment if using',
            'Set up student notebooks/journals',
            'Plan unit launch activity',
            'Prepare parent letter about unit',
          ],
        },
        {
          title: '✅ Final Check',
          tasks: [
            'Review pacing guide',
            'Double-check standards alignment',
            'Confirm assessment dates',
            'Verify resources are accessible',
            'Plan differentiation strategies',
          ],
        },
      ],
      deep: [
        {
          title: '🧹 Major Cleaning',
          tasks: [
            'Empty and clean all cabinets',
            'Wipe baseboards and walls',
            'Clean all windows inside',
            'Vacuum behind furniture',
            'Dust ceiling fans and vents',
            'Deep clean sink and counters',
            'Sanitize all shared materials',
          ],
        },
        {
          title: '📦 Declutter & Organize',
          tasks: [
            'Sort through ALL papers - recycle old',
            'Go through supply closets - donate unused',
            'Organize filing cabinets',
            'Clean out desk drawers',
            'Sort through old student work',
            'Reorganize bookshelves',
            'Label all storage containers',
          ],
        },
        {
          title: '🔧 Maintenance',
          tasks: [
            'Check for any repairs needed',
            'Test all electronics',
            'Replace dead batteries',
            'Fix broken furniture if possible',
            'Report maintenance issues to office',
            'Replace burned out light bulbs',
          ],
        },
        {
          title: '🎨 Refresh',
          tasks: [
            'Rotate or update bulletin boards',
            'Rearrange furniture if desired',
            'Update classroom library',
            'Create new anchor charts as needed',
            'Plan new seating arrangement',
            'Add fresh decorations',
          ],
        },
      ],
      yearend: [
        {
          title: '📚 Student Materials',
          tasks: [
            'Return all borrowed books',
            'Collect all textbooks and materials',
            'Prepare student portfolios to send home',
            'Package work samples for next teacher',
            'Empty student desks/cubbies',
            'Collect any student supplies to donate',
          ],
        },
        {
          title: '📋 Documentation',
          tasks: [
            'Complete final grade reports',
            'Write end-of-year notes for next teacher',
            'Update cumulative folders',
            'Complete required end-of-year paperwork',
            'Archive lesson plans',
            'Save important files to drive',
          ],
        },
        {
          title: '📦 Pack & Store',
          tasks: [
            'Box up materials by subject',
            'Label all boxes clearly',
            'Store seasonal items',
            'Pack personal items',
            'Inventory classroom library',
            'Return borrowed materials to colleagues',
          ],
        },
        {
          title: '🧹 Final Cleanup',
          tasks: [
            'Strip all bulletin boards',
            'Remove all wall decorations',
            'Wipe down every surface',
            'Deep clean entire room',
            'Arrange furniture per summer cleaning',
            'Take home all plants',
            'Remove all food items',
          ],
        },
        {
          title: '🔒 Close Out',
          tasks: [
            'Turn in keys/badges if required',
            'Check out with administration',
            'Complete inventory forms',
            'Set up mail forwarding if needed',
            'Leave emergency contact info',
            'Unplug all electronics',
            'Lock everything and say goodbye!',
          ],
        },
      ],
    }

    const checklist = resetChecklists[reset_type] || resetChecklists.daily

    return NextResponse.json({ checklist })
  } catch (error) {
    console.error('Room reset error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}