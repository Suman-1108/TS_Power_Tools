import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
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

export function AdminChangePasswordPage() {
  useDocumentTitle('Change Password');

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
        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Current Password *
          </label>
          <input
            type="password"
            autoComplete="current-password"
            {...register('currentPassword')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
          {errors.currentPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.currentPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            New Password *
          </label>
          <input
            type="password"
            autoComplete="new-password"
            {...register('newPassword')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
          {errors.newPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.newPassword.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Confirm New Password *
          </label>
          <input
            type="password"
            autoComplete="new-password"
            {...register('confirmPassword')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-red-600">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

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
