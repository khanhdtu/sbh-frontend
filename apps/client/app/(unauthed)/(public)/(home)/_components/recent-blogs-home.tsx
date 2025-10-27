"use client";

import { api } from "@client/trpc/react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@workspace/ui/components/carousel";
import { format } from "date-fns";
import Image from "next/image";
import Link from "next/link";

const RecentBlogCard = ({
  documentId,
  imageUrl,
  imageAlt,
  createdAt,
  title,
  description,
}: {
  documentId: string;
  imageUrl: string;
  imageAlt: string;
  createdAt: string;
  title: string;
  description: string;
}) => {
  return (
    <div className="flex flex-col h-full">
      {/* Image */}
      <div className="relative w-full" style={{ height: "240px" }}>
        <Image src={imageUrl} alt={imageAlt} fill className="object-cover rounded-xl" />
      </div>
      {/* Content */}
      <div className="flex flex-col flex-1 gap-2 pt-4 pb-6">
        {/* Date */}
        <span className="text-xs text-gray-400 mb-1">{createdAt}</span>
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800 leading-tight mb-1">{title}</h3>
        {/* Description (limit to 3 lines) */}
        <p
          className="text-sm text-gray-500 mb-4 flex-1 line-clamp-3"
          style={{
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {description}
        </p>
        {/* Read Article link */}
        <Link
          href={`/blog/${documentId}`}
          className="inline-flex items-center mt-auto text-[15px] font-semibold text-red-500 group w-fit"
        >
          Read Article
          <svg
            className="ml-2 group-hover:translate-x-1 transition-transform"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </Link>
      </div>
    </div>
  );
};

const RecentBlogsHomeLoading = () => {
  return (
    <div className="w-full p-8 md:p-16 flex flex-col gap-8 xl:gap-12">
      <Carousel className="w-full" opts={{ align: "start" }}>
        <div className="flex justify-between items-center mb-8 xl:mb-12">
          <h2 className="text-lg font-semibold text-gray-500">RECENT BLOGS</h2>
          <div className="flex relative">
            <CarouselPrevious className="-left-20" />
            <CarouselNext className="-left-8" />
          </div>
        </div>
        <CarouselContent>
          {[1, 2, 3].map((i) => (
            <CarouselItem key={i} className="md:basis-1/2 lg:basis-1/3">
              <div className="flex flex-col h-full animate-pulse">
                <div className="w-full bg-gray-200 rounded-xl" style={{ height: "240px" }} />
                <div className="flex flex-col gap-2 pt-4">
                  <div className="h-3 bg-gray-200 rounded w-20" />
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};

export const RecentBlogsHome = () => {
  const {
    data: blogsData,
    isLoading,
    isError,
  } = api.blogPost.getPaginated.useQuery({
    page: 1,
    pageSize: 100,
  });

  if (isLoading) {
    return <RecentBlogsHomeLoading />;
  }

  if (isError || !blogsData?.data || blogsData.data.length === 0) {
    return null; // Don't show the section if there's an error or no blogs
  }

  // Sort by latest publish date (newest first) as an additional safeguard
  const sortedBlogs = [...blogsData.data].sort((a, b) => {
    if (!a.publishedAt) return 1;
    if (!b.publishedAt) return -1;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  return (
    <div className="w-full p-8 md:p-16 flex flex-col gap-8 xl:gap-12">
      <Carousel className="w-full" opts={{ align: "start" }}>
        <div className="flex justify-between items-center mb-8 xl:mb-12">
          <h2 className="text-lg font-semibold text-gray-500">RECENT BLOGS</h2>
          <div className="flex relative">
            <CarouselPrevious className="-left-20" />
            <CarouselNext className="-left-8" />
          </div>
        </div>
        <CarouselContent>
          {sortedBlogs.map((blog) => (
            <CarouselItem key={blog.id} className="md:basis-1/2 lg:basis-1/3">
              <RecentBlogCard
                documentId={blog.documentId}
                imageUrl={blog.thumbnail.url}
                imageAlt={blog.thumbnail.alternativeText || blog.title}
                createdAt={
                  blog.publishedAt ? format(new Date(blog.publishedAt), "dd MMM yyyy") : "N/A"
                }
                title={blog.title}
                description={blog.shortDescription}
              />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
    </div>
  );
};
