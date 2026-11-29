import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsContent, TabsTrigger } from "@/components/ui/tabs";
import { IUser } from "@/models/user.model";
import { IFollower } from "@/models/followers.model";
import Blog from "./blog";
import { IFeed } from "./feeds-blog";

export interface IProfile extends IUser {
  articles: IFeed[];
  bookmarks: IFeed[];
  followers: IFollower[];
}

export default function Profile({ props }: { props: { profile: IProfile } }) {
  return (
    <div className="min-h-dvh">
      <div className="relative mx-auto flex w-full max-w-3xl flex-col p-6 py-10">
        <div className="mb-4 flex items-center gap-8 max-[24rem]:gap-4">
          <div className="flex items-center gap-4">
            <Avatar className="size-28 border max-[24rem]:size-20 sm:size-40">
              <AvatarImage alt="User avatar" src={props.profile.image} />
              <AvatarFallback className="font-medium text-2xl">
                {props.profile.name}
              </AvatarFallback>
            </Avatar>
          </div>
          <div className="flex flex-col gap-0.5 sm:gap-1">
            <span className="font-medium text-lg tracking-tight sm:text-2xl">
              {props.profile.name}
            </span>
            <span className="text-muted-foreground sm:text-lg">
              {props.profile.email}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8 border-b">
        <Tabs className="mx-auto w-full max-w-3xl px-6" defaultValue="profile">
          <ScrollArea className="mask-r-from-95%">
            <TabsList variant="line">
              <TabsTrigger value="articles">Articles</TabsTrigger>
              <TabsTrigger value="bookmarks">Bookmarks</TabsTrigger>
            </TabsList>

            <ScrollBar orientation="horizontal" />
          </ScrollArea>
          <TabsContent value="articles">
            <Blog posts={props.profile.articles} user={props.profile.name} />
          </TabsContent>
          <TabsContent value="bookmarks">
            <Blog posts={props.profile.bookmarks} user={props.profile.name} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}