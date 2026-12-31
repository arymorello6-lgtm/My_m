import { ThemeToggle } from "@/components/theme-toggle";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  BookHeart,
  CalendarDays,
  Heart,
  Mail,
  Menu,
  X,
  Sparkles,
  LockKeyhole,
  Feather,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { InstallButton } from "@/components/install-button";
import { Scrapbook } from "@/components/scrapbook";
import { Snow } from "@/components/ui/snow";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "my M — Les belles choses restent." },
      {
        name: "description",
        content:
          "Un carnet de souvenirs, un calendrier de petits bonheurs et des cartes de vœux. Découvrez my M, votre joli écrin pour les moments qui comptent.",
      },
      { property: "og:title", content: "my M — Les belles choses restent." },
      {
        property: "og:description",
        content:
          "Les moments passent. Les souvenirs restent. Gardez les vôtres dans un joli écrin.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});
function Landing() {
  const [menu, setMenu] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  // Un lien interne vers « / » ne doit pas montrer la présentation dans l'application.
  const navigate = useNavigate();
  useEffect(() => {
    if (document.documentElement.classList.contains("in-app")) {
      void navigate({ to: "/souvenirs", replace: true });
    }
  }, [navigate]);
  return (
    <div className="landing" data-testid={ready ? "landing-ready" : "landing-loading"}>
      <header className="site-header">
        <Link to="/" aria-label="my M, accueil">
          <Brand />
        </Link>
        <nav className={menu ? "public-nav open" : "public-nav"} aria-label="Navigation principale">
          <a href="#univers" onClick={() => setMenu(false)}>
            L’univers my M
          </a>
          <a href="#comment" onClick={() => setMenu(false)}>
            Comment ça marche
          </a>
          <a href="#questions" onClick={() => setMenu(false)}>
            Les petites questions
          </a>
        </nav>
        <div className="header-actions">
          <ThemeToggle />
          <Link to="/connexion" className="login-link">
            Se connecter
          </Link>
          <Link to="/inscription" className="btn btn-small">
            Créer mon espace <ArrowUpRight size={15} />
          </Link>
          <button
            className="menu-button"
            aria-label={menu ? "Fermer le menu" : "Ouvrir le menu"}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <Snow className="min-h-[32rem]" density={0.8} softness={0.65} speed={0.5}>
          <section className="landing-hero">
            <div className="hero-intro">
              <span className="eyebrow">
                <span className="tiny-star">✳</span> POUR LES MOMENTS QUI COMPTENT
              </span>
              <h1>
                Les moments passent.
                <br />
                Les belles choses
                <br />
                <span className="chalk underlined">restent.</span>
                <span className="title-star" aria-hidden="true">
                  ✧
                </span>
              </h1>
              <p>
                Un voyage, un fou rire, un dimanche en famille…
                <br />
                Offrez à vos souvenirs un petit coin à eux,
                <br />
                pour les retrouver et les faire vivre encore.
              </p>
              <div className="hero-actions">
                <Link to="/inscription" className="btn">
                  Commencer mon histoire <ArrowRight size={17} />
                </Link>
                <a href="#univers" className="discover-link">
                  Découvrir my M <ArrowDownIcon />
                </a>
              </div>
              <InstallButton />
              <span className="hero-footnote">
                <Heart size={13} /> Un peu de vous, pour toujours.
              </span>
            </div>
            <div className="hero-art">
              <Scrapbook />
              <div className="floating-note">
                <span className="note-pin" />
                <span className="chalk">À garder précieusement.</span>
                <Heart size={15} />
              </div>
            </div>
          </section>
        </Snow>
        <div className="promise-strip">
          <span>
            <BookHeart size={18} /> Vos souvenirs, à votre façon
          </span>
          <span className="strip-dot">✳</span>
          <span>
            <CalendarDays size={18} /> Une année à raconter
          </span>
          <span className="strip-dot">✳</span>
          <span>
            <Mail size={18} /> De jolies attentions à créer
          </span>
        </div>
        <section id="univers" className="universe-section section-space">
          <div className="section-title">
            <span className="eyebrow">VOTRE PETIT UNIVERS</span>
            <h2>
              Tout ce qui compte,
              <br />
              <span className="chalk">au même endroit.</span>
            </h2>
            <p>
              Pas besoin d’une grande occasion pour faire un beau souvenir.
              <br />
              my M garde aussi les petits riens qui font du bien.
            </p>
          </div>
          <div className="feature-grid">
            <article className="feature-card memory-feature">
              <div className="feature-visual memory-visual">
                <div className="little-memory">
                  <img
                    src="/images/souvenir-diner.jpg"
                    alt="Une table chaleureuse pour un dîner entre amis"
                    loading="lazy"
                  />
                  <span className="chalk">Les soirées qu’on n’oublie pas ♡</span>
                </div>
                <span className="feature-doodle" aria-hidden="true">
                  ✧
                </span>
              </div>
              <div className="feature-copy">
                <span className="feature-icon">
                  <BookHeart size={20} />
                </span>
                <h3>Un carnet à votre image</h3>
                <p>
                  Une photo, quelques mots, une émotion. Racontez vos moments et retrouvez-les quand
                  vous en avez envie.
                </p>
                <span className="feature-tag">Pour ne rien oublier</span>
              </div>
            </article>
            <article className="feature-card calendar-feature">
              <div className="feature-visual calendar-visual">
                <div className="paper-calendar">
                  <div className="calendar-title">
                    Juillet <span className="chalk">2026</span>
                  </div>
                  <div className="calendar-grid">
                    {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                      <span className="day-name" key={`day-${i}`}>
                        {d}
                      </span>
                    ))}
                    <span />
                    <span />
                    {Array.from({ length: 31 }, (_, i) => (
                      <span key={i} className={[5, 12, 17, 23].includes(i) ? "special-day" : ""}>
                        {i + 1}
                        {i === 17 && <Heart size={10} />}
                      </span>
                    ))}
                  </div>
                </div>
                <span className="calendar-note chalk">Il y a du bonheur ici ↖</span>
              </div>
              <div className="feature-copy">
                <span className="feature-icon">
                  <CalendarDays size={20} />
                </span>
                <h3>Une année de petits bonheurs</h3>
                <p>
                  Feuilletez votre année au fil des jours. Chaque date devient une porte ouverte sur
                  un joli moment.
                </p>
                <span className="feature-tag">Votre histoire au fil du temps</span>
              </div>
            </article>
            <article className="feature-card card-feature">
              <div className="feature-visual greeting-visual">
                <div className="mini-card">
                  <span>POUR TOI</span>
                  <h4 className="chalk">
                    Les belles choses
                    <br />
                    se partagent.
                  </h4>
                  <Heart size={31} />
                  <p className="chalk">Avec tout mon cœur ♡</p>
                  <small>my M</small>
                </div>
                <span className="greeting-star" aria-hidden="true">
                  ✳
                </span>
              </div>
              <div className="feature-copy">
                <span className="feature-icon">
                  <Mail size={20} />
                </span>
                <h3>Des mots qui font sourire</h3>
                <p>
                  Créez une carte de vœux personnelle. Une jolie façon de dire aux autres combien
                  ils comptent.
                </p>
                <span className="feature-tag">Une attention qui reste</span>
              </div>
            </article>
          </div>
        </section>
        <section id="comment" className="how-section section-space">
          <div className="section-title">
            <span className="eyebrow">SIMPLE COMME UN JOLI MOMENT</span>
            <h2>
              Votre histoire commence
              <br />
              <span className="chalk">en trois petits pas.</span>
            </h2>
          </div>
          <div className="steps">
            <article>
              <span className="step-number chalk">01</span>
              <h3>Ouvrez votre petit espace</h3>
              <p>
                Un nom, un mot de passe.
                <br />
                Et un carnet prêt à accueillir votre histoire.
              </p>
            </article>
            <span className="step-arrow chalk" aria-hidden="true">
              ⤳
            </span>
            <article>
              <span className="step-number chalk">02</span>
              <h3>Capturez ce qui vous touche</h3>
              <p>
                Glissez une photo, notez quelques mots.
                <br />
                Les petits moments méritent aussi leur place.
              </p>
            </article>
            <span className="step-arrow chalk" aria-hidden="true">
              ⤳
            </span>
            <article>
              <span className="step-number chalk">03</span>
              <h3>Retrouvez, revivez, partagez</h3>
              <p>
                Parcourez votre année et transformez
                <br />
                vos émotions en jolies attentions.
              </p>
            </article>
          </div>
          <Link to="/inscription" className="text-link">
            À moi d’écrire la suite <ArrowRight size={16} />
          </Link>
        </section>
        <section className="keepsake-section">
          <div className="keepsake-photo">
            <img
              src="/images/souvenir-lac.jpg"
              alt="Le calme d’un lac de montagne, un instant à garder"
              loading="lazy"
            />
            <span className="tape" />
            <span className="chalk">Ce jour-là, on était bien.</span>
          </div>
          <div className="keepsake-copy">
            <span className="eyebrow">LES PETITS RIENS FONT LES GRANDES HISTOIRES</span>
            <h2>
              On ne se souvient pas
              <br />
              de tous les jours.
              <br />
              <span className="chalk">Mais de certains instants.</span>
            </h2>
            <p>
              my M, c’est une invitation à ralentir. À regarder ce qui est beau, à garder ce qui
              vous touche. Un carnet tout doux pour une histoire qui n’appartient qu’à vous.
            </p>
            <span className="handwritten chalk">
              Votre vie, ses petits bonheurs, son joli désordre. ♡
            </span>
          </div>
        </section>
        <section id="questions" className="faq-section section-space">
          <div className="section-title">
            <span className="eyebrow">ON VOUS RÉPOND</span>
            <h2>
              Les petites <span className="chalk">questions.</span>
            </h2>
          </div>
          <div className="faq-list">
            {[
              {
                q: "Qu’est-ce que my M ?",
                a: "my M est votre carnet de souvenirs : un espace pour raconter vos moments, les retrouver dans un calendrier et créer des cartes de vœux personnalisées.",
              },
              {
                q: "Faut-il une adresse e-mail pour créer mon espace ?",
                a: "Non. Les pages de connexion et d’inscription demandent uniquement un nom d’utilisateur et un mot de passe, sans Google ni autre compte externe.",
              },
              {
                q: "Puis-je utiliser my M sur mon téléphone ?",
                a: "Oui, les pages s’adaptent à votre téléphone. Pour garder une expérience simple, les pages de connexion et d’inscription affichent uniquement le formulaire sur petit écran.",
              },
              {
                q: "Que puis-je garder dans mon carnet ?",
                a: "Un voyage, un anniversaire, une soirée entre amis ou un simple petit bonheur : une date, une photo et quelques mots suffisent à raconter un moment.",
              },
            ].map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <ChevronDown size={17} />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="final-cta isolate">
          <Snow
            className="pointer-events-none absolute inset-0 -z-10"
            canvasClassName="z-0 text-white"
            density={0.8}
            softness={0.65}
            speed={0.5}
          />
          <span className="cta-star" aria-hidden="true">
            ✧
          </span>
          <span className="eyebrow">IL ÉTAIT UNE FOIS… VOUS.</span>
          <h2>
            La suite mérite
            <br />
            <span className="chalk">d’être gardée.</span>
          </h2>
          <p>Votre premier souvenir n’attend que vous.</p>
          <Link to="/inscription" className="btn btn-paper">
            Créer mon petit espace <ArrowRight size={17} />
          </Link>
          <span className="cta-heart chalk" aria-hidden="true">
            ♡
          </span>
        </section>
      </main>
      <footer className="public-footer">
        <div>
          <Link to="/" aria-label="my M, accueil">
            <Brand />
          </Link>
          <p>Les moments passent. Les souvenirs restent.</p>
        </div>
        <span>
          Fait avec amour par Mariko <Heart size={13} />
        </span>
        <Link to="/connexion">
          Mon espace <ArrowUpRight size={14} />
        </Link>
      </footer>
    </div>
  );
}
function ArrowDownIcon() {
  return <ArrowRight size={14} className="arrow-down" />;
}
