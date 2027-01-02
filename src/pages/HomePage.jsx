import { useEffect } from 'react';

import Art from '../components/Art.jsx';
import ContactForm from '../components/ContactForm.jsx';
import ProjectLink, { useReturnToOpener } from '../components/ProjectLink.jsx';
import SectionLink from '../components/SectionLink.jsx';
import Shelf from '../components/Shelf.jsx';
import Tile from '../components/Tile.jsx';
import Wall from '../components/Wall.jsx';
import { EMAIL, INTRO, JOBS } from '../data/profile.js';
import { SCREENS } from '../images.js';

const MAIN = ['comic', 'teaser', 'nexus', 'soft', 'humkeep', 'india'];
const MORE = ['covid', 'rnnews', 'anime', 'connect', 'admin'];

function See({ project, children }) {
  return <ProjectLink className="btn" project={project} id={`see-${project}`}>{children}</ProjectLink>;
}

export default function HomePage() {
  useEffect(() => { document.title = "Aarsh Oza's Portfolio"; }, []);
  useReturnToOpener();

  return (
    <main>
      <section className="opening">
        <Wall />
        <div className="shade" />
        <div className="intro">
          <div className="rise">
            <div>
              <h1 className="wide">Aarsh Oza</h1>
              <p>{INTRO}</p>
            </div>
            <div className="btns">
              <SectionLink className="btn" to="/#projects">Browse projects</SectionLink>
              <SectionLink className="btn ghost" to="/#about">About me</SectionLink>
            </div>
          </div>
          <div className="tiles">
            {MAIN.map((key, index) => (
              <div className="rise" style={{ '--in': `${500 + index * 60}ms` }} key={key}><Tile project={key} id={`tile-${key}`} /></div>
            ))}
          </div>
        </div>
      </section>

      <section className="own comic" id="projects" tabIndex={-1}>
        <Art id="comic" />
        <div className="copy">
          <h2>ComicVerse</h2>
          <p>Track the films and series adapted from comics, all in one library.</p>
          <See project="comic">See ComicVerse</See>
        </div>
        <img className="shot" src={SCREENS.comic} width="1600" height="1000" loading="lazy" alt="ComicVerse library page" />
      </section>

      <section className="pair">
        <div className="own">
          <Art id="teaser" align="xMinYMid" />
          <div className="copy">
            <h2 className="m-teaser">TEASERBOX</h2>
            <p>Browse films and shows, then watch the trailers.</p>
            <See project="teaser">See Teaserbox</See>
          </div>
        </div>
        <div className="own">
          <Art id="nexus" />
          <div className="copy">
            <h2 className="m-nexus">NEXUS</h2>
            <p>Where to play each game in a series, on the hardware you own.</p>
            <See project="nexus">See Nexus</See>
          </div>
        </div>
      </section>

      <section className="own softs">
        <Art id="soft" />
        <div className="copy">
          <b>Softspoken</b>
          <h2>What you say here stays between you.</h2>
          <p>A private chat app that asks for no email, phone number or real name. Encrypted messages come next.</p>
          <See project="soft">See Softspoken</See>
        </div>
        <div className="phones">
          <img src={SCREENS.softphone} width="585" height="1266" loading="lazy" alt="Pairing code screen" />
          <img src={SCREENS.softphone2} width="585" height="1266" loading="lazy" alt="Recovery phrase screen" />
        </div>
      </section>

      <section className="own comic humkeep">
        <div className="copy">
          <h2>Humkeep</h2>
          <p>A private player for your own music files. It works offline, and the cover can become a turning record.</p>
          <See project="humkeep">See Humkeep</See>
        </div>
        <img className="shot" src={SCREENS.humkeepvinyl} width="1600" height="1000" loading="lazy" alt="Humkeep's large player, with a record in front of its cover" />
      </section>

      <section className="own india">
        <img className="map" src={SCREENS.map} width="1307" height="1400" loading="lazy" alt="Map of India with each state coloured by its governing alliance" />
        <div className="copy">
          <h2>India Political Dashboard</h2>
          <p>Who governs each state, with party, alliance and vote shares read live from Wikipedia.</p>
          <See project="india">See the dashboard</See>
        </div>
      </section>

      <Shelf projects={MORE} />

      <section className="about" id="about" tabIndex={-1}>
        <div>
          <h2 className="wide">Be smart, not just a workhorse.</h2>
          <p>I'm a front-end developer working with React, Node and MongoDB. When I'm not learning something new, I'm on geeky side projects or watching soccer.</p>
        </div>
        <dl>
          {JOBS.map(({ company, role, dates }) => (
            <div key={company}><dt>{company}</dt><dd>{role}</dd><dd>{dates}</dd></div>
          ))}
        </dl>
      </section>

      <section className="contact" id="contact" tabIndex={-1}>
        <div>
          <h2 className="wide">Let's talk</h2>
          <p>Send me a message here, or write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
          <p><b>No trackers or analytics on this site.</b></p>
        </div>
        <ContactForm />
      </section>
    </main>
  );
}
