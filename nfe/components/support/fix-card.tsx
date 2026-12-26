import { Icon } from "@nfe/components/ui/icon";

/** A common question with its quick answer. */
export function FixCard({ icon, question, answer }: { icon: string; question: string; answer: string }) {
  return (
    <div className="tool gap-10">
      <div className="tool__head">
        <span className="icon-tile icon-tile--sm">
          <Icon d={icon} />
        </span>
        <strong className="fs-14" style={{ lineHeight: 1.3 }}>
          {question}
        </strong>
      </div>
      <p className="muted fs-13" style={{ lineHeight: 1.55 }}>
        {answer}
      </p>
    </div>
  );
}
