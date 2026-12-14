import { Navigate } from 'react-router';

/** `/welcome` was where the examples were; they are at `/demos`. */
export default function WelcomeRedirect() {
  return <Navigate to="/demos" replace />;
}
