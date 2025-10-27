import { Button } from "@workspace/ui/components/button";
import Link from "next/link";

export function BlogDetailError() {
  return (
    <section className="flex flex-col items-center justify-center px-4 py-20 text-center">
      <h2 className="text-4xl font-semibold">Content Not Found</h2>
      <p className="text-neutral-gray mt-4 text-base lg:text-xl">
        We couldn&apos;t find this content at the moment. Please check back later.
      </p>
      <Button className="mt-6" variant="default" asChild>
        <Link href="/">Go Back Home</Link>
      </Button>
    </section>
  );
}
