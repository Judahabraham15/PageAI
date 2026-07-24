import PageHeader from "@/components/learn/PageHeader";
import ExamPicker from "@/components/cbt/ExamPicker";
import { CbtApi } from "@/services/cbt.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const cbtPapers = await CbtApi.getPapers();

  return { cbtPapers };
}

export default function CBTPage() {
  const { cbtPapers } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Practice"
        icon="exam"
        title="CBT exams"
        description="Timed, single-subject papers that closely mirror the real WAEC and JAMB computer-based test."
      />
      <ExamPicker exams={cbtPapers} />
    </div>
  );
}

