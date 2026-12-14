import { ReactNode } from 'react';


export default async function AuthenticationLayout({
  children,
}: Readonly<{
  children: ReactNode
}>) {
  return (
    <div>
      {children}
    </div>
  )
}
