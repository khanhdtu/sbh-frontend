"use client";

import { api } from "@client/trpc/react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@workspace/ui/components/carousel";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { format } from "date-fns";
import { Facebook, Instagram } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { BlogArticle } from "../../_components/blog-article";
import { BlogDetailArticleViewer } from "./blog-detail-article-viewer";
import { BlogDetailError } from "./blog-detail-error";
import { BlogDetailSkeleton } from "./blog-detail-skeleton";

export function BlogDetail({ documentId }: { documentId: string }) {
  const {
    data: blogDetail,
    isLoading: isBlogDetailLoading,
    isError: isBlogDetailError,
  } = api.blogPost.getById.useQuery({
    id: documentId,
  });

  const {
    data: latestOrRecentBlogs,
    isLoading: isLatestOrRecentBlogsLoading,
    // isError: isLatestOrRecentBlogsError,
  } = api.blogPost.getPaginated.useQuery({
    page: 1,
    pageSize: 5,
  });

  if (isBlogDetailLoading || isLatestOrRecentBlogsLoading) {
    return <BlogDetailSkeleton />;
  }

  if (isBlogDetailError || !blogDetail) {
    return <BlogDetailError />;
  }

  return (
    <section className="bg-off-white">
      <div>
        <div className="relative h-[32rem] w-full overflow-hidden md:h-[26rem] lg:h-[32rem]">
          <Image
            src={blogDetail.thumbnail.url}
            alt={blogDetail.thumbnail.alternativeText || blogDetail.title}
            fill
            className="object-cover"
          />
          <div className="absolute bottom-6 left-4 md:left-6 lg:left-16">
            <TypographyTitle asChild>
              <h1 className="text-4xl text-white lg:text-5xl">{blogDetail.title}</h1>
            </TypographyTitle>
            <p className="mt-2 text-lg font-medium text-white lg:mt-4 lg:text-xl">
              {blogDetail.publishedAt && format(new Date(blogDetail.publishedAt), "dd MMMM yyyy")}
            </p>
          </div>
        </div>
        <div className="container mx-auto mt-16 flex gap-16 px-4 lg:px-0">
          <article className="md:w-3/4">
            {blogDetail.content?.contentVersions?.find((v) => v.type === "latest")?.body ? (
              <BlogDetailArticleViewer
                content={
                  blogDetail.content.contentVersions.find((v) => v.type === "latest")?.body || ""
                }
              />
            ) : (
              <div className="text-[16px] text-gray-900 leading-relaxed">
                <p>
                  Welcome to our blog! This article is currently being prepared. We&apos;re working
                  hard to bring you the latest insights, tips, and stories about boating, yacht
                  charters, and maritime adventures in Sydney Harbour.
                </p>
                <p className="mt-4">
                  Check back soon for the full article, or explore our other blog posts to discover
                  amazing destinations, charter experiences, and boating tips that will help you
                  make the most of your time on the water.
                </p>
              </div>
            )}
          </article>
          <div className="hidden w-1/4 md:block">
            <div className="flex justify-between">
              <h4 className="text-lg font-medium lg:text-xl">Follow us</h4>
              <div className="flex gap-6">
                <a
                  // TODO: Update real URLs later
                  href="https://www.facebook.com/sydneyboathire"
                  target="_blank"
                  className="size-6"
                >
                  <Facebook className="bg-button-black rounded-full p-0.5 text-white" />
                </a>
                <a
                  // TODO: Update real URLs later
                  href="https://www.instagram.com/sydneyboathire"
                  target="_blank"
                  className="size-6"
                >
                  <Instagram className="bg-button-black rounded-md p-0.5 text-white" />
                </a>
              </div>
            </div>
            <h4 className="mt-6 text-lg font-medium lg:mt-12 lg:text-xl">The Latest</h4>
            <div className="mt-5 space-y-5">
              {latestOrRecentBlogs?.data.map((blog) => (
                <article
                  key={blog.id}
                  className="relative h-[8rem] overflow-hidden rounded-sm lg:h-[10rem]"
                >
                  <Link href={`/blog/${blog.documentId}`}>
                    {/* Overlay */}
                    <div className="z-1 absolute inset-0 bg-black/50" />
                    <div className="h-full w-full">
                      <Image
                        src={blog.thumbnail.url}
                        alt={blog.thumbnail.alternativeText || blog.title}
                        className="object-cover"
                        fill
                      />
                    </div>
                    <h5 className="z-2 absolute left-4 top-6 w-4/5 text-xs font-medium text-white lg:left-6 lg:text-sm">
                      {blog.title}
                    </h5>
                    <p className="z-2 absolute bottom-6 left-4 text-[0.625rem] text-white lg:left-6 lg:text-xs lg:font-medium">
                      {blog.publishedAt && format(new Date(blog.publishedAt), "dd MMMM yyyy")}
                    </p>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
      <div className="container mx-auto mt-16 mb-20 lg:mb-32 px-4 lg:px-0">
        <Carousel
          className="w-full mt-6"
          opts={{
            align: "start",
          }}
        >
          <div className="flex justify-between">
            <h4 className="text-sm font-medium uppercase lg:text-xl">Recent Blogs</h4>
            <div className="flex relative">
              <CarouselPrevious className="-left-20" />
              <CarouselNext className="-left-8" />
            </div>
          </div>
          <CarouselContent className="mt-6">
            {latestOrRecentBlogs?.data.map((blog) => (
              <CarouselItem key={blog.id} className="md:basis-1/2 lg:basis-1/3">
                <BlogArticle blog={blog} />
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </div>
    </section>
  );
}
