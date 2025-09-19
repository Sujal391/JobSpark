"use client";

import { Home, Briefcase, ChevronUp } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { fetchApi } from "@/lib/fetchApi";
import Cookies from "js-cookie";

const items = [
  {
    title: "Dashboard",
    url: "/client/dashboard",
    icon: Home,
  },
  {
    title: "Publish Jobs",
    url: "/client/publish-jobs",
    icon: Briefcase,
  },
];

export function AppSidebar({ user }: any) {
  const pathname = usePathname();
  const router = useRouter();

  const logOut = async () => {
    try {
      const res = await fetchApi("/user-auth/logout", { method: "POST" });
      if (res) {
        Cookies.remove("token");
        Cookies.remove("userRole");
        router.refresh();
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <Sidebar className="text-white" collapsible="icon">
      <SidebarContent className="bg-gray-900">
        <SidebarGroup>
          <SidebarGroupLabel className="text-yellow-400 text-xl font-bold text-center py-6">
            QAliber
          </SidebarGroupLabel>
          <div className="border-b border-gray-700 mb-2" />
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link
                      href={item.url}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-colors
                        ${
                          pathname === item.url
                            ? "bg-gray-800 text-yellow-400 font-bold"
                            : "text-white hover:bg-gray-800"
                        }`}
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="group-data-[collapsible=icon]:hidden">
                        {item.title}
                      </span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="bg-gray-900">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton className="bg-gray-800 flex items-center h-10 gap-3 mb-10 px-2 py-2 rounded-lg hover:bg-gray-700 transition-colors border cursor-pointer">
                  <Avatar>
                    <AvatarImage
                      src={(user && user?.image) || "/default-profile.png"}
                    />
                    <AvatarFallback>
                      {user && user?.firstName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-lg text-white group-data-[collapsible=icon]:hidden">
                    {user && `${user?.firstName} ${user?.lastName}`}
                  </span>
                  <ChevronUp className="ml-auto text-white group-data-[collapsible=icon]:hidden" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="right"
                sideOffset={5}
                collisionPadding={10}
                className="bg-gray-800 text-white border border-gray-700 w-[--radix-popper-anchor-width]"
              >
                <DropdownMenuItem className="hover:bg-gray-700 cursor-pointer" onClick={() => router.push("/client/profile")}>
                  <span>Your Profile</span>
                </DropdownMenuItem>
                <DropdownMenuItem className="hover:bg-gray-700">
                  <span onClick={logOut}>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
