import { PROJECTS } from '../data/projects.js';
import Art from './Art.jsx';
import ProjectLink from './ProjectLink.jsx';

export default function Tile({ project, id }) {
  return (
    <ProjectLink className="tile" project={project} id={id}>
      <Art id={project} />
      <span className={`mark m-${project}`}>{PROJECTS[project].name}</span>
    </ProjectLink>
  );
}
