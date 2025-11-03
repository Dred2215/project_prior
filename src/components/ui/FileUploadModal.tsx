import React, { useState, useEffect } from "react";

type FileUploadModalProps = {
  onClose: () => void;
  onUpload: (files: File[]) => Promise<void>; // agora assume que retorna Promise
};

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  onClose,
  onUpload,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  
  // estados para o spinner do botão
  const [uploading, setUploading] = useState(false);
  const [dotCount, setDotCount] = useState(0);

  // animação dos "..." enquanto uploading === true
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (uploading) {
      interval = setInterval(() => {
        setDotCount(prev => (prev + 1) % 4); // 0,1,2,3,0…
      }, 500);
    } else {
      setDotCount(0);
    }
    return () => clearInterval(interval);
  }, [uploading]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const filesArray = Array.from(e.target.files);
    if (filesArray.length + selectedFiles.length > 10) {
      alert("You can only upload up to 10 files.");
      return;
    }
    setSelectedFiles(prev => [...prev, ...filesArray]);
  };

  const handleSend = async () => {
    if (selectedFiles.length === 0) {
      alert("No files selected.");
      return;
    }

    setUploading(true);
    try {
      // onUpload agora retorna Promise, esperamos aqui
      await onUpload(selectedFiles);
      // quando onUpload chama setIsModalOpen(false) no parent, este componente desmonta
    } catch (err) {
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0, left: 0,
        width: "100%", height: "100%",
        backgroundColor: "rgba(0,0,0,0.5)",
        zIndex: 999,
      }}
    >
      <div
        style={{
          position: "fixed",
          top: "50%", left: "50%",
          transform: "translate(-50%, -50%)",
          backgroundColor: "#fff",
          padding: 20,
          boxShadow: "0 4px 8px rgba(0,0,0,0.2)",
          borderRadius: 8,
          zIndex: 1000,
        }}
      >
        <h3 style={{ marginBottom: 10, fontSize: 20, textAlign: "center", fontWeight: "bold" }}>
          Select files to upload
        </h3>

        <input
          type="file"
          multiple
          accept=".pdf,.txt,.docx"
          onChange={handleFileChange}
          style={{ marginBottom: 10, display: "block" }}
        />

        <button
          onClick={handleSend}
          disabled={uploading}
          style={{
            marginRight: 10,
            backgroundColor: "#4CAF50",
            color: "#fff",
            border: "none",
            padding: "10px 15px",
            borderRadius: 5,
            cursor: uploading ? "not-allowed" : "pointer",
            fontWeight: "bold",
          }}
        >
          {uploading
            ? `Uploading${".".repeat(dotCount)}`
            : "Upload"}
        </button>

        <button
          onClick={onClose}
          disabled={uploading} // impede fechar enquanto upload em andamento
          style={{
            backgroundColor: "#FFC107",
            color: "#fff",
            border: "none",
            padding: "10px 15px",
            borderRadius: 5,
            cursor: uploading ? "not-allowed" : "pointer",
            fontWeight: "bold",
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default FileUploadModal;
