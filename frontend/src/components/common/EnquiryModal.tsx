import { zodResolver } from '@hookform/resolvers/zod';
import { Send, X } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { enquiryService } from '@/services';
import { extractApiErrorMessage } from '@/utils/error';

const enquirySchema = z.object({
  customerName: z.string().trim().min(2, 'Please enter your full name'),
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number')
    .max(15, 'Phone number is too long'),
  email: z
    .string()
    .trim()
    .email('Enter a valid email address')
    .optional()
    .or(z.literal('')),
  productOrService: z.string().trim().min(2, 'Enquiry subject is required'),
  message: z.string().trim().min(8, 'Please enter at least 8 characters'),
});

type EnquiryFormValues = z.infer<typeof enquirySchema>;

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultSubject: string;
  productId?: number | string;
  serviceId?: number | string;
  title?: string;
}

export function EnquiryModal({
  isOpen,
  onClose,
  defaultSubject,
  productId,
  serviceId,
  title = 'Send Enquiry',
}: EnquiryModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      customerName: '',
      phone: '',
      email: '',
      productOrService: defaultSubject,
      message: '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        customerName: '',
        phone: '',
        email: '',
        productOrService: defaultSubject,
        message: '',
      });
    }
  }, [isOpen, defaultSubject, reset]);

  if (!isOpen) return null;

  const onSubmit = async (values: EnquiryFormValues) => {
    try {
      await enquiryService.submitEnquiry({
        customerName: values.customerName,
        phone: values.phone,
        email: values.email || undefined,
        productOrService: values.productOrService,
        productId,
        serviceId,
        message: values.message,
      });
      toast.success('Enquiry submitted! Our team will contact you shortly.');
      onClose();
    } catch (error) {
      toast.error(extractApiErrorMessage(error, 'Failed to submit enquiry.'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#05271D]/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[#073B28]/15 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#073B28]/10 pb-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#168A3D]">
              T.S Power Tools
            </p>
            <h3 className="font-display text-xl font-bold text-[#073B28]">
              {title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#05271D]/60 hover:bg-[#073B28]/5 hover:text-[#073B28]"
            aria-label="Close enquiry modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#05271D]">
              Full Name *
            </label>
            <input
              type="text"
              {...register('customerName')}
              placeholder="Enter your name"
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
            />
            {errors.customerName && (
              <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#05271D]">
                Phone Number *
              </label>
              <input
                type="tel"
                {...register('phone')}
                placeholder="e.g. 9876543210"
                className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
              )}
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#05271D]">
                Email (Optional)
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#05271D]">
              Product / Service *
            </label>
            <input
              type="text"
              {...register('productOrService')}
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
            />
            {errors.productOrService && (
              <p className="mt-1 text-xs text-red-600">
                {errors.productOrService.message}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#05271D]">
              Message *
            </label>
            <textarea
              rows={3}
              {...register('message')}
              placeholder="Tell us about your requirement, quantity, or location..."
              className="w-full rounded-xl border border-[#073B28]/20 bg-[#F5F8F4] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#43B02A] focus:bg-white"
            />
            {errors.message && (
              <p className="mt-1 text-xs text-red-600">{errors.message.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#073B28]/20 px-4 py-2.5 text-sm font-semibold text-[#05271D] hover:bg-[#073B28]/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#073B28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#05271D] disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
              {isSubmitting ? 'Sending...' : 'Submit Enquiry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
