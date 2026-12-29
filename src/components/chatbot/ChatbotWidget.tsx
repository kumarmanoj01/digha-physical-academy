
"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type Language = "hi" | "en";

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  content: string;
};

type ChatApiResponse = {
  success: boolean;
  answer?: string;
  error?: {
    code?: string;
    message?: string;
  };
};

type InfoPanel = "address" | "contact" | "trainers" | "documents" | null;

type ExpectedCategory =
  | "all"
  | "about"
  | "training"
  | "preparation"
  | "admission"
  | "contact";

const expectedQuestions: {
  category: Exclude<ExpectedCategory, "all">;
  en: string;
  hi: string;
}[] = [
  {
    category: "about",
    en: "What is Digha Physical Academy?",
    hi: "दीघा फिजिकल एकेडमी क्या है?",
  },
  {
    category: "about",
    en: "Where is the academy located?",
    hi: "एकेडमी कहाँ स्थित है?",
  },
  {
    category: "about",
    en: "What is the complete address?",
    hi: "एकेडमी का पूरा पता क्या है?",
  },
  {
    category: "about",
    en: "What is the main objective of the academy?",
    hi: "एकेडमी का मुख्य उद्देश्य क्या है?",
  },
  {
    category: "about",
    en: "Who is the founder of the academy?",
    hi: "एकेडमी के संस्थापक कौन हैं?",
  },
  {
    category: "about",
    en: "Who are the trainers?",
    hi: "एकेडमी के ट्रेनर कौन हैं?",
  },
  {
    category: "training",
    en: "What training programs are available?",
    hi: "कौन-कौन से ट्रेनिंग प्रोग्राम उपलब्ध हैं?",
  },
  {
    category: "training",
    en: "Does the academy provide Defence preparation?",
    hi: "क्या एकेडमी डिफेंस की तैयारी करवाती है?",
  },
  {
    category: "training",
    en: "Does the academy provide Police physical preparation?",
    hi: "क्या एकेडमी पुलिस फिजिकल की तैयारी करवाती है?",
  },
  {
    category: "training",
    en: "Is Paramilitary physical preparation available?",
    hi: "क्या पैरामिलिट्री फिजिकल की तैयारी उपलब्ध है?",
  },
  {
    category: "training",
    en: "Does the academy provide running practice?",
    hi: "क्या एकेडमी में रनिंग की प्रैक्टिस होती है?",
  },
  {
    category: "training",
    en: "What physical fitness areas are covered?",
    hi: "कौन-कौन से फिजिकल फिटनेस अभ्यास करवाए जाते हैं?",
  },
  {
    category: "preparation",
    en: "How should a beginner start physical preparation?",
    hi: "शुरुआती व्यक्ति फिजिकल तैयारी कैसे शुरू करे?",
  },
  {
    category: "preparation",
    en: "How can I prepare for a physical test?",
    hi: "मैं फिजिकल टेस्ट की तैयारी कैसे करूँ?",
  },
  {
    category: "preparation",
    en: "How can I improve running endurance?",
    hi: "मैं अपनी रनिंग क्षमता कैसे बेहतर करूँ?",
  },
  {
    category: "preparation",
    en: "What should I know before starting training?",
    hi: "ट्रेनिंग शुरू करने से पहले मुझे क्या जानना चाहिए?",
  },
  {
    category: "preparation",
    en: "How can I improve my physical fitness?",
    hi: "मैं अपनी फिजिकल फिटनेस कैसे बेहतर करूँ?",
  },
  {
    category: "preparation",
    en: "How can I prepare for a recruitment physical test?",
    hi: "भर्ती के फिजिकल टेस्ट की तैयारी कैसे करूँ?",
  },
  {
    category: "admission",
    en: "How can I get admission information?",
    hi: "प्रवेश की जानकारी कैसे मिलेगी?",
  },
  {
    category: "admission",
    en: "How can I enquire about admission?",
    hi: "प्रवेश के बारे में पूछताछ कैसे करूँ?",
  },
  {
    category: "admission",
    en: "How can I contact the academy for registration?",
    hi: "रजिस्ट्रेशन के लिए एकेडमी से कैसे संपर्क करूँ?",
  },
  {
    category: "admission",
    en: "Can I visit the academy before joining?",
    hi: "क्या जुड़ने से पहले एकेडमी आकर देख सकता हूँ?",
  },
  {
    category: "admission",
    en: "Where can I find the training schedule?",
    hi: "ट्रेनिंग शेड्यूल कहाँ मिलेगा?",
  },
  {
    category: "admission",
    en: "How can I confirm current training timings?",
    hi: "मौजूदा ट्रेनिंग का समय कैसे पता करूँ?",
  },
  {
    category: "contact",
    en: "What is the academy contact number?",
    hi: "एकेडमी का संपर्क नंबर क्या है?",
  },
  {
    category: "contact",
    en: "How can I reach the academy?",
    hi: "मैं एकेडमी कैसे पहुँच सकता हूँ?",
  },
  {
    category: "contact",
    en: "Where can I find the academy on Google Maps?",
    hi: "Google Maps पर एकेडमी कहाँ मिलेगी?",
  },
  {
    category: "contact",
    en: "Where can I download the academy catalogue?",
    hi: "एकेडमी का कैटलॉग कहाँ से डाउनलोड करूँ?",
  },
  {
    category: "contact",
    en: "Where can I find the training programme PDF?",
    hi: "ट्रेनिंग प्रोग्राम की PDF कहाँ मिलेगी?",
  },
  {
    category: "contact",
    en: "Where can I find examination information?",
    hi: "परीक्षा की जानकारी कहाँ मिलेगी?",
  },
];

const expectedCategoryLabels: Record<
  ExpectedCategory,
  { en: string; hi: string }
> = {
  all: { en: "All", hi: "सभी" },
  about: { en: "About DPA", hi: "एकेडमी" },
  training: { en: "Training", hi: "ट्रेनिंग" },
  preparation: { en: "Preparation", hi: "तैयारी" },
  admission: { en: "Admission", hi: "प्रवेश" },
  contact: { en: "Contact & Docs", hi: "संपर्क व दस्तावेज़" },
};

function DpaChatMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 17C12 12.6 15.6 9 20 9H43C47.4 9 51 12.6 51 17V35C51 39.4 47.4 43 43 43H29L17 52V43C14 41.8 12 38.8 12 35V17Z"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      <path
        d="M20 29V26C20 17.7 25.4 13 32 13C38.6 13 44 17.7 44 26V29"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />

      <rect
        x="18"
        y="27"
        width="7"
        height="12"
        rx="3"
        fill="currentColor"
      />

      <rect
        x="39"
        y="27"
        width="7"
        height="12"
        rx="3"
        fill="currentColor"
      />

      <path
        d="M52 43L54.2 48.2L60 50L54.2 52L52 58L49.8 52L44 50L49.8 48.2L52 43Z"
        fill="#8A6800"
      />
    </svg>
  );
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<Language>("en");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activePanel, setActivePanel] = useState<InfoPanel>(null);

  const [showExpectedQuestions, setShowExpectedQuestions] = useState(false);
  const [expectedCategory, setExpectedCategory] =
    useState<ExpectedCategory>("all");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content:
        "Hello! Welcome to Digha Physical Academy. I can help you with training, programmes, examinations and admissions. Choose a topic below or type your question.",
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const translations = {
    en: {
      title: "DPA Assistant",
      subtitle: "Digha Physical Academy",
      greeting:
        "Hello! Welcome to Digha Physical Academy. I can help you with training, programmes, examinations and admissions. Choose a topic below or type your question.",
      placeholder: "Type your question...",
      send: "Send",
      close: "Close chat",
      open: "Open chat",
      typing: "Preparing your answer...",
      error: "Unable to get an answer. Please try again.",
      limit: "Please keep your question within 2000 characters.",
      retry: "Try again",
      hint: "Press Enter to send · Shift + Enter for a new line",
      language: "Select language",
      topics: "How can I help you?",
      address: "Academy Address",
      programs: "Training Programs",
      documents: "Documents & Downloads",
      contact: "Contact Information",
      trainers: "Meet Our Trainers",
      schedule: "Training Schedule",
      physical: "Physical Test Preparation",
      admission: "Admission Information",
      closeDetails: "Close details",
      addressTitle: "Visit Our Academy",
      addressText:
        "C/O Vivek Kumar, Makhdumpur Gate, Gate No. 88, Near Marine Drive, Digha, Patna, Bihar 800011, India.",
      map: "View on Google",
      contactTitle: "Contact DPA",
      call: "Call Academy",
      trainersTitle: "Our Trainers",
      founder: "Founder & Trainer",
      trainer: "Trainer",
      documentsTitle: "Academy Documents",
      preview: "Preview PDF",
      download: "Download",
      catalogue: "Academy Catalogue",
      programme: "Training Programme",
      examination: "Examination Information",
      expectedQuestions: "Expected Questions",
      questionCount: "30 commonly asked questions",
      selectQuestion: "Select a question to ask",
    },
    hi: {
      title: "DPA सहायक",
      subtitle: "Digha Physical Academy",
      greeting:
        "नमस्कार! Digha Physical Academy में आपका स्वागत है। मैं प्रशिक्षण, कार्यक्रम, परीक्षा और प्रवेश से जुड़े सवालों में सहायता कर सकता हूँ। नीचे कोई विषय चुनें या अपना सवाल लिखें।",
      placeholder: "अपना सवाल लिखें...",
      send: "भेजें",
      close: "चैट बंद करें",
      open: "चैट खोलें",
      typing: "जवाब तैयार हो रहा है...",
      error: "अभी जवाब नहीं मिल पाया। कृपया दोबारा कोशिश करें।",
      limit: "कृपया 2000 अक्षरों के अंदर सवाल लिखें।",
      retry: "दोबारा कोशिश करें",
      hint: "Enter दबाकर भेजें · Shift + Enter से नई लाइन",
      language: "भाषा चुनें",
      topics: "मैं आपकी कैसे सहायता कर सकता हूँ?",
      address: "एकेडमी का पता",
      programs: "ट्रेनिंग प्रोग्राम",
      documents: "दस्तावेज़ और डाउनलोड",
      contact: "संपर्क जानकारी",
      trainers: "हमारे ट्रेनर्स",
      schedule: "ट्रेनिंग का समय",
      physical: "फिजिकल टेस्ट की तैयारी",
      admission: "प्रवेश की जानकारी",
      closeDetails: "जानकारी बंद करें",
      addressTitle: "एकेडमी आएँ",
      addressText:
        "C/O विवेक कुमार, मखदुमपुर गेट, गेट नंबर 88, मरीन ड्राइव के पास, दीघा, पटना, बिहार 800011, भारत।",
      map: "Google पर देखें",
      contactTitle: "DPA से संपर्क करें",
      call: "एकेडमी को कॉल करें",
      trainersTitle: "हमारे ट्रेनर्स",
      founder: "संस्थापक और ट्रेनर",
      trainer: "ट्रेनर",
      documentsTitle: "एकेडमी के दस्तावेज़",
      preview: "PDF देखें",
      download: "डाउनलोड",
      catalogue: "एकेडमी कैटलॉग",
      programme: "ट्रेनिंग प्रोग्राम",
      examination: "परीक्षा की जानकारी",
      expectedQuestions: "संभावित सवाल",
      questionCount: "आमतौर पर पूछे जाने वाले 30 सवाल",
      selectQuestion: "पूछने के लिए सवाल चुनें",
    },
  };

  const t = translations[language];

  const quickActions =
    language === "en"
      ? [
          { key: "address", label: "📍 Academy Address" },
          {
            key: "programs",
            label: "🏃 Training Programs",
            prompt:
              "Tell me about the verified training programs and facilities available at Digha Physical Academy.",
          },
          { key: "documents", label: "📄 Documents & Downloads" },
          { key: "contact", label: "☎ Contact Information" },
          { key: "trainers", label: "👨‍🏫 Meet Our Trainers" },
          {
            key: "schedule",
            label: "🕒 Training Schedule",
            prompt:
              "What is the verified training schedule and daily timing at Digha Physical Academy?",
          },
          {
            key: "physical",
            label: "🎯 Physical Test Preparation",
            prompt:
              "Explain the physical test preparation and training areas offered by Digha Physical Academy.",
          },
          {
            key: "admission",
            label: "📝 Admission Information",
            prompt:
              "Explain the verified admission process and enquiry information for Digha Physical Academy.",
          },
        ]
      : [
          { key: "address", label: "📍 एकेडमी का पता" },
          {
            key: "programs",
            label: "🏃 ट्रेनिंग प्रोग्राम",
            prompt:
              "Digha Physical Academy में उपलब्ध प्रमाणित ट्रेनिंग प्रोग्राम और सुविधाओं के बारे में बताइए।",
          },
          { key: "documents", label: "📄 दस्तावेज़ और डाउनलोड" },
          { key: "contact", label: "☎ संपर्क जानकारी" },
          { key: "trainers", label: "👨‍🏫 हमारे ट्रेनर्स" },
          {
            key: "schedule",
            label: "🕒 ट्रेनिंग का समय",
            prompt:
              "Digha Physical Academy का प्रमाणित ट्रेनिंग शेड्यूल और दैनिक समय क्या है?",
          },
          {
            key: "physical",
            label: "🎯 फिजिकल टेस्ट की तैयारी",
            prompt:
              "Digha Physical Academy में फिजिकल टेस्ट की तैयारी और उपलब्ध ट्रेनिंग के बारे में बताइए।",
          },
          {
            key: "admission",
            label: "📝 प्रवेश की जानकारी",
            prompt:
              "Digha Physical Academy की प्रमाणित प्रवेश प्रक्रिया और enquiry की जानकारी बताइए।",
          },
        ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen, activePanel]);

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  function changeLanguage(nextLanguage: Language) {
    setLanguage(nextLanguage);

    setMessages([
      {
        id: Date.now(),
        role: "assistant",
        content: translations[nextLanguage].greeting,
      },
    ]);

    setActivePanel(null);
    setShowExpectedQuestions(false);
    setExpectedCategory("all");
    setError("");
    setMessage("");
  }

  async function sendMessage(value?: string) {
    const question = (value ?? message).trim();

    if (!question || loading) return;

    if (question.length > 2000) {
      setError(t.limit);
      return;
    }

    setError("");
    setMessage("");
    setActivePanel(null);
    setShowExpectedQuestions(false);

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: question,
    };

    setMessages((previous) => [...previous, userMessage]);
    setLoading(true);

    try {
      const response = await fetch("/api/chatbot", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: question,
          language,
        }),
      });

      const data = (await response.json()) as ChatApiResponse;

      if (!response.ok || !data.success || !data.answer) {
        throw new Error(data.error?.message || t.error);
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: data.answer!,
        },
      ]);
    } catch {
      setError(t.error);
    } finally {
      setLoading(false);
    }
  }

  function handleQuickAction(key: string, prompt?: string) {
    if (
      key === "address" ||
      key === "contact" ||
      key === "trainers" ||
      key === "documents"
    ) {
      setActivePanel(key);
      return;
    }

    if (prompt) {
      void sendMessage(prompt);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage();
  }

  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          role="dialog"
          aria-label={t.title}
          aria-modal="false"
          className="flex h-[min(680px,calc(100dvh-110px))] w-[min(410px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-[#263d2d] px-4 py-4 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#ffc300] text-[#263d2d]">
                <DpaChatMark className="h-10 w-10" />
              </div>

              <div>
                <h2 className="font-bold">{t.title}</h2>
                <p className="text-xs text-gray-200">{t.subtitle}</p>
                <p className="mt-1 flex items-center gap-1 text-[10px] text-green-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-green-300" />
                  {language === "en" ? "Academy Assistant" : "एकेडमी सहायक"}
                </p>
              </div>
            </div>

            {/* Expected Questions Menu and Close */}
            <div className="relative flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setShowExpectedQuestions((previous) => !previous)
                }
                aria-label={t.expectedQuestions}
                aria-expanded={showExpectedQuestions}
                className="flex flex-col items-center justify-center rounded-lg px-2 py-1 transition hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffc300]"
              >
                <span className="text-2xl font-bold leading-5">⋮</span>
                <span className="mt-1 whitespace-nowrap text-[9px] font-semibold text-gray-200">
                  {t.expectedQuestions}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  setShowExpectedQuestions(false);
                }}
                aria-label={t.close}
                className="rounded-lg px-3 py-2 text-xl transition hover:bg-white/10"
              >
                ×
              </button>

              {/* Expected Questions Dropdown */}
              {showExpectedQuestions && (
                <div className="absolute right-0 top-full z-[110] mt-3 w-[min(350px,calc(100vw-55px))] overflow-hidden rounded-xl border border-gray-200 bg-white text-gray-800 shadow-2xl">
                  <div className="border-b border-gray-200 bg-[#fafbf9] p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-[#263d2d]">
                        {t.expectedQuestions}
                      </p>

                      <span className="rounded-full bg-[#ffc300]/30 px-2 py-1 text-[10px] font-bold text-[#263d2d]">
                        30
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-gray-500">
                      {t.questionCount}
                    </p>
                  </div>

                  {/* Category Filters */}
                  <div className="flex flex-wrap gap-1.5 border-b border-gray-100 p-3">
                    {(
                      Object.keys(
                        expectedCategoryLabels
                      ) as ExpectedCategory[]
                    ).map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setExpectedCategory(category)}
                        aria-pressed={expectedCategory === category}
                        className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
                          expectedCategory === category
                            ? "bg-[#263d2d] text-white"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {expectedCategoryLabels[category][language]}
                      </button>
                    ))}
                  </div>

                  {/* Question List */}
                  <div className="max-h-[320px] overflow-y-auto p-2">
                    <p className="px-2 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-wide text-gray-400">
                      {t.selectQuestion}
                    </p>

                    {expectedQuestions
                      .filter(
                        (question) =>
                          expectedCategory === "all" ||
                          question.category === expectedCategory
                      )
                      .map((question, index) => (
                        <button
                          key={`${question.category}-${index}`}
                          type="button"
                          disabled={loading}
                          onClick={() => {
                            void sendMessage(question[language]);
                          }}
                          className="block w-full rounded-lg px-3 py-2.5 text-left text-xs leading-5 text-gray-700 transition hover:bg-[#fff8dc] hover:text-[#263d2d] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <span className="mr-2 font-bold text-[#8a6800]">
                            {index + 1}.
                          </span>
                          {question[language]}
                        </button>
                      ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Language Selector */}
          <div className="flex items-center justify-between border-b border-gray-100 bg-gray-50 px-4 py-2">
            <span className="text-xs font-semibold text-gray-500">
              {t.language}
            </span>

            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => changeLanguage("hi")}
                aria-pressed={language === "hi"}
                className={`rounded-md px-3 py-1.5 text-xs font-bold ${
                  language === "hi"
                    ? "bg-[#ffc300] text-[#263d2d]"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                हिंदी
              </button>

              <button
                type="button"
                onClick={() => changeLanguage("en")}
                aria-pressed={language === "en"}
                className={`rounded-md px-3 py-1.5 text-xs font-bold ${
                  language === "en"
                    ? "bg-[#ffc300] text-[#263d2d]"
                    : "text-gray-600 hover:bg-gray-200"
                }`}
              >
                English
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            aria-live="polite"
            className="flex-1 space-y-4 overflow-y-auto bg-[#fafbf9] p-4"
          >
            {messages.map((item) => (
              <div
                key={item.id}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[90%] whitespace-pre-wrap break-words rounded-2xl px-4 py-3 text-sm leading-7 ${
                    item.role === "user"
                      ? "rounded-br-sm bg-[#263d2d] text-white"
                      : "rounded-bl-sm border border-gray-200 bg-white text-gray-800"
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {/* Quick Actions */}
            {messages.length === 1 && !loading && (
              <div className="space-y-3">
                <p className="text-xs font-bold text-[#263d2d]">
                  {t.topics}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.key}
                      type="button"
                      onClick={() =>
                        handleQuickAction(action.key, action.prompt)
                      }
                      className="rounded-xl border border-[#263d2d]/15 bg-white px-3 py-3 text-left text-xs font-semibold leading-5 text-[#263d2d] shadow-sm transition hover:border-[#8a6800] hover:bg-[#fff8dc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#8a6800]"
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Address Panel */}
            {activePanel === "address" && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-[#263d2d]">
                    {t.addressTitle}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    className="text-lg text-gray-500 hover:text-gray-900"
                    aria-label={t.closeDetails}
                  >
                    ×
                  </button>
                </div>

                <p className="text-sm leading-6 text-gray-700">
                  {t.addressText}
                </p>

                <a
                  href="https://share.google/ldf5VjFfxIXRsw2VW"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex rounded-lg bg-[#263d2d] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#38543e]"
                >
                  📍 {t.map}
                </a>
              </div>
            )}

            {/* Contact Panel */}
            {activePanel === "contact" && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <h3 className="font-bold text-[#263d2d]">
                    {t.contactTitle}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    className="text-lg text-gray-500 hover:text-gray-900"
                    aria-label={t.closeDetails}
                  >
                    ×
                  </button>
                </div>

                <p className="text-sm text-gray-700">
                  Digha Physical Academy
                </p>

                <p className="mt-2 text-lg font-bold text-[#263d2d]">
                  7061370400
                </p>

                <a
                  href="tel:7061370400"
                  className="mt-3 inline-flex rounded-lg bg-[#ffc300] px-4 py-2 text-xs font-black text-[#263d2d] transition hover:bg-[#ffda55]"
                >
                  ☎ {t.call}
                </a>
              </div>
            )}

            {/* Trainers Panel */}
            {activePanel === "trainers" && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-bold text-[#263d2d]">
                    {t.trainersTitle}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    className="text-lg text-gray-500 hover:text-gray-900"
                    aria-label={t.closeDetails}
                  >
                    ×
                  </button>
                </div>

                <div className="space-y-3">
                  <div className="rounded-lg bg-[#fafbf9] p-3">
                    <p className="font-bold text-[#263d2d]">Vivek Kumar</p>
                    <p className="text-xs text-gray-600">{t.founder}</p>
                  </div>

                  <div className="rounded-lg bg-[#fafbf9] p-3">
                    <p className="font-bold text-[#263d2d]">Amit Kumar</p>
                    <p className="text-xs text-gray-600">{t.trainer}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Documents Panel */}
            {activePanel === "documents" && (
              <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-bold text-[#263d2d]">
                    {t.documentsTitle}
                  </h3>

                  <button
                    type="button"
                    onClick={() => setActivePanel(null)}
                    className="text-lg text-gray-500 hover:text-gray-900"
                    aria-label={t.closeDetails}
                  >
                    ×
                  </button>
                </div>

                {[
                  {
                    title: t.catalogue,
                    url: "/documents/dpa_catalog.pdf",
                  },
                  {
                    title: t.programme,
                    url: "/documents/dpa_program.pdf",
                  },
                  {
                    title: t.examination,
                    url: "/documents/dpa_exam.pdf",
                  },
                ].map((document) => (
                  <div
                    key={document.url}
                    className="mb-3 rounded-lg border border-gray-100 bg-[#fafbf9] p-3 last:mb-0"
                  >
                    <p className="mb-2 text-sm font-bold text-[#263d2d]">
                      📄 {document.title}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <a
                        href={document.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-[#263d2d] px-3 py-2 text-xs font-bold text-[#263d2d] transition hover:bg-[#263d2d] hover:text-white"
                      >
                        {t.preview}
                      </a>

                      <a
                        href={document.url}
                        download
                        className="rounded-md bg-[#ffc300] px-3 py-2 text-xs font-bold text-[#263d2d] transition hover:bg-[#ffda55]"
                      >
                        ↓ {t.download}
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#8a6800]" />
                    {t.typing}
                  </span>
                </div>
              </div>
            )}

            {/* Error and Retry */}
            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => {
                    const lastUserMessage = [...messages]
                      .reverse()
                      .find((item) => item.role === "user");

                    if (lastUserMessage) {
                      void sendMessage(lastUserMessage.content);
                    }
                  }}
                  disabled={loading}
                  className="mt-2 font-bold underline"
                >
                  {t.retry}
                </button>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-gray-200 bg-white p-3"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                  if (error) setError("");
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey &&
                    !event.nativeEvent.isComposing
                  ) {
                    event.preventDefault();
                    void sendMessage();
                  }
                }}
                placeholder={t.placeholder}
                rows={1}
                maxLength={2000}
                disabled={loading}
                className="max-h-28 min-h-11 flex-1 resize-none rounded-xl border border-gray-300 px-3 py-3 text-sm text-gray-800 outline-none focus:border-[#8a6800] disabled:bg-gray-100"
              />

              <button
                type="submit"
                disabled={loading || !message.trim()}
                className="flex h-11 items-center justify-center rounded-xl bg-[#ffc300] px-4 text-sm font-black text-[#263d2d] transition hover:bg-[#ffda55] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {t.send}
              </button>
            </div>

            <p className="mt-2 text-center text-[10px] text-gray-400">
              {t.hint}
            </p>
          </form>
        </section>
      )}

      {/* Floating Chat Button */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? t.close : t.open}
        aria-expanded={isOpen}
        className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-[#ffc300] text-[#263d2d] shadow-xl transition hover:scale-105 hover:bg-[#ffda55] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#263d2d]"
      >
        {isOpen ? (
          <span className="text-3xl font-bold">×</span>
        ) : (
          <DpaChatMark className="h-12 w-12" />
        )}
      </button>
    </div>
  );
}
