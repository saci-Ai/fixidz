// SignupPage.jsx
// Sign up = 2 steps in one form:
//   1. Firebase creates the user (email + password)
//   2. Our API creates the shop (POST /api/shops with name, phone, address)
// If a user is logged in but has no shop yet (e.g. step 2 failed), only the shop fields are shown.

import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../services/firebase.js';
import { createShop } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { firebaseErrorMessage } from '../utils/firebaseErrorMessage.js';
import AuthLayout from '../components/AuthLayout.jsx';
import TextField from '../components/TextField.jsx';

function SignupPage() {
  const { user, shop, loading, setShop, logout } = useAuth();
  const navigate = useNavigate();

  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [shopName, setShopName] = useState('');
  const [shopPhone, setShopPhone] = useState('');
  const [shopAddress, setShopAddress] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Already has a shop → go to the app
  if (!loading && user && shop) {
    return <Navigate to="/repairs" replace />;
  }

  // Waiting for Firebase on page load
  if (loading && !submitting) {
    return <div className="p-8 text-muted">Loading...</div>;
  }

  // true when the Firebase account exists and only the shop is missing
  const onlyShopStep = Boolean(user);

  // Check the fields before sending anything
  function validate() {
    const errors = {};
    if (!onlyShopStep) {
      if (!email.trim()) errors.email = 'Email is required';
      if (password.length < 6) errors.password = 'The password must have at least 6 characters';
    }
    if (!shopName.trim()) errors.name = 'Shop name is required';
    if (!shopPhone.trim()) errors.phone = 'Shop phone is required';
    return errors;
  }

  // Create the Firebase user (if needed), then the shop
  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);

    // Step 1: Firebase account (skipped if already logged in)
    if (!onlyShopStep) {
      try {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } catch (firebaseError) {
        setError(firebaseErrorMessage(firebaseError));
        setSubmitting(false);
        return;
      }
    }

    // Step 2: the shop in our database
    try {
      const newShop = await createShop({ name: shopName.trim(), phone: shopPhone.trim(), address: shopAddress.trim() });
      setShop(newShop);
      navigate('/repairs', { replace: true });
    } catch (apiError) {
      setFieldErrors(apiError.fields || {});
      setError(`Your account was created, but the shop was not: ${apiError.message}`);
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title={onlyShopStep ? 'Create your shop' : 'Create your shop account'}
      subtitle={onlyShopStep ? `Logged in as ${user.email}. Tell us about your shop.` : 'Free for every repair shop in Algeria.'}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        {/* Account fields (only when not logged in yet) */}
        {!onlyShopStep && (
          <>
            <TextField
              label="Email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={fieldErrors.email}
            />
            <TextField
              label="Password"
              required
              type="password"
              autoComplete="new-password"
              hint="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={fieldErrors.password}
            />
            <hr className="my-1 border-line" />
          </>
        )}

        {/* Shop fields */}
        <TextField
          label="Shop name"
          required
          placeholder="e.g. Atlas Mobile"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          error={fieldErrors.name}
        />
        <TextField
          label="Shop phone"
          required
          type="tel"
          placeholder="0555 12 34 56"
          value={shopPhone}
          onChange={(e) => setShopPhone(e.target.value)}
          error={fieldErrors.phone}
        />
        <TextField
          label="Address"
          optional
          placeholder="e.g. Alger Centre"
          value={shopAddress}
          onChange={(e) => setShopAddress(e.target.value)}
        />

        {error && <p className="rounded-md bg-red-50 px-3 py-2 text-danger">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] rounded-lg bg-brand font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Creating...' : onlyShopStep ? 'Create my shop' : 'Create my account'}
        </button>
      </form>

      {/* Bottom link: log in, or log out if stuck in the shop step */}
      <p className="mt-6 text-center text-muted">
        {onlyShopStep ? (
          <button type="button" onClick={logout} className="font-semibold text-brand-dark hover:underline">
            Use another account
          </button>
        ) : (
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-dark hover:underline">
              Log in
            </Link>
          </>
        )}
      </p>
    </AuthLayout>
  );
}

export default SignupPage;
