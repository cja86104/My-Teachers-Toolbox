'use client'



import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

import { AlertTriangle, Heart, Shield } from 'lucide-react'

import { IncidentReport } from './incident-report'

import { MedicalLog } from './medical-log'



interface Profile {

  id: string

  grade_level: string | null

}



export function SafetyClient({ profile }: { profile: Profile }) {

  const emergencyProcedures = {

    fire: {

      title: "🔥 Fire Drill / Emergency",

      steps: [

        "Stop all activities immediately",

        "Leave all belongings",

        "Line up quickly and quietly at the door",

        "Take attendance clipboard",

        "Walk quickly to designated exit",

        "Go to assembly point on field",

        "Take attendance immediately",

        "Report any missing students to admin",

        "Wait for all-clear signal"

      ]

    },

    lockdown: {

      title: "🔒 Lockdown",

      steps: [

        "Lock classroom door immediately",

        "Turn off lights",

        "Move students away from doors and windows",

        "Students sit quietly against wall",

        "Take attendance silently",

        "Do not open door for anyone",

        "Wait for official all-clear from admin",

        "Keep students calm and quiet"

      ]

    },

    earthquake: {

      title: "🌍 Earthquake",

      steps: [

        "DROP - Get under desks/tables",

        "COVER - Protect head and neck",

        "HOLD ON - Stay until shaking stops",

        "When shaking stops, check for injuries",

        "If safe, evacuate building",

        "Go to outdoor assembly area",

        "Take attendance",

        "Report injuries to admin"

      ]

    },

    medical: {

      title: "🏥 Medical Emergency",

      steps: [

        "Stay calm",

        "Do not move injured student unless danger",

        "Send reliable student to office for help",

        "Call office immediately",

        "Clear area around student",

        "Stay with student until help arrives",

        "Do not give food, water, or medication",

        "Document incident after resolved"

      ]

    }

  }



  const importantContacts = [

    { role: "Main Office", extension: "0", name: "" },

    { role: "Nurse", extension: "", name: "" },

    { role: "Principal", extension: "", name: "" },

    { role: "Counselor", extension: "", name: "" },

    { role: "Security", extension: "", name: "" },

  ]



  return (

    <div className="space-y-6 max-w-7xl mx-auto">

      <div>

        <h1 className="text-4xl font-bold text-slate-900">Student Safety & Medical</h1>

        <p className="text-slate-900 mt-2 text-lg">

          Document incidents and track student health information

        </p>

      </div>



      <Tabs defaultValue="incident" className="space-y-6">

        <TabsList className="grid w-full grid-cols-3 bg-white/60 backdrop-blur-sm border border-slate-200/50 p-1 rounded-lg">

          <TabsTrigger value="incident" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <AlertTriangle className="h-4 w-4 mr-2" />

            Incident Report

          </TabsTrigger>

          <TabsTrigger value="medical" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Heart className="h-4 w-4 mr-2" />

            Medical Log

          </TabsTrigger>

          <TabsTrigger value="emergency" className="text-slate-700 data-[state=active]:bg-white data-[state=active]:text-slate-900 data-[state=active]:shadow-sm">

            <Shield className="h-4 w-4 mr-2" />

            Emergency Procedures

          </TabsTrigger>

        </TabsList>



        <TabsContent value="incident">

          <IncidentReport profile={profile} />

        </TabsContent>



        <TabsContent value="medical">

          <MedicalLog profile={profile} />

        </TabsContent>



        <TabsContent value="emergency">

          <div className="space-y-6">

            <Card className="bg-red-50 border-red-300">

              <CardHeader>

                <CardTitle className="text-red-800">⚠️ Emergency Procedures Quick Reference</CardTitle>

                <CardDescription className="text-red-700">

                  Review these procedures regularly. Post in a visible location.

                </CardDescription>

              </CardHeader>

            </Card>



            <div className="grid md:grid-cols-2 gap-6">

              {Object.values(emergencyProcedures).map((procedure, index) => (

                <Card key={index} className="bg-white/60 backdrop-blur-sm border-slate-200">

                  <CardHeader>

                    <CardTitle className="text-slate-900">{procedure.title}</CardTitle>

                  </CardHeader>

                  <CardContent>

                    <ol className="space-y-2">

                      {procedure.steps.map((step, stepIndex) => (

                        <li key={stepIndex} className="text-sm text-slate-900 flex items-start gap-2">

                          <span className="bg-slate-800 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs flex-shrink-0">

                            {stepIndex + 1}

                          </span>

                          {step}

                        </li>

                      ))}

                    </ol>

                  </CardContent>

                </Card>

              ))}

            </div>



            <Card className="bg-blue-50 border-blue-300">

              <CardHeader>

                <CardTitle className="text-slate-900">📞 Important Contacts</CardTitle>

                <CardDescription className="text-slate-900">

                  Fill in your school's specific contact information

                </CardDescription>

              </CardHeader>

              <CardContent>

                <div className="grid md:grid-cols-3 gap-4">

                  {importantContacts.map((contact, index) => (

                    <div key={index} className="p-3 bg-white rounded-lg border border-blue-200">

                      <p className="font-semibold text-slate-900">{contact.role}</p>

                      <p className="text-sm text-slate-900">Ext: {contact.extension || "___"}</p>

                    </div>

                  ))}

                </div>

              </CardContent>

            </Card>

          </div>

        </TabsContent>

      </Tabs>

    </div>

  )

}