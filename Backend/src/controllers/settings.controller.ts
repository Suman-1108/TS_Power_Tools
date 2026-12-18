import type { Request, Response } from 'express';
import { getOrCreateWebsiteSettings } from '../services';
import { sendSuccess } from '../utils/apiResponse';
import { asyncHandler } from '../utils/asyncHandler';
import { buildPublicUploadPath, deleteUploadedFile } from '../utils/fileCleanup';
import {
  serializeContactInfo,
  serializeWebsiteSettings,
} from '../utils/serializers';

export const getWebsiteSettings = asyncHandler(
  async (_req: Request, res: Response) => {
    const settings = await getOrCreateWebsiteSettings();
    return sendSuccess(
      res,
      200,
      'Website settings retrieved successfully',
      serializeWebsiteSettings(settings)
    );
  }
);

export const updateWebsiteSettings = asyncHandler(
  async (req: Request, res: Response) => {
    const settings = await getOrCreateWebsiteSettings();
    const body = req.body as Record<string, unknown>;

    const companyName = body.companyName ?? body.businessName;
    if (companyName !== undefined) {
      settings.companyName = String(companyName).trim();
    }
    if (body.tagline !== undefined) settings.tagline = String(body.tagline).trim();
    if (body.heroHeading !== undefined) {
      settings.heroHeading = String(body.heroHeading).trim();
    }
    if (body.heroSubheading !== undefined) {
      settings.heroSubheading = String(body.heroSubheading).trim();
    }
    if (body.aboutSummary !== undefined) {
      settings.aboutSummary = String(body.aboutSummary).trim();
    }
    if (body.mission !== undefined) settings.mission = String(body.mission).trim();
    if (body.vision !== undefined) settings.vision = String(body.vision).trim();
    if (body.openingDate !== undefined || body.establishedDate !== undefined) {
      settings.openingDate = String(
        body.openingDate ?? body.establishedDate
      ).trim();
    }
    if (body.gstin !== undefined) settings.gstin = String(body.gstin).trim();
    if (body.phone !== undefined) settings.phone = String(body.phone).trim();
    if (body.email !== undefined) settings.email = String(body.email).trim();
    if (body.address !== undefined) settings.address = String(body.address).trim();
    if (body.instagramUrl !== undefined) {
      settings.instagramUrl = String(body.instagramUrl).trim();
    }
    if (body.youtubeUrl !== undefined) {
      settings.youtubeUrl = String(body.youtubeUrl).trim();
    }
    if (body.whatsappNumber !== undefined) {
      settings.whatsappNumber = String(body.whatsappNumber).trim();
    }
    if (body.whatsappDisplay !== undefined) {
      settings.whatsappDisplay = String(body.whatsappDisplay).trim();
    }
    if (body.seoTitle !== undefined) {
      settings.seoTitle = String(body.seoTitle).trim();
    }
    if (body.seoDescription !== undefined) {
      settings.seoDescription = String(body.seoDescription).trim();
    }

    let oldLogo: string | null | undefined;
    if (req.file) {
      oldLogo = settings.logo;
      settings.logo = buildPublicUploadPath('branding', req.file.filename);
    }

    await settings.save();
    if (oldLogo) {
      await deleteUploadedFile(oldLogo);
    }

    return sendSuccess(
      res,
      200,
      'Website settings updated successfully',
      serializeWebsiteSettings(settings)
    );
  }
);

export const getContactInfo = asyncHandler(
  async (_req: Request, res: Response) => {
    const settings = await getOrCreateWebsiteSettings();
    return sendSuccess(
      res,
      200,
      'Contact information retrieved successfully',
      serializeContactInfo(settings)
    );
  }
);

export const updateContactInfo = asyncHandler(
  async (req: Request, res: Response) => {
    const settings = await getOrCreateWebsiteSettings();
    const body = req.body as {
      phone: string;
      whatsappDisplay?: string;
      whatsappNumber: string;
      email: string;
      address: string;
      businessHours?: string;
      mapEmbedUrl?: string;
      instagramUrl: string;
      youtubeUrl: string;
    };

    settings.phone = body.phone;
    settings.whatsappNumber = body.whatsappNumber;
    if (body.whatsappDisplay) settings.whatsappDisplay = body.whatsappDisplay;
    settings.email = body.email;
    settings.address = body.address;
    if (body.businessHours !== undefined) {
      settings.businessHours = body.businessHours;
    }
    if (body.mapEmbedUrl !== undefined) {
      settings.mapEmbedUrl = body.mapEmbedUrl;
    }
    settings.instagramUrl = body.instagramUrl;
    settings.youtubeUrl = body.youtubeUrl;

    await settings.save();
    return sendSuccess(
      res,
      200,
      'Contact information updated successfully',
      serializeContactInfo(settings)
    );
  }
);
