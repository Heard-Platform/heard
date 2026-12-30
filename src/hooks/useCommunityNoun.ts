import { useTranslation } from "react-i18next";

interface CommunityNoun {
  membersLabel: string;
  otherMembersLabel: string;
}

export function useCommunityNoun(
  _communityName: string,
): CommunityNoun {
  const { t } = useTranslation(["communityNoun"]);

  return {
    membersLabel: t("members"),
    otherMembersLabel: t("otherMembers"),
  };
}
