"use client";

import { api } from "@client/trpc/react";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/ui/components/pagination";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { cn } from "@workspace/ui/lib/utils";
import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";
import { parseAsInteger, useQueryState } from "nuqs";

import { BlogArticle } from "./blog-article";
import { BlogListError } from "./blog-list-error";
import { BlogListSkeleton } from "./blog-list-skeleton";

export function BlogList() {
  const [page, setPage] = useQueryState("page", parseAsInteger.withDefault(1));

  const { data, isLoading, isError } = api.blogPost.getPaginated.useQuery({
    page,
    pageSize: 10,
  });

  if (isLoading) {
    return <BlogListSkeleton />;
  }

  if (isError || !data) {
    return <BlogListError />;
  }

  const { data: blogPosts, meta } = data;
  const { page: currentPage, pageCount } = meta?.pagination ?? {};

  function handlePreviousPage() {
    if (currentPage && currentPage > 1) setPage(currentPage - 1);
  }

  function handlePageChange(pageNum: number) {
    setPage(pageNum);
  }

  function handleNextPage() {
    if (currentPage && currentPage < pageCount!) setPage(currentPage + 1);
  }

  return (
    <section id="blogs" className="bg-off-white">
      <div className="container mx-auto px-4 pt-20 pb-40">
        <TypographyTitle asChild>
          <h1>Blogs & News</h1>
        </TypographyTitle>

        {/* Featured Blog Post */}
        {blogPosts[0] && (
          <article
            key={blogPosts[0].id}
            className="w-full overflow-hidden relative rounded-lg mt-12"
          >
            <Link href={`/blog/${blogPosts[0].documentId}`} className="block h-full">
              <div className="relative h-72 lg:h-96 w-full overflow-hidden">
                {blogPosts[0].thumbnail.url && (
                  <Image
                    src={blogPosts[0].thumbnail.url}
                    alt={blogPosts[0].thumbnail.alternativeText || blogPosts[0].title}
                    fill
                    className="object-cover transition-transform duration-400 hover:scale-104"
                  />
                )}
              </div>

              <div className="absolute bottom-4 left-4 lg:bottom-10 lg:left-10 text-white">
                <h2 className="text-lg lg:text-2xl font-medium">{blogPosts[0].title}</h2>
                <p className="text-xs md:text-sm mt-2 lg:mt-4">
                  {blogPosts[0].publishedAt &&
                    format(new Date(blogPosts[0].publishedAt), "dd MMMM yyyy")}
                </p>
              </div>
            </Link>
          </article>
        )}
        {/* Grid Blog Posts */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3 mt-8">
          {blogPosts.slice(1).map((blog) => (
            <BlogArticle key={blog.id} blog={blog} />
          ))}
        </div>

        {/* Pagination */}
        {pageCount && pageCount > 1 && (
          <div className="mt-12 flex justify-center">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    className={cn(
                      "font-medium size-10 text-light-gray",
                      currentPage && currentPage > 1 && "bg-white border-1 border-white-stroke"
                    )}
                    onClick={handlePreviousPage}
                    isActive={Boolean(currentPage && currentPage > 1)}
                  />
                </PaginationItem>

                {Array.from({ length: pageCount }, (_, i) => i + 1).map((pageNum) => (
                  <PaginationItem key={pageNum}>
                    <PaginationLink
                      className={cn(
                        "bg-white border-1 border-white-stroke size-10",
                        pageNum === currentPage && "text-red border-red"
                      )}
                      onClick={() => handlePageChange(pageNum)}
                      isActive={pageNum === currentPage}
                    >
                      {pageNum}
                    </PaginationLink>
                  </PaginationItem>
                ))}

                {/* TODO: Later on, when we have more pages, we will have to add PaginationEllipsis */}

                <PaginationItem>
                  <PaginationNext
                    className={cn(
                      "font-medium size-10 text-light-gray",
                      currentPage &&
                        currentPage < pageCount &&
                        "bg-white border-1 border-white-stroke"
                    )}
                    onClick={handleNextPage}
                    isActive={Boolean(currentPage && currentPage < pageCount)}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}
      </div>
    </section>
  );
}
