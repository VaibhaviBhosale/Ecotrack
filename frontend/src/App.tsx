import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { AdminDashboard } from "./components/dashboard/AdminDashboard";
import { CollectorDashboard } from "./components/dashboard/CollectorDashboard";
import { UserDashboard } from "./components/dashboard/UserDashboard";


const queryClient = new QueryClient();
const storedUser = JSON.parse(localStorage.getItem("user") || "{}");

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>


        <Route path="/admin" element={<AdminDashboard user={storedUser} />} />
        <Route path="/collector" element={<CollectorDashboard user={storedUser} />} />
        <Route path="/user" element={<UserDashboard user={storedUser} />} />


          {/* chatgpt code */}
          {/* <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/collector" element={<CollectorDashboard />} />
          <Route path="/user" element={<UserDashboard />} />  */}

           <Route path="/" element={<Index />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
           <Route path="*" element={<NotFound />} />  
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
