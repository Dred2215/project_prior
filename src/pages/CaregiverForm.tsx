import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/ui/Header";
import FormFull from "@/components/ui/form";
import FileUploadModal from "@/components/ui/FileUploadModal";
import { fetchAuthenticatedUser } from "@/services/homeService";
import { processUploadedFiles, fetchWebhookData, getStoredWebhookData } from "@/services/filesService";
import { buildN8nUrl } from "@/lib/env";

const Home = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [hasFile, setHasFile] = useState<boolean | null>(null);

  const [uploading, setUploading] = useState(false);
  const [dotCount, setDotCount] = useState(0);

  const [clearing, setClearing] = useState(false);
  const [clearDotCount, setClearDotCount] = useState(0);

  // busca o status do webhook assim que a página monta
  useEffect(() => {
    (async () => {
      try {
        const data = (await fetchWebhookData()) ?? getStoredWebhookData();
        setHasFile(Boolean(data?.hasFile));
      } catch {
        setHasFile(false);
      }
    })();
  }, []);



  useEffect(() => {
    (async () => {
      const user = await fetchAuthenticatedUser();
      if (user) {
        setUser(user);
        localStorage.setItem("currentUser", JSON.stringify(user));
      } else {
        const guestUser = {
          user_id: "guest",
          is_guest: true,
          plan_id: "0",
        };
        setUser(guestUser);
        localStorage.setItem("currentUser", JSON.stringify(guestUser));
      }
    })();
  }, []);

  // animação dos pontinhos para ambos
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (uploading) {
      interval = setInterval(() => setDotCount(prev => (prev + 1) % 4), 500);
    } else if (clearing) {
      interval = setInterval(() => setClearDotCount(prev => (prev + 1) % 4), 500);
    } else {
      setDotCount(0);
      setClearDotCount(0);
    }
    return () => clearInterval(interval);
  }, [uploading, clearing]);


  const handleFilesUpload = async (files: File[]) => {
    setUploading(true);
    try {
      const content = await processUploadedFiles(files);
      const flag = content.trim().length > 0;
      setHasFile(flag);
      setIsModalOpen(false);
    } catch (err) {
      console.error(err);
      setHasFile(false);
    } finally {
      setUploading(false);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setUploading(false);    // <— aqui resetamos o loading
    setDotCount(0);
  };

  const handleClearFile = async () => {
    setClearing(true);
    try {
      await fetch(buildN8nUrl("fd8527a7-6f0d-45b0-9d21-11e2e5f8c048"), {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "remove" }),
      });
      localStorage.removeItem("webhookResponse");
      window.location.reload();
    } catch (error) {
      console.error("Failed to call webhook:", error);
    } finally {
      setClearing(false);
    }
  };


  return (
    <div className="min-h-screen bg-white text-black font-didact">
      <Header />
      <main className="pt-20 px-4 max-w-5xl mx-auto">
        {/* Banner */}
        <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded-md mb-6">
          <h2 className="text-2xl mb-2 font-raleway">
            Individuals with Dementia from Diverse Cultural Backgrounds
          </h2>
          <p className="text-gray-700 leading-relaxed">
            Please complete all the fields in the questionnaire. The more detailed
            and complete your responses, the more accurate and helpful the
            recommendations will be.
          </p>
        </div>

        <div className="flex justify-end mb-6 relative gap-4">
          {/* Add File Button */}
          {hasFile === false && (
            <>
              <button
                type="button"
                onClick={() => setIsModalOpen(true)}
                disabled={user?.plan_id === "1" || user?.user_id === "guest" || uploading}
                className={`font-semibold py-2 px-4 rounded-md transition duration-300 ease-in-out ${
                  user?.plan_id === "1" || user?.user_id === "guest"
                    ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                    : "bg-purple-700 hover:bg-purple-800 text-white"
                }`}
              >
                {uploading ? `Loading${".".repeat(dotCount)}` : "Add File"}
              </button>
              {(user?.plan_id === "1" || user?.user_id === "guest") && (
                <span className="absolute top-full mt-2 text-sm text-gray-700">
                  Button only for premium users
                </span>
              )}
            </>
          )}

          {/* Clear File Button */}
          {hasFile !== false && !(user?.plan_id === "1" || user?.user_id === "guest") && (
            <button
              type="button"
              onClick={handleClearFile}
              disabled={clearing}
              className="font-semibold py-2 px-4 rounded-md transition duration-300 ease-in-out bg-purple-700 hover:bg-purple-800 text-white disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
            >
              {clearing ? `Clearing${".".repeat(clearDotCount)}` : "Clear File"}
            </button>
          )}
        </div>



        {/* File upload modal */}
        {isModalOpen && (
          <FileUploadModal
            onClose={handleModalClose}
            onUpload={handleFilesUpload}
          />
        )}

        {/* 2️⃣ Só renderiza o form quando soubermos hasFile */}
        {hasFile === null ? (
          <div className="flex items-center justify-center h-64">
            <p>Loading form…</p>
          </div>
        ) : (
          <FormFull hasFile={hasFile} />
        )}
      </main>
    </div>
  );
};

export default Home;
