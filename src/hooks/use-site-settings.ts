import { useState, useEffect } from "react";
import { siteSettingService, SiteSettingsMap } from "@/lib/siteSettingService";

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettingsMap | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    const fetchSettings = async () => {
      try {
        const response = await siteSettingService.getPublicSettings();
        if (isMounted) {
          setSettings(response.data);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : "Failed to load settings");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  return { settings, loading, error };
}
