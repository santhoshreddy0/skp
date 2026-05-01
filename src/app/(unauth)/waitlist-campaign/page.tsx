import WaitlistCampaignPage from "@app/features/Campaigns/WaitlistCampaignPage";
import WaitlistCampaignPageMobile from "@app/features/Campaigns/WaitlistCampaignPageMobile";
import { getDeviceType } from "@lib/deviceDetection";
import { headers } from "next/headers";

export default async function Campaign() {
  const headersList = await headers();
  const deviceType = getDeviceType(headersList);
  console.log("Device type detected:", deviceType);
  if (deviceType === "mobile") {
    return <WaitlistCampaignPageMobile />;
  }
  return <WaitlistCampaignPage />;
}
