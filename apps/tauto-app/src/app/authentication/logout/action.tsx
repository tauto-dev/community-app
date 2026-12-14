'use server'

import { redirect } from 'next/navigation'
import { logoutAction } from "@/server/actions/auth.actions"
import { isAuthenticated } from '@/lib/auth/session'
import { ROUTES } from '@/config/constants'

export default async function Logout() {
  if (!(await isAuthenticated())) {
    redirect(ROUTES.LOGIN)
  }
  await logoutAction()
}
