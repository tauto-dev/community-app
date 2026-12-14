import { redirect } from 'next/navigation';

export default function RegisterModal() {
  redirect('/authentication/login?intent=register');
}
