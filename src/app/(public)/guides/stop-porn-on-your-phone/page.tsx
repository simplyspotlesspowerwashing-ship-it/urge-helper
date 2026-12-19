import { GuidePage, guideMeta } from "../../guide-page";

const PATH = "/guides/stop-porn-on-your-phone/";
export const metadata = guideMeta(PATH);

export default function Page() {
  return <GuidePage path={PATH} />;
}
