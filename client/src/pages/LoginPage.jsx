// LoginPage.jsx
// Login with email + password (Firebase).
// When the user is logged in, they go to the Repairs page (or to the shop step if they have no shop yet).

import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase.js';
import { useAuth } from '../context/AuthContext.jsx';
import { firebaseErrorMessage } from '../utils/firebaseErrorMessage.js';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';

function LoginPage() {
  const { user, shop, loading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already logged in → leave this page
  if (!loading && user) {
    return <Navigate to={shop ? '/repairs' : '/signup'} replace />;
  }

  // Send the email + password to Firebase
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      // The AuthContext now loads the shop, then the check above redirects
    } catch (firebaseError) {
      setError(firebaseErrorMessage(firebaseError));
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout title="Log in" subtitle="Manage the repairs of your shop.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <TextField label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-danger">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] rounded-lg bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-center text-muted">
        New repair shop?{' '}
        <Link to="/signup" className="font-semibold text-brand-dark hover:underline">
          Create your account
        </Link>
      </p>
    </AuthLayout>
  );
}

export default LoginPage;
