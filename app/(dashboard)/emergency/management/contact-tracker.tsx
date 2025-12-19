"use client";

import { useState, useEffect } from "react";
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
import { useToast } from "@/components/ui/use-toast";
import { Plus, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Contact {
  id: string;
  student_name: string;
  parent_name: string;
  contact_type: string;
  reason: string;
  outcome: string | null;
  follow_up_needed: boolean;
  contact_date: string;
  created_at: string;
}

export function ContactTracker() {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [contactType, setContactType] = useState("email");
  const [reason, setReason] = useState("");
  const [outcome, setOutcome] = useState("");
  const [followUpNeeded, setFollowUpNeeded] = useState(false);
  const [contactDate, setContactDate] = useState(
    new Date().toISOString().split("T")[0],
  );

  useEffect(() => {
    loadContacts();
  }, []);

  const loadContacts = async () => {
    try {
      const response = await fetch("/api/emergency/parent-contacts");
      const data = await response.json();
      setContacts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load contacts:", error);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddContact = async () => {
    if (!studentName || !parentName || !reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/emergency/parent-contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName,
          parent_name: parentName,
          contact_type: contactType,
          reason,
          outcome,
          follow_up_needed: followUpNeeded,
          contact_date: contactDate,
        }),
      });

      if (!response.ok) throw new Error("Failed to log contact");

      toast({
        title: "Contact Logged!",
        description: "Parent contact saved successfully",
      });

      setDialogOpen(false);
      setStudentName("");
      setParentName("");
      setReason("");
      setOutcome("");
      setFollowUpNeeded(false);
      setContactDate(new Date().toISOString().split("T")[0]);
      loadContacts();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log contact",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/emergency/parent-contacts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      toast({
        title: "Contact Deleted",
        description: "Contact removed from log",
      });

      loadContacts();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete contact",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50 text-slate-900">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">
                Parent Contact Log
              </CardTitle>
              <CardDescription
                className="text-slate-900"
                className="text-slate-900"
              >
                Track all parent communication for documentation and follow-up
              </CardDescription>
            </div>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-slate-900">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Contact
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Log Parent Contact</DialogTitle>
                  <DialogDescription>
                    Record a phone call, email, or meeting with a parent
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Student Name *
                    </Label>
                    <Input
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="Student's full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Parent/Guardian Name *
                    </Label>
                    <Input
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                      placeholder="Parent's name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Contact Type *
                      </Label>
                      <Select
                        value={contactType}
                        onValueChange={setContactType}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="phone">Phone Call</SelectItem>
                          <SelectItem value="meeting">
                            In-Person Meeting
                          </SelectItem>
                          <SelectItem value="note">Note Home</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label
                        className="text-slate-900"
                        className="text-slate-900"
                      >
                        Date *
                      </Label>
                      <Input
                        type="date"
                        value={contactDate}
                        onChange={(e) => setContactDate(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Reason for Contact *
                    </Label>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Why did you contact the parent?"
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      className="text-slate-900"
                      className="text-slate-900"
                    >
                      Outcome/Notes
                    </Label>
                    <Textarea
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      placeholder="What was discussed? Any action items?"
                      rows={3}
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="followup"
                      checked={followUpNeeded}
                      onChange={(e) => setFollowUpNeeded(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <Label
                      className="text-slate-900"
                      htmlFor="followup"
                      className="cursor-pointer"
                    >
                      Follow-up needed
                    </Label>
                  </div>

                  <Button onClick={handleAddContact} className="w-full">
                    Log Contact
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-center py-8 text-slate-900">
              Loading contacts...
            </p>
          ) : contacts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-slate-900 mb-4">
                No parent contacts logged yet
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Log First Contact
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {contacts.map((contact) => (
                <Card key={contact.id} className="border-slate-200">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-3">
                      <div>
                        <h4 className="font-semibold text-slate-900">
                          {contact.student_name}
                        </h4>
                        <p className="text-sm text-slate-900">
                          {contact.parent_name} •{" "}
                          {new Date(contact.contact_date).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded">
                          {contact.contact_type}
                        </span>
                        {contact.follow_up_needed && (
                          <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs font-semibold rounded">
                            Follow-up needed
                          </span>
                        )}
                        <Button
                          onClick={() => handleDelete(contact.id)}
                          size="sm"
                          variant="ghost"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-semibold text-slate-900 mb-1">
                          Reason:
                        </p>
                        <p className="text-sm text-slate-800">
                          {contact.reason}
                        </p>
                      </div>
                      {contact.outcome && (
                        <div>
                          <p className="text-xs font-semibold text-slate-900 mb-1">
                            Outcome:
                          </p>
                          <p className="text-sm text-slate-800">
                            {contact.outcome}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
