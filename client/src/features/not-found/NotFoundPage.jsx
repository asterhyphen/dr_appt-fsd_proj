import { Link } from 'react-router-dom';
import { useAuth } from '../../shared/auth/AuthContext';
import { EmptyState } from '../../shared/ui/Feedback';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="page-section">
      <EmptyState
        title="Page not found"
        description="The requested page does not exist or may have moved."
        action={
          <Link to={isAuthenticated ? '/doctors' : '/login'} className="btn btn-primary">
            {isAuthenticated ? 'Go to doctors' : 'Go to sign in'}
          </Link>
        }
      />
    </section>
  );
}
