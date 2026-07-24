import PageHeader from "@/components/learn/PageHeader";
import PracticeFlowClient from "@/components/practice/PracticeFlowClient";
import { PracticeApi } from "@/services/practice.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const subjectList = await PracticeApi.getSubjectList();

  return { subjectList };
}

export default function PracticePage() {
  const { subjectList } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Practice"
        icon="target"
        title="Practice mode"
        description="Adjustable, adaptive practice with an AI explanation the moment something goes wrong."
      />
      <PracticeFlowClient subjectList={subjectList} />
    </div>
  );
}

