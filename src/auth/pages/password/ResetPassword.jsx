import { ResetPasswordForm } from '../../shared/ResetPasswordForm';
// ResetPasswordForm — дочерний компонент
import AuthLayout from '../../components/AuthLayout';
// AuthLayout — дочерний компонент

/**
 * Компонент ResetPassword.
 * @returns {JSX.Element}
 */
export default function ResetPassword() {
  return (
    <AuthLayout>
      <ResetPasswordForm />
    </AuthLayout>
  );
}
