type ScrollToTopButtonProps = {
  className?: string;
};

export default function ScrollToTopButton({ className = "" }: ScrollToTopButtonProps) {
  const scrollToTop = () => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, left: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button type="button" className={`scroll-to-top-button ${className}`.trim()}
      aria-label="페이지 최상단으로 이동" title="맨 위로 이동" onClick={scrollToTop}>
      TOP
    </button>
  );
}
