import React from "react";
import { UseFormSetValue } from "react-hook-form";
import { FormInputs } from "@/components/ui/form"; // Corrigido o caminho


type AutoFillButtonProps = {
  setValue: UseFormSetValue<FormInputs>;
};

const AutoFillButton = ({ setValue }: AutoFillButtonProps) => {
  const handleFillDemoData = () => {
    const demoData: Partial<FormInputs> = {
      fullName: "João da Silva",
      placeOfBirth: "Brasil / São Paulo",
      gender: "Male",
      birthDate: "1950-05-12",
      languagesSpoken: "Português, Espanhol",
      religion: "Católica",
      culturalTraditions: "Costuma celebrar o Natal com toda a família",
      maritalStatus: "Viúvo",
      immigrationHistory: "Mudou-se do Brasil para Portugal em 1990",
      numberOfChildren: "3",
      familyPresence: "Filhos",
      foodPreferences: "Arroz, feijão e carne",
      livingSituation: "Com a família",
      reportPreferences: "Quero um relatório detalhado com dicas práticas",
      educationLevel: "Formado em Contabilidade",
      literacySkills: "Lê e escreve normalmente",
      lifeOccupations: "Trabalhou como contador",
      hobbies: "Jardinagem e panificação",
      tvRadioPreferences: "Programas de TV antigos",
      freeTimeActivities: "Passeios no quintal",
      dailyRoutine: "Acorda às 6h e faz alongamentos",
      calmestTime: "À tarde após o almoço",
      approachPreference: "Prefere ser chamado de 'senhor João'",
      helpfulPhrases: "Não sei, vamos ver",
      comfortObjects: "Um cobertor antigo",
      sleepQuality: "Dorme bem",
      touchReaction: "Gosta de abraços",
      medicalHistory: "Hipertensão, osteoporose",
      medications: "Losartana, cálcio",
      cognitionBehavior: "Lembra nomes, esquece datas",
      mobility: "Usa bengala",
      sensoryInfo: "Usa óculos e aparelho auditivo",
      nutritionHydration: "Dieta normal",
      personalCare: "Precisa de ajuda no banho",
      continence: "Vai ao banheiro com supervisão",
      relationshipLevel: "Filho",
      carerBirthPlace: "São Paulo, Brasil",
      carerResidence: "Lisboa, Portugal",
      sameCulture: "Yes",
      reportLanguage: "Português",
      reportExpectations: "Melhorar a comunicação e reduzir agitação",
      hearingOptions: ["Use hearing aids"],
      visionOptions: ["Glasses"],
      tasteOptions: ["Preferences to taste"],
      legAbilityOptions: ["Walking with difficulty"],
      handAbilityOptions: ["Raw Movements"],
      agitationOptions: ["Impulsive"],
      attentionOptions: ["Short periods"],
      understandingOptions: ["Need clues"],
      longTermMemoryOptions: ["Lives in the past"],
      perceptionOptions: ["Difficulty with small objects"],
      challengingBehaviorsOptions: ["Wandering aimlessly"],
      behaviorTriggersOptions: ["Loud noises"],
    };

    // Atualiza os valores do formulário
    Object.entries(demoData).forEach(([key, value]) => {
      setValue(key as keyof FormInputs, value as any);
    });

    ("✅ Dados de demonstração preenchidos com sucesso.");
  };

  return (
    <button
      type="button"
      onClick={handleFillDemoData}
      className="bg-yellow-600 hover:bg-yellow-700 text-white font-semibold py-2 px-4 rounded-md transition duration-300 ease-in-out flex items-center justify-center"
    >
      Fill with Dummy Data
    </button>
  );
};

export default AutoFillButton;