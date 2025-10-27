import { Skeleton } from "@workspace/ui/components/skeleton";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { ArrowRightIcon } from "lucide-react";

export function BlogListSkeleton() {
  return (
    <section className="min-h-screen bg-off-white">
      <div className="container mx-auto px-4 pt-20 pb-40">
        <TypographyTitle asChild>
          <h1>Blogs & News</h1>
        </TypographyTitle>

        {/* Featured Blog Post */}
        <article className="w-full overflow-hidden relative rounded-lg mt-12">
          <div className="block h-full">
            {/* Thumbnail */}
            <div className="relative h-72 lg:h-96 w-full overflow-hidden">
              <Skeleton className="absolute inset-0 w-full h-full rounded-lg" />
            </div>
            {/* Title + Date */}
            <div className="absolute bottom-4 left-4 lg:bottom-10 lg:left-10 text-white">
              <Skeleton className="h-6 lg:h-8 w-48 lg:w-80 mb-2" />
              <Skeleton className="h-4 w-24 lg:w-32" />
            </div>
          </div>
        </article>

        {/* Grid of Blog Posts */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {Array.from({ length: 6 }).map((_, idx) => (
            <article key={idx} className="overflow-hidden">
              {/* Thumbnail */}
              <div className="relative h-52 lg:h-60 w-full overflow-hidden rounded-lg">
                <Skeleton className="absolute inset-0 w-full h-full rounded-lg" />
              </div>
              {/* Content */}
              <div>
                <Skeleton className="h-4 w-24 mt-6" />
                <Skeleton className="h-6 w-48 mt-3" />
                <Skeleton className="h-4 w-full mt-3" />
                <Skeleton className="h-4 w-5/6 mt-1" />
                <Skeleton className="h-4 w-4/6 mt-1" />
                <div className="flex items-center gap-2 mt-3">
                  <Skeleton className="h-6 w-24" />
                  <ArrowRightIcon className="size-6 text-gray-300" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
