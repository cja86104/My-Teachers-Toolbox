import { getUser } from '@/lib/actions/auth'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'

export async function Header() {
  const user = await getUser()

  const initials = user?.user_metadata?.full_name
    ?.split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase() || 'U'

  return (
    <header className="flex h-16 items-center justify-between border-b bg-card px-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
      </div>
      
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium">{user?.user_metadata?.full_name || 'Teacher'}</p>
          <p className="text-xs text-muted-foreground">{user?.email}</p>
        </div>
        <Avatar>
          <AvatarFallback className="bg-primary text-primary-foreground">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  )
}