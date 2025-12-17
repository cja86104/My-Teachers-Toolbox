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
    const { grade_level, list_type, specific_need } = body

    // Algorithm-based supply lists (no AI cost)
    const supplyLists: Record<string, any> = {
      classroom: [
        {
          category: 'Writing & Paper',
          items: [
            'Pencils (regular #2)',
            'Colored pencils',
            'Markers (washable)',
            'Crayons',
            'Dry erase markers',
            'Lined paper',
            'Construction paper',
            'Sticky notes',
          ],
        },
        {
          category: 'Organization',
          items: [
            'Folders',
            'Binders',
            'Paper clips',
            'Stapler & staples',
            'Tape dispenser',
            'Scissors',
            'Pencil pouches',
            'Storage bins',
          ],
        },
        {
          category: 'Classroom Management',
          items: [
            'Timer',
            'Whiteboard',
            'Whiteboard erasers',
            'Name tags',
            'Behavior chart',
            'Classroom job chart',
            'Attendance tracker',
          ],
        },
        {
          category: 'Technology',
          items: [
            'Headphones (class set)',
            'Charging cables',
            'Screen wipes',
            'Extension cords',
            'Power strips',
          ],
        },
        {
          category: 'Cleaning & Health',
          items: [
            'Hand sanitizer',
            'Disinfecting wipes',
            'Tissues',
            'Band-aids',
            'Paper towels',
            'Trash bags',
          ],
        },
      ],
      student: [
        {
          category: 'Basic Supplies',
          items: [
            '24 #2 pencils',
            '1 box of 24 crayons',
            '1 box of 12 colored pencils',
            '8 washable markers',
            '4 glue sticks',
            '1 bottle white glue',
            '1 pair scissors',
            '1 pencil box or pouch',
          ],
        },
        {
          category: 'Paper & Notebooks',
          items: [
            '2 wide-ruled notebooks',
            '1 pack wide-ruled loose leaf paper',
            '5 pocket folders',
            '1 box tissues',
            '1 pack construction paper',
          ],
        },
        {
          category: 'Personal Items',
          items: [
            'Backpack',
            'Lunchbox',
            'Water bottle',
            'Change of clothes (in ziplock)',
            'Headphones',
          ],
        },
      ],
      art: [
        {
          category: 'Drawing & Coloring',
          items: [
            'Crayons (bulk pack)',
            'Colored pencils',
            'Markers (various colors)',
            'Oil pastels',
            'Chalk pastels',
            'Drawing pencils (various grades)',
            'Erasers',
            'Sharpener',
          ],
        },
        {
          category: 'Painting',
          items: [
            'Tempera paint (primary colors)',
            'Watercolors',
            'Paint brushes (various sizes)',
            'Paint palettes',
            'Smocks or old shirts',
            'Paper plates (palettes)',
            'Cups for water',
          ],
        },
        {
          category: 'Paper & Canvas',
          items: [
            'Drawing paper',
            'Watercolor paper',
            'Construction paper (assorted)',
            'Cardstock',
            'Newsprint',
            'Canvas panels',
          ],
        },
        {
          category: 'Crafts & Sculpture',
          items: [
            'Model magic or clay',
            'Pipe cleaners',
            'Pom poms',
            'Googly eyes',
            'Glitter (if allowed)',
            'Glue (white & tacky)',
            'Tape (clear & masking)',
            'Craft sticks',
          ],
        },
      ],
      science: [
        {
          category: 'Lab Equipment',
          items: [
            'Beakers (various sizes)',
            'Test tubes & rack',
            'Graduated cylinders',
            'Magnifying glasses',
            'Thermometers',
            'Safety goggles',
            'Droppers/pipettes',
            'Measuring spoons',
          ],
        },
        {
          category: 'Materials',
          items: [
            'Baking soda',
            'Vinegar',
            'Food coloring',
            'Salt',
            'Sugar',
            'Balloons',
            'Rubber bands',
            'Paper towels',
          ],
        },
        {
          category: 'Living Things',
          items: [
            'Plant seeds',
            'Soil',
            'Small pots',
            'Magnifying containers',
            'Bug catchers',
            'Fish tank (if applicable)',
          ],
        },
      ],
      math: [
        {
          category: 'Counting & Place Value',
          items: [
            'Counting bears or cubes',
            'Base ten blocks',
            'Place value chart',
            'Number line (1-100)',
            'Hundred chart',
            'Dice (various)',
            'Playing cards',
          ],
        },
        {
          category: 'Geometry & Measurement',
          items: [
            'Pattern blocks',
            'Tangrams',
            'Geometric solids',
            'Rulers (class set)',
            'Measuring tape',
            'Balance scale',
            'Linking cubes',
          ],
        },
        {
          category: 'Fractions',
          items: [
            'Fraction circles',
            'Fraction bars',
            'Fraction dice',
            'Fraction number line',
          ],
        },
      ],
      literacy: [
        {
          category: 'Reading Materials',
          items: [
            'Leveled readers (A-Z)',
            'Picture books',
            'Chapter books',
            'Magazines',
            'Decodable texts',
            'Poetry books',
          ],
        },
        {
          category: 'Phonics & Word Work',
          items: [
            'Letter tiles or magnets',
            'Sight word cards',
            'Word family cards',
            'Phonics games',
            'Dry erase boards (small)',
            'Letter stamps',
          ],
        },
        {
          category: 'Writing Center',
          items: [
            'Story starters',
            'Writing paper (various)',
            'Journals',
            'Word walls',
            'Anchor charts',
            'Graphic organizers',
          ],
        },
      ],
      emergency: [
        {
          category: 'First Aid',
          items: [
            'Band-aids (various sizes)',
            'Gauze pads',
            'Medical tape',
            'Instant cold packs',
            'Disposable gloves',
            'Antiseptic wipes',
            'Tweezers',
          ],
        },
        {
          category: 'Emergency Supplies',
          items: [
            'Flashlight',
            'Extra batteries',
            'Emergency contact list',
            'Whistle',
            'Emergency procedures card',
            'Student medications log',
          ],
        },
        {
          category: 'Comfort Items',
          items: [
            'Tissues',
            'Plastic bags',
            'Paper towels',
            'Extra clothes (various sizes)',
            'Blanket',
            'Comfort stuffed animal',
          ],
        },
      ],
    }

    const list = supplyLists[list_type] || supplyLists.classroom

    return NextResponse.json({ list })
  } catch (error) {
    console.error('Supply list error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}