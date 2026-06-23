'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { Key, Trash2, Loader2, AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'

interface PrivacyFormProps {
  userId: string
}

export function PrivacyForm({ userId }: PrivacyFormProps) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [deletingAccount, setDeletingAccount] = useState(false)
  const router = useRouter()
  const { toast } = useToast()
  const supabase = createClient()

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!currentPassword) {
      toast({
        title: 'Error',
        description: 'Please enter your current password.',
        variant: 'destructive',
      })
      return
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: 'Error',
        description: 'New passwords do not match.',
        variant: 'destructive',
      })
      return
    }

    if (newPassword.length < 8) {
      toast({
        title: 'Error',
        description: 'Password must be at least 8 characters.',
        variant: 'destructive',
      })
      return
    }

    if (currentPassword === newPassword) {
      toast({
        title: 'Error',
        description: 'New password must be different from your current password.',
        variant: 'destructive',
      })
      return
    }

    setChangingPassword(true)
    try {
      // Get the current user's email so we can verify their password
      const { data: { user } } = await supabase.auth.getUser()
      if (!user?.email) {
        toast({
          title: 'Error',
          description: 'Unable to verify your identity. Please sign in again.',
          variant: 'destructive',
        })
        return
      }

      // Verify the current password is correct before allowing the change
      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: currentPassword,
      })

      if (verifyError) {
        toast({
          title: 'Incorrect Password',
          description: 'Your current password is incorrect.',
          variant: 'destructive',
        })
        return
      }

      // Current password verified — update to the new password
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      })

      if (error) throw error

      toast({
        title: 'Password Updated',
        description: 'Your password has been changed successfully.',
      })

      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (error: unknown) {
      console.error('Error changing password:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to change password.',
        variant: 'destructive',
      })
    } finally {
      setChangingPassword(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeletingAccount(true)
    try {
      // Call the server-side route which uses the admin client to delete
      // both the profile row and the auth.users record properly
      const response = await fetch('/api/account/delete', { method: 'DELETE' })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to delete account')
      }

      // Sign out client-side after the server has removed the account
      await supabase.auth.signOut()

      toast({
        title: 'Account Deleted',
        description: 'Your account has been permanently deleted.',
      })

      router.push('/')
    } catch (error: unknown) {
      console.error('Error deleting account:', error)
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete account.',
        variant: 'destructive',
      })
    } finally {
      setDeletingAccount(false)
    }
  }

  const handleExportData = async () => {
    try {
      // Fetch all user data
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      const { data: lessonPlans } = await supabase
        .from('lesson_plans')
        .select('*')
        .eq('user_id', userId)

      const { data: activities } = await supabase
        .from('activities')
        .select('*')
        .eq('user_id', userId)

      const exportData = {
        exported_at: new Date().toISOString(),
        profile,
        lesson_plans: lessonPlans,
        activities,
      }

      // Download as JSON
      const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `my-teachers-toolbox-data-${new Date().toISOString().split('T')[0]}.json`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)

      toast({
        title: 'Data Exported',
        description: 'Your data has been downloaded.',
      })
    } catch (error: unknown) {
      console.error('Error exporting data:', error)
      toast({
        title: 'Error',
        description: 'Failed to export data.',
        variant: 'destructive',
      })
    }
  }

  return (
    <div className="space-y-6">
      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5 text-slate-700" />
            <CardTitle className="text-slate-900">Change Password</CardTitle>
          </div>
          <CardDescription className="text-slate-600">
            Update your account password
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="currentPassword">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-white/60 border-blue-300/50 text-slate-900"
                disabled={changingPassword}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="newPassword">New Password</Label>
              <Input
                id="newPassword"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-white/60 border-blue-300/50 text-slate-900"
                disabled={changingPassword}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-slate-900" htmlFor="confirmPassword">Confirm New Password</Label>
              <Input
                id="confirmPassword"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-white/60 border-blue-300/50 text-slate-900"
                disabled={changingPassword}
              />
            </div>

            <Button type="submit" disabled={changingPassword || !currentPassword || !newPassword || !confirmPassword}>
              {changingPassword ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Updating...
                </>
              ) : (
                'Change Password'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-blue-300/50">
        <CardHeader>
          <CardTitle className="text-slate-900">Your Data</CardTitle>
          <CardDescription className="text-slate-600">
            Export or manage your personal data
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">Export All Data</p>
              <p className="text-sm text-slate-600">Download a copy of all your data</p>
            </div>
            <Button 
              variant="outline" 
              onClick={handleExportData}
              className="bg-white border-slate-300 text-slate-900 hover:bg-slate-100"
            >
              Export Data
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-white/60 backdrop-blur-sm border-red-300/50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <CardTitle className="text-red-900">Danger Zone</CardTitle>
          </div>
          <CardDescription className="text-slate-600">
            Irreversible actions for your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">Delete Account</p>
              <p className="text-sm text-slate-600">Permanently delete your account and all data</p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This action cannot be undone. This will permanently delete your account
                    and remove all your data including lesson plans, activities, and settings.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    className="bg-red-600 hover:bg-red-700"
                    disabled={deletingAccount}
                  >
                    {deletingAccount ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Yes, delete my account'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
