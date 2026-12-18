import { zodResolver } from '@hookform/resolvers/zod';
import { Save, Upload } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useSiteSettings } from '@/contexts/SiteSettingsContext';
import { useDocumentTitle } from '@/hooks';
import { settingsService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';
import { resolveMediaUrl } from '@/utils/formatters';

const settingsSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required'),
  tagline: z.string().trim().min(3, 'Tagline is required'),
  heroHeading: z.string().trim().min(5, 'Hero heading is required'),
  heroSubheading: z.string().trim().min(10, 'Hero subheading is required'),
  establishedDate: z.string().trim().min(3, 'Established date is required'),
  aboutSummary: z.string().trim().min(10, 'About summary is required'),
  mission: z.string().trim().min(10, 'Business mission is required'),
  vision: z.string().trim().min(10, 'Business vision is required'),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
});

type WebsiteSettingsFormValues = z.infer<typeof settingsSchema>;

export function AdminWebsiteSettingsPage() {
  useDocumentTitle('Website Settings');
  const { websiteSettings, setWebsiteSettingsState } = useSiteSettings();
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<WebsiteSettingsFormValues>({
    resolver: zodResolver(settingsSchema),
    defaultValues: websiteSettings,
  });

  useEffect(() => {
    let active = true;
    settingsService
      .getWebsiteSettings()
      .then((latest) => {
        if (!active) return;
        reset(latest);
        setWebsiteSettingsState(latest);
      })
      .catch(() => {
        // fallback already initialized in form defaultValues
      });
    return () => {
      active = false;
    };
  }, [reset, setWebsiteSettingsState]);

  const onSubmit = async (values: WebsiteSettingsFormValues) => {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== undefined) {
        formData.append(key, value);
      }
    });
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    try {
      const updated = await settingsService.updateWebsiteSettings(formData);
      setWebsiteSettingsState(updated);
      toast.success('Website settings updated');
    } catch (err) {
      toast.error(extractApiErrorMessage(err, 'Failed to save settings.'));
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h2 className="font-display text-2xl font-extrabold text-[#073B28]">
          Website Settings
        </h2>
        <p className="text-sm text-[#05271D]/70">
          Configure business identity, hero content, mission, vision, SEO
          defaults, and official T.S Power Tools logo.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-[#073B28]/10 bg-white p-6 shadow-xs"
      >
        {/* Original Logo Upload */}
        <div className="rounded-2xl border border-[#073B28]/10 bg-[#F5F8F4] p-4">
          <label className="block text-xs font-bold text-[#073B28]">
            Official T.S Power Tools Logo
          </label>
          <p className="mt-0.5 text-xs text-[#05271D]/65">
            Upload your original T.S Power Tools logo file (PNG/WEBP). Never
            recreated automatically.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            {(logoPreview || websiteSettings.logoUrl) && (
              <img
                src={
                  logoPreview || resolveMediaUrl(websiteSettings.logoUrl) || ''
                }
                alt="Current T.S Power Tools Logo"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
                className="h-14 w-auto rounded-lg border border-[#073B28]/10 bg-white p-1.5 object-contain"
              />
            )}
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#073B28]/20 bg-white px-4 py-2 text-xs font-bold text-[#073B28] hover:border-[#43B02A]">
              <Upload className="h-4 w-4 text-[#168A3D]" />
              <span>{logoFile ? logoFile.name : 'Upload New Logo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setLogoFile(file);
                  setLogoPreview(file ? URL.createObjectURL(file) : null);
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Business Name *
            </label>
            <input
              type="text"
              {...register('businessName')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.businessName && (
              <p className="mt-1 text-xs text-red-600">
                {errors.businessName.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Established Date *
            </label>
            <input
              type="text"
              {...register('establishedDate')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
            {errors.establishedDate && (
              <p className="mt-1 text-xs text-red-600">
                {errors.establishedDate.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Tagline *
          </label>
          <input
            type="text"
            {...register('tagline')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Hero Heading *
          </label>
          <input
            type="text"
            {...register('heroHeading')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
          {errors.heroHeading && (
            <p className="mt-1 text-xs text-red-600">
              {errors.heroHeading.message}
            </p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            Hero Subheading *
          </label>
          <textarea
            rows={2}
            {...register('heroSubheading')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-[#05271D]">
            About Company Summary *
          </label>
          <textarea
            rows={3}
            {...register('aboutSummary')}
            className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Business Mission *
            </label>
            <textarea
              rows={3}
              {...register('mission')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Business Vision *
            </label>
            <textarea
              rows={3}
              {...register('vision')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
          </div>
        </div>

        <div className="grid gap-4 border-t border-[#073B28]/10 pt-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Default SEO Title
            </label>
            <input
              type="text"
              {...register('seoTitle')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-[#05271D]">
              Default SEO Description
            </label>
            <input
              type="text"
              {...register('seoDescription')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none focus:border-[#43B02A] focus:bg-white"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#05271D] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {isSubmitting ? 'Saving...' : 'Save Website Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}
