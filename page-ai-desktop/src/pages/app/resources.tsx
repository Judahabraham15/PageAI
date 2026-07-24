import PageHeader from "@/components/learn/PageHeader";
import ResourceLibraryClient from "@/components/learn/ResourceLibraryClient";
import { ResourceApi } from "@/services/resource.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const resources = await ResourceApi.getResources();

  return { resources };
}

export default function ResourceLibraryPage() {
  const { resources } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Learn"
        icon="library"
        title="Resource library"
        description="Curriculum notes, past questions, formula sheets and more - all saved to your device."
      />
      <ResourceLibraryClient initialResources={resources} />
    </div>
  );
}

