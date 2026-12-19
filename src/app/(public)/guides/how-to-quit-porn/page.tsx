import { GuidePage, guideMeta } from "../../guide-page";

const PATH = "/guides/how-to-quit-porn/";
export const metadata = guideMeta(PATH);

export default function Page() {
  return <GuidePage path={PATH} />;
}
