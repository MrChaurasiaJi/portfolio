import { getTechColorVar } from "../data/heroConfig";
import {
  BookOpenIcon,
  CodeBracketsIcon,
  ZapIcon,
  CompassIcon,
} from "./Icons";

export function MilestoneIcon({ icon, size = 18 }) {
  switch (icon) {
    case "book-open":
      return <BookOpenIcon size={size} />;
    case "code":
      return <CodeBracketsIcon size={size} />;
    case "zap":
      return <ZapIcon size={size} />;
    case "compass":
    default:
      return <CompassIcon size={size} />;
  }
}

export function RichTextTokens({ tokens, activeSkill = null }) {
  return tokens.map((tok, idx) => {
    const isMatched =
      Boolean(activeSkill) &&
      Boolean(tok.skill) &&
      tok.skill.toLowerCase() === activeSkill.toLowerCase();

    const inner = tok.skill ? (
      <span
        data-skill={tok.skill}
        className={`about-skill-term ${isMatched ? "is-highlighted" : ""}`}
        style={{ "--term-color": getTechColorVar(tok.skill) }}
      >
        {tok.text}
      </span>
    ) : (
      tok.text
    );

    if (tok.bold) {
      return (
        <strong key={idx} className="about-strong">
          {inner}
        </strong>
      );
    }
    return <span key={idx}>{inner}</span>;
  });
}
