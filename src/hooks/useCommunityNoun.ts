import { useTranslation } from "react-i18next";

interface CommunityNoun {
  memberLabel: string;
  membersLabel: string;
  otherMembersLabel: string;
}

export function useCommunityNoun(
  _communityName: string,
): CommunityNoun {
  const { t } = useTranslation(["communityNoun"]);

  return {
    memberLabel: t("member"),
    membersLabel: t("members"),
    otherMembersLabel: t("otherMembers"),
  };
}
