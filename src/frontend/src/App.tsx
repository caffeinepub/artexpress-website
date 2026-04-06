import { Toaster } from "@/components/ui/sonner";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree";

const router = createRouter({ routeTree });

export default function App() {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster
        theme="dark"
        toastOptions={{
          classNames: {
            toast: "bg-surface-2 border border-gold/30 text-foreground",
            title: "text-foreground font-sans",
            description: "text-muted-foreground",
          },
        }}
      />
    </>
  );
}
