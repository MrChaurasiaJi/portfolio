import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { filterSkills } from "../data/skills";
import { prefersReducedMotion } from "./useHeroShared";

export default function useSkillFilter(initialCategory = "All") {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [renderedCategory, setRenderedCategory] = useState(initialCategory);
  const [exitingIds, setExitingIds] = useState(() => new Set());
  const timerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectCategory = useCallback(
    (nextCategory) => {
      if (nextCategory === selectedCategory) return;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = 0;
      }

      setSelectedCategory(nextCategory);

      if (prefersReducedMotion()) {
        setExitingIds(new Set());
        setRenderedCategory(nextCategory);
        return;
      }

      const currentItems = filterSkills(renderedCategory);
      const nextItems = filterSkills(nextCategory);
      const nextIdSet = new Set(nextItems.map((s) => s.id));
      const leaving = new Set(
        currentItems.filter((s) => !nextIdSet.has(s.id)).map((s) => s.id)
      );

      if (leaving.size === 0) {
        setExitingIds(new Set());
        setRenderedCategory(nextCategory);
        return;
      }

      setExitingIds(leaving);
      timerRef.current = setTimeout(() => {
        timerRef.current = 0;
        setExitingIds(new Set());
        setRenderedCategory(nextCategory);
      }, 200);
    },
    [selectedCategory, renderedCategory]
  );

  const visibleSkills = useMemo(
    () => filterSkills(renderedCategory),
    [renderedCategory]
  );

  return {
    selectedCategory,
    renderedCategory,
    visibleSkills,
    exitingIds,
    handleSelectCategory,
  };
}
