import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import AdminAgents from "./pages/AdminAgents";
import Index from "./pages/Index";
import NewInquiry from "./pages/NewInquiry";
import NotFound from "./pages/NotFound";
import PreviousInquiries from "./pages/PreviousInquiries";
import { TooltipProvider } from "./components/ui/tooltip";
import { Toaster } from "sonner";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      {/* <Sonner /> */}
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/new-inquiry" element={<NewInquiry />} />
          <Route path="/inquiries" element={<PreviousInquiries />} />
          <Route path="/admin" element={<AdminAgents />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
