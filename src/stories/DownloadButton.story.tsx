import { DownloadButton } from "../components/events/report/DownloadButton";
import { PRICING_SESSION_STATEMENT_RESULTS } from "./event-results-fixtures";
import { StoryContainer } from "./StoryContainer";

const DOWNLOAD_BUTTON_DESCRIPTION =
  "The button in the event report's top bar that saves a spreadsheet of every statement with its vote totals, for whichever audience the report is showing. It never includes a row or column per person.";

const EVENT_NAME = "Should agencies leave the billable hour behind?";

export function DownloadButtonStory() {
  return (
    <StoryContainer
      title="Report Download Button"
      description={DOWNLOAD_BUTTON_DESCRIPTION}
      variants={[
        {
          id: "with-statements",
          label: "With statements",
          children: (
            <DownloadButton
              eventName={EVENT_NAME}
              audience="attendees"
              statementResults={PRICING_SESSION_STATEMENT_RESULTS}
            />
          ),
        },
        {
          id: "no-statements",
          label: "No statements",
          children: (
            <DownloadButton
              eventName={EVENT_NAME}
              audience="feed"
              statementResults={[]}
            />
          ),
        },
      ]}
    />
  );
}
