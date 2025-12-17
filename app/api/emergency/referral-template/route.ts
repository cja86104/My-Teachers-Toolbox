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
    const { grade_level, referral_type, student_name, concern_details, urgency } = body

    // Get teacher info
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name')
      .eq('id', user.id)
      .single()

    const teacherName = profile?.full_name || 'Teacher'
    const today = new Date().toLocaleDateString()

    // Algorithm-based referral templates (no AI cost)
    const referralTemplates: Record<string, any> = {
      counselor: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}`,
        concernDescription: `REASON FOR REFERRAL:
${concern_details}

OBSERVED BEHAVIORS/CONCERNS:
The behaviors/concerns described above have been observed consistently over time and are impacting the student's ability to fully engage in learning and/or maintain positive peer relationships.`,
        interventionsTried: `INTERVENTIONS ALREADY IMPLEMENTED:
- One-on-one check-ins with teacher
- Modified seating arrangement for better support
- Built-in brain breaks and movement opportunities
- Parent communication regarding concerns
- Positive behavior reinforcement system
- Peer buddy support when appropriate

RESULTS OF INTERVENTIONS:
Student continues to need additional support beyond classroom-level interventions. Would benefit from more intensive social-emotional support and counseling services.`,
        supportRequested: `SUPPORT REQUESTED:
- Individual counseling sessions to address social-emotional needs
- Development of coping strategies and self-regulation skills
- Collaboration between counselor and teacher on support plan
- Parent involvement and home-school connection
- Regular progress monitoring and follow-up

PREFERRED CONTACT:
Teacher available for consultation before school (7:30-8:00 AM), during planning period, or via email.`,
        urgencyLevel: urgency === 'routine' ? 'Routine (2-4 weeks)' :
                      urgency === 'priority' ? 'Priority (within 1 week)' :
                      urgency === 'urgent' ? 'Urgent (within 48 hours)' :
                      'Emergency (same day)',
      },
      psychologist: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}
Referral Type: School Psychologist Consultation/Evaluation`,
        concernDescription: `REASON FOR REFERRAL:
${concern_details}

ACADEMIC/BEHAVIORAL CONCERNS:
The concerns outlined above suggest the student may benefit from psychological evaluation to better understand their learning profile, identify potential barriers to success, and determine appropriate interventions and supports.`,
        interventionsTried: `CLASSROOM INTERVENTIONS IMPLEMENTED:
- Differentiated instruction strategies
- Additional time for task completion
- Preferential seating
- Modified assignments as appropriate
- Small group instruction
- One-on-one teacher support
- Parent conferences and communication
- RTI/MTSS interventions (if applicable)

RESPONSE TO INTERVENTIONS:
Despite consistent implementation of evidence-based interventions, student continues to demonstrate significant challenges. Data collected over time indicates a need for more comprehensive assessment to identify underlying factors and appropriate supports.`,
        supportRequested: `EVALUATION/SUPPORT REQUESTED:
- Comprehensive psychological evaluation
- Assessment of cognitive abilities, academic achievement, and/or social-emotional functioning
- Observations in classroom setting
- Consultation with teacher regarding effective strategies
- Recommendations for accommodations and/or specialized instruction
- Determination of eligibility for special education services if warranted

ADDITIONAL INFORMATION:
Teacher has relevant work samples, assessment data, and behavioral observations available for review. Parent has been informed of referral and is supportive of evaluation process.`,
        urgencyLevel: urgency === 'routine' ? 'Routine (2-4 weeks)' :
                      urgency === 'priority' ? 'Priority (within 1 week)' :
                      urgency === 'urgent' ? 'Urgent (within 48 hours)' :
                      'Emergency (same day)',
      },
      specialed: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}
Referral Type: Special Education Evaluation`,
        concernDescription: `REASON FOR REFERRAL:
${concern_details}

SUSPECTED AREA(S) OF DISABILITY:
Based on persistent challenges and limited response to general education interventions, student may have a disability that adversely affects educational performance. Evaluation is requested to determine if student qualifies for special education services under IDEA.`,
        interventionsTried: `GENERAL EDUCATION INTERVENTIONS & RTI/MTSS SUPPORTS:
Tier 1 (Classroom):
- High-quality core instruction with differentiation
- Progress monitoring of academic skills
- Behavior support strategies
- Modified assignments and assessments as needed

Tier 2 (Targeted):
- Small group intervention in area(s) of concern
- Increased frequency of progress monitoring
- Modified instructional strategies
- Additional practice opportunities

Tier 3 (Intensive):
- Individualized intervention with specialized instruction
- Daily progress monitoring
- Intensified instructional time
- Collaboration with intervention specialists

DURATION & INTENSITY:
Interventions have been implemented consistently for [specify timeframe - typically 6-12 weeks minimum] with fidelity. Data collected demonstrates insufficient progress despite increasingly intensive supports.

DATA SOURCES:
- Classroom assessments
- Curriculum-based measurements
- Standardized testing results
- Progress monitoring data
- Behavioral observations
- Work samples`,
        supportRequested: `EVALUATION REQUESTED:
- Full individual evaluation to determine eligibility for special education services
- Assessment in all areas of suspected disability
- Review of existing data and current levels of performance
- Classroom observations
- Parent input
- Determination of whether student meets criteria under IDEA

AREAS TO ASSESS (check all that apply):
☐ Academic Achievement
☐ Cognitive Functioning
☐ Communication/Language
☐ Social-Emotional/Behavioral
☐ Motor Skills
☐ Adaptive Behavior
☐ Other: _______________

Parent has been notified of referral. Consent for evaluation will be obtained prior to assessment. Teacher available to provide additional information, work samples, and data as needed throughout evaluation process.`,
        urgencyLevel: urgency === 'routine' ? 'Routine (2-4 weeks)' :
                      urgency === 'priority' ? 'Priority (within 1 week)' :
                      urgency === 'urgent' ? 'Urgent (within 48 hours)' :
                      'Emergency (same day)',
      },
      intervention: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}
Referral Type: Academic Intervention Services`,
        concernDescription: `REASON FOR REFERRAL:
${concern_details}

ACADEMIC PERFORMANCE:
Student is currently performing below grade-level expectations in the identified area(s). Additional targeted intervention is needed to close achievement gaps and support student success.`,
        interventionsTried: `CLASSROOM SUPPORTS PROVIDED:
- Differentiated instruction during core instruction
- Additional teacher support during class time
- Modified assignments to meet student at current level
- Peer tutoring/partner work
- Extended time for assignments
- Frequent check-ins and feedback
- Parent communication and homework support

CURRENT PERFORMANCE DATA:
- Classroom assessments show consistent struggle in identified areas
- Student requires significant teacher support to complete grade-level work
- Gap between current performance and grade-level expectations is widening
- Student would benefit from targeted, intensive intervention`,
        supportRequested: `INTERVENTION REQUESTED:
- Small group or individual academic intervention
- Targeted instruction in identified skill deficit areas
- Research-based intervention program implementation
- Frequent progress monitoring (weekly or bi-weekly)
- Collaboration between interventionist and classroom teacher
- Regular communication with parents regarding progress

SCHEDULE CONSIDERATIONS:
Student is available for intervention during [specify times/periods]. Preference for intervention that does not cause student to miss core instruction in other subjects.

DURATION:
Request initial intervention cycle of 6-8 weeks with progress monitoring every 2 weeks. Re-evaluate intervention plan based on student response and progress data.`,
        urgencyLevel: urgency === 'routine' ? 'Routine (2-4 weeks)' :
                      urgency === 'priority' ? 'Priority (within 1 week)' :
                      urgency === 'urgent' ? 'Urgent (within 48 hours)' :
                      'Emergency (same day)',
      },
      social_worker: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}
Referral Type: Social Work Services`,
        concernDescription: `REASON FOR REFERRAL:
${concern_details}

SOCIAL/EMOTIONAL/BEHAVIORAL CONCERNS:
The concerns outlined suggest that external factors or social-emotional challenges may be impacting the student's ability to engage successfully in school. Social work support is requested to address barriers to learning and connect family with appropriate resources.`,
        interventionsTried: `SCHOOL-BASED SUPPORTS PROVIDED:
- Regular check-ins with student
- Modified expectations during difficult times
- Flexible scheduling when needed
- Safe space/calm corner access
- Communication with parents regarding concerns
- Connection with school counselor as appropriate
- Referral to community resources (if applicable)

OBSERVED IMPACT:
Student would benefit from case management services, family support, and connection to community resources to address underlying factors affecting school performance and attendance.`,
        supportRequested: `SERVICES REQUESTED:
- Social work case management
- Family needs assessment
- Connection to community resources (housing, food security, mental health services, etc.)
- Support with attendance barriers
- Crisis intervention if needed
- Collaboration with school team on comprehensive support plan
- Advocacy for student and family

CONFIDENTIALITY NOTE:
Please handle with sensitivity. Student and family may be experiencing difficult circumstances. Maintain confidentiality and approach with compassion.

Teacher available to provide additional information and collaborate on support plan.`,
        urgencyLevel: urgency === 'routine' ? 'Routine (2-4 weeks)' :
                      urgency === 'priority' ? 'Priority (within 1 week)' :
                      urgency === 'urgent' ? 'Urgent (within 48 hours)' :
                      'Emergency (same day)',
      },
      crisis: {
        studentInfo: `Student Name: ${student_name}
Grade: ${grade_level}
Teacher: ${teacherName}
Date of Referral: ${today}
Time of Incident: ${new Date().toLocaleTimeString()}
Referral Type: CRISIS TEAM - IMMEDIATE RESPONSE NEEDED`,
        concernDescription: `⚠️ CRISIS SITUATION - IMMEDIATE ATTENTION REQUIRED

NATURE OF CRISIS:
${concern_details}

IMMEDIATE SAFETY CONCERNS:
Student requires immediate crisis intervention support. Situation involves potential risk to student's safety or well-being and necessitates immediate response from crisis team.

CURRENT STATUS:
Student is currently [in classroom with supervision / in safe location / with administrator / other: ____]. Adult supervision is in place and student is being monitored continuously.`,
        interventionsTried: `IMMEDIATE ACTIONS TAKEN:
- Student removed from classroom/situation if necessary
- Adult supervision provided
- Safety plan implemented
- Other students' safety ensured
- Administrator notified
- Parents contacted [if appropriate given situation]

CURRENT STUDENT STATUS:
- Physical safety: Secured
- Emotional state: [Describe current presentation]
- Level of distress: [High/Moderate/Severe]
- Cooperation: [Yes/No/Partial]`,
        supportRequested: `IMMEDIATE CRISIS RESPONSE REQUESTED:
- Crisis team assessment
- Mental health evaluation
- Safety planning
- Parent/guardian contact (if not yet done)
- Determination of appropriate next steps
- Follow-up support plan
- Return-to-classroom plan when appropriate

⚠️ PLEASE RESPOND IMMEDIATELY - DO NOT DELAY

Teacher will remain available and on standby. Please contact via [phone/classroom/office] as soon as crisis team is mobilized.

Additional information available upon request.`,
        urgencyLevel: 'EMERGENCY - IMMEDIATE RESPONSE REQUIRED',
      },
    }

    const form = referralTemplates[referral_type] || referralTemplates.counselor

    return NextResponse.json({ form })
  } catch (error) {
    console.error('Referral template error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}