import { redirect } from 'next/navigation';

export default function TermsPage() {
  redirect('/page-view?slug=terms');
}
