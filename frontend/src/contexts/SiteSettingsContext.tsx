import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_CONTACT_INFO,
  DEFAULT_WEBSITE_SETTINGS,
} from '@/config/constants';
import type { ContactInfo, WebsiteSettings } from '@/interfaces';
import { settingsService } from '@/services';

interface SiteSettingsContextValue {
  contactInfo: ContactInfo;
  websiteSettings: WebsiteSettings;
  isLoadedFromApi: boolean;
  refreshSiteSettings: () => Promise<void>;
  setContactInfoState: (info: ContactInfo) => void;
  setWebsiteSettingsState: (settings: WebsiteSettings) => void;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(
  undefined
);

export function SiteSettingsProvider({ children }: { children: ReactNode }) {
  const [contactInfo, setContactInfo] = useState<ContactInfo>(DEFAULT_CONTACT_INFO);
  const [websiteSettings, setWebsiteSettings] = useState<WebsiteSettings>(
    DEFAULT_WEBSITE_SETTINGS
  );
  const [isLoadedFromApi, setIsLoadedFromApi] = useState(false);

  const refreshSiteSettings = useCallback(async () => {
    const [contactResult, settingsResult] = await Promise.allSettled([
      settingsService.getContactInfo(),
      settingsService.getWebsiteSettings(),
    ]);

    if (contactResult.status === 'fulfilled' && contactResult.value) {
      setContactInfo({ ...DEFAULT_CONTACT_INFO, ...contactResult.value });
      setIsLoadedFromApi(true);
    }

    if (settingsResult.status === 'fulfilled' && settingsResult.value) {
      setWebsiteSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...settingsResult.value });
      setIsLoadedFromApi(true);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      settingsService.getContactInfo(),
      settingsService.getWebsiteSettings(),
    ]).then(([contactResult, settingsResult]) => {
      if (!active) return;
      if (contactResult.status === 'fulfilled' && contactResult.value) {
        setContactInfo({ ...DEFAULT_CONTACT_INFO, ...contactResult.value });
        setIsLoadedFromApi(true);
      }
      if (settingsResult.status === 'fulfilled' && settingsResult.value) {
        setWebsiteSettings({
          ...DEFAULT_WEBSITE_SETTINGS,
          ...settingsResult.value,
        });
        setIsLoadedFromApi(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const value = useMemo<SiteSettingsContextValue>(
    () => ({
      contactInfo,
      websiteSettings,
      isLoadedFromApi,
      refreshSiteSettings,
      setContactInfoState: (info) =>
        setContactInfo({ ...DEFAULT_CONTACT_INFO, ...info }),
      setWebsiteSettingsState: (settings) =>
        setWebsiteSettings({ ...DEFAULT_WEBSITE_SETTINGS, ...settings }),
    }),
    [contactInfo, websiteSettings, isLoadedFromApi, refreshSiteSettings]
  );

  return (
    <SiteSettingsContext.Provider value={value}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error('useSiteSettings must be used within a SiteSettingsProvider');
  }
  return ctx;
}
