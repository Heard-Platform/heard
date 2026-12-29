import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { debateApi } from "./debate-api.tsx";
import { adminApi } from "./admin-api.tsx";
import { authApi } from "./auth-api.tsx";
import { redditApi } from "./reddit-import-api.ts";
import { oneTimeFixesApi } from "./one-time-fixes.tsx";
import { feedbackApi } from "./feedback-api.tsx";
import { imageApi } from "./image-api.tsx";
import { activityApi } from "./activity-api.tsx";
import { statsApi } from "./stats-api.tsx";
import { agentApi } from "./agent-api.ts";
import { featuresResultsTrackerApi } from "./features-results-tracker-api.ts";
import { polisImportApi } from "./polis-import-api.tsx";
import { analysisApi } from "./analysis-api.tsx";
import { askTheDataApi } from "./ask-the-data-api.ts";
import { vineApi } from "./vine-api.tsx";
import { emailPreviewsApi } from "./email-previews.tsx";
import { notificationApi } from "./notification-api.tsx";
import { emailClickTrackerApi } from "./email-click-tracker-api.ts";
import { sentEmailsApi } from "./sent-emails-api.ts";
import { digestEmailOrchestratorApi } from "./email-digest-orchestrator.tsx";
import { adminDigestCronApi } from "./admin-digest-cron-api.tsx";
import { unsubscribeApi } from "./unsubscribe.tsx";
import { devApi } from "./dev-api.tsx";
import { devTestingApi } from "./dev-testing-api.tsx";
import { swipeSixApi } from "./swipe-six-api.tsx";
import { flyerApi } from "./flyer-api.tsx";
import { dataDumpApi } from "./data-dump-api.tsx";
import { flyerPlacementsApi } from "./flyer-placements-api.tsx";
import { flyerResultsEmailApi } from "./flyer-results-email-api.ts";
import { adminEmailJobsApi } from "./admin-email-jobs-api.ts";
import { orgsApi } from "./orgs-api.tsx";
import { validateSessionId } from "./auth-api.tsx";
import { loginApi } from "./auth-login-api.ts";
import { cronApi } from "./cron-api.tsx";
import { reportingApi } from "./reporting-api.tsx";
import { internalConfigApi } from "./internal-config-api.tsx";
import { aiReviewClustersApi } from "./ai-review-clusters-api.ts";
import { deckOrderApi } from "./deck-order-api.ts";
import { enrichmentApi } from "./enrichment-api.ts";
import { ggwashImportApi } from "./ggwash-import-api.ts";
import { userRankApi } from "./user-rank-api.tsx";
import { accountApi } from "./account-api.ts";
import { analyticsApi } from "./analytics-api.ts";
import { eventApi } from "./event-api.tsx";
import { cardApi } from "./card-api.tsx";
import { postApi } from "./post-api.ts";
import { alertsApi } from "./alerts-api.tsx";
import { modApi } from "./mod-api.tsx";
import { statementApprovalApi } from "./statement-approval-api.ts";
import { validateAdmin, validateCronAuth, validateDeveloper } from "./internal-utils.ts";
import { describeRequestForAuthLog, validateSession, validateHost } from "./auth-utils.ts";
import { API_URL_PREFIX } from "./constants.tsx";
import { performanceTestApi } from "./performance-test-api.tsx";
import { ogApi } from "./og-api.tsx";
import { aiUsageApi } from "./ai-usage-api.ts";
import { stripeApi, stripePublicApi } from "./stripe-api.tsx";
import { fundingApi } from "./funding-api.tsx";

type Variables = {
  userId?: string;
};

const app = new Hono<{ Variables: Variables }>();

app.use("*", logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: [
      "Content-Type",
      "Authorization",
      "X-Admin-Key",
      "X-API-Key",
      "X-Session-Id",
    ],
    allowMethods: [
      "GET",
      "POST",
      "PUT",
      "PATCH",
      "DELETE",
      "OPTIONS",
    ],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Public routes — registered before the API key middleware so they require no auth.
app.route("/", ogApi);
app.route("/", aiUsageApi);
app.route("/", stripePublicApi);

app.use("*", async (c, next) => {
  const apiKey = c.req.header("X-API-Key");
  const validKey = Deno.env.get("HEARD_API_SECRET");

  if (!validKey || apiKey !== validKey) {
    console.warn("Unauthorized API access attempt with invalid API key");
    return c.json({ error: "Unauthorized" }, 401);
  }

  await next();
});

app.route("/", dataDumpApi);

app.use("*", async (c, next) => {
  const sessionId = c.req.header("X-Session-Id");
  
  if (sessionId) {
    const validation = await validateSessionId(sessionId);
    
    if (!validation.valid) {
      console.error(
        "Unauthorized account access attempt with invalid session",
        JSON.stringify({ ...describeRequestForAuthLog(c), validationError: validation.error }),
      );
      return c.json({ error: validation.error || "Invalid session" }, 401);
    }
    
    c.set("userId", validation.userId);
  }
  
  await next();
});

const protect = (middleware: Parameters<typeof app.use>[1], paths: string[]) => {
  for (const path of paths) app.use(`${API_URL_PREFIX}/${path}`, middleware);
};

// Public
const dontValidate = async (_c: any, next: any) => next();
protect(dontValidate, ["orgs/*", "user/*",]);

// Account
protect(validateSession, [
  "account/*", "activity/*", "alerts/*", "analytics/*", "chance-card/*", "cover-card/*", "event/*", "events",
  "feedback/*", "import-polis", "post/*", "public-stats", "rant/*", "room/*", "rooms/*",
  "statement/*", "subheard/*", "subheards", "subheards/*", "swipe-six", "swipe-six/*",
  "upload-debate-image", "user-rank", "vine/*", "youtube-card/*",
]);

// Developer
protect(validateDeveloper, [
  "dev/*", "internal/*", "stats/*", "reddit/*",
  "test-room/*", "rant-test-room/*", "realtime-test-room/*", "seed/*",
  "performance-test/*", "notification/*",
]);

// Host-only mod routes
protect(validateHost, ["room/:roomId/mod/*"]);

// Admin
protect(validateAdmin, ["admin/*", "one-time-fixes/*"]);

// Cron
protect(validateCronAuth, ["enrichment/*", "cron/*"]);


app.get("/make-server-f1a393b4/health", (c) => {
  return c.json({ status: "ok" });
});

app.route("/", debateApi);
app.route("/", alertsApi);
app.route("/", adminApi);
app.route("/", authApi);
app.route("/", accountApi);
app.route("/", analyticsApi);
app.route("/", loginApi);
app.route("/", redditApi);
app.route("/", oneTimeFixesApi);
app.route("/", feedbackApi);
app.route("/", imageApi);
app.route("/", activityApi);
app.route("/", statsApi);
app.route("/", agentApi);
app.route("/", featuresResultsTrackerApi);
app.route("/", polisImportApi);
app.route("/", analysisApi);
app.route("/", askTheDataApi);
app.route("/", modApi);
app.route("/", statementApprovalApi);
app.route("/", vineApi);
app.route("/", emailPreviewsApi);
app.route("/", notificationApi);
app.route("/", emailClickTrackerApi);
app.route("/", sentEmailsApi);
app.route("/", digestEmailOrchestratorApi);
app.route("/", adminDigestCronApi);
app.route("/", unsubscribeApi);
app.route("/", devApi);
app.route("/", devTestingApi);
app.route("/", swipeSixApi);
app.route("/", flyerApi);
app.route("/", flyerPlacementsApi);
app.route("/", flyerResultsEmailApi);
app.route("/", adminEmailJobsApi);
app.route("/", orgsApi);
app.route("/", cronApi);
app.route("/", reportingApi);
app.route("/", internalConfigApi);
app.route("/", aiReviewClustersApi);
app.route("/", deckOrderApi);
app.route("/", enrichmentApi);
app.route("/", ggwashImportApi);
app.route("/", userRankApi);
app.route("/", eventApi);
app.route("/", cardApi);
app.route("/", postApi);
app.route("/", performanceTestApi);
app.route("/", stripeApi);
app.route("/", fundingApi);

Deno.serve(app.fetch);