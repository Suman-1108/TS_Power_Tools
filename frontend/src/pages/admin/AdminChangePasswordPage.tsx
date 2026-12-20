import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, KeyRound } from 'lucide-react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useDocumentTitle } from '@/hooks';
import { authService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your new password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type ChangePasswordValues = z.infer<typeof changePasswordSchema>;
type PasswordFieldKey = keyof ChangePasswordValues;

const PASSWORD_FIELDS: Array<{
  name: PasswordFieldKey;
  label: string;
  autoComplete: string;
}> = [
  {
    name: 'currentPassword',
    label: 'Current Password *',
    autoComplete: 'current-password',
  },
  {
    name: 'newPassword',
    label: 'New Password *',
    autoComplete: 'new-password',
  },
  {
    name: 'confirmPassword',
    label: 'Confirm New Password *',
    autoComplete: 'new-password',
  },
];

export function AdminChangePasswordPage() {
  useDocumentTitle('Change Password');
  const [visibleFields, setVisibleFields] = useState<
    Record<PasswordFieldKey, boolean>
  >({
    currentPassword: false,
    newPassword: false,
    confirmPassword: false,
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    },
  });

  const toggleFieldVisibility = (field: PasswordFieldKey) => {
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const onSubmit = async (values: ChangePasswordValues) => {
    try {
      const res = await authService.changePassword(values);
      toast.success(res.message);
      reset();
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to change password.'));
    }
  };

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
          Change Password
        </h2>
        <p className="text-sm text-[#05271D]/70">
          Update your administrator password regularly to keep your console
          secure.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 rounded-2xl border border-[#073B28]/10 bg-white p-6 shadow-xs"
      >
        {PASSWORD_FIELDS.map((field) => {
          const isVisible = visibleFields[field.name];
          const fieldError = errors[field.name];
          return (
            <div key={field.name}>
              <label className="mb-1 block text-xs font-bold text-[#05271D]">
                {field.label}
              </label>
              <div className="relative">
                <input
                  type={isVisible ? 'text' : 'password'}
                  autoComplete={field.autoComplete}
                  {...register(field.name)}
                  className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] py-2.5 pr-11 pl-3.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
                />
                <button
                  type="button"
                  onClick={() => toggleFieldVisibility(field.name)}
                  aria-label={isVisible ? `Hide ${field.label}` : `Show ${field.label}`}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#05271D]/45 transition hover:text-[#073B28]"
                >
                  {isVisible ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              {fieldError && (
                <p className="mt-1 text-xs text-red-600">{fieldError.message}</p>
              )}
            </div>
          );
        })}

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D] disabled:opacity-60"
          >
            <KeyRound className="h-4 w-4" />
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </div>
      </form>
    </div>
  );
}
