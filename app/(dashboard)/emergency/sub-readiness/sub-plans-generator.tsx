"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/components/ui/use-toast";
import { 
  FileText, 
  Loader2, 
  Copy, 
  Download, 
  Clock, 
  Users, 
  AlertTriangle,
  BookOpen,
  Shield,
  Laptop,
  ClipboardList,
  Info
} from "lucide-react";
import { jsPDF } from "jspdf";
import { readSSEStream, parseStreamedJSON } from "@/lib/ai/stream-client";
import { useDemoGate } from "@/components/demo/demo-locked-provider";

interface Profile {
  grade_level: string | null;
}

interface LessonPlan {
  subject: string;
  objective: string;
  instructions: string;
  materials: string;
  duration: string;
  assessment: string;
}

interface SubPlans {
  morningRoutine: string | null;
  lessonPlans: LessonPlan[];
  transitions: string | null;
  lunchInfo: string | null;
  recessInfo: string | null;
  specialsInfo: string | null;
  afternoonRoutine: string | null;
  emergencyContacts: string | null;
  medicalAlerts: string | null;
  studentNeeds: string | null;
  classroomManagement: string | null;
  technology: string | null;
  dutyAssignments: string | null;
  additionalNotes: string | null;
}

interface SubPlanFormData {
  // Basic Info
  gradeLevel: string;
  duration: string;
  date: string;
  teacherName: string;
  
  // Schedule
  startTime: string;
  endTime: string;
  subjects: string;
  specials: string;
  specialsTime: string;
  lunchTime: string;
  recessTime: string;
  
  // Classroom Management
  behaviorSystem: string;
  rewards: string;
  consequences: string;
  helperStudents: string;
  
  // Student Needs
  medicalAlerts: string;
  allergies: string;
  iepAccommodations: string;
  behaviorPlans: string;
  studentsWhoLeave: string;
  
  // Procedures
  bathroomPolicy: string;
  lunchProcedure: string;
  dismissalProcedure: string;
  morningArrival: string;
  
  // Emergency Info
  neighboringTeacher: string;
  officeExtension: string;
  nurseLocation: string;
  emergencyProcedures: string;
  
  // Technology
  computerPassword: string;
  projectorInstructions: string;
  appsAndSites: string;
  
  // Duties
  morningDuty: string;
  lunchDuty: string;
  recessDuty: string;
  dismissalDuty: string;
  
  // Additional
  additionalNotes: string;
}

const GRADE_LEVELS = [
  { value: "pre-k", label: "Pre-K" },
  { value: "kindergarten", label: "Kindergarten" },
  { value: "1st", label: "1st Grade" },
  { value: "2nd", label: "2nd Grade" },
  { value: "3rd", label: "3rd Grade" },
  { value: "4th", label: "4th Grade" },
  { value: "5th", label: "5th Grade" },
  { value: "6th", label: "6th Grade" },
];

const DURATION_OPTIONS = [
  { value: "half-am", label: "Half Day (Morning)" },
  { value: "half-pm", label: "Half Day (Afternoon)" },
  { value: "full", label: "Full Day" },
  { value: "multi", label: "Multiple Days" },
];

const BEHAVIOR_SYSTEMS = [
  { value: "clip-chart", label: "Clip Chart" },
  { value: "class-dojo", label: "ClassDojo" },
  { value: "points", label: "Point System" },
  { value: "tickets", label: "Ticket/Token Economy" },
  { value: "stoplight", label: "Stoplight System" },
  { value: "paws", label: "PBIS/PAWS" },
  { value: "color-cards", label: "Color Cards" },
  { value: "verbal", label: "Verbal Praise/Redirection" },
  { value: "other", label: "Other (describe in notes)" },
];

const BATHROOM_POLICIES = [
  { value: "ask", label: "Must ask permission" },
  { value: "sign-out", label: "Sign out sheet" },
  { value: "passes", label: "Bathroom passes (limited)" },
  { value: "free", label: "Can go freely during work time" },
  { value: "scheduled", label: "Scheduled bathroom breaks only" },
  { value: "buddy", label: "Buddy system required" },
];

export function SubPlansGenerator({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const { isDemo, showDemoLocked } = useDemoGate();
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<SubPlans | null>(null);
  
  const [formData, setFormData] = useState<SubPlanFormData>({
    gradeLevel: profile.grade_level || "",
    duration: "full",
    date: "",
    teacherName: "",
    startTime: "8:00",
    endTime: "3:00",
    subjects: "",
    specials: "",
    specialsTime: "",
    lunchTime: "",
    recessTime: "",
    behaviorSystem: "",
    rewards: "",
    consequences: "",
    helperStudents: "",
    medicalAlerts: "",
    allergies: "",
    iepAccommodations: "",
    behaviorPlans: "",
    studentsWhoLeave: "",
    bathroomPolicy: "",
    lunchProcedure: "",
    dismissalProcedure: "",
    morningArrival: "",
    neighboringTeacher: "",
    officeExtension: "",
    nurseLocation: "",
    emergencyProcedures: "",
    computerPassword: "",
    projectorInstructions: "",
    appsAndSites: "",
    morningDuty: "",
    lunchDuty: "",
    recessDuty: "",
    dismissalDuty: "",
    additionalNotes: "",
  });

  const updateField = (field: keyof SubPlanFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = async () => {
    if (!formData.subjects) {
      toast({
        title: "Missing Information",
        description: "Please enter at least the subjects to cover",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    setPlans(null);

    try {
      const response = await fetch("/api/emergency/sub-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to generate");

      const text = await readSSEStream(response);
      const plans = parseStreamedJSON<SubPlans>(text);
      setPlans(plans);

      toast({
        title: "Sub Plans Generated!",
        description: "Your substitute teacher plans are ready",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate sub plans. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!plans) return;

    let text = `SUBSTITUTE TEACHER PLANS\n`;
    if (formData.teacherName) text += `Teacher: ${formData.teacherName}\n`;
    if (formData.gradeLevel) text += `Grade: ${formData.gradeLevel}\n`;
    if (formData.date) text += `Date: ${formData.date}\n`;
    text += `\n`;
    
    if (plans.emergencyContacts) {
      text += `⚠️ EMERGENCY CONTACTS:\n${plans.emergencyContacts}\n\n`;
    }
    
    if (plans.medicalAlerts) {
      text += `🚨 MEDICAL ALERTS:\n${plans.medicalAlerts}\n\n`;
    }
    
    if (plans.morningRoutine) {
      text += `MORNING ROUTINE:\n${plans.morningRoutine}\n\n`;
    }
    
    text += `LESSON PLANS:\n`;
    plans.lessonPlans.forEach((lesson, i) => {
      text += `\n${i + 1}. ${lesson.subject}\n`;
      text += `   Objective: ${lesson.objective}\n`;
      text += `   Duration: ${lesson.duration}\n`;
      text += `   Materials: ${lesson.materials}\n`;
      text += `   Instructions: ${lesson.instructions}\n`;
      text += `   Assessment: ${lesson.assessment}\n`;
    });
    
    if (plans.transitions) {
      text += `\nTRANSITIONS:\n${plans.transitions}\n`;
    }
    
    if (plans.lunchInfo) {
      text += `\nLUNCH:\n${plans.lunchInfo}\n`;
    }
    
    if (plans.recessInfo) {
      text += `\nRECESS:\n${plans.recessInfo}\n`;
    }
    
    if (plans.specialsInfo) {
      text += `\nSPECIALS:\n${plans.specialsInfo}\n`;
    }
    
    if (plans.afternoonRoutine) {
      text += `\nAFTERNOON/DISMISSAL:\n${plans.afternoonRoutine}\n`;
    }
    
    if (plans.studentNeeds) {
      text += `\nSTUDENT NEEDS (IEP/504):\n${plans.studentNeeds}\n`;
    }
    
    if (plans.classroomManagement) {
      text += `\nCLASSROOM MANAGEMENT:\n${plans.classroomManagement}\n`;
    }
    
    if (plans.technology) {
      text += `\nTECHNOLOGY:\n${plans.technology}\n`;
    }
    
    if (plans.dutyAssignments) {
      text += `\nDUTY ASSIGNMENTS:\n${plans.dutyAssignments}\n`;
    }
    
    if (plans.additionalNotes) {
      text += `\nADDITIONAL NOTES:\n${plans.additionalNotes}\n`;
    }

    navigator.clipboard.writeText(text);
    toast({ title: "Copied!", description: "Plans copied to clipboard" });
  };

  const exportToPDF = () => {
    if (!plans) return;

    // This PDF is built entirely in the browser with jsPDF — no request is
    // made, so neither the demo write block in lib/demo/policy.ts nor the
    // fetch interceptor can see it. Without this guard a demo visitor
    // downloads the complete sub plan, which is the one thing the demo is
    // meant to hold back. Copy to clipboard deliberately stays open.
    if (isDemo) {
      showDemoLocked(
        "Downloading is turned off in the live demo. Start your free trial " +
          "to export sub plans as PDFs you can hand to a substitute.",
      );
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const margin = 20;
    const maxWidth = pageWidth - margin * 2;
    let yPosition = 20;

    const addText = (
      text: string,
      fontSize: number = 12,
      isBold: boolean = false,
    ) => {
      doc.setFontSize(fontSize);
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      const lines = doc.splitTextToSize(text, maxWidth);

      lines.forEach((line: string) => {
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        doc.text(line, margin, yPosition);
        yPosition += fontSize * 0.5;
      });
      yPosition += 5;
    };

    const addSection = (title: string, content: string | null) => {
      if (!content) return;
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      addText(title, 14, true);
      addText(content, 11);
      yPosition += 5;
    };

    // Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text("Substitute Teacher Plans", pageWidth / 2, yPosition, {
      align: "center",
    });
    yPosition += 10;

    // Teacher & Grade Info
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    if (formData.teacherName) {
      doc.text(`Teacher: ${formData.teacherName}`, pageWidth / 2, yPosition, { align: "center" });
      yPosition += 6;
    }
    doc.text(`Grade Level: ${formData.gradeLevel || "Elementary"}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 6;
    if (formData.date) {
      doc.text(`Date: ${formData.date}`, pageWidth / 2, yPosition, { align: "center" });
      yPosition += 6;
    }
    doc.text(`Hours: ${formData.startTime} - ${formData.endTime}`, pageWidth / 2, yPosition, { align: "center" });
    yPosition += 15;

    // Emergency Contact Box (if provided)
    if (plans.emergencyContacts || plans.medicalAlerts) {
      doc.setFillColor(255, 235, 235);
      const boxHeight = (plans.emergencyContacts && plans.medicalAlerts) ? 35 : 25;
      doc.rect(margin, yPosition - 5, maxWidth, boxHeight, 'F');
      doc.setDrawColor(220, 53, 69);
      doc.rect(margin, yPosition - 5, maxWidth, boxHeight, 'S');
      
      doc.setFont("helvetica", "bold");
      doc.setTextColor(220, 53, 69);
      doc.text("⚠️ IMPORTANT - READ FIRST", margin + 5, yPosition + 3);
      doc.setTextColor(0, 0, 0);
      doc.setFont("helvetica", "normal");
      yPosition += 10;
      
      if (plans.medicalAlerts) {
        doc.text(`Medical Alerts: ${plans.medicalAlerts}`, margin + 5, yPosition);
        yPosition += 6;
      }
      if (plans.emergencyContacts) {
        doc.text(`Emergency Contacts: ${plans.emergencyContacts}`, margin + 5, yPosition);
      }
      yPosition += 15;
    }

    // Morning Routine
    addSection("MORNING ROUTINE", plans.morningRoutine);

    // Lesson Plans
    plans.lessonPlans.forEach((lesson, index) => {
      if (yPosition > 220) {
        doc.addPage();
        yPosition = 20;
      }

      addText(`LESSON ${index + 1}: ${lesson.subject.toUpperCase()}`, 14, true);
      addText(`Objective: ${lesson.objective}`, 11);
      addText(`Duration: ${lesson.duration}`, 11);
      addText(`Materials: ${lesson.materials}`, 11);
      addText(`Instructions: ${lesson.instructions}`, 11);
      addText(`Assessment: ${lesson.assessment}`, 11);
      yPosition += 8;
    });

    // Other sections (only if provided)
    addSection("TRANSITIONS", plans.transitions);
    addSection("LUNCH", plans.lunchInfo);
    addSection("RECESS", plans.recessInfo);
    addSection("SPECIALS", plans.specialsInfo);
    addSection("AFTERNOON/DISMISSAL", plans.afternoonRoutine);
    addSection("STUDENT NEEDS (IEP/504)", plans.studentNeeds);
    addSection("CLASSROOM MANAGEMENT", plans.classroomManagement);
    addSection("TECHNOLOGY", plans.technology);
    addSection("DUTY ASSIGNMENTS", plans.dutyAssignments);
    addSection("ADDITIONAL NOTES", plans.additionalNotes);

    // Save the PDF
    const fileName = formData.date 
      ? `sub-plans-${formData.date}.pdf` 
      : "substitute-teacher-plans.pdf";
    doc.save(fileName);

    toast({
      title: "PDF Downloaded!",
      description: "Your sub plans have been saved as a PDF",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            Sub Plans Generator
          </CardTitle>
          <CardDescription className="text-slate-600">
            Create comprehensive substitute teacher plans with all the details they need
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Accordion type="multiple" defaultValue={["basic", "schedule"]} className="w-full">
            
            {/* Basic Info Section */}
            <AccordionItem value="basic" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Info className="h-4 w-4 text-blue-500" />
                  <span className="font-semibold">Basic Information</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Teacher Name</Label>
                    <Input
                      value={formData.teacherName}
                      onChange={(e) => updateField("teacherName", e.target.value)}
                      placeholder="Your name"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Date(s)</Label>
                    <Input
                      type="text"
                      value={formData.date}
                      onChange={(e) => updateField("date", e.target.value)}
                      placeholder="e.g., March 15, 2025 or March 15-17"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Grade Level *</Label>
                    <Select value={formData.gradeLevel} onValueChange={(v) => updateField("gradeLevel", v)}>
                      <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="Select grade" />
                      </SelectTrigger>
                      <SelectContent>
                        {GRADE_LEVELS.map((grade) => (
                          <SelectItem key={grade.value} value={grade.value}>
                            {grade.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Duration</Label>
                    <Select value={formData.duration} onValueChange={(v) => updateField("duration", v)}>
                      <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATION_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Schedule Section */}
            <AccordionItem value="schedule" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-green-500" />
                  <span className="font-semibold">Schedule & Subjects</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">School Start Time</Label>
                    <Input
                      value={formData.startTime}
                      onChange={(e) => updateField("startTime", e.target.value)}
                      placeholder="8:00 AM"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">School End Time</Label>
                    <Input
                      value={formData.endTime}
                      onChange={(e) => updateField("endTime", e.target.value)}
                      placeholder="3:00 PM"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Subjects to Cover *</Label>
                  <Input
                    value={formData.subjects}
                    onChange={(e) => updateField("subjects", e.target.value)}
                    placeholder="e.g., Math (9:00-10:00), Reading (10:15-11:15), Science (1:00-2:00)"
                    className="bg-white border-slate-200"
                  />
                  <p className="text-xs text-slate-500">Include times if possible</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Specials (Art/Music/PE/Library)</Label>
                    <Input
                      value={formData.specials}
                      onChange={(e) => updateField("specials", e.target.value)}
                      placeholder="e.g., PE with Coach Smith"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Specials Time & Location</Label>
                    <Input
                      value={formData.specialsTime}
                      onChange={(e) => updateField("specialsTime", e.target.value)}
                      placeholder="e.g., 10:00-10:45, Gym"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Lunch Time & Location</Label>
                    <Input
                      value={formData.lunchTime}
                      onChange={(e) => updateField("lunchTime", e.target.value)}
                      placeholder="e.g., 11:30-12:00, Cafeteria Table 3"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Recess Time & Location</Label>
                    <Input
                      value={formData.recessTime}
                      onChange={(e) => updateField("recessTime", e.target.value)}
                      placeholder="e.g., 12:00-12:30, Back playground"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Classroom Management Section */}
            <AccordionItem value="management" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-purple-500" />
                  <span className="font-semibold">Classroom Management</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Behavior System</Label>
                  <Select value={formData.behaviorSystem} onValueChange={(v) => updateField("behaviorSystem", v)}>
                    <SelectTrigger className="bg-white border-slate-200">
                      <SelectValue placeholder="Select behavior system" />
                    </SelectTrigger>
                    <SelectContent>
                      {BEHAVIOR_SYSTEMS.map((sys) => (
                        <SelectItem key={sys.value} value={sys.value}>
                          {sys.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Rewards</Label>
                    <Textarea
                      value={formData.rewards}
                      onChange={(e) => updateField("rewards", e.target.value)}
                      placeholder="e.g., Stickers, extra recess time, treasure box..."
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Consequences</Label>
                    <Textarea
                      value={formData.consequences}
                      onChange={(e) => updateField("consequences", e.target.value)}
                      placeholder="e.g., Warning → Lose 5 min recess → Note home..."
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Helper Students (who to rely on)</Label>
                  <Input
                    value={formData.helperStudents}
                    onChange={(e) => updateField("helperStudents", e.target.value)}
                    placeholder="e.g., Emma (line leader), Jacob (tech helper), Sofia (knows routines well)"
                    className="bg-white border-slate-200"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Student Needs Section */}
            <AccordionItem value="needs" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="font-semibold">Student Needs & Alerts</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700 flex items-center gap-1">
                      <span className="text-red-500">⚠</span> Medical Alerts
                    </Label>
                    <Textarea
                      value={formData.medicalAlerts}
                      onChange={(e) => updateField("medicalAlerts", e.target.value)}
                      placeholder="e.g., John - EpiPen in nurse's office for bee stings"
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Allergies</Label>
                    <Textarea
                      value={formData.allergies}
                      onChange={(e) => updateField("allergies", e.target.value)}
                      placeholder="e.g., Sarah - peanut allergy (no shared snacks)"
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">IEP/504 Accommodations</Label>
                  <Textarea
                    value={formData.iepAccommodations}
                    onChange={(e) => updateField("iepAccommodations", e.target.value)}
                    placeholder="e.g., Marcus - extended time on tests, preferential seating near front"
                    rows={2}
                    className="bg-white border-slate-200"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Behavior Plans</Label>
                    <Textarea
                      value={formData.behaviorPlans}
                      onChange={(e) => updateField("behaviorPlans", e.target.value)}
                      placeholder="e.g., Tyler - takes breaks in calm corner when overwhelmed"
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Students Who Leave for Services</Label>
                    <Textarea
                      value={formData.studentsWhoLeave}
                      onChange={(e) => updateField("studentsWhoLeave", e.target.value)}
                      placeholder="e.g., Amy - Speech 9:30-10:00, Ben - Resource 1:00-1:45"
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Procedures Section */}
            <AccordionItem value="procedures" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-orange-500" />
                  <span className="font-semibold">Routines & Procedures</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Bathroom Policy</Label>
                    <Select value={formData.bathroomPolicy} onValueChange={(v) => updateField("bathroomPolicy", v)}>
                      <SelectTrigger className="bg-white border-slate-200">
                        <SelectValue placeholder="Select policy" />
                      </SelectTrigger>
                      <SelectContent>
                        {BATHROOM_POLICIES.map((policy) => (
                          <SelectItem key={policy.value} value={policy.value}>
                            {policy.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Morning Arrival Procedure</Label>
                    <Input
                      value={formData.morningArrival}
                      onChange={(e) => updateField("morningArrival", e.target.value)}
                      placeholder="e.g., Unpack, turn in folders, start morning work"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Lunch Procedure</Label>
                    <Textarea
                      value={formData.lunchProcedure}
                      onChange={(e) => updateField("lunchProcedure", e.target.value)}
                      placeholder="e.g., Line up by table groups, walk to cafeteria, hot lunch picks up trays on right..."
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Dismissal Procedure</Label>
                    <Textarea
                      value={formData.dismissalProcedure}
                      onChange={(e) => updateField("dismissalProcedure", e.target.value)}
                      placeholder="e.g., Bus riders called at 2:50, car riders wait for names over intercom, walkers dismissed at 3:00"
                      rows={2}
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Emergency Info Section */}
            <AccordionItem value="emergency" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-red-500" />
                  <span className="font-semibold">Emergency & Help Contacts</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Neighboring Teacher (for help)</Label>
                    <Input
                      value={formData.neighboringTeacher}
                      onChange={(e) => updateField("neighboringTeacher", e.target.value)}
                      placeholder="e.g., Mrs. Smith, Room 204"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Office Extension</Label>
                    <Input
                      value={formData.officeExtension}
                      onChange={(e) => updateField("officeExtension", e.target.value)}
                      placeholder="e.g., Ext. 100 or 555-1234"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Nurse Location</Label>
                    <Input
                      value={formData.nurseLocation}
                      onChange={(e) => updateField("nurseLocation", e.target.value)}
                      placeholder="e.g., Room 102, near front office"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Fire Drill / Emergency Procedures</Label>
                  <Textarea
                    value={formData.emergencyProcedures}
                    onChange={(e) => updateField("emergencyProcedures", e.target.value)}
                    placeholder="e.g., Exit out back door, line up at fence near oak tree. Lockdown: lock door, lights off, students against wall away from windows."
                    rows={2}
                    className="bg-white border-slate-200"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Technology Section */}
            <AccordionItem value="tech" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <Laptop className="h-4 w-4 text-blue-500" />
                  <span className="font-semibold">Technology</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Computer/Login Password</Label>
                    <Input
                      value={formData.computerPassword}
                      onChange={(e) => updateField("computerPassword", e.target.value)}
                      placeholder="e.g., Username: teacher1, Password: Spring2025!"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Projector Instructions</Label>
                    <Input
                      value={formData.projectorInstructions}
                      onChange={(e) => updateField("projectorInstructions", e.target.value)}
                      placeholder="e.g., Remote on desk, press Input → HDMI1"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-slate-700">Apps/Websites Needed</Label>
                  <Textarea
                    value={formData.appsAndSites}
                    onChange={(e) => updateField("appsAndSites", e.target.value)}
                    placeholder="e.g., Clever (students know logins), IXL Math, Epic! Reading - class code: abc123"
                    rows={2}
                    className="bg-white border-slate-200"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Duty Assignments Section */}
            <AccordionItem value="duties" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <ClipboardList className="h-4 w-4 text-yellow-600" />
                  <span className="font-semibold">Duty Assignments</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Morning Duty</Label>
                    <Input
                      value={formData.morningDuty}
                      onChange={(e) => updateField("morningDuty", e.target.value)}
                      placeholder="e.g., 7:30-7:50, Front entrance door 2"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Lunch Duty</Label>
                    <Input
                      value={formData.lunchDuty}
                      onChange={(e) => updateField("lunchDuty", e.target.value)}
                      placeholder="e.g., 11:30-12:00, Cafeteria - walk around tables"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-slate-700">Recess Duty</Label>
                    <Input
                      value={formData.recessDuty}
                      onChange={(e) => updateField("recessDuty", e.target.value)}
                      placeholder="e.g., 12:00-12:30, Back playground by swings"
                      className="bg-white border-slate-200"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-slate-700">Dismissal Duty</Label>
                    <Input
                      value={formData.dismissalDuty}
                      onChange={(e) => updateField("dismissalDuty", e.target.value)}
                      placeholder="e.g., 2:50-3:10, Car line - call names"
                      className="bg-white border-slate-200"
                    />
                  </div>
                </div>
              </AccordionContent>
            </AccordionItem>

            {/* Additional Notes Section */}
            <AccordionItem value="notes" className="border-blue-200">
              <AccordionTrigger className="text-slate-900 hover:no-underline">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-slate-500" />
                  <span className="font-semibold">Additional Notes</span>
                </div>
              </AccordionTrigger>
              <AccordionContent className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label className="text-slate-700">Anything else the sub should know</Label>
                  <Textarea
                    value={formData.additionalNotes}
                    onChange={(e) => updateField("additionalNotes", e.target.value)}
                    placeholder="e.g., We're in the middle of a chapter book - bookmark is on my desk. Friday is show & tell. Class reward is almost full - if they earn it, they get 10 min extra recess..."
                    rows={4}
                    className="bg-white border-slate-200"
                  />
                </div>
              </AccordionContent>
            </AccordionItem>

          </Accordion>

          <Button
            onClick={handleGenerate}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-500 to-sky-500 hover:from-blue-600 hover:to-sky-600 text-white mt-6"
            size="lg"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Generating Comprehensive Plans...
              </>
            ) : (
              <>
                <FileText className="h-4 w-4 mr-2" />
                Generate Sub Plans
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {plans && (
        <div className="space-y-6">
          <div className="flex gap-2 justify-end">
            <Button variant="outline" onClick={copyToClipboard}>
              <Copy className="h-4 w-4 mr-2" />
              Copy All
            </Button>
            <Button variant="outline" onClick={exportToPDF}>
              <Download className="h-4 w-4 mr-2" />
              Export PDF
            </Button>
          </div>

          {/* Critical Info First */}
          {(plans.emergencyContacts || plans.medicalAlerts) && (
            <Card className="bg-red-50 border-red-300">
              <CardHeader>
                <CardTitle className="text-red-700 flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  ⚠️ READ FIRST - Critical Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {plans.medicalAlerts && (
                  <div>
                    <h4 className="font-semibold text-red-700">🚨 Medical Alerts & Allergies:</h4>
                    <p className="text-slate-900 whitespace-pre-wrap">{plans.medicalAlerts}</p>
                  </div>
                )}
                {plans.emergencyContacts && (
                  <div>
                    <h4 className="font-semibold text-red-700">📞 Emergency Contacts:</h4>
                    <p className="text-slate-900 whitespace-pre-wrap">{plans.emergencyContacts}</p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Morning Routine */}
          {plans.morningRoutine && (
            <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  🌅 Morning Routine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.morningRoutine}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Lesson Plans */}
          {plans.lessonPlans.map((lesson, index) => (
            <Card
              key={index}
              className="bg-white/60 backdrop-blur-sm border-blue-300/50"
            >
              <CardHeader>
                <CardTitle className="text-slate-900">
                  📚 {lesson.subject}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold text-slate-900">Objective:</h4>
                  <p className="text-slate-900">{lesson.objective}</p>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-slate-900">Duration:</h4>
                    <p className="text-slate-900">{lesson.duration}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-900">Materials:</h4>
                    <p className="text-slate-900">{lesson.materials}</p>
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">
                    Instructions:
                  </h4>
                  <p className="text-slate-900 whitespace-pre-wrap">
                    {lesson.instructions}
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-slate-900">Assessment:</h4>
                  <p className="text-slate-900">{lesson.assessment}</p>
                </div>
              </CardContent>
            </Card>
          ))}

          {/* Transitions */}
          {plans.transitions && (
            <Card className="bg-white/60 backdrop-blur-sm border-yellow-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">🔄 Transitions</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.transitions}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Schedule Cards Row */}
          {(plans.lunchInfo || plans.recessInfo || plans.specialsInfo) && (
            <div className="grid md:grid-cols-3 gap-4">
              {plans.lunchInfo && (
                <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-slate-900 text-base">🍽️ Lunch</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-900 text-sm whitespace-pre-wrap">{plans.lunchInfo}</p>
                  </CardContent>
                </Card>
              )}
              {plans.recessInfo && (
                <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-slate-900 text-base">🏃 Recess</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-900 text-sm whitespace-pre-wrap">{plans.recessInfo}</p>
                  </CardContent>
                </Card>
              )}
              {plans.specialsInfo && (
                <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-slate-900 text-base">🎨 Specials</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-900 text-sm whitespace-pre-wrap">{plans.specialsInfo}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Afternoon/Dismissal */}
          {plans.afternoonRoutine && (
            <Card className="bg-white/60 backdrop-blur-sm border-orange-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  🌇 Afternoon / Dismissal
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.afternoonRoutine}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Student Needs */}
          {plans.studentNeeds && (
            <Card className="bg-amber-50 border-amber-300">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  📋 Student Needs (IEP/504/Behavior Plans)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.studentNeeds}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Classroom Management */}
          {plans.classroomManagement && (
            <Card className="bg-white/60 backdrop-blur-sm border-purple-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  🛡️ Classroom Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.classroomManagement}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Technology */}
          {plans.technology && (
            <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  💻 Technology
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.technology}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Duty Assignments */}
          {plans.dutyAssignments && (
            <Card className="bg-white/60 backdrop-blur-sm border-yellow-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  📝 Duty Assignments
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.dutyAssignments}
                </p>
              </CardContent>
            </Card>
          )}

          {/* Additional Notes */}
          {plans.additionalNotes && (
            <Card className="bg-white/60 backdrop-blur-sm border-slate-300/50">
              <CardHeader>
                <CardTitle className="text-slate-900">
                  📌 Additional Notes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-900 whitespace-pre-wrap">
                  {plans.additionalNotes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
