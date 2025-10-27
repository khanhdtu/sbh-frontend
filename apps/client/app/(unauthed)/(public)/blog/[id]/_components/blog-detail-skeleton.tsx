import { Skeleton } from "@workspace/ui/components/skeleton";

export function BlogDetailSkeleton() {
  return (
    <section className="bg-off-white">
      <div>
        {/* Hero */}
        <div className="relative h-[32rem] w-full overflow-hidden md:h-[26rem] lg:h-[32rem]">
          <Skeleton className="h-full w-full" />
          <div className="absolute bottom-6 left-4 md:left-6 lg:left-16">
            <Skeleton className="h-10 w-80 lg:h-12" />
            <Skeleton className="mt-2 h-6 w-40 lg:mt-4 lg:h-6" />
          </div>
        </div>

        {/* Content + Sidebar */}
        <div className="container mx-auto mt-16 flex gap-16 px-4 lg:px-0">
          {/* Article */}
          <article className="md:w-3/4 space-y-4 hidden lg:block">
            {Array.from({ length: 10 }).map((_, i) => (
              <Skeleton key={i} className="h-4 w-full" />
            ))}
          </article>

          {/* Sidebar */}
          <div className="hidden w-1/4 md:block">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-24" />
              <div className="flex gap-6">
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="size-6 rounded-full" />
              </div>
            </div>

            <Skeleton className="mt-6 h-6 w-28 lg:mt-12" />
            <div className="mt-5 space-y-5">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="relative h-[8rem] overflow-hidden rounded-sm lg:h-[10rem]">
                  <Skeleton className="h-full w-full" />
                  <div className="absolute inset-0 p-4 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Blogs */}
      <div className="container mx-auto mt-16 mb-20 lg:mb-32 px-4 lg:px-0">
        <Skeleton className="h-6 w-40" />
        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2 lg:mt-12 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-40 w-full rounded-md" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/4" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
