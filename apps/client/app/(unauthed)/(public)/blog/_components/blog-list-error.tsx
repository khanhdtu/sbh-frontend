import { Button } from "@workspace/ui/components/button";
import Link from "next/link";

export function BlogListError() {
  return (
    <section className="flex flex-col items-center justify-center text-center px-4 py-20">
      <h2 className="text-4xl font-semibold">No Blogs Found</h2>
      <p className="text-base lg:text-xl mt-4 text-neutral-gray">
        We couldn&apos;t find any blog posts at the moment. Please check back later.
      </p>
      <Button variant="default" asChild className="mt-6">
        <Link href="/">Go Back Home</Link>
      </Button>
    </section>
  );
}
