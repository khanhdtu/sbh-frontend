import { BlogDetail } from "./_components/blog-detail";

// https://nextjs.org/docs/app/guides/upgrading/version-15#params--searchparams
export default async function BlogDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BlogDetail documentId={id} />;
}
