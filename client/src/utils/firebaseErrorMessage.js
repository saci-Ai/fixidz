// firebaseErrorMessage.js
// Turns Firebase error codes (e.g. "auth/wrong-password") into friendly English messages.

const MESSAGES = {
  'auth/invalid-email': 'This email address is not valid.',
  'auth/missing-password': 'Please enter a password.',
  'auth/weak-password': 'The password must have at least 6 characters.',
  'auth/email-already-in-use': 'An account already exists with this email. Please log in.',
  'auth/invalid-credential': 'Wrong email or password.',
  'auth/wrong-password': 'Wrong email or password.',
  'auth/user-not-found': 'Wrong email or password.',
  'auth/too-many-requests': 'Too many attempts. Please wait a moment and try again.',
  'auth/network-request-failed': 'No internet connection. Please try again.',
};

export function firebaseErrorMessage(error) {
  return MESSAGES[error.code] || error.message || 'Something went wrong. Please try again.';
}
