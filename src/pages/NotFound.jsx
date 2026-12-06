import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-28 text-center">
      <p className="text-6xl font-extrabold text-brand-700">404</p>
      <h1 className="mt-3 text-xl font-bold text-slate-900">This page does not exist</h1>
      <p className="mt-1 text-slate-500">The link may be old or mistyped.</p>
      <Link to="/" className="btn-primary mt-6">Go to home</Link>
    </div>
  );
}
