import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import Landing from "./pages/Landing";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

const App = () => (
  <React.StrictMode>
    <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            {window.location.pathname === "/" ? <Landing /> : <NotFound />}
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

export default App;
