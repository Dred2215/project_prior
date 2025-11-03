
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginForm from "./pages/LoginForm";
import SignUpForm from "./pages/SignUpForm.tsx";
import CaregiverForm from "./pages/FormSection";
import IAResult from "./pages/IAResult";
import NotFound from "./pages/NotFound";
import AboutUs from "./pages/AboutPage";
import WordTips from "./pages/WordTips";
import PaidPlans from "./pages/PaidPlans";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";
import "./styles/paragraph2.css"; // Importando o CSS para estilização
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/signup" element={<SignUpForm />} />
          <Route path="/" element={<CaregiverForm />} />
          <Route path="/Ia_result" element={<IAResult />} />
          <Route path="/about" element={<AboutUs />} />
          <Route path="/word_tips" element={<WordTips />} />
          <Route path="/paid_plans" element={<PaidPlans />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
