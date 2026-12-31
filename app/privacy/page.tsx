import type { Metadata } from "next"
import { InfoPage, MailLink } from "@/components/info-page"
import { CONTACT_EMAIL, SITE_NAME } from "@/lib/site"
import { defaultShareImages } from "@/lib/share-image"
import { visualizerEnabled } from "@/lib/visualizer/config"

const description =
  "What BuildItCost stores and shares: Google Analytics, drafts kept in your browser, photos you choose to upload, and the projects you publish. Contact: info@builditcost.com."

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { title: "Privacy", description, url: "/privacy", images: defaultShareImages },
}

export default function PrivacyPage() {
  return (
    <InfoPage title="Privacy" crumb="Privacy" path="/privacy" lede={`What ${SITE_NAME} keeps, where it goes, and how to ask for something to be removed.`} showDisclaimer={false}>
      <h2>No account, no sign-up</h2>
      <p>
        You do not need an account. The site does not ask for your name or email to build an estimate, and it does not send what you type to a contractor marketplace.
      </p>

      <h2>Analytics</h2>
      <p>
        Google Analytics 4 loads on every page of the live site to count visits and which pages are used. It sets cookies in your browser and sends page views to Google. Block it with your browser&apos;s tracking controls or an extension if you prefer.
      </p>

      <h2>Drafts stay in your browser</h2>
      <p>
        The workspace saves your draft and your saved projects in your browser&apos;s local storage on your own device. That data is not sent to the site until you publish.
      </p>

      <h2>Projects you publish</h2>
      <ul>
        <li>Publishing saves the project: the project type, sizes, the city, state, and ZIP code you entered, your line edits, and the results.</li>
        <li>A published project may be shown to other visitors as a starting point. The city and state appear on its page. Your name and contact details are never part of it.</li>
        <li>Some projects are saved as private. They open for anyone with the link but are not listed or indexed by search engines.</li>
        <li>To limit spam and abuse, each published project also stores a hashed form of your connection address and of a browser cookie. The raw address is not stored. Short-lived counters for rate limits are deleted after about a day.</li>
      </ul>

      <h2>Photos</h2>
      <ul>
        <li>Photos you upload are private. They are not on your project page and not on its share link unless you choose to share them, and sharing is held back until the photos pass a moderation check or are approved in review.</li>
        <li>Uploads are resized, and location data and other metadata are removed before the file is stored. A photo is stored under a long random address that is not listed anywhere, and search engines are asked not to crawl it.</li>
        <li>If you press Analyze, the photos are sent to the AI provider the site is set up with, OpenAI or Anthropic, to read the room. They are not sent for any other purpose.</li>
        <li>Stored photos are kept until they are deleted. There is no automatic expiry yet. You can delete a photo you uploaded, from the same browser, in the workspace. To have one removed otherwise, write to <MailLink email={CONTACT_EMAIL} />.</li>
        <li>A cookie named <code>bic_photo_session</code> ties your uploads, and the projects you publish, to your browser so only you can delete a photo you uploaded.</li>
      </ul>

      {visualizerEnabled() ? (
        <>
          <h2 id="ai-previews">AI previews (&ldquo;See it on your home&rdquo;)</h2>
          <ul>
            <li>Photos you upload for AI previews are private, stripped of location data, used only to create your previews, and deleted 24 hours after upload. Download any preview you want to keep.</li>
            <li>To make a preview, the photo is sent to the AI image provider the site is set up with (OpenAI). It is not sent for any other purpose, never made public, and never used for samples or marketing.</li>
            <li>
              OpenAI handles its copy under its own data policy. Its{" "}
              <a href="https://platform.openai.com/docs/guides/your-data" rel="noopener">API data controls page</a> (read December 13, 2026) says data sent to its API is not used to train its models unless the account opts in, and that abuse-monitoring logs, which can include the images sent, are kept for up to 30 days unless the law requires longer. Our 24-hour deletion covers our copies.
            </li>
            <li>The 24 hours start at your first upload and are not extended. Delete now removes your photos, previews and the estimate inputs saved with them right away.</li>
            <li>A cookie named <code>bic_viz</code> ties your photos to this browser for those 24 hours. It holds a random code, not your name, email or IP address. There are no share links to your photos or previews; sharing sends copies from your own device.</li>
          </ul>
        </>
      ) : null}

      <h2>Region access</h2>
      <p>
        The live site looks up the country of a visitor&apos;s connection address and may refuse requests from some regions. That lookup uses the DB-IP Country Lite database.{" "}
        <a href="https://db-ip.com" rel="noopener">IP Geolocation by DB-IP</a>.
        The raw address is not stored for this check.
      </p>

      <h2>Quote requests</h2>
      <p>
        If you use the request form on an estimate, the name, email, phone, and message you type are saved with that estimate in the site&apos;s database. They are not published on the page, and the site does not email them to anyone.
      </p>

      <h2>Questions and removal</h2>
      <p>
        Write to <MailLink email={CONTACT_EMAIL} /> to ask what is stored from your visit or to have a published project or photo removed.
      </p>
    </InfoPage>
  )
}
