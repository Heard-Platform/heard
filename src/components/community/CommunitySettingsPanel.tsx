import { useTranslation } from "react-i18next";
import { Label } from "../ui/label";
import { Switch } from "../ui/switch";
import type { SubHeard } from "../../types";

interface SettingConfig {
  id: string;
  key: keyof Pick<SubHeard, 'isPrivate' | 'hostOnlyPosting'>;
}

const SETTINGS: SettingConfig[] = [
  { id: "privacy-toggle", key: "isPrivate" },
  { id: "posting-permissions-toggle", key: "hostOnlyPosting" },
];

interface CommunitySettingsPanelProps {
  community: Partial<SubHeard>;
  isUpdating: boolean;
  onChange: (updates: Partial<SubHeard>) => void;
}

export function CommunitySettingsPanel({
  community,
  isUpdating,
  onChange,
}: CommunitySettingsPanelProps) {
  const { t } = useTranslation(["communitySettings"]);

  return (
    <div className="space-y-6">
      {SETTINGS.map((setting) => (
        <div
          key={setting.id}
          className="flex items-center justify-between gap-4"
        >
          <div className="space-y-0.5">
            <Label htmlFor={setting.id} className="font-medium">
              {t(`${setting.key}.label`)}
            </Label>
            <p className="secondary-text-strong text-xs">
              {t(`${setting.key}.description`)}
            </p>
          </div>
          <Switch
            id={setting.id}
            checked={community[setting.key] || false}
            disabled={isUpdating}
            onCheckedChange={(value: boolean) => onChange({ [setting.key]: value })}
          />
        </div>
      ))}
    </div>
  );
}
