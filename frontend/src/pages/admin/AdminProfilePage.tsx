import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Upload, UserCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import { useDocumentTitle } from '@/hooks';
import { authService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { resolveMediaUrl } from '@/utils/formatters';

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z.string().optional(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function AdminProfilePage() {
  useDocumentTitle('Admin Profile');
  const { admin, updateAdminState } = useAuth();
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: admin?.name || '',
      email: admin?.email || '',
      phone: admin?.phone || '',
    },
  });

  useEffect(() => {
    if (admin) {
      reset({
        name: admin.name,
        email: admin.email,
        phone: admin.phone || '',
      });
    }
  }, [admin, reset]);

  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const updated = await authService.uploadAvatar(file);
      updateAdminState(updated);
      toast.success('Profile picture updated');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to upload avatar.'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      const updated = await authService.updateProfile(values);
      updateAdminState(updated);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to update profile.'));
    }
  };

  const avatarSrc = resolveMediaUrl(admin?.avatarUrl);

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
          Admin Profile
        </h2>
        <p className="text-sm text-[#05271D]/70">
          Manage your administrator account details.
        </p>
      </div>

      <div className="rounded-2xl border border-[#073B28]/10 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center gap-5 border-b border-[#073B28]/10 pb-6">
          {avatarSrc ? (
            <img
              src={avatarSrc}
              alt={admin?.name || 'Admin'}
              className="h-20 w-20 rounded-2xl object-cover border border-[#073B28]/15"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[#073B28]/10 text-[#073B28]">
              <UserCircle className="h-10 w-10" />
            </div>
          )}
          <div>
            <h3 className="font-display text-lg font-bold text-[#073B28]">
              {admin?.name}
            </h3>
            <p className="text-xs text-[#05271D]/65">
              {admin?.role || 'Administrator'} • {admin?.email}
            </p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2 text-xs font-bold text-[#073B28] transition hover:border-[#43B02A]">
              <Upload className="h-3.5 w-3.5 text-[#168A3D]" />
              <span>{uploadingAvatar ? 'Uploading...' : 'Change Avatar'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => void handleAvatarUpload(e)}
                disabled={uploadingAvatar}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Full Name *
            </label>
            <input
              type="text"
              {...register('name')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.name && (
              <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Email Address *
            </label>
            <input
              type="email"
              {...register('email')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Phone Number
            </label>
            <input
              type="tel"
              {...register('phone')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D] disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {isSubmitting ? 'Saving...' : 'Update Profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
