import React, { useState, useEffect } from "react";
import DOMPurify from "dompurify";
import Header from "@/components/ui/Header";
import { generatePDFService } from "@/services/result_IAService";
import { buildN8nUrl } from "@/lib/env";
import "../styles/paragraph2.css"; // Importando o CSS para estilização

const IAResult: React.FC = () => {
  const [htmlReport, setHtmlContent] = useState<string>("Carregando relatório...");
  const [htmlEdited, setHtmlReportEdited ] = useState<string>("");
  const [reportType, setReportType] = useState<string>("");
  const [editContent, setEditContent] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false); // loading state

  useEffect(() => {
    const fetchAndSetReport = async () => {
      const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
      let type = "guest report";
      if (!user || user.is_guest || user.user_id === "guest" || user.plan_id === "1") {
        type = "guest report";
      } else if (Number(user.plan_id) >= 2) {
        type = "premium report";
      }
      setReportType(type);

      try {
        const res = await fetch(buildN8nUrl("IA_report_generate"));
        if (!res.ok) throw new Error(`Status ${res.status}`);
        const html = await res.text();

      
        setHtmlContent(html);
      } catch (err: any) {
        console.error("Erro ao buscar relatório:", err);
        setHtmlContent(`<p style="color:red;">❌ Erro ao carregar relatório: ${err.message}</p>`);
      }
    };

    fetchAndSetReport();
  }, []);


  const fetchEditedReport = async () => {
    try {
      const res = await fetch(buildN8nUrl("IA_report_edited"));
      if (!res.ok) throw new Error(`Status ${res.status}`);
      const html = await res.text();
      setHtmlReportEdited(html);
    } catch {
      // se preferir, pode silenciosamente falhar e deixar htmlReportEdited vazio
    }
  };


  const handleGeneratePDF = async () => {
    const container = document.getElementById("conteudoRelatorio");
    if (container) {
      await generatePDFService(container.outerHTML);
    }
  };

  const handleSendEdit = async () => {
    setLoading(true);
    try {
      const payload = {
        user_id: JSON.parse(localStorage.getItem("currentUser") || "{}").user_id || "guest",
        editedHtml: editContent
      };
      const res = await fetch(buildN8nUrl("report_edit"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error(res.statusText);
      const responseData = await res.json();
      if (responseData.status === "success" && responseData.tag === "report_edited") {
        alert("Edição enviada e relatório atualizado com sucesso!");
        await fetchEditedReport();
        setEditContent("");
      } else {
        alert("Falha ao enviar edição: resposta inesperada do servidor.");
      }
    } catch (err: any) {
      console.error("Erro ao enviar edição:", err);
      alert(`Falha ao enviar edição: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  
  const extractIframeSrcdoc = (raw: string) => {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(raw, "text/html");
      const iframe = doc.querySelector("iframe");
      if (iframe && iframe.getAttribute("srcdoc")) {
        return iframe.getAttribute("srcdoc") || raw;
      }
      return raw;
    } catch {
      return raw;
    }
  };



  return (
    <div className="min-h-screen bg-gray-100">
      <Header />
      <main className="max-w-5xl mx-auto pt-40 pb-10 px-4">

        
        {/* Exibe o HTML vindo do webhook */}
        <div
          id="conteudoRelatorio"
          className="bg-white p-6 rounded shadow border"
          dangerouslySetInnerHTML={{
            __html: DOMPurify.sanitize(
              extractIframeSrcdoc(htmlEdited || htmlReport),
              {
                ADD_TAGS: ["style"], // preserva <style>
                ADD_ATTR: ["style", "class", "id"]
              }
            )
          }}
        ></div>

        <div className="mt-4 text-right text-xs text-gray-400">
          Report type: <span className="font-bold">{reportType}</span>
        </div>

        {/* Botões de ação */}
        <div className="text-center mt-6 flex flex-col gap-4">
          <button
            onClick={handleGeneratePDF}
            className="px-4 py-2 bg-yellow-400 text-black font-bold rounded"
          >
            DOWNLOAD PDF
          </button>

          {/* Textarea para edição */}
          <textarea
            className="w-full p-3 border rounded shadow-inner min-h-[100px] text-sm"
            placeholder="Faça suas edições aqui..."
            value={editContent}
            onChange={e => setEditContent(e.target.value)}
          />

          {/* Botão de editar com animação de spin */}
          <button
            onClick={handleSendEdit}
            disabled={loading}
            className={`px-4 py-2 font-bold rounded flex items-center justify-center ${
              loading ? "bg-blue-300 cursor-not-allowed" : "bg-blue-500 text-white"
            }`}
          >
            {loading && (
              <svg
                className="animate-spin h-5 w-5 mr-2 border-t-2 border-b-2 border-white rounded-full"
                viewBox="0 0 24 24"
              />
            )}
            {loading ? "ENVIANDO..." : "ENVIAR EDIÇÃO"}
          </button>
        </div>
      </main>
    </div>
  );
};

export default IAResult;
