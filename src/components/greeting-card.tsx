import { Heart } from "lucide-react";
import type { Ref } from "react";
import type { CardLayout } from "@/lib/cards";

type Props = {
  ref?: Ref<HTMLElement>;
  layout: CardLayout;
  theme: string;
  recipient: string;
  headline: string;
  highlight: string;
  message: string;
  signature: string;
  photo: string | null;
};

export function GreetingCard({ ref, layout, theme, photo, ...text }: Props) {
  const picture = photo && <img className="card-photo" src={photo} alt="Photo de la carte" />;
  if (layout !== "classique") {
    return (
      <article
        ref={ref}
        className={`greeting-card framed layout-${layout} theme-${theme}`}
        aria-label="Aperçu de la carte"
      >
        <img className="card-ornament" src={`/cards/${layout}.webp`} alt="" />
        <div className={`card-content ${text.message.length > 220 ? "is-long" : ""}`}>
          <span className="recipient">{text.recipient}</span>
          <h2 className="chalk">
            {text.headline}
            <span>{text.highlight}</span>
          </h2>
          {picture ? (
            <div className="card-frame">{picture}</div>
          ) : (
            <Heart className="card-heart" size={22} />
          )}
          <p className="greeting-message">{text.message}</p>
          <span className="signature chalk">{text.signature}</span>
          <span className="greeting-brand">my M · les belles choses restent</span>
        </div>
      </article>
    );
  }
  return (
    <article
      ref={ref}
      className={`greeting-card layout-${layout} theme-${theme}`}
      aria-label="Aperçu de la carte"
    >
      <div className="card-border">
        <span className="card-star chalk">✧</span>
        <span className="recipient">{text.recipient}</span>
        <h2 className="chalk">
          {text.headline}
          <span>{text.highlight}</span>
        </h2>
        {picture ? (
          <div className="card-frame">{picture}</div>
        ) : (
          <Heart className="card-heart" size={26} />
        )}
        <p className="greeting-message">{text.message}</p>
        <span className="signature chalk">{text.signature}</span>
        <span className="greeting-brand">my M · les belles choses restent</span>
      </div>
    </article>
  );
}
