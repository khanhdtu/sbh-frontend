import { BlogPost } from "@workspace/schemas/pagination";
import { Button } from "@workspace/ui/components/button";
import { format } from "date-fns";
import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import React from "react";

export function BlogArticle({ blog }: { blog: BlogPost }) {
  return (
    <article className="overflow-hidden">
      {/* Thumbnail */}
      <div className="relative h-52 w-full overflow-hidden rounded-lg lg:h-60">
        {blog.thumbnail.url && (
          <Image
            src={blog.thumbnail.url}
            alt={blog.thumbnail.alternativeText || blog.title}
            className="duration-400 hover:scale-104 object-cover transition-transform"
            fill
          />
        )}
      </div>
      {/* Content */}
      <div>
        <p className="text-neutral-gray mt-6 text-xs font-medium lg:text-sm">
          {blog.publishedAt && format(new Date(blog.publishedAt), "dd MMMM yyyy")}
        </p>
        <h2 className="mt-3 text-lg font-medium text-gray-900 lg:text-xl">{blog.title}</h2>
        <p className="mt-3 line-clamp-3 overflow-hidden text-xs leading-7 text-gray-400 lg:text-sm">
          {blog.shortDescription || "Read more..."}
        </p>
        <Button variant="ghost" asChild className="mt-2 px-0 hover:opacity-80">
          <Link href={`/blog/${blog.documentId}`} className="text-button-red h-full">
            Read article
            <ArrowRightIcon className="size-6" />
          </Link>
        </Button>
      </div>
    </article>
  );
}
