import PageHeader from "@/components/learn/PageHeader";
import StudyGuideClient from "@/components/learn/StudyGuideClient";
import { StudyGuideApi } from "@/services/studyguide.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const guides = await StudyGuideApi.getGuides();
  return { guides };
}

export default function StudyGuidePage() {
  const { guides } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Learn"
        icon="wand"
        title="Study guide generator"
        description="Pick a topic and get a summary, key points, and a worked example - generated on-device, saved on this device."
      />
      <StudyGuideClient initialGuides={guides} />
    </div>
  );
}
