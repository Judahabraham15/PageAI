import PageHeader from "@/components/learn/PageHeader";
import MistakeBookClient from "@/components/practice/MistakeBookClient";
import { MistakeApi } from "@/services/mistake.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const mistakes = await MistakeApi.getMistakes();

  return { mistakes };
}

export default function MistakeBookPage() {
  const { mistakes } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Practice"
        icon="mistake"
        title="Mistake book"
        description="Every mistake you've made, kept close until it isn't a mistake anymore."
      />
      <MistakeBookClient mistakes={mistakes} />
    </div>
  );
}

