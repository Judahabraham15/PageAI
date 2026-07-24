import PageHeader from "@/components/learn/PageHeader";
import ChatWithBookClient from "@/components/learn/ChatWithBookClient";
import { ChatApi } from "@/services/chat.api";
import { useLoaderData } from "react-router-dom";

export async function loader() {
  const sources = await ChatApi.getSources();

  return { sources };
}

export default function ChatWithBookPage() {
  const { sources } = useLoaderData() as Awaited<ReturnType<typeof loader>>;

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="Learn"
        icon="chat"
        title="Chat with Book"
        description="Not another chatbot - a conversation with the actual material, in whatever voice helps it click."
      />
      <ChatWithBookClient sources={sources} />
    </div>
  );
}

