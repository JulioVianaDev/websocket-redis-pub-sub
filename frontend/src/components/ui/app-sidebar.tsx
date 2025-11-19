"use client";

import * as React from "react";
import {
    AudioWaveform,
    BookOpen,
    Command,
    Frame,
    GalleryVerticalEnd,
    LayoutDashboardIcon,
    Map,
    PieChart,
    School2,
    User2Icon,
    Anchor,
    GraduationCapIcon,
    Calendar,
    Settings,
    Database,
    BarChart,
    Brain,
    MessageCircle,
} from "lucide-react";
import { useLocation } from "@tanstack/react-router";
import { useUserStore } from "@/zustand/user.store";
import { RoleType } from "@global-types/user";
import { useTranslation } from "@/contexts/TranslationsContext";

import { NavProjects } from "@/components/nav-projects";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { NavMain } from "../nav-main";

// Add role permissions to navigation items
const getNavigationData = (t: (key: string) => string) => ({
    navMain: [
        // {
        //     title: "Escolas",
        //     url: "schools",
        //     icon: School2,
        //     isActive: true,
        //     allowedRoles: ["ADMIN", "SECRETARY"] as RoleType[],
        //     items: [
        //         {
        //             title: "Escolas",
        //             url: "/schools",
        //             allowedRoles: [
        //                 "ADMIN",
        //                 "SECRETARY",
        //             ] as RoleType[],
        //         },
        //         {
        //             title: "Turmas",
        //             url: "/classrooms",
        //             allowedRoles: [
        //                 "ADMIN",
        //                 "SECRETARY",
        //                 "TEACHER",
        //             ] as RoleType[],
        //         },
        //     ],
        // },
        {
            title: t("sidebar.chat"),
            url: "#",
            icon: MessageCircle,
            allowedRoles: ["ADMIN", "USER"] as RoleType[],
            items: [
                {
                    title: t("sidebar.calendar"),
                    url: "/calendar",
                    allowedRoles: ["ADMIN", "USER"] as RoleType[],
                },
                {
                    title: t("sidebar.chat"),
                    url: "/chat",
                    allowedRoles: ["ADMIN", "USER"] as RoleType[],
                },
                {
                    title: t("sidebar.scheduleProfiles"),
                    url: "/schedules",
                    allowedRoles: ["ADMIN", "USER"] as RoleType[],
                },
            ],
        },
    ],
    projects: [
        // {
        //     name: "Design Engineering",
        //     url: "#",
        //     icon: Frame,
        //     allowedRoles: ["ADMIN"] as RoleType[],
        // },
    ],
});


const filterNavItems = (
    items: any[],
) => {
    return items
};

export function AppSidebar({
    ...props
}: React.ComponentProps<typeof Sidebar>) {
    const { t } = useTranslation();
    const { pathname } = useLocation();
    const user = useUserStore((state) => state.userAuth);

    const isCalendarPage = pathname === "/calendar";

    const data = React.useMemo(() => getNavigationData(t), [t]);

    const filteredNavMain = React.useMemo(() => {
        return filterNavItems(data.navMain, );
    }, [data.navMain, ]);

    const filteredProjects = React.useMemo(() => {
        return filterNavItems(data.projects, );
    }, [data.projects, ]);

    return (
        <div className="relative">
            <Sidebar
                collapsible="icon"
                {...props}
            >
                <div className="w-full flex justify-start items-center border-b">
                    <SidebarTrigger />
                </div>
                {/*
                 <SidebarHeader>
                    <TeamSwitcher teams={data.teams} />
                </SidebarHeader>
                */}
                <SidebarContent>
                    <NavMain items={filteredNavMain} />
                    {/* <NavProjects projects={filteredProjects} /> */}
                    {/* <SidebarGroup className="px-1">
                        {isCalendarPage ? <SidebarCalendar /> : null}
                    </SidebarGroup>
                    {isCalendarPage && (
                        <SidebarGroup className="px-1 mt-3 pt-4 border-t">
                            <SidebarGroupLabel className="uppercase text-muted-foreground/65">
                                Calendars
                            </SidebarGroupLabel>
                            <SidebarGroupContent>
                                <SidebarMenu>
                                    {etiquettes.map((item) => (
                                        <SidebarMenuItem
                                            key={item.id}
                                        >
                                            <SidebarMenuButton
                                                asChild
                                                className="relative rounded-md [&>svg]:size-auto justify-between has-focus-visible:border-ring has-focus-visible:ring-ring/50 has-focus-visible:ring-[3px]"
                                            >
                                                <span>
                                                    <span className="font-medium flex items-center justify-between gap-3">
                                                        <Checkbox
                                                            id={
                                                                item.id
                                                            }
                                                            className="sr-only peer"
                                                            checked={isColorVisible(
                                                                item.color,
                                                            )}
                                                            onCheckedChange={() =>
                                                                toggleColorVisibility(
                                                                    item.color,
                                                                )
                                                            }
                                                        />
                                                        <RiCheckLine
                                                            className="peer-not-data-[state=checked]:invisible"
                                                            size={16}
                                                            aria-hidden="true"
                                                        />
                                                        <label
                                                            htmlFor={
                                                                item.id
                                                            }
                                                            className="peer-not-data-[state=checked]:line-through peer-not-data-[state=checked]:text-muted-foreground/65 after:absolute after:inset-0"
                                                        >
                                                            {
                                                                item.name
                                                            }
                                                        </label>
                                                    </span>
                                                    <span
                                                        className="size-1.5 rounded-full bg-(--event-color)"
                                                        style={
                                                            {
                                                                "--event-color": `var(--color-${item.color}-400)`,
                                                            } as React.CSSProperties
                                                        }
                                                    ></span>
                                                </span>
                                            </SidebarMenuButton>
                                        </SidebarMenuItem>
                                    ))}
                                </SidebarMenu>
                            </SidebarGroupContent>
                        </SidebarGroup>
                    )} */}
                </SidebarContent>
            </Sidebar>
        </div>
    );
}
