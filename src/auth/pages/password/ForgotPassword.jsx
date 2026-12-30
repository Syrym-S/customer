import { ForgotPasswordForm } from '../../shared/ForgotPasswordForm';
// ForgotPasswordForm — дочерний компонент
import AuthLayout from '../../components/AuthLayout';
// AuthLayout — дочерний компонент

/**
 * Компонент ForgotPassword.
 * @returns {JSX.Element}
 */
export default function ForgotPassword() {
  return (
    <AuthLayout>
      <ForgotPasswordForm />
    </AuthLayout>
  );
}
