import { lazy, Suspense, useState } from "react";
import { SKILL_FILTER_OPTIONS } from "../data/skills";
import useSkillFilter from "../hooks/useSkillFilter";
import { SkillFilterTabs } from "./SkillShared";

const SkillsCardsDetail = lazy(() => import("./SkillsCardsDetail"));
const SkillsGraph = lazy(() => import("./SkillsGraph"));

function readInitialSkillsVariant() {
  if (typeof document !== "undefined") {
    const val = document.documentElement.dataset.skills;
    if (val === "1" || val === "2") {
      return val;
    }
  }
  return "1";
}

export default function Skills() {
  const [variant] = useState(readInitialSkillsVariant);
  const {
    selectedCategory,
    renderedCategory,
    visibleSkills,
    exitingIds,
    handleSelectCategory,
  } = useSkillFilter("All");

  return (
    <section
      className={`skills-section skills-section--v${variant}`}
      id="skills"
      aria-labelledby="skills-heading"
    >
      <div className="skills-bg" aria-hidden="true">
        <div className="skills-blob skills-blob--1" />
        <div className="skills-blob skills-blob--2" />
        <div className="skills-bg-grid" />
      </div>

      <div className="skills-container">
        <header className="skills-header">
          <h2 className="skills-title" id="skills-heading">
            Technical <span className="skills-title-grad">Skills</span>
          </h2>

          <SkillFilterTabs
            options={SKILL_FILTER_OPTIONS}
            activeCategory={selectedCategory}
            onSelect={handleSelectCategory}
          />
        </header>

        <Suspense
          fallback={<div className="skills-reserve" aria-hidden="true" />}
        >
          {variant === "1" && (
            <SkillsCardsDetail
              visibleSkills={visibleSkills}
              exitingIds={exitingIds}
              selectedCategory={selectedCategory}
              renderedCategory={renderedCategory}
              onSelectCategory={handleSelectCategory}
            />
          )}
          {variant === "2" && (
            <SkillsGraph
              visibleSkills={visibleSkills}
              exitingIds={exitingIds}
              selectedCategory={selectedCategory}
              renderedCategory={renderedCategory}
            />
          )}
        </Suspense>
      </div>
    </section>
  );
}
