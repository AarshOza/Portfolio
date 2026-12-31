import { EMAIL, GITHUB, LINKEDIN } from '../data/profile.js';

export default function Footer() {
  return (
    <footer>
      <span>Aarsh Oza</span>
      <span className="credit">
        India map shapes from <a href="https://github.com/VictorCazanave/svg-maps">svg-maps</a> by Victor Cazanave, recoloured, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>
      </span>
      <span className="links">
        <a href={GITHUB}>GitHub</a>
        {LINKEDIN && <a href={LINKEDIN}>LinkedIn</a>}
        <a href={`mailto:${EMAIL}`}>Email</a>
      </span>
    </footer>
  );
}
