import "server-only";
import { getLanding } from "../services/landingApi";
export async function getLandingData() {
  const res = await getLanding();
  return res.ok ? res.data : { hero: "Welcome" };
}
