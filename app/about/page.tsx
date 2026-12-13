import { redirect } from 'next/navigation';

// The About page is managed as a static page in the backend; the seeded footer
// still links to /about, so forward it to the real viewer.
export default function AboutPage() {
  redirect('/page-view?slug=about');
}
