import React, { useEffect, useState, useRef } from "react";
import { useForm, SubmitHandler, Controller } from "react-hook-form";
import { useNavigate } from "react-router-dom"; // <-- Adicione esta linha
import AutoFillButton from "./autofillbutton";
import { generateReport } from "@/services/homeService";
import { Calendar } from "@/components/ui/calendar";
import { format, parse, parseISO, isValid } from "date-fns";
import { useOnClickOutside } from "@/hooks/useOnClickOutside";
import { buildN8nUrl } from "@/lib/env";

// form.tsx (ou onde você for usar)
import { fetchWebhookData, getStoredWebhookData } from "@/services/filesService";

import { fetchAuthenticatedUser } from "@/services/homeService";

const processWebhookData = async () => {
  // 1) Tenta buscar dados frescos
  const webhookData = await fetchWebhookData();

  // 2) Se falhar, tenta o que está armazenado localmente
  const data = webhookData ?? getStoredWebhookData();

  if (!data) {
    console.warn("⚠️ Não foi possível obter dados do webhook.");
    return;
  }


  if (!data.hasFile) {
    return;
  }
};

processWebhookData();



export type FormInputs = {
  fullName: string;
  placeOfBirth: string;
  gender: string;
  birthDate: string;
  languagesSpoken: string;
  religion: string;
  culturalTraditions: string;
  maritalStatus: string;
  immigrationHistory: string;
  numberOfChildren: string;
  familyPresence: string;
  foodPreferences: string;
  livingSituation: string;
  availableResources: string[];
  otherResourceDetails: string;
  reportPreferences: string;
  educationLevel: string;
  literacySkills: string;
  lifeOccupations: string;
  hobbies: string;
  tvRadioPreferences: string;
  freeTimeActivities: string;
  dailyRoutine: string;
  calmestTime: string;
  approachPreference: string;
  helpfulPhrases: string;
  comfortObjects: string;
  sleepQuality: string;
  touchReaction: string;
  medicalHistory: string;
  medications: string;
  cognitionBehavior: string;
  mobility: string;
  sensoryInfo: string;
  nutritionHydration: string;
  personalCare: string;
  continence: string;
  hearingOptions: string[];
  visionOptions: string[];
  tasteOptions: string[];
  expressionLanguageOptions: string[];
  foodTextureOptions: string[];
  liquidTextureOptions: string[];
  legAbilityOptions: string[];
  handAbilityOptions: string[];
  agitationOptions: string[];
  attentionOptions: string[];
  understandingOptions: string[];
  longTermMemoryOptions: string[];
  perceptionOptions: string[];
  challengingBehaviorsOptions: string[];
  behaviorTriggersOptions: string[];
  behaviorReductionMeasures: string;
  additionalInfo: string;
  relationshipLevel: string;
  carerBirthPlace: string;
  carerResidence: string;
  sameCulture: string;
  reportLanguage: string;
  reportExpectations: string;
};

export type FullFormProps = {
  onSubmit?: (data: FormInputs) => void;
  hasFile: boolean;
};


 // Objeto de validação reutilizável para campos de texto
const textInputValidation = {
  validate: (value: string) => {
    if (!value) return true; // Permite campos vazios se não forem 'required'
    const trimmedValue = value.trim();

    if (trimmedValue === "." || trimmedValue === ",") {
      return "Input cannot be just a dot or a comma.";
    }

    // Se for número, pode ter apenas 1 caractere
    if (/^\d$/.test(trimmedValue)) {
      return true;
    }

    // Se for texto, precisa de pelo menos 2 caracteres
    if (trimmedValue.length > 0 && trimmedValue.length < 2) {
      return "Input must be more than one character.";
    }

    return true; // Retorna true se a validação passar
  },
};



export default function FullForm({ onSubmit }: FullFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    reset,
    control,
    formState: { errors },
  } = useForm<FormInputs>({
    defaultValues: {
      fullName: "",
      placeOfBirth: "",
      gender: "",
      birthDate: "",
      languagesSpoken: "",
      religion: "",
      culturalTraditions: "",
      maritalStatus: "",
      immigrationHistory: "",
      numberOfChildren: "",
      familyPresence: "",
      foodPreferences: "",
      livingSituation: "",
      availableResources: [],
      otherResourceDetails: "",
      reportPreferences: "",
      educationLevel: "",
      literacySkills: "",
      lifeOccupations: "",
      hobbies: "",
      tvRadioPreferences: "",
      freeTimeActivities: "",
      dailyRoutine: "",
      calmestTime: "",
      approachPreference: "",
      helpfulPhrases: "",
      comfortObjects: "",
      sleepQuality: "",
      touchReaction: "",
      medicalHistory: "",
      medications: "",
      cognitionBehavior: "",
      mobility: "",
      sensoryInfo: "",
      nutritionHydration: "",
      personalCare: "",
      continence: "",
      hearingOptions: [],
      visionOptions: [],
      tasteOptions: [],
      expressionLanguageOptions: [],
      foodTextureOptions: [],
      liquidTextureOptions: [],
      legAbilityOptions: [],
      handAbilityOptions: [],
      agitationOptions: [],
      attentionOptions: [],
      understandingOptions: [],
      longTermMemoryOptions: [],
      perceptionOptions: [],
      challengingBehaviorsOptions: [],
      behaviorTriggersOptions: [],
      behaviorReductionMeasures: "",
      additionalInfo: "",
      relationshipLevel: "",
      carerBirthPlace: "",
      carerResidence: "",
      sameCulture: "",
      reportLanguage: "",
      reportExpectations: "",
    },
    mode: "onBlur",
  });

  const [loading, setLoading] = useState(false);
  const [dotCount, setDotCount] = useState(0);
  const [hasFile, setHasFile] = useState<boolean | null>(null);
  const [isCalendarOpen, setCalendarOpen] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  
  useOnClickOutside(calendarRef, () => setCalendarOpen(false));

  useEffect(() => {
    (async () => {
      try {
        // 1️⃣ busca dados do webhook
        const webhookData = await fetchWebhookData();
        const data = webhookData ?? getStoredWebhookData();

        // 2️⃣ busca usuário atual
        const logged = await fetchAuthenticatedUser();

        // 3️⃣ se for guest e já tiver arquivo, limpa automático
        if (logged?.is_guest && data?.hasFile) {
          await fetch(buildN8nUrl("fd8527a7-6f0d-45b0-9d21-11e2e5f8c048"), {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "remove" }),
          });
          localStorage.removeItem("webhookResponse");
          setHasFile(false);
          return;
        }

        // 4️⃣ caso contrário, mantém o valor vindo do webhook
        setHasFile(!!data?.hasFile);
      } catch (err) {
        console.error("Erro ao inicializar hasFile:", err);
        setHasFile(false);
      }
    })();


    const stored = localStorage.getItem("extractedData");
    if (!stored) return;

    let arr: Record<string, any>[];
    try {
      const parsed = JSON.parse(stored);
      arr = Array.isArray(parsed) ? parsed : [parsed];
    } catch {
      return;
    }
    const extracted = arr[0] || {};

    const fieldMap: Record<string, keyof FormInputs> = {
      "Approach": "approachPreference",
      "BehaviorChallenging": "challengingBehaviorsOptions",
      "BehaviorTriggers": "behaviorTriggersOptions",
      "Calm Moment": "calmestTime",
      "Cognition": "cognitionBehavior",
      "Continence": "continence",
      "Date": "birthDate",
      "Education": "educationLevel",
      "Entertainment": "tvRadioPreferences",
      "Express": "expressionLanguageOptions",
      "Food Preference": "foodPreferences",
      "FoodNutrition": "foodTextureOptions",
      "Free time": "freeTimeActivities",
      "Frequently Asked Questions": "helpfulPhrases",
      "Gender": "gender",
      "HandSkills": "handAbilityOptions",
      "Hobbies": "hobbies",
      "Immigrated": "immigrationHistory",
      "Initials Name": "fullName",
      "LiquidNutrition": "liquidTextureOptions",
      "Location": "placeOfBirth",
      "Marital Status": "maritalStatus",
      "Medical History": "medicalHistory",
      "Medications": "medications",
      "MemeberFamily": "familyPresence",
      "MemoryKing": "longTermMemoryOptions",
      "Mobility": "mobility",
      "Nutrition": "nutritionHydration",
      "Object Confort": "comfortObjects",
      "Occupation": "lifeOccupations",
      "Personal Care": "personalCare",
      "Reaction Touch": "touchReaction",
      "Read": "literacySkills",
      "Religion": "religion",
      "Routine": "dailyRoutine",
      "Sensory": "sensoryInfo",
      "Sleep": "sleepQuality",
      "Sons": "numberOfChildren",
      "Spoken Languages": "languagesSpoken",
      "Traditional Culture": "culturalTraditions",
      "Understanding": "understandingOptions",
      "Where live?": "livingSituation",
    };

    // Campos do formulário que devem mostrar "not found it" em vermelho
    const notFoundFields: string[] = [];

    Object.entries(fieldMap).forEach(([extKey, formKey]) => {
      const val = extracted[extKey];
      if (val != null && val !== "" && val !== "not found it") {
        const isArrayField = Array.isArray(getValues(formKey));
        if (isArrayField) {
          let arrVal: string[];
          if (Array.isArray(val)) {
            arrVal = val;
          } else if (typeof val === "string") {
            arrVal = val.split(/,|;/).map((s) => s.trim()).filter(Boolean);
          } else {
            arrVal = [String(val)];
          }
          setValue(formKey, arrVal as any);
        } else {
          setValue(formKey, val);
        }
      } else {
        // Marca para mostrar "not found it" em vermelho
        notFoundFields.push(formKey);
        setValue(formKey, "not found it" as any);
      }
    });

    // Salva os campos "not found it" no estado global para exibir em vermelho
    (window as any).__notFoundFields = notFoundFields;
  }, [getValues, setValue]);

  // ────────────────────────────────────────────────────────────────

  // useEffect 2: animação dos "Generating..."
    useEffect(() => {
      let interval: NodeJS.Timeout;
      if (loading) {
        interval = setInterval(() => {
          setDotCount(prev => (prev + 1) % 4);
        }, 500);
      } else {
        setDotCount(0);
      }
      return () => {
        if (interval) clearInterval(interval);
      };
    }, [loading]);

 // ────────────────────────────────────────────────────────────────

  const onFormSubmit: SubmitHandler<FormInputs> = async (data) => {
    setLoading(true);
    // Converte os dados para JSON
    const jsonData = JSON.stringify(data);

    const formData = new FormData();
    // Anexa o JSON completo em um único campo chamado "reportData"
    formData.append("reportData", jsonData);


    try {
      await generateReport(formData);
      // Redirecionamento após 2 segundos
      setTimeout(() => {
      window.location.href = "/Ia_result";
      }, 2000);
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
    } finally {
      setLoading(false);
    }
    onSubmit?.(data);
    };

    const handleClearExtractedData = () => {
      localStorage.removeItem("extractedData");
      reset(); // Limpa todos os campos do formulário
    };

      // helper opcional: aceita ISO (yyyy-MM-dd) ou MM/dd/yy
            const parseBirth = (v?: string) => {
              if (!v) return undefined;
              if (/^\d{4}-\d{2}-\d{2}$/.test(v)) {
                const d = parseISO(v);
                return isValid(d) ? d : undefined;
              }
              const d2 = parse(v, "dd/MM/yyyy", new Date());
              return isValid(d2) ? d2 : undefined;
            };

  // ───> FORMULÁRIO REDUZIDO (quando há arquivo) <───
  if (hasFile) {
    return (
      <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl text-center font-semibold mb-4">Form with files</h2>
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8 pt-10">
        
        <div>
        <h3 className="text-xl font-semibold mb-4 pt-10">Pacient Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Full Name */}
          <div>
          <label htmlFor="fullName" className="block mb-1">Name and Last Name (initials):</label>
          <input
            id="fullName"
            {...register("fullName")}
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.fullName && <p className="text-red-600 text-sm">{errors.fullName.message}</p>}
          </div>
          
          {/* Place of Birth */}
          <div>
          <label htmlFor="placeOfBirth" className="block mb-1">Place of Birth (country, city):</label>
          <input
            id="placeOfBirth"
            {...register("placeOfBirth")}
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.placeOfBirth && <p className="text-red-600 text-sm">{errors.placeOfBirth.message}</p>}
          </div>
          
          {/* Birth Date com Calendário CORRIGIDO */}
                <div className="relative">
                <label htmlFor="birthDate" className="block mb-1">Date of Birth:</label>
                <Controller
                  name="birthDate"
                  control={control}
                  render={({ field }) => (
                    <>
                      <input
                        id="birthDate"
                        value={field.value ? format(parseBirth(field.value)!, "dd/MM/yyyy") : ""} // <- 4 dígitos
                        onFocus={() => setCalendarOpen(true)}
                        readOnly
                        placeholder="DD/MM/YYYY" // <- placeholder atualizado
                        className="w-full border rounded px-3 py-2 cursor-pointer"
                      />
                      {isCalendarOpen && (
                        <div ref={calendarRef} className="absolute z-10 top-full mt-2 bg-white border rounded shadow-lg">
                          <Calendar
                            mode="single"
                            selected={parseBirth(field.value)}
                            onSelect={(date) => {
                              field.onChange(date ? format(date, "yyyy-MM-dd") : ""); // mantém ISO para salvar
                              setCalendarOpen(false);
                            }}
                            initialFocus
                            disabled={(date) => date > new Date()}
                          />
                        </div>
                      )}
                    </>
                  )}
                />
              </div>


          {/* Additional Information */}
          <div className="md:col-span-3">
          <label htmlFor="additionalInfo" className="block mb-1 font-semibold">Additional Information:</label>
          <textarea
            id="additionalInfo"
            {...register("additionalInfo")}
            rows={4}
            placeholder="Please provide as much detail as possible. The more information you include here about the patient’s background, preferences, needs, behaviors, and any other relevant context, the better the AI will be able to generate an accurate and personalized report. Examples: specific routines, communication styles, triggers, likes/dislikes, family dynamics, cultural considerations, medical nuances, or anything you feel is important for care."
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.additionalInfo && <p className="text-red-600 text-sm">{errors.additionalInfo.message}</p>}
          </div>
        </div>
        </div>

        {/* Section 8: Carer Details */}
        <div>
        <h3 className="text-xl font-semibold mb-4 pt-10">Carer Details</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          
          {/* Relationship Level */}
          <div>
          <label className="block mb-1 font-semibold">Relationship Level:</label>
          <select
            {...register("relationshipLevel")}
            className="w-full border rounded px-3 py-2 bg-gray-100"
          >
            <option value="">Select</option>
            <option value="Spouse">Spouse</option>
            <option value="Child">Child</option>
            <option value="Grandchild">Grandchild</option>
            <option value="Friend">Friend</option>
            <option value="Professional Caregiver">Professional Caregiver</option>
            <option value="Other">Other</option>
          </select>
          {errors.relationshipLevel && <p className="text-red-600 text-sm">{errors.relationshipLevel.message}</p>}
          </div>
          
          {/* Carer Birth Place */}
          <div>
          <label className="block mb-1 font-semibold">Carer Birth Place:</label>
          <input
            {...register("carerBirthPlace")}
            placeholder="e.g. Sydney, Australia"
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.carerBirthPlace && <p className="text-red-600 text-sm">{errors.carerBirthPlace.message}</p>}
          </div>
          
          {/* Carer Residence */}
          <div>
          <label className="block mb-1 font-semibold">Carer Residence:</label>
          <input
            {...register("carerResidence")}
            placeholder="e.g. Sydney, Australia"
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.carerResidence && <p className="text-red-600 text-sm">{errors.carerResidence.message}</p>}
          </div>
          
          {/* Same Culture */}
          <div>
          <label className="block mb-1 font-semibold">Same Cultural Background:</label>
          <select
            {...register("sameCulture")}
            className="w-full border rounded px-3 py-2 bg-gray-100"
          >
            <option value="">Select</option>
            <option value="Yes">Yes</option>
            <option value="No">No</option>
          </select>
          {errors.sameCulture && <p className="text-red-600 text-sm">{errors.sameCulture.message}</p>}
          </div>
          
          {/* Report Language */}
          <div>
          <label className="block mb-1 font-semibold">Report Language:</label>
          <input
            {...register("reportLanguage")}
            placeholder="e.g. English"
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.reportLanguage && <p className="text-red-600 text-sm">{errors.reportLanguage.message}</p>}
          </div>
          
          {/* Report Expectations */}
          <div>
          <label className="block mb-1 font-semibold">Report Expectations:</label>
          <input
            {...register("reportExpectations")}
            placeholder="e.g. Detailed insights"
            className="w-full border rounded px-3 py-2 bg-gray-100"
          />
          {errors.reportExpectations && <p className="text-red-600 text-sm">{errors.reportExpectations.message}</p>}
          </div>
        </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-700 hover:bg-purple-800 text-white font-semibold py-2 px-4 rounded flex items-center justify-center"
          >
            {/* Texto com pontos animados */}
            {loading
              ? `Generating${".".repeat(dotCount)}`
              : "Generate"}
          </button>
        </div>
      </form>
      </div>
    );
  }

  if (hasFile === false) {

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-2xl flex justify-center font-semibold mb-4">Form Cargiver</h2>
      
      {/* Botão de preenchimento automático */}
      <div className="flex justify-center mb-4">
        <AutoFillButton setValue={setValue} />
      </div>
      <div className="flex justify-center mb-4">
        <button
          type="button"
          onClick={handleClearExtractedData}
          className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded"
        >
          Clear Data
        </button>
      </div>
      
          <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-8 pt-10">
            {/* Section 1: Social/Cultural background */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Social/Cultural background</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label htmlFor="fullName" className="block mb-1">Name and Last Name (initials):</label>
                  <input
                    id="fullName"
                    {...register("fullName")}
                    placeholder="e.g. L.M."
                    className="w-full border rounded px-3 py-2"
                  />
                  {errors.fullName && <p className="text-red-600 text-sm">{errors.fullName.message}</p>}
                </div>
                {/* Place of Birth */}
                <div>
                  <label htmlFor="placeOfBirth" className="block mb-1">Place of Birth (country, city):</label>
                  <input
                    id="placeOfBirth"
                    {...register("placeOfBirth")}
                    placeholder="e.g. Sydney, Australia"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Gender */}
                <div>
                  <label htmlFor="gender" className="block mb-1">Gender:</label>
                  <select id="gender" {...register("gender")} className="w-full border rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>


          

            {/* Birth Date com Calendário CORRIGIDO */}
                <div className="relative">
                <label htmlFor="birthDate" className="block mb-1">Date of Birth:</label>
                <Controller
                  name="birthDate"
                  control={control}
                  render={({ field }) => (
                    <>
                      <input
                        id="birthDate"
                        value={field.value ? format(parseBirth(field.value)!, "dd/MM/yyyy") : ""} // <- 4 dígitos
                        onFocus={() => setCalendarOpen(true)}
                        readOnly
                        placeholder="DD/MM/YYYY" // <- placeholder atualizado
                        className="w-full border rounded px-3 py-2 cursor-pointer"
                      />
                      {isCalendarOpen && (
                        <div ref={calendarRef} className="absolute z-10 top-full mt-2 bg-white border rounded shadow-lg">
                          <Calendar
                            mode="single"
                            selected={parseBirth(field.value)}
                            onSelect={(date) => {
                              field.onChange(date ? format(date, "yyyy-MM-dd") : ""); // mantém ISO para salvar
                              setCalendarOpen(false);
                            }}
                            initialFocus
                            disabled={(date) => date > new Date()}
                          />
                        </div>
                      )}
                    </>
                  )}
                />
              </div>



                {/* Languages Spoken */}
                <div>
                  <label htmlFor="languagesSpoken" className="block mb-1">Languages spoken:</label>
                  <input
                    id="languagesSpoken"
                    {...register("languagesSpoken")}
                    placeholder="e.g. Fluent in French"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Religion */}
                <div>
                  <label htmlFor="religion" className="block mb-1">Religion / Beliefs:</label>
                  <input
                    id="religion"
                    {...register("religion")}
                    placeholder="e.g. Catholic"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Cultural Traditions */}
                <div className="md:col-span-2">
                  <label htmlFor="culturalTraditions" className="block mb-1">
                    Special cultural traditions:
                  </label>
                  <textarea
                    id="culturalTraditions"
                    {...register("culturalTraditions")}
                    rows={2}
                    placeholder="e.g. Croissants at Easter"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Marital Status */}
                <div>
                  <label htmlFor="maritalStatus" className="block mb-1">Marital Status:</label>
                  <input
                    id="maritalStatus"
                    {...register("maritalStatus")}
                    placeholder="e.g. Married"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Immigration History */}
                <div className="md:col-span-2">
                  <label htmlFor="immigrationHistory" className="block mb-1">
                    Immigration history (when, where, why):
                  </label>
                  <textarea
                    id="immigrationHistory"
                    {...register("immigrationHistory")}
                    rows={2}
                    placeholder="e.g. Moved 1950 due to war"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Number of Children */}
                <div>
                  <label htmlFor="numberOfChildren" className="block mb-1">
                    Children & grandchildren:
                  </label>
                  <input
                    id="numberOfChildren"
                    {...register("numberOfChildren")}
                    placeholder="e.g. 2 sons, 1 daughter, 5 grandchildren"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Family Presence */}
                <div>
                  <label htmlFor="familyPresence" className="block mb-1">
                    Family presence:
                  </label>
                  <select id="familyPresence" {...register("familyPresence")} className="w-full border rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                    <option value="Occasionally">Occasionally</option>
                    <option value="RemoteCalls">Remote but frequent calls</option>
                  </select>
                </div>
                {/* Food Preferences */}
                <div className="md:col-span-2">
                  <label htmlFor="foodPreferences" className="block mb-1">Food preferences:</label>
                  <input
                    id="foodPreferences"
                    {...register("foodPreferences")}
                    placeholder="e.g. Dislikes spicy food"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Living Situation */}
                <div>
                  <label htmlFor="livingSituation" className="block mb-1">Current living situation:</label>
                  <select id="livingSituation" {...register("livingSituation")} className="w-full border rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="Alone">Alone</option>
                    <option value="WithFamily">With family</option>
                    <option value="NursingHome">Nursing home</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                {/* Available Resources (checkboxes) */}
                <div className="md:col-span-2">
                  <label className="block mb-1">Available resources:</label>
                  <div className="flex flex-wrap gap-4">
                    {["Music room","Art/Craft room","Adapted kitchen","Meditation/Prayer room"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("availableResources")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Other Resource Details */}
                <div className="md:col-span-2">
                  <label htmlFor="otherResourceDetails" className="block mb-1">
                    If “Other”, specify:
                  </label>
                  <textarea
                    id="otherResourceDetails"
                    {...register("otherResourceDetails")}
                    rows={2}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Report Preferences */}
                <div className="md:col-span-2">
                  <label htmlFor="reportPreferences" className="block mb-1">
                    Report preferences (favorite formats, etc):
                  </label>
                  <input
                    id="reportPreferences"
                    {...register("reportPreferences")}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Occupation and Interests */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Occupation and Interests</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Education Level */}
                <div>
                  <label htmlFor="educationLevel" className="block mb-1">Education level:</label>
                  <input
                    id="educationLevel"
                    {...register("educationLevel")}
                    placeholder="e.g. Engineering degree"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Literacy Skills */}
                <div>
                  <label htmlFor="literacySkills" className="block mb-1">
                    Literacy skills:
                  </label>
                  <input
                    id="literacySkills"
                    {...register("literacySkills")}
                    placeholder="e.g. Reads/writes French"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Life Occupations */}
                <div className="md:col-span-2">
                  <label htmlFor="lifeOccupations" className="block mb-1">
                    Occupations throughout life:
                  </label>
                  <textarea
                    id="lifeOccupations"
                    {...register("lifeOccupations")}
                    rows={2}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Hobbies */}
                <div>
                  <label htmlFor="hobbies" className="block mb-1">Hobbies (past/current):</label>
                  <input
                    id="hobbies"
                    {...register("hobbies")}
                    placeholder="e.g. Gardening"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* TV/Radio */}
                <div>
                  <label htmlFor="tvRadioPreferences" className="block mb-1">
                    TV/Radio preferences:
                  </label>
                  <input
                    id="tvRadioPreferences"
                    {...register("tvRadioPreferences")}
                    placeholder="e.g. MR. Bean on YouTube"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Free Time */}
                <div className="md:col-span-2">
                  <label htmlFor="freeTimeActivities" className="block mb-1">
                    Free time activities:
                  </label>
                  <input
                    id="freeTimeActivities"
                    {...register("freeTimeActivities",)}
                    placeholder="e.g. Soccer with grandkids"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Preferences and Daily Routine */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Preferences and Daily Routine</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Daily Routine */}
                <div>
                  <label htmlFor="dailyRoutine" className="block mb-1">Daily Routine:</label>
                  <input
                    id="dailyRoutine"
                    {...register("dailyRoutine")}
                    placeholder="e.g. Wakes at 6am"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Calmest Time */}
                <div>
                  <label htmlFor="calmestTime" className="block mb-1">
                    Calmest & most receptive time:
                  </label>
                  <input
                    id="calmestTime"
                    {...register("calmestTime")}
                    placeholder="e.g. 10am"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Approach Preference */}
                <div>
                  <label htmlFor="approachPreference" className="block mb-1">
                    Preferred approach:
                  </label>
                  <input
                    id="approachPreference"
                    {...register("approachPreference")}
                    placeholder="e.g. Call by first name"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Helpful Phrases */}
                <div>
                  <label htmlFor="helpfulPhrases" className="block mb-1">
                    Helpful native phrases:
                  </label>
                  <input
                    id="helpfulPhrases"
                    {...register("helpfulPhrases")}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Comfort Objects */}
                <div>
                  <label htmlFor="comfortObjects" className="block mb-1">
                    Comfort objects/activities:
                  </label>
                  <input
                    id="comfortObjects"
                    {...register("comfortObjects")}
                    placeholder="e.g. Favorite blanket"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Sleep Quality */}
                <div>
                  <label htmlFor="sleepQuality" className="block mb-1">Sleep quality:</label>
                  <input
                    id="sleepQuality"
                    {...register("sleepQuality",)}
                    placeholder="e.g. No issues"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Touch Reaction */}
                <div>
                  <label htmlFor="touchReaction" className="block mb-1">
                    Reaction to physical touch:
                  </label>
                  <input
                    id="touchReaction"
                    {...register("touchReaction")}
                    placeholder="e.g. Enjoys hugs"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Medical History */}
            <div>
              <h3 className="text-xl font-semibold mb-4">Medical History</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Medical History */}
                <div>
                  <label htmlFor="medicalHistory" className="block mb-1">Medical history summary:</label>
                  <textarea
                    id="medicalHistory"
                    {...register("medicalHistory")}
                    rows={2}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Medications */}
                <div>
                  <label htmlFor="medications" className="block mb-1">Medications:</label>
                  <textarea
                    id="medications"
                    {...register("medications")}
                    rows={2}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Cognition & Behavior */}
                <div>
                  <label htmlFor="cognitionBehavior" className="block mb-1">Cognition & behavior:</label>
                  <textarea
                    id="cognitionBehavior"
                    {...register("cognitionBehavior")}
                    rows={2}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Mobility */}
                <div>
                  <label htmlFor="mobility" className="block mb-1">Mobility:</label>
                  <input
                    id="mobility"
                    {...register("mobility")}
                    placeholder="e.g. Uses walker"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Sensory Info */}
                <div>
                  <label htmlFor="sensoryInfo" className="block mb-1">Sensory info:</label>
                  <input
                    id="sensoryInfo"
                    {...register("sensoryInfo")}
                    placeholder="e.g. Dentures, hearing aids"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Nutrition & Hydration */}
                <div>
                  <label htmlFor="nutritionHydration" className="block mb-1">Nutrition & hydration:</label>
                  <input
                    id="nutritionHydration"
                    {...register("nutritionHydration")}
                    placeholder="e.g. Puree diet"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Personal Care */}
                <div>
                  <label htmlFor="personalCare" className="block mb-1">Personal care:</label>
                  <input
                    id="personalCare"
                    {...register("personalCare")}
                    placeholder="e.g. Needs help dressing"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Continence */}
                <div>
                  <label htmlFor="continence" className="block mb-1">Toileting & continence:</label>
                  <input
                    id="continence"
                    {...register("continence")}
                    placeholder="e.g. Assisted positioning"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            {/* Section 5: Sensory Background */}
            <div>
              <h3 className="text-xl font-semibold mb-4 pt-10">Sensory Background</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Hearing */}
                <div>
                  <label className="block mb-1 font-semibold">Hearing:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Normal", "Use hearing aids", "Requires aids but doesn't use", "Impaired", "Complete Deaf"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("hearingOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Vision */}
                <div>
                  <label className="block mb-1 font-semibold">Vision:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Normal", "Glasses", "Requires glasses but doesn't use", "Impaired", "Complete Blind"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("visionOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Taste */}
                <div>
                  <label className="block mb-1 font-semibold">Taste:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Normal", "Preferences to taste", "Sensible to taste", "Don't like eating", "Put everything in mouth", "Unable to eat"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("tasteOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 6: Mobility */}
            <div>
              <h3 className="text-xl font-semibold mb-4 pt-10">Mobility</h3>
              <div className="grid grid-cols-2 md:grid-cols-2 gap-y-4 gap-x-4">
                {/* Leg Ability */}
                <div>
                  <label className="block mb-1 font-semibold">Leg Ability:</label>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {[
                      "Normal walking",
                      "Walking with difficulty",
                      "1 person assist",
                      "2 person assist",
                      "Assisted walking with 4ww/frame/stick",
                      "Wheelchair (self wheeled)",
                      "Wheelchair (need to be pushed)",
                      "Tub Chair",
                      "Bed Bound",
                    ].map((opt) => (
                      <label key={opt} className="inline-flex items-center mb-2">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("legAbilityOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Hand Ability */}
                <div>
                  <label className="block mb-1 font-semibold">Hand Ability:</label>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                    {[
                      "Free movement of hands",
                      "Raw Movements",
                      "Simple movements",
                      "Rigid hands",
                    ].map((opt) => (
                      <label key={opt} className="inline-flex items-center mb-2">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("handAbilityOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 7: Cognitive Abilities and Behaviors */}
            <div>
              <h3 className="text-xl font-semibold mb-4 pt-10">Cognitive Abilities and Behaviors</h3>
              <div className="grid grid-cols-2 md:grid-cols-2 gap-4">
                {/* Agitation */}
                <div>
                  <label className="block mb-1 font-semibold">Agitation:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Able to self initiate tasks", "Reasonable patience level", "Impulsive", "Knows limits", "Wandering"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("agitationOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Attention */}
                <div>
                  <label className="block mb-1 font-semibold">Attention:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Holds attention for long periods", "Short periods", "Only with engagement", "Unable to pay attention"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("attentionOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Understanding */}
                <div>
                  <label className="block mb-1 font-semibold">Understanding:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Associate", "Need clues", "No understanding"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("understandingOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid pt-5 grid-cols-2 md:grid-cols-2 gap-4">
                {/* Long Term Memory */}
                <div>
                  <label className="block mb-1 font-semibold">Long Term Memory:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["All details", "Some details", "Needs clues", "Cultural knowledge", "Lives in the past", "ADL habits", "No memory", "Looped speech"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("longTermMemoryOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Perception */}
                <div>
                  <label className="block mb-1 font-semibold">Perception:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Correct use of objects", "Difficulty with colours", "Sensitivity to lights", "Need environment", "Can't see", "Difficulty with small objects"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("perceptionOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid pt-5 grid-cols-2 md:grid-cols-2 gap-4">
                {/* Challenging Behaviors */}
                <div>
                  <label className="block mb-1 font-semibold">Challenging Behaviors:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Wandering aimlessly", "Wants to go back home", "Verbal aggression", "Physical aggression", "Looks for way out", "Isolation", "Hallucinations", "Refusal of care"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("challengingBehaviorsOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
                {/* Behavior Triggers */}
                <div>
                  <label className="block mb-1 font-semibold">Behavior Triggers:</label>
                  <div className="grid grid-cols-1 gap-y-2">
                    {["Loud noises", "Being alone", "Interaction with unfamiliar people", "Change in routine", "Other"].map((opt) => (
                      <label key={opt} className="inline-flex items-center">
                        <input
                          type="checkbox"
                          value={opt}
                          {...register("behaviorTriggersOptions")}
                          className="mr-2"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Behavior Reduction Measures */}
              <div>
                <label className="block pt-5 mb-1 font-semibold">Behavior Reduction Measures:</label>
                <textarea
                  {...register("behaviorReductionMeasures")}
                  rows={3}
                  className="w-full border rounded px-3 py-2"
                />
              </div>
            </div>

            {/* Section 8: Carer Details */}
            <div>
              <h3 className="text-xl font-semibold mb-4 pt-10">Carer Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Relationship Level */}
                <div>
                  <label className="block mb-1 font-semibold">Relationship Level:</label>
                  <select {...register("relationshipLevel")} className="w-full border rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="Spouse">Spouse</option>
                    <option value="Child">Child</option>
                    <option value="Grandchild">Grandchild</option>
                    <option value="Friend">Friend</option>
                    <option value="Professional Caregiver">Professional Caregiver</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                {/* Carer Birth Place */}
                <div>
                  <label className="block mb-1 font-semibold">Carer Birth Place:</label>
                  <input
                    {...register("carerBirthPlace")}
                    placeholder="e.g. Sydney, Australia"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Carer Residence */}
                <div>
                  <label className="block mb-1 font-semibold">Carer Residence:</label>
                  <input
                    {...register("carerResidence")}
                    placeholder="e.g. Sydney, Australia"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Same Culture */}
                <div>
                  <label className="block mb-1 font-semibold">Same Cultural Background:</label>
                  <select {...register("sameCulture")} className="w-full border rounded px-3 py-2">
                    <option value="">Select</option>
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                {/* Report Language */}
                <div>
                  <label className="block mb-1 font-semibold">Report Language:</label>
                  <input
                    {...register("reportLanguage",)}
                    placeholder="e.g. English"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
                {/* Report Expectations */}
                <div>
                  <label className="block mb-1 font-semibold">Report Expectations:</label>
                  <input
                    {...register("reportExpectations")}
                    placeholder="e.g. Detailed insights"
                    className="w-full border rounded px-3 py-2"
                  />
                </div>
              </div>
            </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-purple-700 hover:bg-purple-800 text-white font-semibold py-2 px-4 rounded flex items-center justify-center"
              >
                {/* Texto com pontos animados */}
                {loading
                  ? `Generating${".".repeat(dotCount)}`
                  : "Generate"}
              </button>
            </div>
          </form>

    </div>   
  )};
}
