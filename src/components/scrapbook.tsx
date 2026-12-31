const alps = "/images/souvenir-lac.jpg";
const beach = "/images/souvenir-plage.jpg";
const dinner = "/images/souvenir-diner.jpg";
export function Scrapbook({
  compact = false,
  variant = "travel",
}: {
  compact?: boolean;
  variant?: "travel" | "welcome";
}) {
  const welcome = variant === "welcome";
  return (
    <div
      className={`scrapbook ${compact ? "compact" : ""}`}
      aria-label="Un carnet illustré de souvenirs"
    >
      <span className="sketch-star" aria-hidden="true">
        ✧
      </span>
      <div className="polaroid polaroid-back">
        <span className="tape" />
        <img
          src={welcome ? dinner : alps}
          alt={welcome ? "Un dîner chaleureux entre amis" : "Un lac paisible au cœur des Alpes"}
          fetchPriority="high"
          width={1536}
          height={1024}
        />
        <span className="chalk">
          {welcome ? "Les moments ensemble ♡" : "La vie au grand air ♡"}
        </span>
      </div>
      <div className="polaroid polaroid-front">
        <span className="tape" />
        {welcome ? (
          <div className="welcome-keepsake">
            <span className="chalk">
              Le bonheur
              <br />
              de se retrouver.
            </span>
            <span className="chalk keepsake-heart" aria-hidden="true">
              ♡
            </span>
          </div>
        ) : (
          <img
            src={beach}
            alt="Un souvenir de vacances au bord de la mer"
            width={1536}
            height={1024}
          />
        )}
        <span className="chalk">{welcome ? "Comme à la maison." : "Un été à nous."}</span>
      </div>
      <span className="sketch-heart chalk" aria-hidden="true">
        ♡
      </span>
      <div className="scrapbook-note chalk">
        Les petits instants,
        <br />
        les grands souvenirs.<span aria-hidden="true">⤴</span>
      </div>
      <div className="scrapbook-label">
        <span /> COLLECTION DE JOLIS MOMENTS
      </div>
    </div>
  );
}
