import { ArrowLeft, Code2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { ResultsCardsStory } from "../stories/ResultsCards.story";
import { CreateRoomSheetStory } from "../stories/CreateRoomSheet.story";
import { CreateRoomCardStory } from "../stories/CreateRoomCard.story";
import { VotesDrawerStory } from "../stories/VotesDrawer.story";
import { DebateScrollerStory } from "../stories/DebateScroller.story";
import { DebateAnalysisReportStory } from "../stories/DebateAnalysisReport.story";
import { DebateAnalysisReportDemoStory } from "../stories/DebateAnalysisReportDemo.story";
import { AskTheDataStory } from "../stories/AskTheData.story";
import { UnsubscribePageStory } from "../stories/UnsubscribePage.story";
import { SwipeableStatementStackStory } from "../stories/SwipeableStatementStack.story";
import { SwipeInstructionsStory } from "../stories/SwipeInstructions.story";
import { MusicLeagueCardStackStory } from "../stories/YouTubeCardStack";
import { TimeLeftBadgeStory } from "../stories/TimeLeftBadge.story";
import { QRScanResultDialogStory } from "../stories/QRScanResultDialog.story";
import { FlyerSwipeScreenStory } from "../stories/FlyerSwipeScreen.story";
import { SwipeSixStory } from "../stories/SwipeSix.story";
import { FlyerSignUpStory } from "../stories/FlyerSignUp.story";
import { FlyerLandingStory } from "../stories/FlyerLanding.story";
import { FlyerScanStory } from "../stories/FlyerScan.story";
import { PersonalFlyerScanStory } from "../stories/PersonalFlyerScan.story";
import { FlyerVoteFailureToastStory } from "../stories/FlyerVoteFailureToast.story";
import { SignUpCardStory } from "../stories/SignUpCard.story";
import { YouTubeCardStory } from "../stories/YouTubeCard.story";
import { IntroModalStory } from "../stories/IntroModal.story";
import { DemographicsCardStory } from "../stories/DemographicsCard.story";
import { FeedbackCardStory } from "../stories/FeedbackCard.story";
import { FeedbackNoteSheetStory } from "../stories/FeedbackNoteSheet.story";
import { EmailAskSheetStory } from "../stories/EmailAskSheet.story";
import { AnonAccountSetupModalStory } from "../stories/AnonAccountSetupModal.story";
import { CommentingModalStory } from "../stories/CommentingModal.story";
import { EditAnswersModalStory } from "../stories/EditAnswersModal.story";
import { DataPrivacyModalStory } from "../stories/DataPrivacyModal.story";
import { CustomDemographicQuestionStory } from "../stories/CustomDemographicQuestion.story";
import { AdvancedFeaturesStory } from "../stories/AdvancedFeatures.story";
import { AdvancedSettingsStory } from "../stories/AdvancedSettings.story";
import { StatementApprovalScreenStory } from "../stories/StatementApprovalScreen.story";
import SidePanelMenuStory from "../stories/SidePanelMenu.story";
import RoomAlertsListStory from "../stories/RoomAlertsList.story";
import { CommunityAdminDialogStory } from "../stories/CommunityAdminDialog.story";
import { CreateCommunityDialogStory } from "../stories/CreateCommunityDialog.story";
import { EventListStory } from "../stories/EventList.story";
import { FeedbackSheetStory } from "../stories/FeedbackSheet.story";
import { CommunityExplorerDialogStory } from "../stories/CommunityExplorerDialog.story";
import { OrgsLandingStory } from "../stories/OrgsLanding.story";
import { DebateSessionProvider } from "../hooks/useDebateSession";
import { VoteResultSnackbarProvider } from "../contexts/VoteResultSnackbarContext";
import { safelyGetStorageItem, safelySetStorageItem } from "../utils/localStorage";
import { Story as QRGeneratorPageStory } from "../stories/QRGenerationPage.story";
import { WriteRantStepStory } from "../stories/WriteRantStep.story";
import { CreatePostFlowStory } from "../stories/CreatePostFlow.story";
import { HotTakesListStory } from "../stories/HotTakesList.story";
import { Story } from "../stories/EventPage.story";
import { CreateEventSheetStory } from "../stories/CreateEventSheet.story";
import { HideAndMergeModalStory } from "../stories/HideAndMergeModal.story";
import { VoteMatrixStory } from "../stories/VoteMatrix.story";
import { StatementVotesTableStory } from "../stories/StatementVotesTable.story";
import { BridgeStatementsSectionStory } from "../stories/BridgeStatementsSection.story";
import { StatementSpectrumStory } from "../stories/StatementSpectrum.story";
import { UserTimelineChartStory } from "../stories/UserTimelineChart.story";
import { LikeButtonStory } from "../stories/LikeButton.story";
import { PostHeaderStory } from "../stories/PostHeader.story";
import { DailyCountsChartStory } from "../stories/DailyCountsChart.story";
import { RealUsersChartStory } from "../stories/RealUsersChart.story";
import { RoomCardStory } from "../stories/RoomCard.story";
import { FundingPageStory } from "../stories/FundingPage.story";
import { FundingTeaserStory } from "../stories/FundingTeaser.story";
import { EmailMonitoringTabStory } from "../stories/EmailMonitoringTab.story";
import { EventTimelineTabStory } from "../stories/EventTimelineTab.story";
import { FeedbackCardsTabStory } from "../stories/FeedbackCardsTab.story";
import { NewsletterBuilderStory } from "../stories/NewsletterBuilder.story";
import { NewsletterSectionEditorStory } from "../stories/NewsletterSectionEditor.story";
import { FlyerSensorsStory } from "../stories/FlyerSensors.story";
import { DisplayModeScreenStory } from "../stories/DisplayModeScreen.story";
import { RoomAnalyticsModalStory } from "../stories/RoomAnalyticsModal.story";
import { VoteResultSnackbarStory } from "../stories/VoteResultSnackbar.story";
import { VoteRevealCrowdStory } from "../stories/VoteRevealCrowd.story";
import { VoteStampStory } from "../stories/VoteStamp.story";
import { EventInviteCardStory } from "../stories/EventInviteCard.story";
import { EventFlyerFlowStory } from "../stories/EventFlyerFlow.story";
import { IdleAnimalPeekStory } from "../stories/IdleAnimalPeek.story";
import { StreamOverlayStory } from "../stories/StreamOverlay.story";
import { AnonResponseTripwireStory } from "../stories/AnonResponseTripwire.story";
import { ClusterMinimapStory } from "../stories/ClusterMinimap.story";
import { EventSetupPanelStory } from "../stories/EventSetupPanel.story";
import { EventAttendeeStory } from "../stories/EventAttendee.story";
import { EventOnboardingStory } from "../stories/EventOnboarding.story";
import { EventQuestionsDrawerStory } from "../stories/EventQuestionsDrawer.story";
import { OnboardingQuestionsPanelStory } from "../stories/OnboardingQuestionsPanel.story";
import { EventDisplayStory } from "../stories/EventDisplay.story";
import { EventSupportViewStory } from "../stories/EventSupportView.story";
import { EventApprovalStory } from "../stories/EventApproval.story";
import { EventReportStory } from "../stories/EventReport.story";
import { AudienceSwitchStory } from "../stories/AudienceSwitch.story";
import { DemographicsModalStory } from "../stories/DemographicsModal.story";
import { DownloadButtonStory } from "../stories/DownloadButton.story";
import { StatementPostCardStory } from "../stories/StatementPostCard.story";
import { PickerPostCardStory } from "../stories/PickerPostCard.story";
import { RankerPostCardStory } from "../stories/RankerPostCard.story";
import { SliderPostCardStory } from "../stories/SliderPostCard.story";
import { MakerSheetStory } from "../stories/MakerSheet.story";
import { AddCardsStepStory } from "../stories/AddCardsStep.story";
import { DeckMakerStory } from "../stories/DeckMaker.story";
import { CoverPickerSheetStory } from "../stories/CoverPickerSheet.story";
import { DeckScreenStory } from "../stories/DeckScreen.story";
import { DisplayStageStory } from "../stories/DisplayStage.story";
import { ProfilePicStory } from "../stories/ProfilePic.story";

interface ComponentShowcaseProps {
  onExit: () => void;
}

export function ComponentShowcase({ onExit }: ComponentShowcaseProps) {
  // Load active tab from localStorage
  const getInitialTab = () =>
    safelyGetStorageItem<string>("showcaseActiveTab", "results");

  const handleTabChange = (value: string) => {
    try {
      safelySetStorageItem("showcaseActiveTab", value);
    } catch {
      // Ignore localStorage errors
    }
  };

  return (
    <VoteResultSnackbarProvider>
      <DebateSessionProvider showcase={true}>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
          <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="heard-between mb-8">
              <div className="flex items-center gap-3">
                <Button
                  onClick={onExit}
                  variant="ghost"
                  size="sm"
                  className="gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Exit Showcase
                </Button>
                <div>
                  <h1 className="text-slate-900 flex items-center gap-2">
                    <Code2 className="w-6 h-6" />
                    Component Showcase
                  </h1>
                  <p className="text-sm text-slate-600">
                    Interactive component testing with mock data
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-300">
                Development Mode
              </Badge>
            </div>

            {/* Component Tabs */}
            <Tabs 
              defaultValue={getInitialTab()} 
              className="w-full"
              onValueChange={handleTabChange}
            >
              <TabsList className="mb-6">
                <TabsTrigger value="results">Results</TabsTrigger>
                <TabsTrigger value="results-cards">Results Cards</TabsTrigger>
                <TabsTrigger value="create-room">Create Room</TabsTrigger>
                <TabsTrigger value="votes-drawer">Votes Drawer</TabsTrigger>
                <TabsTrigger value="debate-scroller">Debate Scroller</TabsTrigger>
                <TabsTrigger value="debate-analysis-report">Debate Analysis Report</TabsTrigger>
                <TabsTrigger value="debate-analysis-report-demo">Debate Analysis Report (Demo)</TabsTrigger>
                <TabsTrigger value="ask-the-data">Ask the Data</TabsTrigger>
                <TabsTrigger value="unsubscribe-page">Unsubscribe Page</TabsTrigger>
                <TabsTrigger value="swipeable-statement-stack">Swipeable Statement Stack</TabsTrigger>
                <TabsTrigger value="swipe-instructions">Swipe Instructions</TabsTrigger>
                <TabsTrigger value="music-league-card-stack">YouTube Card Stack</TabsTrigger>
                <TabsTrigger value="time-left-badge">Time Left Badge</TabsTrigger>
                <TabsTrigger value="qr-generator">QR Generator Page</TabsTrigger>
                <TabsTrigger value="qr-scan-result-dialog">QR Scan Result Dialog</TabsTrigger>
                <TabsTrigger value="flyer-swipe-screen">Flyer Swipe Screen</TabsTrigger>
                <TabsTrigger value="swipe-six">Swipe Six</TabsTrigger>
                <TabsTrigger value="flyer-sign-up">Flyer Sign-up</TabsTrigger>
                <TabsTrigger value="flyer-landing">Flyer Landing</TabsTrigger>
                <TabsTrigger value="flyer-scan-screen">Flyer Scan Screen</TabsTrigger>
                <TabsTrigger value="personal-flyer-scan">Personal Flyer Scan</TabsTrigger>
                <TabsTrigger value="flyer-vote-failure-toast">Flyer Vote Failure Toast</TabsTrigger>
                <TabsTrigger value="sign-up-card">Sign Up Card</TabsTrigger>
                <TabsTrigger value="youtube-card">YouTube Card</TabsTrigger>
                <TabsTrigger value="intro-modal">Intro Modal</TabsTrigger>
                <TabsTrigger value="demographics-card">Demographics Card</TabsTrigger>
                <TabsTrigger value="feedback-card">Feedback Card</TabsTrigger>
                <TabsTrigger value="feedback-note-sheet">Feedback Note Sheet</TabsTrigger>
                <TabsTrigger value="email-ask-sheet">Email Ask Sheet</TabsTrigger>
                <TabsTrigger value="anon-account-setup-modal">Anon Account Setup Modal</TabsTrigger>
                <TabsTrigger value="comment-modal">Comment Modal</TabsTrigger>
                <TabsTrigger value="edit-answers-modal">Edit Answers Modal</TabsTrigger>
                <TabsTrigger value="data-privacy-modal">Data Privacy Modal</TabsTrigger>
                <TabsTrigger value="custom-demographic-question">Custom Demographic Question</TabsTrigger>
                <TabsTrigger value="advanced-features">Advanced Features</TabsTrigger>
                <TabsTrigger value="advanced-settings">Advanced Settings</TabsTrigger>
                <TabsTrigger value="statement-approval-screen">Statement Approval Screen</TabsTrigger>
                <TabsTrigger value="side-panel-menu">Side Panel Menu</TabsTrigger>
                <TabsTrigger value="room-alerts-list">Room Alerts List</TabsTrigger>
                <TabsTrigger value="community-admin-dialog">Community Admin Dialog</TabsTrigger>
                <TabsTrigger value="create-community-dialog">Create Community Dialog</TabsTrigger>
                <TabsTrigger value="event-list">Event List</TabsTrigger>
                <TabsTrigger value="feed-customization-modal">Feed Customization Modal</TabsTrigger>
                <TabsTrigger value="feedback-sheet">Feedback Sheet</TabsTrigger>
                <TabsTrigger value="community-explorer-dialog">Community Explorer Dialog</TabsTrigger>
                <TabsTrigger value="orgs-landing">Orgs Landing</TabsTrigger>
                <TabsTrigger value="write-rant-step">Write Rant Step</TabsTrigger>
                <TabsTrigger value="create-post-flow">Create Post Flow (new)</TabsTrigger>
                <TabsTrigger value="deck-maker">Deck Maker</TabsTrigger>
                <TabsTrigger value="add-cards-step">Add Cards Step</TabsTrigger>
                <TabsTrigger value="cover-picker-sheet">Cover Picker Sheet</TabsTrigger>
                <TabsTrigger value="hot-takes-list">Hot Takes List</TabsTrigger>
                <TabsTrigger value="create-event-sheet">Create Event Sheet</TabsTrigger>
                <TabsTrigger value="event-room-listing">Event Room Listing</TabsTrigger>
                <TabsTrigger value="hide-and-merge-modal">Hide & Merge Modal</TabsTrigger>
                <TabsTrigger value="vote-matrix">Vote Matrix</TabsTrigger>
                <TabsTrigger value="statement-votes-table">Statement Votes Table</TabsTrigger>
                <TabsTrigger value="bridge-statements-section">Bridge Statements Section</TabsTrigger>
                <TabsTrigger value="statement-spectrum">Statement Spectrum</TabsTrigger>
                <TabsTrigger value="user-timeline">User Timeline</TabsTrigger>
                <TabsTrigger value="like-button">Like Button</TabsTrigger>
                <TabsTrigger value="post-header">Post Header</TabsTrigger>
                <TabsTrigger value="daily-counts-chart">Daily Counts Chart</TabsTrigger>
                <TabsTrigger value="real-users-chart">Real Users Chart</TabsTrigger>
                <TabsTrigger value="room-card">Room Card</TabsTrigger>
                <TabsTrigger value="single-post-view">Single Post View</TabsTrigger>
                <TabsTrigger value="funding-page">Funding Page</TabsTrigger>
                <TabsTrigger value="funding-teaser">Funding Teaser</TabsTrigger>
                <TabsTrigger value="email-monitoring">Email Monitoring</TabsTrigger>
                <TabsTrigger value="event-timeline">Event Timeline</TabsTrigger>
                <TabsTrigger value="feedback-cards-tab">Feedback Cards Tab</TabsTrigger>
                <TabsTrigger value="newsletter-builder">Newsletter Builder</TabsTrigger>
                <TabsTrigger value="newsletter-section-editor">Newsletter Section Editor</TabsTrigger>
                <TabsTrigger value="flyer-sensors">Flyer Sensors</TabsTrigger>
                <TabsTrigger value="display-mode-screen">Display Mode Screen</TabsTrigger>
                <TabsTrigger value="room-analytics">Room Analytics</TabsTrigger>
                <TabsTrigger value="vote-result-snackbar">Vote Result Snackbar</TabsTrigger>
                <TabsTrigger value="vote-reveal-crowd">Vote Reveal Crowd</TabsTrigger>
                <TabsTrigger value="vote-stamp">Vote Stamp</TabsTrigger>
                <TabsTrigger value="event-invite-card">
                  Event Invite Card
                </TabsTrigger>
                <TabsTrigger value="event-flyer-flow">Event Flyer Flow</TabsTrigger>
                <TabsTrigger value="idle-animal-peek">Idle Animal Peek</TabsTrigger>
                <TabsTrigger value="stream-overlay">Stream Overlay</TabsTrigger>
                <TabsTrigger value="anon-response-tripwire">Anon Response Tripwire</TabsTrigger>
                <TabsTrigger value="cluster-minimap">Cluster Minimap</TabsTrigger>
                <TabsTrigger value="event-setup-panel">Event Setup Panel</TabsTrigger>
                <TabsTrigger value="onboarding-questions-panel">Event Onboarding Questions</TabsTrigger>
                <TabsTrigger value="event-attendee">Event Attendee</TabsTrigger>
                <TabsTrigger value="event-onboarding">Event Onboarding</TabsTrigger>
                <TabsTrigger value="event-questions-drawer">
                  Event Questions Drawer
                </TabsTrigger>
                <TabsTrigger value="event-display">Event Display</TabsTrigger>
                <TabsTrigger value="event-approval">Event Approval</TabsTrigger>
                <TabsTrigger value="event-support-view">Event Support View</TabsTrigger>
                <TabsTrigger value="event-report">Event Report</TabsTrigger>
                <TabsTrigger value="audience-switch">Audience Switch</TabsTrigger>
                <TabsTrigger value="demographics-modal">Demographics Modal</TabsTrigger>
                <TabsTrigger value="report-download-button">Report Download Button</TabsTrigger>
                <TabsTrigger value="statement-post-card">Statement Post Card</TabsTrigger>
                <TabsTrigger value="picker-post-card">Picker Post Card</TabsTrigger>
                <TabsTrigger value="ranker-post-card">Ranker Post Card</TabsTrigger>
                <TabsTrigger value="slider-post-card">Slider Post Card</TabsTrigger>
                <TabsTrigger value="maker-sheet">Maker Sheet</TabsTrigger>
                <TabsTrigger value="deck-screen">Deck Screen</TabsTrigger>
                <TabsTrigger value="display-stage">Display Stage</TabsTrigger>
                <TabsTrigger value="profile-pic">Profile Pic</TabsTrigger>
              </TabsList>

              <TabsContent value="results-cards">
                <ResultsCardsStory />
              </TabsContent>

              <TabsContent value="create-room">
                <CreateRoomSheetStory />
                <CreateRoomCardStory />
              </TabsContent>

              <TabsContent value="votes-drawer">
                <VotesDrawerStory />
              </TabsContent>

              <TabsContent value="debate-scroller">
                <DebateScrollerStory />
              </TabsContent>

              <TabsContent value="debate-analysis-report">
                <DebateAnalysisReportStory />
              </TabsContent>

              <TabsContent value="debate-analysis-report-demo">
                <DebateAnalysisReportDemoStory />
              </TabsContent>

              <TabsContent value="ask-the-data">
                <AskTheDataStory />
              </TabsContent>

              <TabsContent value="unsubscribe-page">
                <UnsubscribePageStory />
              </TabsContent>

              <TabsContent value="swipeable-statement-stack">
                <SwipeableStatementStackStory />
              </TabsContent>

              <TabsContent value="swipe-instructions">
                <SwipeInstructionsStory />
              </TabsContent>

              <TabsContent value="music-league-card-stack">
                <MusicLeagueCardStackStory />
              </TabsContent>

              <TabsContent value="time-left-badge">
                <TimeLeftBadgeStory />
              </TabsContent>
              <TabsContent value="qr-generator">
                <QRGeneratorPageStory />
              </TabsContent>
              <TabsContent value="qr-scan-result-dialog">
                <QRScanResultDialogStory />
              </TabsContent>
              <TabsContent value="flyer-swipe-screen">
                <FlyerSwipeScreenStory />
              </TabsContent>
              <TabsContent value="swipe-six">
                <SwipeSixStory />
              </TabsContent>
              <TabsContent value="flyer-sign-up">
                <FlyerSignUpStory />
              </TabsContent>
              <TabsContent value="flyer-landing">
                <FlyerLandingStory />
              </TabsContent>
              <TabsContent value="flyer-scan-screen">
                <FlyerScanStory />
              </TabsContent>
              <TabsContent value="personal-flyer-scan">
                <PersonalFlyerScanStory />
              </TabsContent>
              <TabsContent value="flyer-vote-failure-toast">
                <FlyerVoteFailureToastStory />
              </TabsContent>
              <TabsContent value="sign-up-card">
                <SignUpCardStory />
              </TabsContent>
              <TabsContent value="youtube-card">
                <YouTubeCardStory />
              </TabsContent>
              <TabsContent value="intro-modal">
                <IntroModalStory />
              </TabsContent>
              <TabsContent value="demographics-card">
                <DemographicsCardStory />
              </TabsContent>
              <TabsContent value="feedback-card">
                <FeedbackCardStory />
              </TabsContent>
              <TabsContent value="feedback-note-sheet">
                <FeedbackNoteSheetStory />
              </TabsContent>
              <TabsContent value="email-ask-sheet">
                <EmailAskSheetStory />
              </TabsContent>
              <TabsContent value="anon-account-setup-modal">
                <AnonAccountSetupModalStory />
              </TabsContent>
              <TabsContent value="comment-modal">
                <CommentingModalStory />
              </TabsContent>
              <TabsContent value="edit-answers-modal">
                <EditAnswersModalStory />
              </TabsContent>
              <TabsContent value="data-privacy-modal">
                <DataPrivacyModalStory />
              </TabsContent>
              <TabsContent value="custom-demographic-question">
                <CustomDemographicQuestionStory />
              </TabsContent>
              <TabsContent value="advanced-features">
                <AdvancedFeaturesStory />
              </TabsContent>
              <TabsContent value="advanced-settings">
                <AdvancedSettingsStory />
              </TabsContent>
              <TabsContent value="statement-approval-screen">
                <StatementApprovalScreenStory />
              </TabsContent>
              <TabsContent value="side-panel-menu">
                <SidePanelMenuStory />
              </TabsContent>
              <TabsContent value="room-alerts-list">
                <RoomAlertsListStory />
              </TabsContent>
              <TabsContent value="community-admin-dialog">
                <CommunityAdminDialogStory />
              </TabsContent>
              <TabsContent value="create-community-dialog">
                <CreateCommunityDialogStory />
              </TabsContent>
              <TabsContent value="event-list">
                <EventListStory />
              </TabsContent>
              <TabsContent value="feedback-sheet">
                <FeedbackSheetStory />
              </TabsContent>
              <TabsContent value="community-explorer-dialog">
                <CommunityExplorerDialogStory />
              </TabsContent>
              <TabsContent value="orgs-landing">
                <OrgsLandingStory />
              </TabsContent>
              <TabsContent value="write-rant-step">
                <WriteRantStepStory />
              </TabsContent>
              <TabsContent value="create-post-flow">
                <CreatePostFlowStory />
              </TabsContent>
              <TabsContent value="deck-maker">
                <DeckMakerStory />
              </TabsContent>
              <TabsContent value="cover-picker-sheet">
                <CoverPickerSheetStory />
              </TabsContent>
              <TabsContent value="add-cards-step">
                <AddCardsStepStory />
              </TabsContent>
              <TabsContent value="hot-takes-list">
                <HotTakesListStory />
              </TabsContent>
              <TabsContent value="create-event-sheet">
                <CreateEventSheetStory />
              </TabsContent>
              <TabsContent value="event-room-listing">
                <Story />
              </TabsContent>
              <TabsContent value="hide-and-merge-modal">
                <HideAndMergeModalStory />
              </TabsContent>
              <TabsContent value="vote-matrix">
                <VoteMatrixStory />
              </TabsContent>
              <TabsContent value="statement-votes-table">
                <StatementVotesTableStory />
              </TabsContent>
              <TabsContent value="bridge-statements-section">
                <BridgeStatementsSectionStory />
              </TabsContent>
              <TabsContent value="statement-spectrum">
                <StatementSpectrumStory />
              </TabsContent>
              <TabsContent value="user-timeline">
                <UserTimelineChartStory />
              </TabsContent>
              <TabsContent value="like-button">
                <LikeButtonStory />
              </TabsContent>
              <TabsContent value="post-header">
                <PostHeaderStory />
              </TabsContent>
              <TabsContent value="daily-counts-chart">
                <DailyCountsChartStory />
              </TabsContent>
              <TabsContent value="real-users-chart">
                <RealUsersChartStory />
              </TabsContent>
              <TabsContent value="room-card">
                <RoomCardStory />
              </TabsContent>
              <TabsContent value="funding-page">
                <FundingPageStory />
              </TabsContent>
              <TabsContent value="funding-teaser">
                <FundingTeaserStory />
              </TabsContent>
              <TabsContent value="email-monitoring">
                <EmailMonitoringTabStory />
              </TabsContent>
              <TabsContent value="event-timeline">
                <EventTimelineTabStory />
              </TabsContent>
              <TabsContent value="feedback-cards-tab">
                <FeedbackCardsTabStory />
              </TabsContent>
              <TabsContent value="newsletter-builder">
                <NewsletterBuilderStory />
              </TabsContent>
              <TabsContent value="newsletter-section-editor">
                <NewsletterSectionEditorStory />
              </TabsContent>
              <TabsContent value="flyer-sensors">
                <FlyerSensorsStory />
              </TabsContent>
              <TabsContent value="display-mode-screen">
                <DisplayModeScreenStory />
              </TabsContent>
              <TabsContent value="room-analytics">
                <RoomAnalyticsModalStory />
              </TabsContent>
              <TabsContent value="vote-result-snackbar">
                <VoteResultSnackbarStory />
              </TabsContent>
              <TabsContent value="vote-reveal-crowd">
                <VoteRevealCrowdStory />
              </TabsContent>
              <TabsContent value="vote-stamp">
                <VoteStampStory />
              </TabsContent>
              <TabsContent value="event-invite-card">
                <EventInviteCardStory />
              </TabsContent>
              <TabsContent value="event-flyer-flow">
                <EventFlyerFlowStory />
              </TabsContent>
              <TabsContent value="idle-animal-peek">
                <IdleAnimalPeekStory />
              </TabsContent>
              <TabsContent value="stream-overlay">
                <StreamOverlayStory />
              </TabsContent>
              <TabsContent value="anon-response-tripwire">
                <AnonResponseTripwireStory />
              </TabsContent>
              <TabsContent value="cluster-minimap">
                <ClusterMinimapStory />
              </TabsContent>
              <TabsContent value="event-setup-panel">
                <EventSetupPanelStory />
              </TabsContent>
              <TabsContent value="onboarding-questions-panel">
                <OnboardingQuestionsPanelStory />
              </TabsContent>
              <TabsContent value="event-attendee">
                <EventAttendeeStory />
              </TabsContent>
              <TabsContent value="event-onboarding">
                <EventOnboardingStory />
              </TabsContent>
              <TabsContent value="event-questions-drawer">
                <EventQuestionsDrawerStory />
              </TabsContent>
              <TabsContent value="event-display">
                <EventDisplayStory />
              </TabsContent>
              <TabsContent value="event-approval">
                <EventApprovalStory />
              </TabsContent>
              <TabsContent value="event-support-view">
                <EventSupportViewStory />
              </TabsContent>
              <TabsContent value="event-report">
                <EventReportStory />
              </TabsContent>
              <TabsContent value="audience-switch">
                <AudienceSwitchStory />
              </TabsContent>
              <TabsContent value="demographics-modal">
                <DemographicsModalStory />
              </TabsContent>
              <TabsContent value="report-download-button">
                <DownloadButtonStory />
              </TabsContent>
              <TabsContent value="statement-post-card">
                <StatementPostCardStory />
              </TabsContent>
              <TabsContent value="picker-post-card">
                <PickerPostCardStory />
              </TabsContent>
              <TabsContent value="ranker-post-card">
                <RankerPostCardStory />
              </TabsContent>
              <TabsContent value="slider-post-card">
                <SliderPostCardStory />
              </TabsContent>
              <TabsContent value="maker-sheet">
                <MakerSheetStory />
              </TabsContent>
              <TabsContent value="deck-screen">
                <DeckScreenStory />
              </TabsContent>
              <TabsContent value="display-stage">
                <DisplayStageStory />
              </TabsContent>
              <TabsContent value="profile-pic">
                <ProfilePicStory />
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </DebateSessionProvider>
    </VoteResultSnackbarProvider>
  );
}