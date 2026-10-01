import { useEffect } from 'react'
import { agentProfile } from '@/app/agentProfile'
import { AppProviders } from '@/app/providers'
import AppLayout from '@/components/layout/AppLayout'

export default function App() {
  useEffect(() => {
    document.title = agentProfile.name
  }, [])

  return (
    <AppProviders>
      <AppLayout />
    </AppProviders>
  )
}
