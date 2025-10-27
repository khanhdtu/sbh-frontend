import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react";
import React from "react";

export type RecentBlog = {
  id: string | number;
  imageUrl: string;
  createdAt: string;
  title: string;
  description: string;
};

const exampleData: Array<RecentBlog> = [
  {
    id: 1,
    imageUrl: "https://images.unsplash.com/photo-1464983953574-0892a716854b?fit=crop&w=600&q=80",
    createdAt: "1 Jan 2022",
    title: "How To Rent A Boat In Sydney Harbour For Your Parties",
    description:
      "Whether you're celebrating a birthday in Boats, special occasions, or work event, there's truly no better way to...",
  },
  {
    id: 2,
    imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?fit=crop&w=600&q=80",
    createdAt: "1 Jan 2023",
    title: "The Best Party Boat Hire Sydney Has to Offer",
    description:
      "Some boat quality is for an all-in-one cruise, birthday party, or wedding. Boatdeck in Sydney truly make it an unforgettable...",
  },
  {
    id: 3,
    imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?fit=crop&w=600&q=80",
    createdAt: "1 Jan 2023",
    title: "Cruises from Sydney: The Ultimate Guide to Planning Your Vacation",
    description:
      "Sydney is a spectacular city, no matter what time of year. Whether you want to see the lights or relax...",
  },
];

const RecentBlogCard = ({ item }: { item: RecentBlog }) => {
  return (
    <div className="flex flex-col h-full">
      {/* Image */}
      <div className="relative w-full" style={{ height: '240px' }}>
        <img
          src={item.imageUrl}
          alt={item.title}
          className="w-full h-full object-cover rounded-xl"
        />
      </div>
      {/* Content */}
      <div className="flex flex-col flex-1 gap-2 pt-4 pb-6">
        {/* Date */}
        <span className="text-xs text-gray-400 mb-1">{item.createdAt}</span>
        {/* Title */}
        <h3 className="text-lg font-semibold text-gray-800 leading-tight mb-1">
          {item.title}
        </h3>
        {/* Description (limit to 3 lines) */}
        <p
          className="text-sm text-gray-500 mb-4 flex-1 line-clamp-3"
          style={{
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {item.description}
        </p>
        {/* Read Article link */}
        <a
          href="#"
          className="inline-flex items-center mt-auto text-[15px] font-semibold text-red-500 group w-fit"
        >
          Read Article
          <ArrowRightIcon className="ml-2 group-hover:translate-x-1 transition-transform" size={20} />
        </a>
      </div>
    </div>
  );
};

export const RecentBlogs = ({ data = exampleData }: { data?: Array<RecentBlog> }) => {
  return (
    <div className="w-full p-8 md:p-16 flex flex-col gap-8 xl:gap-12">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-semibold text-gray-500">RECENT BLOGS</h2>
        <div className="w-fit flex flex-row gap-2 items-center">
          <ArrowLeftIcon size={24} color="#6a7282" />
          <ArrowRightIcon size={24} color="#6a7282" />
        </div>
      </div>
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {data.map((item, index) => (
          <RecentBlogCard item={item} key={`${index}-${item.id}`} />
        ))}
      </div>
    </div>
  );
};
