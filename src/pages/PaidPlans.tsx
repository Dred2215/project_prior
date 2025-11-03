import React, { useState, useEffect } from 'react';
import Header from '@/components/ui/Header';
import { useNavigate } from 'react-router-dom';
import { User } from '@/types/User';
import { identifyUser, applyPlanRestrictions } from '@/services/paidPlans';
import { buildN8nUrl } from "@/lib/env";

const PaidPlans: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<Pick<User, "is_guest" | "plan_id" | "user_id"> | null>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const closeDropdown = () => setIsDropdownOpen(false);

  useEffect(() => {
    const identifiedUser = identifyUser();
    setUser(identifiedUser);
  }, []);

  const handlePlanSubmit = async (e: React.FormEvent<HTMLFormElement>, plan: any) => {
    e.preventDefault();
    const confirmMsg = `You have selected the plan "${plan.name}". Confirm purchase?`;
    if (!window.confirm(confirmMsg)) return;

    const formData = new FormData();
    formData.append("plan_id", String(plan.plan_id));
    formData.append("name", plan.name);
    formData.append("price", plan.price);
    formData.append("duration_days", String(plan.duration_days));
    formData.append("description", plan.description);
    formData.append("userId", String(user?.user_id || "")); // Adiciona o userId
    formData.append("is_guest", user?.is_guest ? "true" : "false"); // Adiciona o is_guest

    try {
      const response = await fetch(buildN8nUrl("resposta_Planos"), {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
     

      if (result.success) {
        alert(`✅ Success: ${result.message}`);
        navigate("/"); // redirecionamento após compra
      } else {
        if (result.redirect_url) {
          alert(result.message || "Invalid session. Redirecting to login...");
          navigate("/login");
        } else {
          alert(`❌ Error: ${result.message || "Something went wrong."}`);
        }
      }
    } catch (error: any) {
      console.error("❌ Falha:", error);
      alert("Connection error: " + error.message);
    }
  };

  const plans = [
    {
      plan_id: 1,
      name: "Free",
      price: "0.00",
      duration_days: 30,
      description: "Free plan with basic access.",
      label: "R$ 0",
      features: [
        "Basic access to tools",
        "Limit of X reports per month",
        "No priority support",
      ],
    },
    {
      plan_id: 2,
      name: "Medium",
      price: "45.00",
      duration_days: 30,
      description: "Medium plan with extra features.",
      label: "R$ 45",
      features: [
        "Basic access to tools",
        "Limit of X reports per month",
        "File uploads",
        "With priority support",
      ],
    },
    {
      plan_id: 3,
      name: "Advanced",
      price: "70.00",
      duration_days: 30,
      description: "Advanced plan with full features.",
      label: "R$ 70",
      features: [
        "Basic access to tools",
        "Unlimited reports per month",
        "Register up to 5 elderly profiles",
        "File uploads",
        "With priority support",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pt-20">
        <div className="relative h-48 bg-[#6DCCA3] flex items-center justify-center text-white">
          <h2 className="text-3xl font-bold">Paid Plan Benefits</h2>
        </div>

        {/* Page Content */}
        <div className="max-w-5xl mx-auto px-4 py-8">
          <p className="text-gray-800 mb-8 leading-relaxed">
            Choose the plan that best suits your needs...
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan, idx) => {
              const restrictions = user ? applyPlanRestrictions(user, String(plan.plan_id)) : { disabled: false, redirect: false };

              return (
                <form
                  key={idx}
                  onSubmit={(e) => handlePlanSubmit(e, plan)}
                  className={`border-2 ${restrictions.disabled ? "border-gray-400 bg-gray-200" : "border-green-500 bg-green-100"} text-gray-800 rounded-md p-6 flex flex-col items-center`}
                >
                  <h3 className="text-xl font-bold mb-2">{plan.name}</h3>
                  <span className="text-2xl font-semibold mb-4">{plan.label}</span>
                  <ul className="list-disc list-inside space-y-1 mb-4">
                    {plan.features.map((f, i) => (
                      <li key={i}>{f}</li>
                    ))}
                  </ul>
                  <button
                    type="submit"
                    disabled={restrictions.disabled}
                    className={`py-2 px-4 rounded-md transition duration-300 ease-in-out ${
                      restrictions.disabled ? "bg-gray-400 cursor-not-allowed" : "bg-green-500 hover:bg-green-600 text-white"
                    }`}
                  >
                    {restrictions.disabled ? "Current Plan" : "Choose"}
                  </button>
                </form>
              );
            })}
          </div>
        </div>
      </main>

      <div
        className={`fixed inset-0 z-40 ${isDropdownOpen ? "block" : "hidden"}`}
        onClick={closeDropdown}
      />
    </div>
  );
};

export default PaidPlans;
