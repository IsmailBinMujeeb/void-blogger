"use client";

import * as React from "react";

import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  House,
  BookmarkIcon,
  MagnifyingGlassIcon,
  Folders,
  SparkleIcon,
} from "@phosphor-icons/react";
import { Feather } from "lucide-react";
import { Button } from "./ui/button";
import { usePathname, useRouter } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { VoidAIDialog } from "./voidAiDialog";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  // Note: I'm using state to show active item.
  // IRL you should use the url/router.
  const router = useRouter();
  const pathname = usePathname();
  return (
    <Sidebar
      collapsible="icon"
      className="overflow-hidden *:data-[sidebar=sidebar]:flex-row border-none bg-transparent"
      {...props}
    >
      {/* This is the first sidebar */}
      {/* We disable collapsible and adjust width to icon. */}
      {/* This will make the sidebar appear as icons. */}
      <Sidebar
        collapsible="none"
        className="w-[calc(var(--sidebar-width-icon)+1px)]! border-r"
      >
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton
                size="lg"
                className="md:h-8 md:p-0"
                render={<a href="/feeds" />}
              >
                <div className="flex aspect-square size-8 items-center justify-center rounded-full bg-sidebar-primary text-sidebar-primary-foreground">
                  <img
                    src="/void.png"
                    alt="Image"
                    className="inset-0 size-full object-cover"
                  />
                </div>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupContent className="px-1.5 md:px-0">
              <SidebarMenu>
                <Button
                  onClick={() => router.push("/feeds")}
                  variant={"ghost"}
                  size="icon-lg"
                >
                  <House
                    size={64}
                    weight={pathname === "/feeds" ? "fill" : "regular"}
                  />
                </Button>
                <Button
                  onClick={() => router.push("/explore")}
                  variant={"ghost"}
                  size="icon-lg"
                >
                  <MagnifyingGlassIcon
                    size={64}
                    weight={pathname === "/explore" ? "fill" : "regular"}
                  />
                </Button>
                <Separator className={"bg-zinc-300"} />
                <Button
                  onClick={() => router.push("/bookmarks")}
                  variant={"ghost"}
                  size={"icon-lg"}
                >
                  <BookmarkIcon
                    weight={pathname === "/bookmarks" ? "fill" : "regular"}
                  />
                </Button>
                <Button
                  onClick={() => router.push("/drafts")}
                  variant={"ghost"}
                  size={"icon-lg"}
                >
                  <Folders
                    weight={pathname === "/drafts" ? "fill" : "regular"}
                  />
                </Button>
                <Button
                  onClick={() => router.push("/void-ai")}
                  variant={"ghost"}
                  size={"icon-lg"}
                  aria-label="Open Void AI chat"
                >
                  <SparkleIcon
                    weight={pathname === "/void-ai" ? "fill" : "regular"}
                    color={"#432dd7"}
                  />
                </Button>
                <VoidAIDialog />
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <Tooltip>
            <TooltipTrigger
              onClick={() => router.push("/write")}

              className={
                "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 bg-primary text-primary-foreground hover:bg-primary/80 h-8 gap-1.5 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 mt-auto"
              }
            >
              <Feather />
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Write An Article</p>
            </TooltipContent>
          </Tooltip>

          <NavUser />
        </SidebarFooter>
      </Sidebar>

      {/* This is the second sidebar */}
      {/* We disable collapsible and let it fill remaining space */}
      {/* <Sidebar collapsible="none" className="hidden flex-1 md:flex">
        <SidebarHeader className="gap-3.5 border-b p-4">
          <div className="flex w-full items-center justify-between">
            <div className="text-base font-medium text-foreground">
              {activeItem?.title}
            </div>
          </div>
          <SidebarInput placeholder="Type to search..." />
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup className="px-0">
            <SidebarGroupContent>
              {mails.map((mail) => (
                <a
                  href="#"
                  key={mail.email}
                  className="flex flex-col items-start gap-2 border-b p-4 text-sm leading-tight whitespace-nowrap last:border-b-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                >
                  <div className="flex w-full items-center gap-2">
                    <span>{mail.name}</span>{" "}
                    <span className="ml-auto text-xs">{mail.date}</span>
                  </div>
                  <span className="font-medium">{mail.subject}</span>
                  <span className="line-clamp-2 w-[260px] text-xs whitespace-break-spaces">
                    {mail.teaser}
                  </span>
                </a>
              ))}
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar> */}
    </Sidebar>
  );
}
