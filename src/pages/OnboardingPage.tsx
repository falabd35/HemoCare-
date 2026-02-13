import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import onboarding1 from "@/assets/onboarding-1.png";
import onboarding2 from "@/assets/onboarding-2.png";
import onboarding3 from "@/assets/onboarding-3.png";

const slides = [
  {
    image: onboarding1,
    title: "تطبيق يساعدك على\nمتابعة حالتك الصحية",
    description: "يسهّل عليك تسجيل الجرعات، متابعة\nالأعراض اليومية، والحفاظ على صحتك\nبأمان.",
  },
  {
    image: onboarding2,
    title: "إدارة جرعاتك بكل\nسهولة",
    description: "يعرض لك مواعيد الجرعات القادمة ويذكّرك في الوقت\nالمناسب لضمان الالتزام بالخطة العلاجية.",
  },
  {
    image: onboarding3,
    title: "سجّل الأعراض وتابع\nحالتك يوميًا",
    description: "قم بتسجيل الأعراض، النشاط البدني، ومعلومات\nالطوارئ ليكون كل شيء في مكان واحد.",
  },
];

export default function OnboardingPage() {
  const [current, setCurrent] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const navigate = useNavigate();

  const isLast = current === slides.length - 1;

  const goTo = useCallback((index: number, dir: "next" | "prev") => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setCurrent(index);
      setAnimating(false);
    }, 300);
  }, [animating]);

  const handleNext = () => {
    if (isLast) {
      localStorage.setItem("hemocare_onboarded", "true");
      navigate("/auth");
    } else {
      goTo(current + 1, "next");
    }
  };

  const handleSkip = () => {
    localStorage.setItem("hemocare_onboarded", "true");
    navigate("/auth");
  };

  const slide = slides[current];

  const slideClass = animating
    ? direction === "next"
      ? "opacity-0 -translate-x-8"
      : "opacity-0 translate-x-8"
    : "opacity-100 translate-x-0";

  return (
    <div className="min-h-screen max-w-md mx-auto bg-background flex flex-col items-center justify-between px-6 py-10">
      <div className="flex-1 flex flex-col items-center justify-center w-full overflow-hidden">
        <div
          className={`flex flex-col items-center transition-all duration-300 ease-out ${slideClass}`}
        >
          <div className="w-64 h-64 rounded-2xl overflow-hidden mb-8">
            <img src={slide.image} alt="" className="w-full h-full object-cover" />
          </div>

          <h1 className="text-2xl font-bold text-foreground text-center leading-relaxed whitespace-pre-line mb-4">
            {slide.title}
          </h1>

          <p className="text-sm text-muted-foreground text-center leading-relaxed whitespace-pre-line">
            {slide.description}
          </p>
        </div>
      </div>

      <div className="w-full flex flex-col items-center gap-3 mt-8">
        {/* Dot indicators */}
        <div className="flex items-center gap-2 mb-1">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`rounded-full transition-all duration-300 ${
                i === current
                  ? "w-6 h-2 bg-primary"
                  : "w-2 h-2 bg-muted-foreground/30"
              }`}
            />
          ))}
        </div>

        <p className="text-sm text-muted-foreground">
          {current + 1}/{slides.length}
        </p>

        <button
          onClick={handleNext}
          disabled={animating}
          className="w-full py-3.5 bg-primary text-primary-foreground rounded-xl font-semibold text-sm disabled:opacity-50 transition-opacity"
        >
          {isLast ? "ابدأ الآن" : "التالي"}
        </button>

        {!isLast && current > 0 && (
          <button
            onClick={handleSkip}
            className="text-sm text-muted-foreground transition-opacity hover:opacity-70"
          >
            تخطي
          </button>
        )}
      </div>
    </div>
  );
}
