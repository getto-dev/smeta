/**
 * Знак приложения: старая синяя иконка «дом + калькулятор».
 * Берём готовый SVG, чтобы PWA, APK и интерфейс выглядели одинаково.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="СметаПро" className={className} draggable={false} />
  );
}
