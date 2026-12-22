import { useState, useEffect } from "react";
import * as Sentry from "@sentry/react";
import posthog from "posthog-js";
import { motion } from "motion/react";
import { UnsubscribePage } from "./components/UnsubscribePage";
import { TermsOfServicePage } from "./screens/TermsOfServicePage";
import { PrivacyPolicyPage } from "./screens/PrivacyPolicyPage";
import { OrgsLanding } from "./screens/OrgsLanding";
import { OrganizersLanding } from "./screens/OrganizersLanding";
import { OneBillionPage } from "./screens/OneBillionPage";
import { FundingPage } from "./screens/funding/FundingPage";
import { AiUsagePage } from "./screens/AiUsagePage";
import { StatementApprovalContainer } from "./components/statement-approval/StatementApprovalContainer";
import { LobbyScreen } from "./screens/LobbyScreen";
import { ComponentShowcase } from "./screens/ComponentShowcase";
import { EventAttendeeContainer } from "./components/events/attendee/EventAttendeeContainer";
import { EventDisplayContainer } from "./components/events/display/EventDisplayContainer";
import { EventSupportViewContainer } from "./components/events/support/EventSupportViewContainer";
import { EventApprovalContainer } from "./components/events/approval/EventApprovalContainer";
import { ReportPageContainer } from "./components/events/report/ReportPageContainer";
import { AdminPanel } from "./components/AdminPanel";
import { AdminDashboard } from "./components/AdminDashboard";
import { RetentionDashboard } from "./components/RetentionDashboard";
import { ActivityDashboard } from "./components/ActivityDashboard";
import { FeatureResultsTracker } from "./components/devtools/FeatureResultsTracker";
import { DevTools } from "./components/devtools/DevTools";
import { AdminActivityFeed } from "./components/AdminActivityFeed";
import { NewsletterViewer } from "./components/NewsletterViewer";
import { useDebateSession, DebateSessionProvider } from "./hooks/useDebateSession";
import { useQuickVoteViaFlyer } from "./hooks/useQuickVoteViaFlyer";
import { useTrackFirstInteraction } from "./hooks/useTrackFirstInteraction";
import { LanguageProvider } from "./contexts/LanguageContext";
import { VoteResultSnackbarProvider } from "./contexts/VoteResultSnackbarContext";
import { api } from "./utils/api";
import type { NewDebateRoom, DebateRoom, Statement, VoteType, Event } from "./types";
import {
  parseRoomIdFromUrl,
  parseSubHeardFromUrl,
  updateUrlForSubHeard,
  clearRoomFromUrl,
  parseAnalysisRoomIdFromUrl,
  updateUrlForDevTools,
  updateUrlForActivityFeed,
  parseFlyerDataFromUrl,
  updateUrlForRoom,
  parseEventIdFromUrl,
  parseDisplayedEventIdFromUrl,
  parseSupportViewEventIdFromUrl,
  parseApprovalEventIdFromUrl,
  parseReportEventIdFromUrl,
  parseAttendedEventIdFromUrl,
  updateUrlForEvent,
  parseStatementIdFromUrl,
  parseModInviteTokenFromUrl,
  parseCohostInviteTokenFromUrl,
  parseQueryParams,
  removeQueryParams,
  parseLinkSourceFromUrl,
  parseReferrerIdFromUrl,
} from "./utils/url";
import { QRScanResult, QRScanResultDialog } from "./components/room/QRScanResultDialog";
import { FlyerSwipeContainer, type FlyerCompleteReason } from "./components/flyer/FlyerSwipeContainer";
import { FlyerLandingContainer } from "./components/flyer/landing/FlyerLandingContainer";
import { EventFlyerFlowContainer } from "./components/flyer/EventFlyerFlowContainer";
import type { FlyerScan } from "./components/flyer/flyer-screen/FlyerScanContainer";
import { PersonalFlyerContainer } from "./components/flyer/personal-flyer/PersonalFlyerContainer";
import type { FlyerVoteTally } from "./components/flyer/landing/FlyerLandingScreen";
import type { FlyerVote } from "./components/flyer/FlyerVoteIntroCard";
import { FeatureFlags, isFeatureEnabled } from "./utils/constants/feature-flags";
import {
  GU_US_ROOM_ID,
  GU_US_STATEMENT_ID,
  ROOM_SHORT_ROUTES,
  WAYMO_DC_ROOM_ID
} from "./utils/constants/flyers";
import { flyerVoteFailureMessage } from "./utils/flyer-vote-errors";
import { EVENT_SHORT_ROUTES } from "./utils/constants/events";
import { takeDisplayKeyFromUrl } from "./utils/display-key";
import { safelyGetStorageItem, safelySetStorageItem } from "./utils/localStorage";

const LAST_VIEWED_SUBHEARD_KEY = "lastViewedSubHeard";

// @ts-ignore
import { toast } from "sonner@2.0.3";

const KALORAMA_COMMUNITIES = ["kalorama-park", "dupont-circle-neighborhoods", "washington-dc"];
const LA_COMMUNITIES = ["los-angeles"];

const I_LOVE_CIVTECH_FLYER_ID = "gv7kmooa0lmom3pn2m";
const I_LOVE_CIVTECH_STATEMENT_ID = "jg46pxp4fsmom3pn3c";

const CLUB_FLYER_ID = "i2yo40k84womp72i2qi";
const CLUB_STATEMENT_ID = "qkjea7qnj3mp72i2r3";

const CANDY_CORN_ROOM_ID = "pc68ekr1lbhmv8oli7q";
const CANDY_CORN_STMT_ID = "94o1ixgrhvomvvt972r";

const showsEventFlyerFlow = (room: DebateRoom) =>
  isFeatureEnabled(FeatureFlags.FLYER_EVENT_INVITE) && !!room.eventId;

const HARDCODED_FLYER_ROUTES: Record<string, { flyerId: string; statementId: string }> = {
  shirt: { flyerId: I_LOVE_CIVTECH_FLYER_ID, statementId: I_LOVE_CIVTECH_STATEMENT_ID },
  sign: { flyerId: I_LOVE_CIVTECH_FLYER_ID, statementId: I_LOVE_CIVTECH_STATEMENT_ID },
  card: { flyerId: I_LOVE_CIVTECH_FLYER_ID, statementId: I_LOVE_CIVTECH_STATEMENT_ID },
  banner: { flyerId: GU_US_ROOM_ID, statementId: GU_US_STATEMENT_ID },
};

const IDEAS_ROOM_ID = "zmai0sb2fbemrxm4yc6";

const WORLD_CUP_ROOM_ID = "31m0twqkoo6mrnu69l0";

function AppContent() {
  const [currentSubHeard, setCurrentSubHeard] = useState<
    string | null
  >(null);
  const [targetRoomId, setTargetRoomId] = useState<
    string | null
  >(null);
  const [pendingCommunities, setPendingCommunities] = useState<string[]>([]);
  const [pendingFlyerScan, setPendingFlyerScan] = useState<string | null>(null);
  const [analysisRoomId, setAnalysisRoomId] = useState<
    string | null
  >(null);
  const [targetStatementId, setTargetStatementId] = useState<string | null>(null);
  const [hasCheckedUrl, setHasCheckedUrl] = useState(false);
  const [isJoiningAnonymously, setIsJoiningAnonymously] = useState(false);
  const [showComponentShowcase, setShowComponentShowcase] =
    useState(safelyGetStorageItem<boolean>("showComponentShowcase", false));
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] =
    useState(safelyGetStorageItem<boolean>("showAdminDashboard", false));
  const [showActivityDashboard, setShowActivityDashboard] =
    useState(safelyGetStorageItem<boolean>("showActivityDashboard", false));
  const [showRetentionDashboard, setShowRetentionDashboard] =
    useState(safelyGetStorageItem<boolean>("showRetentionDashboard", false));
  const [showFeatureTracker, setShowFeatureTracker] = useState(false);
  const [showDevTools, setShowDevTools] = useState(false);
  const [showActivityFeed, setShowActivityFeed] = useState(false);
  const [showUnsubscribe, setShowUnsubscribe] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showOrgsPage, setShowOrgsPage] = useState(false);
  const [showOrganizersPage, setShowOrganizersPage] = useState(false);
  const [showOneBillion, setShowOneBillion] = useState(false);
  const [showFundingPage, setShowFundingPage] = useState(false);
  const [showAiUsage, setShowAiUsage] = useState(false);
  const [newsletterEdition, setNewsletterEdition] = useState<number | null>(null);
  const [qrScanResult, setQrScanResult] =
    useState<QRScanResult | null>(null);
  const [flyerSwipe, setFlyerSwipe] = useState<{
    room: DebateRoom;
    flyerStatementId: string;
    flyerVote: FlyerVote;
  } | null>(null);
  const [flyerLanding, setFlyerLanding] = useState<{
    room: DebateRoom;
    community: string | null;
    tally: FlyerVoteTally;
    flyerVote: FlyerVote;
  } | null>(null);
  const [newFlyerScan, setNewFlyerScan] = useState<FlyerScan | null>(null);
  const [currentEventId, setCurrentEventId] = useState<string | null>(null);
  const [attendedEventId, setAttendedEventId] = useState<string | null>(null);
  const [displayedEvent, setDisplayedEvent] = useState<{
    eventId: string;
    displayKey: string | null;
  } | null>(null);
  const [supportViewEvent, setSupportViewEvent] = useState<{
    eventId: string;
    displayKey: string | null;
  } | null>(null);
  const [approvalEvent, setApprovalEvent] = useState<{
    eventId: string;
    displayKey: string | null;
  } | null>(null);
  const [reportEventId, setReportEventId] = useState<string | null>(
    null,
  );
  const [showStatementApproval, setShowStatementApproval] =
    useState(false);
  const [currentEvent, setCurrentEvent] = useState<Event | null>(null);
  const [eventLoading, setEventLoading] = useState(false);

  const {
    user,
    activeRooms,
    loading,
    roomsLoading,
    error,
    verifyMagicLink,
    loginViaEmailLink,
    createAnonymousUser,
    createRoom,
    submitStatement,
    voteOnStatement,
    voteViaFlyer,
    loadActiveRooms,
    logout,
    roomStatements,
    acceptModInvite,
    acceptCohostInvite,
  } = useDebateSession();

  useTrackFirstInteraction(user?.id);

  const startRoomJoin = (roomId: string) => {
    setTargetRoomId(roomId);
  }

  const { shouldQuickVoteViaFlyer, quickJoinViaFlyer } =
    useQuickVoteViaFlyer({ startRoomJoin, setNewFlyerScan });

  const handleMagicLinkSuccess = async () => {
    toast.success("Signed in successfully!");
  };

  const acceptCohostInviteFromUrl = async (roomId: string, token: string) => {
    const response = await acceptCohostInvite(roomId, token);
    if (response?.success) {
      toast.success("You're now a co-host of this conversation!");
    } else {
      toast.error(response?.error || "This co-host invite link is invalid or has expired");
    }
    const url = new URL(window.location.href);
    url.searchParams.delete("cohostInvite");
    window.history.replaceState({}, "", url.pathname + url.search);
  };

  const handleFlyerJoin = async (flyerData: {
    flyerId: string;
    statementId: string;
    vote: VoteType;
    flyerGroup?: number;
  }) => {
    setIsJoiningAnonymously(true);

    if (shouldQuickVoteViaFlyer(flyerData)) {
      await quickJoinViaFlyer(flyerData);
      setIsJoiningAnonymously(false);
      return;
    }

    const flyerVoteResponse = await voteViaFlyer(
      flyerData.flyerId,
      flyerData.statementId,
      flyerData.vote,
      flyerData.flyerGroup,
    );

    const response = flyerVoteResponse.data;

    if (!response || !response.user) {
      toast.error(flyerVoteFailureMessage(flyerVoteResponse.error));
    } else {
      startRoomJoin(response.room.id);
      const isPass = flyerData.vote === "pass";
      const flyerVote = flyerData.vote === "disagree" ? "disagree" : "agree";
      if (showsEventFlyerFlow(response.room)) {
        setFlyerSwipe({
          room: response.room,
          flyerStatementId: flyerData.statementId,
          flyerVote,
        });
      } else if (flyerData.flyerId === WAYMO_DC_ROOM_ID && !isPass) {
        setNewFlyerScan({
          roomId: response.room.id,
          tally: {
            statementText: response.statementText,
            agreeCount: response.agreeCount,
            disagreeCount: response.disagreeCount,
          },
          vote: flyerVote,
        });
      } else if (isFeatureEnabled(FeatureFlags.CIVIC_FLYER_RESULTS) && !isPass) {
        setFlyerLanding({
          room: response.room,
          community: response.communityName,
          tally: {
            statementText: response.statementText,
            agreeCount: response.agreeCount,
            disagreeCount: response.disagreeCount,
          },
          flyerVote,
        });
      } else if (isFeatureEnabled(FeatureFlags.FLYER_SWIPE) && !isPass) {
        setFlyerSwipe({
          room: response.room,
          flyerStatementId: flyerData.statementId,
          flyerVote,
        });
      } else {
        setQrScanResult({ ...response, mode: "single" });
      }
    }

    setIsJoiningAnonymously(false);
  };

  const handleCreateRoom = async (
    newDebate: NewDebateRoom,
  ): Promise<DebateRoom> => {
    const roomData = await createRoom(newDebate);
    setCurrentSubHeard(roomData.subHeard || null);
    await loadActiveRooms(roomData.subHeard || undefined);
    return roomData;
  };

  const handleVoteOnStatement = (statement: Statement, voteType: VoteType) =>
    voteOnStatement(statement.id, voteType, { source: "feed" });

  const handleJumpToRoom = (roomId: string, subHeard?: string) => {
    setCurrentSubHeard(subHeard ?? null);
    startRoomJoin(roomId);
    updateUrlForRoom(roomId);
  };

  const handleSubHeardChange = (subHeard: string | null) => {
    setCurrentSubHeard(subHeard);
    setTargetRoomId(null);
    updateUrlForSubHeard(subHeard);
    loadActiveRooms(subHeard || undefined);
  };

  const handleFlyerComplete = (roomId: string, reason: FlyerCompleteReason) => {
    if (reason === "signup") toast.success("Welcome to Heard! 🎉");
    if (reason === "otp-login") toast.success("Welcome back! 🎉");
    updateUrlForRoom(roomId);
    setQrScanResult(null);
    setFlyerSwipe(null);
    setFlyerLanding(null);
    setNewFlyerScan(null);
  };

  const handleLogout = async () => {
    await logout();
    setTargetRoomId(null);
    clearRoomFromUrl();
  };

  const handleOpenEvent = (eventId: string) => {
    setCurrentEventId(eventId);
    updateUrlForEvent(eventId);
  };

  const handleExitEvent = () => {
    setCurrentEventId(null);
    setCurrentEvent(null);
    updateUrlForEvent(null);
  };

  const fetchEvent = async (eventId: string) => {
    setEventLoading(true);
    const response = await api.getEvent(eventId);
    if (response.success && response.data) {
      setCurrentEvent(response.data.event);
    }
    setEventLoading(false);
  };

  useEffect(() => {
    if (!currentEventId) return;
    fetchEvent(currentEventId);
  }, [currentEventId]);

  useEffect(() => {
    if (user) {
      Sentry.setUser({ id: user.id });
      posthog.identify(user.id);
    } else {
      Sentry.setUser(null);
      posthog.reset();
    }
  }, [user?.id]);

  useEffect(() => {
    if (hasCheckedUrl) {
      safelySetStorageItem(LAST_VIEWED_SUBHEARD_KEY, currentSubHeard);
    }
  }, [currentSubHeard, hasCheckedUrl]);

  const handleRefreshEvent = () => {
    if (currentEventId) fetchEvent(currentEventId);
  };

  const acceptModInviteFromUrl = async (subHeardName: string, token: string) => {
    const response = await acceptModInvite(subHeardName, token);
    if (response?.success) {
      toast.success("You are now a moderator of this community!");
      const url = new URL(window.location.href);
      url.searchParams.delete("modInvite");
      window.history.replaceState(null, "", url.toString());
    } else {
      toast.error(response?.error || "Failed to accept mod invite.");
    }
  };

  const loginViaEmailLinkInUrl = async (token: string) => {
    removeQueryParams("emailLoginToken");
    setIsJoiningAnonymously(true);
    const response = await loginViaEmailLink(token);
    setIsJoiningAnonymously(false);
    if (!response?.success) {
      toast("That sign-in link has expired, but you can keep voting.");
    }
  };

  const loginViaMagicTokenInUrl = async (magicToken: string) => {
    const response = await verifyMagicLink(magicToken);
    if (response && response.success) {
      handleMagicLinkSuccess();
    }

    window.history.pushState({}, "", "/");
  };

  useEffect(() => {
    if (!hasCheckedUrl && !loading) {
      api.trackEvent("initial_load");

      const urlParams = new URLSearchParams(
        window.location.search,
      );
      const { pathname } = window.location;
      const route = pathname.split("/")[1];
      const magicTokenFromUrl = urlParams.get("token");
      const isMagicLinkRoute = route === "magic-link";
      const isAdminRoute = route === "admin";
      const isDevToolsRoute = route === "devtools";
      const isActivityFeedRoute = route === "activity-feed";
      const isUnsubscribeRoute = route === "unsubscribe";
      const isTermsRoute = route === "terms";
      const isPrivacyRoute = route === "privacy";
      const isOrgsRoute = route === "orgs";
      const isOrganizersRoute = route === "organizers";
      const isOneBillionRoute = route === "1billion";
      const isAiUsageRoute = route === "ai-usage";
      const isStatementApprovalRoute = route === "statement-approval";
      const isFundingRoute = route === "fund";
      const newsletterMatch = pathname.match(/^\/newsletter\/(\d+)$/);
      const isParkletRoute = route === "parklet";
      const is2b04Route = route === "2b04";
      const isRatsRoute = route === "rats";
      const isDogsRoute = route === "dogs";
      const isMarketRoute = route === "market";
      const is311Route = route === "311";
      const isDataRoute = route === "data";
      const isHeightRoute = route === "height";
      const isDcRoute = route === "dc";
      const isUdcRoute = route === "udc";
      const isWaymoRoute = route === "waymo";
      const isWaymoDcRoute = route === "waymodc";
      const isCongestionRoute = route === "congestion"
      const isIdeasRoute = route === "ideas";
      const isDupontRoute = route === "dupont";
      const isBottleRoute = route === "bottle";
      const isLaRoute = route === "la";
      const isTopangaRoute = route === "topanga";
      const isAiRoute = route === "ai";
      const hardcodedFlyerMatch = pathname.match(
        /^\/(shirt|sign|card|banner)-(agree|disagree)/,
      );
      const clubFlyerMatch = pathname.match(/^\/club-(yes|no)/);
      const isClubRoute = /^\/club\/?$/.test(pathname);
      const isFinalRoute = /^\/final\/?$/.test(pathname);
      const shortRouteRoomId = ROOM_SHORT_ROUTES.get(route.toLowerCase());

      const roomIdFromUrl = parseRoomIdFromUrl();
      const linkSourceFromUrl = parseLinkSourceFromUrl();
      const referrerIdFromUrl = parseReferrerIdFromUrl();
      const cohostInviteTokenFromUrl = parseCohostInviteTokenFromUrl();
      const subHeardFromUrl = parseSubHeardFromUrl();
      const analysisRoomIdFromUrl = parseAnalysisRoomIdFromUrl();
      const flyerDataFromUrl = parseFlyerDataFromUrl();
      const eventIdFromUrl = parseEventIdFromUrl();
      const displayedEventIdFromUrl = parseDisplayedEventIdFromUrl();
      const supportViewEventIdFromUrl = parseSupportViewEventIdFromUrl();
      const approvalEventIdFromUrl = parseApprovalEventIdFromUrl();
      const reportEventIdFromUrl = parseReportEventIdFromUrl();
      const attendedEventIdFromUrl =
        parseAttendedEventIdFromUrl() ??
        EVENT_SHORT_ROUTES.get(route) ??
        null;
      const statementIdFromUrl = parseStatementIdFromUrl();
      
      const queryParams = parseQueryParams();

      if (queryParams.emailLoginToken) {
        loginViaEmailLinkInUrl(queryParams.emailLoginToken);
      }

      if (statementIdFromUrl) {
        setTargetStatementId(statementIdFromUrl);
      }

      if (analysisRoomIdFromUrl) {
        setAnalysisRoomId(analysisRoomIdFromUrl);
      }

      if (isMagicLinkRoute && magicTokenFromUrl) {
        loginViaMagicTokenInUrl(magicTokenFromUrl);
      } else if (isUnsubscribeRoute) {
        setShowUnsubscribe(true);
      } else if (isAdminRoute) {
        setShowAdminPanel(true);
      } else if (isDevToolsRoute) {
        setShowDevTools(true);
      } else if (isActivityFeedRoute) {
        setShowActivityFeed(true);
      } else if (
        isParkletRoute ||
        is2b04Route ||
        isRatsRoute ||
        isDogsRoute ||
        isMarketRoute ||
        is311Route ||
        isDataRoute ||
        isHeightRoute ||
        isUdcRoute ||
        isDcRoute ||
        isWaymoRoute ||
        isWaymoDcRoute ||
        isCongestionRoute ||
        isDupontRoute ||
        isBottleRoute
      ) {
        const hardcodedRoomId = isParkletRoute
          ? "aocxafg7tnpmmv7j6sh"
          : is2b04Route
            ? "5zagvhpy4iamnf18dh5"
            : isRatsRoute
              ? "rrrir5rzsi9moacjd80"
              : isDogsRoute
                ? "jl4rwa5amtmolpfau4"
                : isMarketRoute
                  ? "oltpupzrkkmp1ettwt"
                  : is311Route
                    ? "hn3nzbxfxe9mp2o2cjx"
                    : isDataRoute
                      ? "s7895siw8lqmp2zfkp8"
                      : isHeightRoute
                        ? "7y6ti3yj605mp2yni2i"
                        : isUdcRoute
                          ? "6vo32rv77imp2p51ti"
                          : isDcRoute
                            ? "0tlal5afi6mlmpbckaso"
                            : isWaymoRoute
                              ? WAYMO_DC_ROOM_ID
                              : isWaymoDcRoute
                                ? WAYMO_DC_ROOM_ID
                                : isCongestionRoute
                                  ? "9sptdy3zzq5mqz78fq5"
                                  : isDupontRoute
                                    ? "rrgipbk19vmms7ry4cv"
                                    : isBottleRoute
                                      ? "lkxobfvrzqjmtyjy1hw"
                                      : null;


        if (!hardcodedRoomId) {
          toast.error("Invalid route");
        } else {
          setPendingFlyerScan(route);
          setPendingCommunities(KALORAMA_COMMUNITIES);
          startRoomJoin(hardcodedRoomId);
        }
      } else if (isLaRoute || isTopangaRoute || isAiRoute) {
        const hardcodedRoomId = isLaRoute
          ? "trf8ala3gfhmsg2gi8b"
          : isTopangaRoute
            ? "09pptwy6avwtmsg3b3wa"
            : isAiRoute
              ? "f2kd1oylmmomsm0bwje"
              : null;

        setPendingFlyerScan(route);
        setPendingCommunities(LA_COMMUNITIES);
        startRoomJoin(hardcodedRoomId!);
      } else if (hardcodedFlyerMatch) {
        const [, routeKey, voteWord] = hardcodedFlyerMatch;
        const flyerConfig = HARDCODED_FLYER_ROUTES[routeKey];
        handleFlyerJoin({
          flyerId: flyerConfig.flyerId,
          statementId: flyerConfig.statementId,
          vote: voteWord === "agree" ? "agree" : "disagree",
        });
      } else if (clubFlyerMatch) {
        const [, voteWord] = clubFlyerMatch;
        handleFlyerJoin({
          flyerId: CLUB_FLYER_ID,
          statementId: CLUB_STATEMENT_ID,
          vote: voteWord === "yes" ? "agree" : "disagree",
        });
      } else if (isClubRoute) {
        startRoomJoin(CLUB_FLYER_ID);
      } else if (isFinalRoute) {
        startRoomJoin(WORLD_CUP_ROOM_ID);
      } else if (isIdeasRoute) {
        startRoomJoin(IDEAS_ROOM_ID);
      } else if (shortRouteRoomId) {
        startRoomJoin(shortRouteRoomId);
      } else if (flyerDataFromUrl) {
        handleFlyerJoin(flyerDataFromUrl);
      } else if (displayedEventIdFromUrl) {
        setDisplayedEvent({ eventId: displayedEventIdFromUrl, displayKey: takeDisplayKeyFromUrl(displayedEventIdFromUrl) });
      } else if (supportViewEventIdFromUrl) {
        setSupportViewEvent({
          eventId: supportViewEventIdFromUrl,
          displayKey: takeDisplayKeyFromUrl(supportViewEventIdFromUrl),
        });
      } else if (approvalEventIdFromUrl) {
        setApprovalEvent({
          eventId: approvalEventIdFromUrl,
          displayKey: takeDisplayKeyFromUrl(approvalEventIdFromUrl),
        });
      } else if (isStatementApprovalRoute) {
        setShowStatementApproval(true);
      } else if (reportEventIdFromUrl) {
        setReportEventId(reportEventIdFromUrl);
      } else if (attendedEventIdFromUrl) {
        setAttendedEventId(attendedEventIdFromUrl);
      } else if (eventIdFromUrl) {
        setCurrentEventId(eventIdFromUrl);
      } else if (roomIdFromUrl) {
        startRoomJoin(roomIdFromUrl);
        if (linkSourceFromUrl) {
          api.trackEvent(
            `referred_by_${linkSourceFromUrl}`,
            roomIdFromUrl,
            referrerIdFromUrl ?? undefined,
          );
          const url = new URL(window.location.href);
          url.searchParams.delete("src");
          url.searchParams.delete("ref");
          window.history.replaceState({}, "", url.pathname + url.search);
        }
        if (cohostInviteTokenFromUrl) {
          if (!user) {
            toast("Sign in to accept the co-host invite, then visit this link again.");
          } else if (user.isAnonymous) {
            toast("Create an account to accept the co-host invite, then visit this link again.");
          } else {
            acceptCohostInviteFromUrl(roomIdFromUrl, cohostInviteTokenFromUrl);
          }
        }
      } else if (subHeardFromUrl) {
        setCurrentSubHeard(subHeardFromUrl);
        const modInviteToken = parseModInviteTokenFromUrl();
        if (modInviteToken) {
          if (!user) {
            toast.error("Sign in to accept the moderator invite.");
          } else if (user.isAnonymous) {
            toast.error("Create an account to accept the moderator invite.");
          } else {
            acceptModInviteFromUrl(subHeardFromUrl, modInviteToken);
          }
        }
      } else if (isTermsRoute) {
        setShowTerms(true);
      } else if (isPrivacyRoute) {
        setShowPrivacy(true);
      } else if (isOrgsRoute) {
        setShowOrgsPage(true);
      } else if (isOrganizersRoute) {
        setShowOrganizersPage(true);
      } else if (isOneBillionRoute) {
        setShowOneBillion(true);
      } else if (isAiUsageRoute) {
        setShowAiUsage(true);
      } else if (isFundingRoute) {
        setShowFundingPage(true);
      } else if (newsletterMatch) {
        const edition = parseInt(newsletterMatch[1]);
        setNewsletterEdition(edition);
      } else if (window.location.pathname === "/") {
        const lastSubHeard = safelyGetStorageItem<string | null>(
          LAST_VIEWED_SUBHEARD_KEY,
          null,
        );
        if (lastSubHeard) setCurrentSubHeard(lastSubHeard);
      }
      setHasCheckedUrl(true);
    }
  }, [hasCheckedUrl, setCurrentSubHeard, user, loading]);

  useEffect(() => {
    if (
      !user &&
      hasCheckedUrl &&
      !showUnsubscribe &&
      !showAdminPanel &&
      !showDevTools &&
      !showAiUsage &&
      !showStatementApproval &&
      !newsletterEdition &&
      !isJoiningAnonymously
    ) {
      (async () => {
        setIsJoiningAnonymously(true);
        await createAnonymousUser();
        setIsJoiningAnonymously(false);
      })();
    }
  }, [
    user,
    hasCheckedUrl,
    showUnsubscribe,
    showAdminPanel,
    showDevTools,
    showAiUsage,
    showStatementApproval,
    newsletterEdition,
    isJoiningAnonymously,
    createAnonymousUser,
  ]);

  const loadRoomsAndResolveTarget = async () => {
    const rooms = await loadActiveRooms(
      currentSubHeard || undefined,
      targetRoomId || undefined,
    );
    const targetRoom = rooms.find((r) => r.id === targetRoomId);
    if (targetRoom) {
      if (targetRoom.subHeard && targetRoom.subHeard !== currentSubHeard) {
        setCurrentSubHeard(targetRoom.subHeard);
      }
    } else {
      setTargetRoomId(null);
      clearRoomFromUrl();
    }
    setIsJoiningAnonymously(false);
  };

  const isInFlyerFlow = flyerSwipe !== null || flyerLanding !== null || newFlyerScan !== null;
  const isOnEventScreen =
    attendedEventId !== null ||
    displayedEvent !== null ||
    supportViewEvent !== null ||
    approvalEvent !== null ||
    reportEventId !== null;

  useEffect(() => {
    if (!user || !hasCheckedUrl || isInFlyerFlow || isOnEventScreen) return;
    if (targetRoomId) {
      loadRoomsAndResolveTarget();
    } else {
      loadActiveRooms(currentSubHeard || undefined);
    }
  }, [user?.id, hasCheckedUrl, targetRoomId, isInFlyerFlow, isOnEventScreen]);

  useEffect(() => {
    if (user && hasCheckedUrl && pendingCommunities.length > 0) {
      if (pendingFlyerScan) {
        api.recordFlyerScan(pendingFlyerScan);
        setPendingFlyerScan(null);
      }
      Promise.all(pendingCommunities.map((community) => api.joinSubHeard(community)));
      setPendingCommunities([]);
    }
  }, [user, hasCheckedUrl, pendingCommunities, pendingFlyerScan]);

  const handleOpenShowcase = () => {
    setShowComponentShowcase(true);
    localStorage.setItem("showComponentShowcase", "true");
  };

  const handleExitShowcase = () => {
    setShowComponentShowcase(false);
    localStorage.setItem("showComponentShowcase", "false");
  };

  const handleOpenAdminPanel = () => {
    setShowAdminPanel(true);
    window.history.pushState({}, "", "/admin");
  };

  const handleExitAdminPanel = () => {
    setShowAdminPanel(false);
    window.history.pushState({}, "", "/");
  };

  const handleOpenAdminDashboard = () => {
    setShowAdminDashboard(true);
    localStorage.setItem("showAdminDashboard", "true");
    window.history.pushState({}, "", "/dashboard");
  };

  const handleExitAdminDashboard = () => {
    setShowAdminDashboard(false);
    localStorage.setItem("showAdminDashboard", "false");
    window.history.pushState({}, "", "/");
  };

  const handleOpenActivityDashboard = () => {
    setShowActivityDashboard(true);
    localStorage.setItem("showActivityDashboard", "true");
    window.history.pushState({}, "", "/activity");
  };

  const handleExitActivityDashboard = () => {
    setShowActivityDashboard(false);
    localStorage.setItem("showActivityDashboard", "false");
    window.history.pushState({}, "", "/");
  };

  const handleOpenRetentionDashboard = () => {
    setShowRetentionDashboard(true);
    localStorage.setItem("showRetentionDashboard", "true");
    window.history.pushState({}, "", "/retention");
  };

  const handleExitRetentionDashboard = () => {
    setShowRetentionDashboard(false);
    localStorage.setItem("showRetentionDashboard", "false");
    window.history.pushState({}, "", "/");
  };

  const handleOpenFeatureTracker = () => {
    setShowFeatureTracker(true);
    window.history.pushState({}, "", "/features");
  };

  const handleExitFeatureTracker = () => {
    setShowFeatureTracker(false);
    window.history.pushState({}, "", "/");
  };

  const handleOpenDevTools = () => {
    setShowDevTools(true);
    updateUrlForDevTools("clustering");
  };

  const handleExitDevTools = () => {
    setShowDevTools(false);
    updateUrlForDevTools(null);
  };

  const handleOpenActivityFeed = () => {
    setShowActivityFeed(true);
    updateUrlForActivityFeed(true);
  };
  const handleExitActivityFeed = () => {
    setShowActivityFeed(false);
    updateUrlForActivityFeed(false);
  };

  const handleExitOrgs = () => {
    setShowOrgsPage(false);
    window.history.pushState({}, "", "/");
  };

  const handleExitOrganizers = () => {
    setShowOrganizersPage(false);
    window.history.pushState({}, "", "/");
  };

  if (showAdminPanel) {
    return <AdminPanel onExit={handleExitAdminPanel} />;
  }

  if (showAdminDashboard && user) {
    return (
      <AdminDashboard
        onExit={handleExitAdminDashboard}
        currentUserId={user.id}
      />
    );
  }

  if (showActivityDashboard && user) {
    return <ActivityDashboard onExit={handleExitActivityDashboard} />;
  }

  if (showRetentionDashboard && user) {
    return (
      <RetentionDashboard onExit={handleExitRetentionDashboard} />
    );
  }

  if (showFeatureTracker) {
    return (
      <FeatureResultsTracker onExit={handleExitFeatureTracker} />
    );
  }

  if (showDevTools) {
    if (!user) {
      return null;
    }
    return <DevTools user={user} onExit={handleExitDevTools} />;
  }

  if (showActivityFeed) {
    return <AdminActivityFeed onExit={handleExitActivityFeed} />;
  }

  if (showComponentShowcase) {
    return <ComponentShowcase onExit={handleExitShowcase} />;
  }

  if (showUnsubscribe) {
    return <UnsubscribePage />;
  }

  if (showTerms) {
    return <TermsOfServicePage />;
  }

  if (showPrivacy) {
    return <PrivacyPolicyPage />;
  }

  if (showOrgsPage) {
    return <OrgsLanding onExit={handleExitOrgs} />;
  }

  if (showOrganizersPage) {
    return <OrganizersLanding onExit={handleExitOrganizers} />;
  }

  if (showOneBillion) {
    return <OneBillionPage />;
  }

  if (showFundingPage) {
    return <FundingPage />;
  }

  if (showAiUsage) {
    return <AiUsagePage />;
  }

  if (showStatementApproval) {
    return <StatementApprovalContainer />;
  }

  if (newsletterEdition) {
    return <NewsletterViewer edition={newsletterEdition} />;
  }

  if (!user || loading || isJoiningAnonymously || !hasCheckedUrl) {
    return (
      <div className="heard-page-bg heard-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-8 h-8 heard-spinner"
        />
      </div>
    );
  }

  if (displayedEvent) {
    return (
      <div className="h-dvh">
        <EventDisplayContainer eventId={displayedEvent.eventId} displayKey={displayedEvent.displayKey} />
      </div>
    );
  }

  if (supportViewEvent) {
    return (
      <EventSupportViewContainer
        eventId={supportViewEvent.eventId}
        displayKey={supportViewEvent.displayKey}
      />
    );
  }

  if (approvalEvent) {
    return (
      <EventApprovalContainer
        eventId={approvalEvent.eventId}
        displayKey={approvalEvent.displayKey}
      />
    );
  }

  if (reportEventId) {
    return <ReportPageContainer eventId={reportEventId} />;
  }

  if (attendedEventId) {
    return <EventAttendeeContainer eventId={attendedEventId} />;
  }

  if (newFlyerScan) {
    return (
      <PersonalFlyerContainer
        scan={newFlyerScan}
        onComplete={handleFlyerComplete}
      />
    );
  }

  if (flyerLanding) {
    return (
      <FlyerLandingContainer
        room={flyerLanding.room}
        community={flyerLanding.community}
        tally={flyerLanding.tally}
        vote={flyerLanding.flyerVote}
        onComplete={handleFlyerComplete}
      />
    );
  }

  if (flyerSwipe && showsEventFlyerFlow(flyerSwipe.room)) {
    return (
      <EventFlyerFlowContainer
        room={flyerSwipe.room}
        flyerStatementId={flyerSwipe.flyerStatementId}
        flyerVote={flyerSwipe.flyerVote}
        onComplete={handleFlyerComplete}
      />
    );
  }

  if (flyerSwipe) {
    return (
      <FlyerSwipeContainer
        room={flyerSwipe.room}
        flyerStatementId={flyerSwipe.flyerStatementId}
        flyerVote={flyerSwipe.flyerVote}
        onComplete={handleFlyerComplete}
      />
    );
  }

  return (
    <>
      <LobbyScreen
        user={user}
        activeRooms={activeRooms}
        roomsLoading={roomsLoading}
        error={error}
        currentSubHeard={currentSubHeard || undefined}
        roomStatements={roomStatements}
        targetRoomId={targetRoomId || undefined}
        analysisRoomId={analysisRoomId || undefined}
        targetStatementId={targetStatementId || undefined}
        eventLoading={eventLoading}
        currentEvent={currentEvent}
        onCreateRoom={handleCreateRoom}
        onJumpToRoom={handleJumpToRoom}
        onRefreshRooms={loadActiveRooms}
        onSubmitStatement={submitStatement}
        onVoteOnStatement={handleVoteOnStatement}
        onLogout={handleLogout}
        onOpenShowcase={handleOpenShowcase}
        onOpenActivityDashboard={handleOpenActivityDashboard}
        onOpenRetentionDashboard={handleOpenRetentionDashboard}
        onOpenAdminPanel={handleOpenAdminPanel}
        onOpenAdminDashboard={handleOpenAdminDashboard}
        onOpenFeatureTracker={handleOpenFeatureTracker}
        onOpenDevTools={handleOpenDevTools}
        onOpenActivityFeed={handleOpenActivityFeed}
        onSubHeardChange={handleSubHeardChange}
        onOpenEvent={handleOpenEvent}
        onRefreshEvent={handleRefreshEvent}
        onExitEvent={handleExitEvent}
      />
      {qrScanResult && (
        <QRScanResultDialog
          {...qrScanResult}
          isOpen={true}
          onComplete={handleFlyerComplete}
        />
      )}
    </>
  );
}

export default Sentry.withErrorBoundary(function App() {
  return (
    <DebateSessionProvider>
      <LanguageProvider>
        <VoteResultSnackbarProvider>
          <AppContent />
        </VoteResultSnackbarProvider>
      </LanguageProvider>
    </DebateSessionProvider>
  );
}, {
  fallback: (
    <div className="heard-page-bg heard-center">
      <div>Something went wrong. Please refresh the page.</div>
    </div>
  ),
});