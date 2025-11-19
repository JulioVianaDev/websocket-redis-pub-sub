import {
    createRootRoute,
    Outlet,
    redirect,
    useLocation,
    useMatches,
} from "@tanstack/react-router";
import Navbar from "../components/navbar";
import { SidebarProvider } from "../components/ui/sidebar";
import { AppSidebar } from "../components/ui/app-sidebar";
import { useUserStore } from "../zustand/user.store";
import { useGetUserById } from "../hooks/query/user/user.query";
import useSocketNest from "@/api/useSocketNest";

const PUBLIC_ROUTES = ["/login", "/register"];

const isPublicRoute = (pathname: string): boolean => {
    return PUBLIC_ROUTES.some((route) => pathname.startsWith(route));
};

export const Route = createRootRoute({
    component: Root,
    context: (ctx) => ({
        hideLayout: false,
        isPublic: false,
    }),
    beforeLoad: ({ location }) => {
        const { userAuth } = useUserStore.getState();
        const isPublic = isPublicRoute(location.pathname);

        if (!userAuth && !isPublic) {
            throw redirect({
                to: "/login",
                search: {
                    redirect: location.pathname,
                },
            });
        }

        if (userAuth && isPublic) {
            throw redirect({
                to: "/inicio",
            });
        }
    },
});

function Root() {
    const { userAuth } = useUserStore();
    const matches = useMatches();
    const location = useLocation();

    // All hooks must be called at the top level, before any conditional returns
    useGetUserById(userAuth?.id);
    useSocketNest();

    const hideLayout = matches.some(
        (match) => match.context?.hideLayout === true,
    );

    const isPublic = isPublicRoute(location.pathname);

    if (hideLayout || isPublic) {
        return <Outlet />;
    }

    if (!userAuth) {
        return null;
    }

    return (
            <SidebarProvider>
                <AppSidebar />
                <main className="w-full min-h-100vh flex justify-between flex-col">
                    <div>
                        <Navbar />
                        <Outlet />
                    </div>
                    <footer className="h-16 mt-6 w-full border-t-2 border-primary flex justify-center items-center">
                        <p>
                            &copy; 2025 Ws System
                        </p>
                    </footer>
                </main>
            </SidebarProvider>
    );
}
