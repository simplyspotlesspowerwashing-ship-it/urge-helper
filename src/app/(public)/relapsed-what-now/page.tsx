import { GuidePage, guideMeta } from "../guide-page";

const PATH = "/relapsed-what-now/";
export const metadata = guideMeta(PATH);

export default function Page() {
  return <GuidePage path={PATH} />;
}
