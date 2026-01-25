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
import {
  Phone,
  Plus,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle,
  Edit2,
} from "lucide-react";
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

interface Profile {
  grade_level: string | null;
}

interface ParentContact {
  id: string;
  student_name: string;
  parent_name: string | null;
  contact_type: string;
  reason: string;
  outcome: string | null;
  follow_up_needed: boolean;
  contact_date: string;
  created_at: string;
}

export function ParentContactTracker({ profile }: { profile: Profile }) {
  const { toast } = useToast();
  const [contacts, setContacts] = useState<ParentContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [studentName, setStudentName] = useState("");
  const [parentName, setParentName] = useState("");
  const [contactType, setContactType] = useState("phone");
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
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setContacts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load contacts:", error);
      setContacts([]);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setStudentName("");
    setParentName("");
    setContactType("phone");
    setReason("");
    setOutcome("");
    setFollowUpNeeded(false);
    setContactDate(new Date().toISOString().split("T")[0]);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!studentName || !reason) {
      toast({
        title: "Missing Information",
        description: "Please fill in student name and reason",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);

    try {
      const url = editingId
        ? `/api/emergency/parent-contacts/${editingId}`
        : "/api/emergency/parent-contacts";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          student_name: studentName,
          parent_name: parentName || null,
          contact_type: contactType,
          reason,
          outcome: outcome || null,
          follow_up_needed: followUpNeeded,
          contact_date: contactDate,
        }),
      });

      if (!response.ok) throw new Error("Failed to save");

      toast({
        title: editingId ? "Contact Updated!" : "Contact Logged!",
        description: editingId
          ? "Parent contact has been updated"
          : "Parent contact has been recorded",
      });

      setDialogOpen(false);
      resetForm();
      loadContacts();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save parent contact",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (contact: ParentContact) => {
    setEditingId(contact.id);
    setStudentName(contact.student_name);
    setParentName(contact.parent_name || "");
    setContactType(contact.contact_type);
    setReason(contact.reason);
    setOutcome(contact.outcome || "");
    setFollowUpNeeded(contact.follow_up_needed);
    setContactDate(contact.contact_date);
    setDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/emergency/parent-contacts/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Failed to delete");

      toast({
        title: "Contact Deleted",
        description: "Removed from your records",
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

  const toggleFollowUp = async (id: string, currentStatus: boolean) => {
    try {
      const response = await fetch(`/api/emergency/parent-contacts/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ follow_up_needed: !currentStatus }),
      });

      if (!response.ok) throw new Error("Failed to update");

      loadContacts();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update follow-up status",
        variant: "destructive",
      });
    }
  };

  const contactTypes = [
    { value: "phone", label: "📞 Phone Call" },
    { value: "email", label: "📧 Email" },
    { value: "inperson", label: "🤝 In Person" },
    { value: "note", label: "📝 Note Home" },
    { value: "app", label: "📱 App Message" },
    { value: "conference", label: "👥 Conference" },
  ];

  const followUpContacts = contacts.filter((c) => c.follow_up_needed);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-green-300/50">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-slate-900">
                Parent Contact Tracker
              </CardTitle>
              <CardDescription className="text-slate-900">
                Log and track all parent communications
              </CardDescription>
            </div>
            <Dialog
              open={dialogOpen}
              onOpenChange={(open) => {
                setDialogOpen(open);
                if (!open) resetForm();
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Contact
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle className="text-slate-900">
                    {editingId ? "Edit Contact" : "Log Parent Contact"}
                  </DialogTitle>
                  <DialogDescription className="text-slate-900">
                    Record a parent communication for your records
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-900">Student Name *</Label>
                      <Input
                        value={studentName}
                        onChange={(e) => setStudentName(e.target.value)}
                        placeholder="Student's name"
                        className="text-slate-900"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label className="text-slate-900">Parent Name</Label>
                      <Input
                        value={parentName}
                        onChange={(e) => setParentName(e.target.value)}
                        placeholder="Parent/Guardian name"
                        className="text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-slate-900">Contact Type *</Label>
                      <Select
                        value={contactType}
                        onValueChange={setContactType}
                      >
                        <SelectTrigger aria-label="Contact Method" className="text-slate-900">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {contactTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-slate-900">Date *</Label>
                      <Input
                        type="date"
                        value={contactDate}
                        onChange={(e) => setContactDate(e.target.value)}
                        className="text-slate-900"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-900">
                      Reason for Contact *
                    </Label>
                    <Textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="What was the purpose of this contact?"
                      rows={3}
                      className="text-slate-900"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-slate-900">Outcome/Notes</Label>
                    <Textarea
                      value={outcome}
                      onChange={(e) => setOutcome(e.target.value)}
                      placeholder="What was discussed? Any agreements made?"
                      rows={3}
                      className="text-slate-900"
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="followUp"
                      checked={followUpNeeded}
                      onChange={(e) => setFollowUpNeeded(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300"
                    />
                    <Label htmlFor="followUp" className="text-slate-900">
                      Follow-up needed
                    </Label>
                  </div>

                  <Button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="w-full"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Saving...
                      </>
                    ) : editingId ? (
                      "Update Contact"
                    ) : (
                      "Log Contact"
                    )}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
      </Card>

      {followUpContacts.length > 0 && (
        <Card className="bg-yellow-50 border-yellow-300">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              Follow-Up Needed ({followUpContacts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {followUpContacts.map((contact) => (
                <div
                  key={contact.id}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-yellow-200"
                >
                  <div>
                    <span className="font-medium text-slate-900">
                      {contact.student_name}
                    </span>
                    <span className="text-sm text-slate-900 ml-2">
                      ({formatDate(contact.contact_date)})
                    </span>
                    <p className="text-sm text-slate-900 truncate max-w-md">
                      {contact.reason}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      toggleFollowUp(contact.id, contact.follow_up_needed)
                    }
                    className="text-green-600 border-green-300 hover:bg-green-50"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Mark Done
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {loading ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="py-12 text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-green-500" />
            <p className="text-slate-900">Loading contacts...</p>
          </CardContent>
        </Card>
      ) : contacts.length === 0 ? (
        <Card className="bg-white/60 backdrop-blur-sm border-slate-200">
          <CardContent className="py-12 text-center">
            <Phone className="h-12 w-12 text-slate-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              No Contacts Logged
            </h3>
            <p className="text-slate-600 mb-4">
              Start tracking your parent communications
              </p>
            <Button onClick={() => setDialogOpen(true)} className="bg-orange-500 hover:bg-orange-600 text-white">
              <Plus className="h-4 w-4 mr-2" />
              Log First Contact
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {contacts.map((contact) => (
            <Card
              key={contact.id}
              className={`bg-white/60 backdrop-blur-sm border-slate-200 ${contact.follow_up_needed ? "border-l-4 border-l-yellow-400" : ""}`}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-slate-900">
                        {contact.student_name}
                      </h3>
                      {contact.parent_name && (
                        <span className="text-sm text-slate-900">
                          ({contact.parent_name})
                        </span>
                      )}
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded">
                        {contactTypes.find(
                          (t) => t.value === contact.contact_type,
                        )?.label || contact.contact_type}
                      </span>
                      <span className="text-sm text-slate-900">
                        {formatDate(contact.contact_date)}
                      </span>
                      {contact.follow_up_needed && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded">
                          Follow-up needed
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-900 mb-2">
                      <strong>Reason:</strong> {contact.reason}
                    </p>
                    {contact.outcome && (
                      <p className="text-sm text-slate-900">
                        <strong>Outcome:</strong> {contact.outcome}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 ml-4">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEdit(contact)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDelete(contact.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
