"use client";

import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";
import { ContentType } from "@workspace/schemas/content";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { useEffect } from "react";

import ContentList from "./_component/list";
import { useContentType } from "./_hooks/content-type";
import { useContentTableStore } from "./_store/content-provider";

const tabs: { name: string; value: ContentType; permission: PermissionRequirements }[] = [
  {
    name: "Blog Posts",
    value: "blog",
    permission: {
      type: "all",
      permissions: [FeatureActions[Feature.BlogPost].find],
    },
  },
  {
    name: "Vessels",
    value: "vessel",
    permission: {
      type: "all",
      permissions: [FeatureActions[Feature.VesselPost].find],
    },
  },
  {
    name: "Events",
    value: "event",
    permission: {
      type: "all",
      permissions: [FeatureActions[Feature.EventPost].find],
    },
  },
  {
    name: "Services",
    value: "service",
    permission: {
      type: "all",
      permissions: [FeatureActions[Feature.ServicePost].find],
    },
  },
  {
    name: "Other",
    value: "other",
    permission: {
      type: "all",
      permissions: [FeatureActions[Feature.OtherPost].find],
    },
  },
];

export default function ContentPage() {
  const [type, setType] = useContentType();

  const { setFilters, setSort } = useContentTableStore((state) => state);

  useEffect(() => {
    setFilters({ type, title: undefined, state: undefined });
    setSort({ sortBy: "createdAt", sortOrder: "desc" });
  }, [type, setFilters, setSort]);

  return (
    <Tabs defaultValue={type} className="h-full w-full">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger value={tab.value} onClick={() => setType(tab.value)} key={tab.value}>
            {tab.name}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value={type}>
        <ContentList type={type} />
      </TabsContent>
    </Tabs>
  );
}
