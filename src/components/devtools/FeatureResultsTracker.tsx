import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import {
  X,
  SquarePen,
  TrendingUp,
  Smartphone,
  Bell,
  UserPlus,
  UserCheck,
  Tag,
  Flag,
  FileCheck,
  FileText,
  LucideIcon,
  Globe,
  Fingerprint,
  Monitor,
  Shield,
  Bot,
  Rabbit,
  ScanLine,
  Vote,
  Eye,
  Heart,
  ArrowRight,
  Cpu,
  Newspaper,
  HeartHandshake,
  MessageCircleQuestion,
  Megaphone,
  Compass,
  Download,
  PieChart,
  RefreshCw,
  Flame,
  Sparkles,
  Mail,
  Network,
  MessageSquare,
  Ticket,
  ThumbsUp,
  Timer,
} from "lucide-react";
import { api } from "../../utils/api";
import type { FeatureResults } from "../../types";
import { AvatarAnimalChart } from "./feature-tracker/AvatarAnimalChart";
import { CertifyCardConversionChart } from "./feature-tracker/CertifyCardConversionChart";
import { ClusterRecomputesChart } from "./feature-tracker/ClusterRecomputesChart";
import { FlyerSwipeFunnelChart } from "./feature-tracker/FlyerSwipeFunnelChart";
import { SwipeSixFunnelChart } from "./feature-tracker/SwipeSixFunnelChart";
import { FlyerLandingFunnelChart } from "./feature-tracker/FlyerLandingFunnelChart";
import { CreateRoomFunnelChart } from "./feature-tracker/CreateRoomFunnelChart";
import { DailyCountsChart } from "./feature-tracker/DailyCountsChart";
import { EventReportOpensList } from "./feature-tracker/EventReportOpensList";
import { FlyerScreenFunnelChart } from "./feature-tracker/FlyerScreenFunnelChart";
import { RealUsersChart } from "./feature-tracker/RealUsersChart";
import { OneBillionResults } from "./feature-tracker/OneBillionResults";
import { FundingResults } from "./feature-tracker/FundingResults";
import { OrganizersResults } from "./feature-tracker/OrganizersResults";

interface FeatureResultsTrackerProps {
  onExit: () => void;
}

interface FeatureCardData {
  icon: LucideIcon;
  iconColor: string;
  bgColor: string;
  title: string;
  description: string;
  getValue: (stats: FeatureResults) => number;
  valueSuffix?: string;
  getDate: (stats: FeatureResults) => number;
  renderExtra?: (stats: FeatureResults) => ReactNode;
}

const tapSharePercent = ({ taps, swipes }: FeatureResults["voteMethods"]): number =>
  taps + swipes > 0 ? Math.round((taps / (taps + swipes)) * 1000) / 10 : 0;

const formatRatePercent = (actedCount: number, shownCount: number): string =>
  shownCount > 0 ? `${Math.round((actedCount / shownCount) * 1000) / 10}%` : "0%";

export function FeatureResultsTracker({ onExit }: FeatureResultsTrackerProps) {
  const [stats, setStats] = useState<FeatureResults | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await api.getFeatureStats();
      if (response.success && response.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Error fetching feature stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", { 
      year: "numeric", 
      month: "short", 
      day: "numeric" 
    });
  };

  let featureCards: FeatureCardData[] = [
    {
      icon: ScanLine,
      iconColor: "text-yellow-600",
      bgColor: "bg-yellow-100",
      title: "Flyer Scans",
      description: "Total scans recorded from flyer landing pages",
      getValue: (s) => s.flyerScans,
      getDate: (s) => s.flyerScansSince,
    },
    {
      icon: Bell,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Phone Submissions",
      description: "Phone numbers submitted via the sign up card (including unverified)",
      getValue: (s) => s.phoneSubmissions,
      getDate: (s) => s.phoneSubmissionsSince,
    },
    {
      icon: Bot,
      iconColor: "text-amber-600",
      bgColor: "bg-amber-100",
      title: "WebDriver Detected",
      description: "Users with WebDriver detected (potential bots/automation)",
      getValue: (s) => s.webDriverUsers,
      getDate: (s) => s.webDriverUsersSince,
    },
    {
      icon: Globe,
      iconColor: "text-teal-600",
      bgColor: "bg-teal-100",
      title: "Unique IP Addresses",
      description: "Distinct IP addresses from all users",
      getValue: (s) => s.uniqueIpAddresses,
      getDate: (s) => s.uniqueIpAddressesSince,
    },
    {
      icon: Fingerprint,
      iconColor: "text-pink-600",
      bgColor: "bg-pink-100",
      title: "Unique Fingerprints",
      description: "Distinct browser fingerprints captured",
      getValue: (s) => s.uniqueFingerprints,
      getDate: (s) => s.uniqueFingerprintsSince,
    },
    {
      icon: Monitor,
      iconColor: "text-cyan-600",
      bgColor: "bg-cyan-100",
      title: "Unique User Agents",
      description: "Distinct browser/device user agents",
      getValue: (s) => s.uniqueUserAgents,
      getDate: (s) => s.uniqueUserAgentsSince,
    },
    {
      icon: FileCheck,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "TOS Agreements",
      description: "Users who have agreed to the Terms of Service",
      getValue: (s) => s.tosAgreedUsers,
      getDate: (s) => s.tosAgreedSince,
    },
    {
      icon: Shield,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Privacy Policy Agreements",
      description: "Users who have agreed to the Privacy Policy",
      getValue: (s) => s.privacyPolicyAgreedUsers,
      getDate: (s) => s.privacyPolicyAgreedSince,
    },
    {
      icon: Tag,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Flyer Email Submissions",
      description: "Emails collected from QR code flyer voting flows",
      getValue: (s) => s.flyerEmails,
      getDate: (s) => s.flyerEmailsSince,
    },
    {
      icon: Flag,
      iconColor: "text-red-600",
      bgColor: "bg-red-100",
      title: "User Reports",
      description: "Total number of user reports",
      getValue: (s) => s.userReports,
      getDate: (s) => s.userReportsSince,
    },
    {
      icon: Smartphone,
      iconColor: "text-green-600",
      bgColor: "bg-green-100",
      title: "Phone Verified Users",
      description: "Non-anonymous users who have verified their phone number",
      getValue: (s) => s.phoneVerifiedUsers,
      getDate: (s) => s.phoneVerifiedSince,
    },
    {
      icon: Tag,
      iconColor: "text-purple-600",
      bgColor: "bg-purple-100",
      title: "Users from Flyers",
      description: "Users who signed up via a QR code flyer",
      getValue: (s) => s.flyerUsers,
      getDate: (s) => s.flyerUsersSince,
    },
    {
      icon: Rabbit,
      iconColor: "text-lime-600",
      bgColor: "bg-lime-100",
      title: "Avatar Animal Chosen",
      description: "Users who have selected an avatar animal",
      getValue: (s) => s.avatarAnimalUsers,
      getDate: (s) => s.avatarAnimalUsersSince,
      renderExtra: (s) => <AvatarAnimalChart {...s.avatarAnimalData} />
    },
    {
      icon: ArrowRight,
      iconColor: "text-fuchsia-600",
      bgColor: "bg-fuchsia-100",
      title: "Flyer Results Button Clicks",
      description: "Unique users who clicked \"Vote and respond inside\" on the flyer results dialog",
      getValue: (s) => s.flyerResultsClicked,
      getDate: (s) => s.flyerResultsClickedSince,
    },
    {
      icon: Bell,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Certify Card Shown",
      description: "Anonymous users who have seen the email verification card",
      getValue: (s) => s.certifyCardShown,
      getDate: (s) => s.certifyCardShownSince,
      renderExtra: (s) => <CertifyCardConversionChart monthly={s.certifyCardMonthly} />,
    },
    {
      icon: Bot,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Verify Human Click Rate",
      description: "% of anonymous users who saw the \"Verify you're human\" button (on in-progress results) who clicked it",
      getValue: (s) =>
        s.verifyHumanShown > 0
          ? Math.round((s.verifyHumanClicked / s.verifyHumanShown) * 1000) / 10
          : 0,
      valueSuffix: "%",
      getDate: (s) => s.verifyHumanShownSince,
    },
    {
      icon: Eye,
      iconColor: "text-sky-600",
      bgColor: "bg-sky-100",
      title: "Room Views",
      description: "Total (user, room) pairs in the room_views table — one row per user-room they've scrolled to in the lobby",
      getValue: (s) => s.roomViews,
      getDate: (s) => s.roomViewsSince,
    },
    {
      icon: Heart,
      iconColor: "text-rose-600",
      bgColor: "bg-rose-100",
      title: "Room Follows",
      description: "Total (user, room) pairs in the room_follows table — set when a user hosts, votes, submits a statement, or joins",
      getValue: (s) => s.roomFollows,
      getDate: (s) => s.roomFollowsSince,
    },
    {
      icon: Vote,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "/1billion Page",
      description: "Loads and clicks on the 1 Billion for Trust voting page",
      getValue: (s) => s.oneBillionEvents.pageLoad,
      getDate: () => new Date("2026-05-15").getTime(),
      renderExtra: (s) => <OneBillionResults {...s.oneBillionEvents} />,
    },
    {
      icon: Cpu,
      iconColor: "text-slate-600",
      bgColor: "bg-slate-100",
      title: "LLM API Calls",
      description: "Total rows in the llm_api_calls table",
      getValue: (s) => s.llmApiCalls,
      getDate: (s) => s.llmApiCallsSince,
    },
    {
      icon: Newspaper,
      iconColor: "text-green-700",
      bgColor: "bg-green-100",
      title: "GGWash Importer",
      description: "Rooms published from Greater Greater Washington articles",
      getValue: (s) => s.ggwashPublished,
      getDate: (s) => s.ggwashSince,
      renderExtra: (s) => (
        <div className="flex gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Published</p>
            <p className="text-2xl font-bold text-green-700">{s.ggwashPublished}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Rejected</p>
            <p className="text-2xl font-bold text-red-500">{s.ggwashRejected}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Pending</p>
            <p className="text-2xl font-bold text-slate-500">{s.ggwashPending}</p>
          </div>
        </div>
      ),
    },
    {
      icon: UserPlus,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Co-host Invites Accepted",
      description: "Times a co-host invite link was used to accept a co-host role",
      getValue: (s) => s.cohostInviteAccepted,
      getDate: (s) => s.cohostInviteAcceptedSince,
    },
    {
      icon: HeartHandshake,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "/fund Page",
      description: "Funnel of events on the funding/donation page",
      getValue: (s) => s.fundingEvents.pageView,
      getDate: (s) => s.fundingEventsSince,
      renderExtra: (s) => <FundingResults {...s.fundingEvents} />,
    },
    {
      icon: UserPlus,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Mod Invites Accepted",
      description: "Users who accepted a moderator invite to a community",
      getValue: (s) => s.modInvitesAccepted,
      getDate: (s) => s.modInvitesAcceptedSince,
    },
    {
      icon: PieChart,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "Room Analytics Opened",
      description: "Times a host or developer opened the Room Analytics modal from a room's menu",
      getValue: (s) => s.roomAnalyticsOpened,
      getDate: (s) => s.roomAnalyticsOpenedSince,
    },
    {
      icon: MessageCircleQuestion,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-100",
      title: "Ask the Data Questions",
      description: "Questions asked and answered via the Ask the Data feature",
      getValue: (s) => s.askTheDataQuestions,
      getDate: (s) => s.askTheDataQuestionsSince,
    },
    {
      icon: Megaphone,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "/organizers Page",
      description: "Funnel of events on the organizer/civic-group pilot pitch page",
      getValue: (s) => s.organizersEvents.pageView,
      getDate: (s) => s.organizersEventsSince,
      renderExtra: (s) => <OrganizersResults {...s.organizersEvents} />,
    },
    {
      icon: Compass,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Community Teaser Events",
      description: "Taps and browse-all clicks on the in-feed community discovery teaser",
      getValue: (s) => s.communityTeaserEvents,
      getDate: (s) => s.communityTeaserEventsSince,
    },
    {
      icon: Bell,
      iconColor: "text-amber-600",
      bgColor: "bg-amber-100",
      title: "Subscribe to Updates Clicks",
      description: "Clicks on the \"Subscribe to the Heard Weekly Newsletter\" link shown to unsubbed users in the side panel",
      getValue: (s) => s.subscribeUpdatesClicked,
      getDate: (s) => s.subscribeUpdatesClickedSince,
    },
    {
      icon: RefreshCw,
      iconColor: "text-teal-600",
      bgColor: "bg-teal-100",
      title: "Vote Swing",
      description: "Shown when a user's own vote breaks a tie and decides a statement's majority (full-screen overlay until 10/29, gold snackbar after)",
      getValue: (s) => s.voteSwingSeen,
      getDate: (s) => s.voteSwingSeenSince,
      renderExtra: (s) => (
        <div>
          <p className="text-xs text-muted-foreground">Shared</p>
          <p className="text-2xl font-bold text-teal-600">{s.voteSwingShareClicked}</p>
        </div>
      ),
    },
    {
      icon: Flame,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Top Bar New Post Button Taps",
      description: "Taps on the topbar button that starts a new post",
      getValue: (s) => s.newPostButtonTapped,
      getDate: (s) => s.newPostButtonTappedSince,
    },
    {
      icon: RefreshCw,
      iconColor: "text-blue-600",
      bgColor: "bg-blue-100",
      title: "Expired Sessions Recovered",
      description: "Times a returning user's stale/expired session was detected and silently replaced with a fresh anonymous one",
      getValue: (s) => s.sessionExpiredRecovered,
      getDate: (s) => s.sessionExpiredRecoveredSince,
    },
    {
      icon: Shield,
      iconColor: "text-red-600",
      bgColor: "bg-red-100",
      title: "Session Expiry Bypassed",
      description: "Non-developer sessions revived after going 30+ days unused, since expiry is only enforced for developers (once per session)",
      getValue: (s) => s.sessionExpiryBypassed,
      getDate: (s) => s.sessionExpiryBypassedSince,
      renderExtra: (s) => (
        <div>
          <p className="text-xs text-muted-foreground">Unique users</p>
          <p className="text-2xl font-bold text-red-600">{s.sessionExpiryBypassedUsers}</p>
        </div>
      ),
    },
    {
      icon: Shield,
      iconColor: "text-amber-600",
      bgColor: "bg-amber-100",
      title: "Statement Rate Limit Hits",
      description: "Statements refused for coming under 5 seconds after the user's last statement",
      getValue: (s) => s.rateLimitedStatements,
      getDate: (s) => s.rateLimitHitsSince,
    },
    {
      icon: Sparkles,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Rant Lists Used As Written",
      description: "Rants pasted as a title plus a list of statements, kept word for word instead of rephrased",
      getValue: (s) => s.rantListsUsedAsWritten,
      getDate: (s) => s.rantListsUsedAsWrittenSince,
    },
    {
      icon: Sparkles,
      iconColor: "text-fuchsia-600",
      bgColor: "bg-fuchsia-100",
      title: "Response Votes Notification Emails",
      description: "Emails sent to statement authors once their response crosses 3 opinionated votes, throttled to 1 per 24h",
      getValue: (s) => s.responseVotesNotifEmailsSent,
      getDate: (s) => s.responseVotesNotifEmailsSentSince,
      renderExtra: (s) => (
        <div className="flex gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Button Clicks</p>
            <p className="text-2xl font-bold text-fuchsia-600">{s.responseVotesNotifButtonClicks}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Returned within a week</p>
            <p className="text-2xl font-bold text-fuchsia-600">{s.responseVotesNotifReturnedWithinWeek}</p>
          </div>
        </div>
      ),
    },
    {
      icon: Network,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "Cluster Recomputes (last 7 days)",
      description: "How often opinion clusters are recalculated, and the % of clusters that kept their identity across a recompute",
      getValue: (s) => s.clusterRecomputesLast7Days,
      getDate: (s) => s.clusterRecomputesSince,
      renderExtra: (s) => (
        <div className="space-y-3">
          <div>
            <p className="text-xs text-muted-foreground">Clusters that kept their identity</p>
            <p className="text-2xl font-bold text-indigo-600">
              {s.clusterIdentityKeptPercent === null ? "—" : `${s.clusterIdentityKeptPercent}%`}
            </p>
          </div>
          <ClusterRecomputesChart weekly={s.clusterRecomputesWeekly} />
        </div>
      ),
    },
    {
      icon: Tag,
      iconColor: "text-indigo-600",
      bgColor: "bg-indigo-100",
      title: "Cluster Naming Tokens",
      description: "Total LLM tokens spent generating cluster names, including drift checks and manual re-runs",
      getValue: (s) => s.clusterNamingTokens,
      getDate: (s) => s.clusterNamingTokensSince,
    },
    {
      icon: Mail,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Anon Response Tripwire",
      description: "Signup modal shown after a user without an email posts a statement, inviting them to add an email to see who agrees",
      getValue: (s) => s.anonResponseTripwireShown,
      getDate: (s) => s.anonResponseTripwireSince,
      renderExtra: (s) => (
        <div>
          <p className="text-xs text-muted-foreground">Emails submitted</p>
          <p className="text-2xl font-bold text-emerald-600">{s.anonResponseTripwireEmailSubmitted}</p>
        </div>
      ),
    },
    {
      icon: ScanLine,
      iconColor: "text-yellow-600",
      bgColor: "bg-yellow-100",
      title: "Flyer Swipe Flow Funnel",
      description: "Unique users who opened the flyer swipe flow, how many cards they swiped, and whether they tapped \"Save my spot\" or exited from the results",
      getValue: (s) => s.flyerSwipeFunnel.opened,
      getDate: (s) => s.flyerSwipeFunnelSince,
      renderExtra: (s) => <FlyerSwipeFunnelChart {...s.flyerSwipeFunnel} />,
    },
    {
      icon: Flame,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Swipe Six Funnel",
      description: "Unique users who saw the Swipe Six banner, started, reached each swipe, finished all six, and tapped \"All done for now\", plus completions per day for the last 14 days (developer-only for now)",
      getValue: (s) => s.swipeSixFunnel.completed,
      getDate: (s) => s.swipeSixFunnelSince,
      renderExtra: (s) => <SwipeSixFunnelChart funnel={s.swipeSixFunnel} daily={s.swipeSixDailyCompletions} />,
    },
    {
      icon: UserCheck,
      iconColor: "text-emerald-600",
      bgColor: "bg-emerald-100",
      title: "Real Users Today",
      description: "People active today who physically interacted or came from a flyer. The chart shows the last 7 days (Eastern time), with everyone else as suspected bots",
      getValue: (s) => s.dailyUserCounts.at(-1)?.realUsers ?? 0,
      getDate: (s) => s.dailyUserCountsSince,
      renderExtra: (s) => <RealUsersChart dailyUserCounts={s.dailyUserCounts} />,
    },
    {
      icon: ThumbsUp,
      iconColor: "text-pink-600",
      bgColor: "bg-pink-100",
      title: "Post Likes",
      description: "Likes on posts by real users, not counting developers. The chart shows the last 7 days (Eastern time). Unliking removes the like from its day",
      getValue: (s) => s.postLikes.count,
      getDate: (s) => s.postLikesSince,
      renderExtra: (s) => <DailyCountsChart countLabel="Likes" dailyCounts={s.postLikes.dailyCounts} />,
    },
    {
      icon: SquarePen,
      iconColor: "text-emerald-700",
      bgColor: "bg-emerald-100",
      title: "Streamlined Creation Funnel",
      description: "Unique users who opened the new create flow, reached the Review step, created a post, and copied or shared its link (behind the STREAMLINED_CREATION flag)",
      getValue: (s) => s.createRoomFunnel.created,
      getDate: (s) => s.createRoomFunnelSince,
      renderExtra: (s) => <CreateRoomFunnelChart {...s.createRoomFunnel} />,
    },
    {
      icon: FileText,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Event Reports",
      description: [
        "Times an event report was opened, not counting developers,",
        "in total and per event",
      ].join(" "),
      getValue: (s) => s.eventReportOpens.openCount,
      getDate: (s) => s.eventReportOpensSince,
      renderExtra: (s) => (
        <EventReportOpensList
          openCountsByEvent={s.eventReportOpens.openCountsByEvent}
        />
      ),
    },
    {
      icon: Download,
      iconColor: "text-violet-600",
      bgColor: "bg-violet-100",
      title: "Event Report Downloads",
      description:
        "Times an event's results were downloaded as a spreadsheet, not counting developers",
      getValue: (s) => s.eventReportDownloads,
      getDate: (s) => s.eventReportDownloadsSince,
    },
    {
      icon: MessageSquare,
      iconColor: "text-amber-700",
      bgColor: "bg-amber-100",
      title: "Feedback Cards",
      description: "Unique users shown a feedback card at the end of a deck, how many voted, wrote a Tell us more note, opted into a founder chat, and signed up from the email ask (behind the FEEDBACK_CARDS flag)",
      getValue: (s) => s.feedbackCards.shown,
      getDate: (s) => s.feedbackCardsSince,
      renderExtra: (s) => (
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Voted</p>
            <p className="text-2xl font-bold text-amber-700">{s.feedbackCards.voted}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Wrote a note</p>
            <p className="text-2xl font-bold text-amber-700">{s.feedbackCards.wroteNote}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Founder opt-ins</p>
            <p className="text-2xl font-bold text-amber-700">{s.feedbackCards.founderOptIns}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Email signups</p>
            <p className="text-2xl font-bold text-amber-700">{s.feedbackCards.emailSignups}</p>
          </div>
        </div>
      ),
    },
    {
      icon: Ticket,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Georgetown Event Invite",
      description: "Unique users shown the Georgetown event invite card in a deck (feed or flyer), and how many tapped Go to event or Keep voting",
      getValue: (s) => s.eventInvite.shown,
      getDate: (s) => s.eventInviteSince,
      renderExtra: (s) => (
        <div className="flex flex-wrap gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Go to event</p>
            <p className="text-2xl font-bold text-orange-600">
              {s.eventInvite.tappedGoToEvent} ({formatRatePercent(s.eventInvite.tappedGoToEvent, s.eventInvite.shown)})
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Keep voting</p>
            <p className="text-2xl font-bold text-orange-600">
              {s.eventInvite.tappedKeepVoting} ({formatRatePercent(s.eventInvite.tappedKeepVoting, s.eventInvite.shown)})
            </p>
          </div>
        </div>
      ),
    },
    {
      icon: Vote,
      iconColor: "text-sky-600",
      bgColor: "bg-sky-100",
      title: "Vote Buttons: Tap vs Swipe",
      description: "Share of statement and feedback card votes made by tapping a vote button instead of swiping. Success is 30%+ of votes tapped",
      getValue: (s) => tapSharePercent(s.voteMethods),
      valueSuffix: "%",
      getDate: (s) => s.voteMethodsSince,
      renderExtra: (s) => (
        <div className="flex gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Taps</p>
            <p className="text-2xl font-bold text-sky-600">{s.voteMethods.taps}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Swipes</p>
            <p className="text-2xl font-bold text-sky-600">{s.voteMethods.swipes}</p>
          </div>
        </div>
      ),
    },
    {
      icon: ScanLine,
      iconColor: "text-green-600",
      bgColor: "bg-green-100",
      title: "Flyer Results Funnel",
      description: "Unique users who saw the flyer results screen, submitted their email, and tapped \"Take a look around\"",
      getValue: (s) => s.flyerLandingFunnel.opened,
      getDate: (s) => s.flyerLandingFunnelSince,
      renderExtra: (s) => <FlyerLandingFunnelChart {...s.flyerLandingFunnel} />,
    },
    {
      icon: Mail,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Flyer Screen Funnel",
      description: "Unique users who saw the Waymo flyer screen, added their email, came back through a flyer email (welcome or 7pm results), and came back on 2+ days after adding their email by any route",
      getValue: (s) => s.flyerScreenFunnel.opened,
      getDate: (s) => s.flyerScreenFunnelSince,
      renderExtra: (s) => <FlyerScreenFunnelChart {...s.flyerScreenFunnel} />,
    },
    {
      icon: Mail,
      iconColor: "text-red-600",
      bgColor: "bg-red-100",
      title: "Personal Flyer Screen Funnel",
      description: "Same funnel as the Flyer Screen Funnel, for the redesigned flyer screen written in Alex's voice that sends the results email right away. Compare email capture with the old screen.",
      getValue: (s) => s.personalFlyerScreenFunnel.opened,
      getDate: (s) => s.personalFlyerScreenFunnelSince,
      renderExtra: (s) => <FlyerScreenFunnelChart {...s.personalFlyerScreenFunnel} />,
    },
    {
      icon: Timer,
      iconColor: "text-red-600",
      bgColor: "bg-red-100",
      title: "Personal Flyer Screen Load Time",
      description: "Median time from opening the flyer link to the personal flyer screen showing. Tracks the quick flyer vote route.",
      getValue: (s) => s.personalFlyerScreenLoadTimes.medianMs,
      valueSuffix: " ms",
      getDate: (s) => s.personalFlyerScreenLoadTimesSince,
      renderExtra: (s) => (
        <div className="flex gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Slowest 10% from</p>
            <p className="text-2xl font-bold text-red-500">{s.personalFlyerScreenLoadTimes.slowestTenthStartsAtMs} ms</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Loads</p>
            <p className="text-2xl font-bold text-slate-500">{s.personalFlyerScreenLoadTimes.loadCount}</p>
          </div>
        </div>
      ),
    },
    {
      icon: Mail,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Flyer Welcome Emails Sent",
      description: "Welcome emails sent to Waymo flyer voters when they added their email",
      getValue: (s) => s.flyerWelcomeEmailsSent,
      getDate: (s) => s.flyerEmailsSentSince,
    },
    {
      icon: Mail,
      iconColor: "text-orange-600",
      bgColor: "bg-orange-100",
      title: "Flyer Results Emails Sent",
      description: "7pm results emails sent to Waymo flyer voters",
      getValue: (s) => s.flyerResultsEmailsSent,
      getDate: (s) => s.flyerEmailsSentSince,
    },
  ]

  featureCards.sort((a, b) =>
    stats ? b.getDate(stats) - a.getDate(stats) : 0,
  );

  if (loading) {
    return (
      <div className="heard-page-bg heard-center p-4">
        <Card className="w-full max-w-md p-8">
          <p className="text-center">Loading feature stats...</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="heard-page-bg p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="heard-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-8 h-8 text-purple-600" />
            <h1 className="text-3xl">Feature Results Tracker</h1>
          </div>
          <Button
            variant="outline"
            onClick={onExit}
          >
            <X className="w-4 h-4 mr-2" />
            Exit
          </Button>
        </div>

        <div className="space-y-4">
          {featureCards.map((card) => (
            <Card className="p-6" key={card.title}>
              <div className="flex items-center gap-4">
                <div className={`p-3 ${card.bgColor} rounded-lg`}>
                  <card.icon className={`w-8 h-8 ${card.iconColor}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-muted-foreground mb-1">{card.title}</p>
                  <p className="text-3xl font-bold">
                    {stats ? card.getValue(stats) : 0}
                    {card.valueSuffix}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {card.description}
                  </p>
                  {stats && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Feature released on {formatDate(card.getDate(stats))}
                    </p>
                  )}
                </div>
                {stats && card.renderExtra && (
                  <div className="shrink-0 max-h-56 overflow-y-auto">
                    {card.renderExtra(stats)}
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}