import { User } from "@/types/User";
import { buildN8nUrl } from "@/lib/env";


type ReportPayload = {
  type: "guest report" | "free report" | "premium report";
  user_id: string | number;
  report_id: string | number;
  is_guest: boolean;
  content_report: string;
};

export const getIAUser = (): Pick<User, "user_id" | "plan_id" | "is_guest"> | null => {
  try {
    const userData = localStorage.getItem("currentUser");
    if (!userData) {
      console.warn("Nenhum usuário encontrado no localStorage.");
      return null;
    }
    const user: User = JSON.parse(userData);
    const { user_id, plan_id, is_guest } = user;
    return { user_id, plan_id, is_guest };
  } catch (error) {
    console.error("Erro ao obter o usuário:", error);
    return null;
  }
};

export const sendReportSelect = async (first: {
  user_id: string | number;
  plan_id: number | string;
  report_id: string | number;
  is_guest: boolean;
  report_content: string;
}) => {
  // Definição do tipo de relatório
  let type: ReportPayload["type"] = "guest report";
  if (first.is_guest || first.user_id === "guest" || first.plan_id === "guest") {
    type = "guest report";
  } else if (first.plan_id === 1 || first.plan_id === "1") {
    type = "free report";
  } else if (Number(first.plan_id) >= 2) {
    type = "premium report";
  }

  const responsePayload: ReportPayload = {
    type,
    user_id: first.user_id,
    report_id: first.report_id,
    is_guest: first.is_guest,
    content_report: first.report_content,
  };

  try {
    const response = await fetch(buildN8nUrl("report_select"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(responsePayload)
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    // Espera um array, pega o primeiro objeto
    const reportObj = Array.isArray(data) ? data[0] : data;

    // Extrai os campos importantes
    const {
      report_id,
      type_report,
      content,
      user_id,
      plan_id,
      is_guest,
      requisition
    } = reportObj;

    // Faz o parse do conteúdo se necessário
    let parsedContent = content;
    if (typeof content === "string") {
      try {
        // Remove aspas extras se existirem
        let cleanContent = content;
        if (
          cleanContent.startsWith('"') &&
          cleanContent.endsWith('"')
        ) {
          cleanContent = cleanContent.slice(1, -1);
        }
        // Substitui \\n por \n
        cleanContent = cleanContent.replace(/\\n/g, "\n");
        parsedContent = cleanContent;
      } catch {
        parsedContent = content;
      }
    }

    // Retorna todos os dados relevantes, incluindo os do usuário
    const packageReport = {
      requisition,
      type_report,
      report_id,
      user_id,
      plan_id,
      is_guest,
      content: parsedContent,
    };
    return packageReport;
  } catch (error) {
    console.error("Error sending report to webhook:", error);
    return {
      error: true,
      message: "❌ Erro ao carregar o relatório."
    };
  }
};



// Exemplo (simplificado) de geração de PDF usando jsPDF
// result_IAService.ts
// result_IAService.ts
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export const generatePDFService = async (htmlContent: string) => {
  const PURPLE = [76, 29, 149];
  const GRAY8  = [31, 41, 55];
  const GRAY6  = [75, 85, 99];

  // parse HTML em DOM
  const parser = new DOMParser();
  const docDom = parser.parseFromString(htmlContent, "text/html");
  const container = docDom.getElementById("conteudoRelatorio");
  if (!container) throw new Error("Container não encontrado");

  // cria pdf A4
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const margin = 40;
  const pageHeight = pdf.internal.pageSize.getHeight();
  let cursorY = margin;

  const ensurePage = (h: number) => {
    if (cursorY + h > pageHeight - margin) {
      pdf.addPage();
      cursorY = margin;
    }
  };

    for (const el of Array.from(container.children)) {
      const tag = el.tagName.toLowerCase();

      // ==========================================================
      // FUNÇÃO DE LIMPEZA DE TEXTO
      // Definida aqui para estar acessível a todos os blocos 'if' abaixo.
      // ==========================================================
      const cleanText = (text: string) => {
          if (!text) return "";
          // Regex para remover a maioria dos emojis comuns
          const emojiRegex = /[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F900}-\u{1F9FF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{1FA70}-\u{1FAFF}]/gu;
          return text
              .replace(emojiRegex, '') // Remove emojis
              .replace(/→/g, '-')     // Substitui a seta '→' por um hífen '-'
              .trim();
      };

      // Parágrafo 1: Tabela
      if (tag === "table") {
        const headers = Array.from(el.querySelectorAll("thead th")).map(th => th.textContent?.trim() || "");
        const rows = Array.from(el.querySelectorAll("tbody tr")).map(tr =>
          Array.from(tr.children).map(td => td.textContent?.trim() || "")
        );
        ensurePage(0);
        autoTable(pdf, {
          head: [headers],
          body: rows,
          startY: cursorY,
          margin: { left: margin, right: margin },
          styles: { font: "times", fontSize: 10, textColor: GRAY8, halign: "left" },
          headStyles: { fillColor: PURPLE, textColor: [255,255,255], fontStyle: "bold" },
          alternateRowStyles: { fillColor: [245,245,245] },
          tableLineColor: GRAY6,
          tableLineWidth: 0.2,
        });
        // @ts-ignore
        cursorY = (pdf as any).lastAutoTable.finalY + 24;
      }
      // Parágrafo 1: Resumo
      else if (el.classList.contains("summary")) {
        const title = el.querySelector("strong")?.textContent?.trim() || "";
        const paragraph = el.querySelector("p")?.textContent?.trim() || "";
        pdf.setFont("helvetica", "bold").setFontSize(14).setTextColor(...PURPLE);
        ensurePage(20);
        pdf.text(title, margin, cursorY);
        cursorY += 18;
        pdf.setFont("times", "normal").setFontSize(11).setTextColor(...GRAY8);
        const lines = pdf.splitTextToSize(paragraph, pdf.internal.pageSize.getWidth() - margin * 2);
        ensurePage(lines.length * 14);
        lines.forEach(line => {
          pdf.text(line, margin, cursorY);
          cursorY += 14;
        });
        cursorY += 12;
      }
      // Parágrafo 2
      else if (el.classList.contains("paragraph2")) {
        pdf.addPage();
        cursorY = margin;
        const headerEl = el.querySelector(".paragraph2-title");
        if (headerEl) {
          pdf.setFont("helvetica", "bold").setFontSize(16).setTextColor(...PURPLE);
          ensurePage(24);
          pdf.text(headerEl.textContent?.trim() || "", margin, cursorY);
          cursorY += 28;
        }
        const temas = el.querySelectorAll(".paragraph2-tema");
        for (const tema of Array.from(temas)) {
          const titleEl = tema.querySelector(".tema-title");
          if (titleEl) {
            pdf.setFont("helvetica", "bold").setFontSize(14).setTextColor(...PURPLE);
            ensurePage(18);
            pdf.text(titleEl.textContent?.trim() || "", margin, cursorY);
            cursorY += 24;
          }
          const contentEl = tema.querySelector(".tema-conteudo");
          if (contentEl) {
            pdf.setFont("times", "normal").setFontSize(11).setTextColor(...GRAY8);
            const content = contentEl.textContent?.trim() || "";
            const lines = pdf.splitTextToSize(content, pdf.internal.pageSize.getWidth() - margin * 2);
            ensurePage(lines.length * 14);
            lines.forEach(line => { pdf.text(line, margin, cursorY); cursorY += 14; });
            cursorY += 12;
          }
          const sublists = tema.querySelectorAll(".tema-sublist");
          for (const sublist of Array.from(sublists)) {
            for (const subItem of Array.from(sublist.children)) {
              if (subItem.classList.contains('tema-sub-item')) {
                pdf.setFont("times", "bold").setFontSize(10).setTextColor(...GRAY8);
                ensurePage(12);
                const text = subItem.textContent?.trim() || "";
                const lines = pdf.splitTextToSize(text, pdf.internal.pageSize.getWidth() - margin * 2 - 10);
                lines.forEach(line => {
                  pdf.text(line, margin + 10, cursorY);
                  cursorY += 12;
                });
                cursorY += 4;
              } else if (subItem.classList.contains('tema-sub-bullet')) {
                const raw = subItem.textContent?.trim() || "";
                const cleaned = raw.replace(/^%./, "").trim();
                const isBullet = /^[●○•]/.test(cleaned);
                const textBody = cleaned.replace(/^[●○•]\s*/, "");
                const displayText = isBullet ? `- ${textBody}` : textBody;
                pdf.setFont("times", "normal").setFontSize(10).setTextColor(...GRAY8);
                ensurePage(12);
                const lines = pdf.splitTextToSize(displayText, pdf.internal.pageSize.getWidth() - margin * 2 - 10);
                lines.forEach(line => {
                  pdf.text(line, margin + 10, cursorY);
                  cursorY += 12;
                });
                cursorY += 24;
              }
            }
          }
        }
      }
      // Parágrafo 3
      else if (el.classList.contains("paragraph3")) {
        cursorY += 24;
        const headerEl = el.querySelector(".paragraph3-title");
        if (headerEl) {
            pdf.setFont("helvetica", "bold").setFontSize(16).setTextColor(...PURPLE);
            ensurePage(24);
            pdf.text(cleanText(headerEl.textContent || ""), margin, cursorY);
            cursorY += 28;
        }
        const sections = el.querySelectorAll('div[class^="paragraph3"]');
        for (const section of Array.from(sections)) {
            const titleEl = section.querySelector(".tema-title");
            if (titleEl) {
                pdf.setFont("helvetica", "bold").setFontSize(14).setTextColor(...PURPLE);
                ensurePage(18);
                pdf.text(cleanText(titleEl.textContent || ""), margin, cursorY);
                cursorY += 22;
            }
            const descEl = section.querySelector(".tema-desc");
            if (descEl) {
                pdf.setFont("times", "normal").setFontSize(11).setTextColor(...GRAY8);
                const cleanedContent = cleanText(descEl.textContent || "");
                const lines = pdf.splitTextToSize(cleanedContent, pdf.internal.pageSize.getWidth() - margin * 2);
                ensurePage(lines.length * 14);
                lines.forEach(line => { pdf.text(line, margin, cursorY); cursorY += 14; });
                cursorY += 12;
            }
            const subItems = section.querySelectorAll(".tema-sub");
            for (const subItem of Array.from(subItems)) {
                const raw = cleanText(subItem.textContent || "");
                const isBullet = /^[●○•]/.test(raw);
                const textBody = raw.replace(/^[●○•]\s*/, "");
                const displayText = isBullet ? `- ${textBody}` : textBody;
                pdf.setFont("times", "normal").setFontSize(10).setTextColor(...GRAY8);
                ensurePage(12);
                const lines = pdf.splitTextToSize(displayText, pdf.internal.pageSize.getWidth() - margin * 2 - 10);
                lines.forEach(line => {
                    pdf.text(line, margin + 10, cursorY);
                    cursorY += 12;
                });
                cursorY += 8;
            }
            cursorY += 16;
        }
      }
      // Seção Análise de Comportamento
      else if (el.id === "behavior-analysis") {
        cursorY += 24;
        const mainTitleEl = el.querySelector("h3");
        if (mainTitleEl) {
            pdf.setFont("helvetica", "bold").setFontSize(16).setTextColor(...PURPLE);
            ensurePage(24);
            pdf.text(cleanText(mainTitleEl.textContent || ""), margin, cursorY);
            cursorY += 28;
        }
        for (const child of Array.from(el.children)) {
            if (child.tagName.toLowerCase() === 'h4') {
                pdf.setFont("helvetica", "bold").setFontSize(14).setTextColor(...PURPLE);
                ensurePage(18);
                pdf.text(cleanText(child.textContent || ""), margin, cursorY);
                cursorY += 22;
            }
            else if (child.tagName.toLowerCase() === 'table') {
                const headers = Array.from(child.querySelectorAll("thead th")).map(th => th.textContent?.trim() || "");
                const rows = Array.from(child.querySelectorAll("tbody tr")).map(tr =>
                    Array.from(tr.children).map(td => td.textContent?.trim() || "")
                );
                ensurePage(0);
                autoTable(pdf, {
                    head: [headers],
                    body: rows,
                    startY: cursorY,
                    margin: { left: margin, right: margin },
                    styles: { font: "times", fontSize: 10, textColor: GRAY8, halign: "left" },
                    headStyles: { fillColor: PURPLE, textColor: [255, 255, 255], fontStyle: "bold" },
                });
                // @ts-ignore
                cursorY = (pdf as any).lastAutoTable.finalY + 24;
            }
        }
      }
      // Seção Intervenções
      else if (el.id === "non-pharm-interventions") {
        cursorY += 24;
        const mainTitleEl = el.querySelector("h3");
        if (mainTitleEl) {
            pdf.setFont("helvetica", "bold").setFontSize(16).setTextColor(...PURPLE);
            ensurePage(24);
            pdf.text(cleanText(mainTitleEl.textContent || ""), margin, cursorY);
            cursorY += 28;
        }
        const tableEl = el.querySelector("table");
        if (tableEl) {
            const headers = Array.from(tableEl.querySelectorAll("thead th")).map(th => th.textContent?.trim() || "");
            const rows = Array.from(tableEl.querySelectorAll("tbody tr")).map(tr =>
                Array.from(tr.children).map(td => td.textContent?.trim() || "")
            );
            ensurePage(0);
            autoTable(pdf, {
                head: [headers],
                body: rows,
                startY: cursorY,
                margin: { left: margin, right: margin },
                styles: { font: "times", fontSize: 10, textColor: GRAY8, halign: "left" },
                headStyles: { fillColor: PURPLE, textColor: [255, 255, 255], fontStyle: "bold" },
            });
            // @ts-ignore
            cursorY = (pdf as any).lastAutoTable.finalY + 24;
        }
      }

  } // Fim do loop principal
  pdf.save("PriorCare_FullReport.pdf");
};
