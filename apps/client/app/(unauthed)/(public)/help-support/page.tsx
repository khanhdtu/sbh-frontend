import { api } from "@client/trpc/server";
import { type SearchParams, createLoader } from "nuqs/server";

import { FaqBlock } from "./_components/faq-block";
import { GetInTouchBlock } from "./_components/get-in-touch-block";
import { tabParamsParser } from "./params";

export default async function HelpSupportPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const loadParams = createLoader(tabParamsParser);
  const { tab } = await loadParams(searchParams);

  const helpAndSupportPost = await api.helpAndSupport.gets();

  // Get the latest content version for the get-in-touch section
  const latestContentVersion = helpAndSupportPost?.content?.contentVersions?.find(
    (version) => version.type === "latest"
  );
  const content = latestContentVersion?.body || "";

  return (
    <div className="flex flex-col gap-6 px-6 py-12 lg:gap-24 lg:px-16 lg:pt-20 lg:pb-40">
      <FaqBlock currentTab={tab} faqs={helpAndSupportPost?.faqs || []} />
      <GetInTouchBlock content={content} />
    </div>
  );
}
