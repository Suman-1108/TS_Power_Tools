import { zodResolver } from '@hookform/resolvers/zod';
import { Save } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import { settingsService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

const contactInfoSchema = z.object({
  phone: z.string().trim().min(8, 'Phone number is required'),
  whatsappDisplay: z.string().trim().min(8, 'WhatsApp display number is required'),
  whatsappNumber: z
    .string()
    .trim()
    .min(10, 'International WhatsApp number is required'),
  email: z.string().trim().email('Enter a valid email'),
  address: z.string().trim().min(10, 'Business address is required'),
  businessHours: z.string().optional(),
  mapEmbedUrl: z.string().optional(),
  instagramUrl: z.string().trim().url('Enter a valid Instagram URL'),
  youtubeUrl: z.string().trim().url('Enter a valid YouTube URL'),
});

type ContactInfoFormValues = z.infer<typeof contactInfoSchema>;

export function AdminContactInfoPage() {
  useDocumentTitle('Contact Information');
  const { contactInfo, setContactInfoState } = useSiteSettings();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInfoFormValues>({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: contactInfo,
  });

  useEffect(() => {
    let active = true;
    settingsService
      .getContactInfo()
      .then((latest) => {
        if (!active) return;
        reset(latest);
        setContactInfoState(latest);
      })
      .catch(() => {
        // fallback already initialized in form defaultValues
      });
    return () => {
      active = false;
    };
  }, [reset, setContactInfoState]);

  const onSubmit = async (values: ContactInfoFormValues) => {
    try {
      const updated = await settingsService.updateContactInfo(values);
      setContactInfoState(updated);
      toast.success('Contact information saved');
    } catch (err) {
      toast.error(
        extractApiErrorMessage(err, 'Failed to save contact information.')
      );
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
          Contact Information
        </h2>
        <p className="text-sm text-[#05271D]/70">
          Update phone, WhatsApp number, email, address, map, and social media
          links shown across the website.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-[#073B28]/10 bg-white p-6 shadow-xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Phone Number *
            </label>
            <input
              type="text"
              {...register('phone')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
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
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              WhatsApp Display Number *
            </label>
            <input
              type="text"
              {...register('whatsappDisplay')}
              placeholder="+91 8807165078"
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.whatsappDisplay && (
              <p className="mt-1 text-xs text-red-600">
                {errors.whatsappDisplay.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              WhatsApp International Number *
            </label>
            <input
              type="text"
              {...register('whatsappNumber')}
              placeholder="918807165078"
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.whatsappNumber && (
              <p className="mt-1 text-xs text-red-600">
                {errors.whatsappNumber.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Business Address *
          </label>
          <textarea
            rows={2}
            {...register('address')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
          {errors.address && (
            <p className="mt-1 text-xs text-red-600">{errors.address.message}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Business Hours
          </label>
          <input
            type="text"
            {...register('businessHours')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Instagram URL *
            </label>
            <input
              type="url"
              {...register('instagramUrl')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.instagramUrl && (
              <p className="mt-1 text-xs text-red-600">
                {errors.instagramUrl.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              YouTube URL *
            </label>
            <input
              type="url"
              {...register('youtubeUrl')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.youtubeUrl && (
              <p className="mt-1 text-xs text-red-600">
                {errors.youtubeUrl.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Google Maps Embed URL
          </label>
          <input
            type="text"
            {...register('mapEmbedUrl')}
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
            {isSubmitting ? 'Saving...' : 'Save Contact Information'}
          </button>
        </div>
      </form>
    </div>
  );
}
