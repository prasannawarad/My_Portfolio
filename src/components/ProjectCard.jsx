import PropTypes from 'prop-types';

function ProjectCard({ project }) {
  const isValidLink = (url) => typeof url === 'string' && url.trim() !== '' && url.trim() !== '#';
  const showActions = isValidLink(project.projectUrl) || isValidLink(project.liveUrl);

  return (
    <article className="group relative flex h-full flex-col gap-4 rounded border border-primary/35 bg-gradient-to-br from-surface-dark via-surface-dark to-code-bg p-6 shadow-lg shadow-primary/5 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-primary/10 focus-within:ring-2 focus-within:ring-primary/35">
      <div className="flex w-full min-w-0 items-center gap-3">
        <div className="shrink-0 rounded border border-surface-accent bg-background-dark p-3 text-primary">
          <span className="material-symbols-outlined text-3xl" aria-hidden="true">
            {project.icon}
          </span>
        </div>
        {showActions ? (
          <div className="ml-auto flex shrink-0 items-center gap-2">
            {isValidLink(project.projectUrl) ? (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View code for ${project.title}`}
                className="inline-flex size-9 shrink-0 items-center justify-center rounded text-text-muted transition-colors hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <span className="material-symbols-outlined text-[22px] leading-none" aria-hidden="true">
                  code
                </span>
              </a>
            ) : null}
            {isValidLink(project.liveUrl) ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open live demo for ${project.title}`}
                className="inline-flex h-9 shrink-0 items-center gap-1 rounded border border-primary/30 bg-primary/10 px-2 font-mono text-[10px] font-bold text-primary transition-all hover:bg-primary hover:text-background-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <span className="material-symbols-outlined text-[13px] leading-none" aria-hidden="true">
                  rocket_launch
                </span>
                LIVE
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
      <div>
        <h3 className="font-display text-xl font-black tracking-tight text-white mb-1">{project.title}</h3>
        {project.visibility ? (
          <div className="mb-2 inline-flex items-center gap-1 rounded border border-sky-400/35 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
            <span className="material-symbols-outlined text-[12px]" aria-hidden="true">lock</span>
            {project.visibility}
          </div>
        ) : null}
        {project.award && (
          <div className="inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-bold mb-2 border-amber-400/40 bg-amber-400/10 text-amber-400">
            <span className="material-symbols-outlined text-[12px]" aria-hidden="true">{project.awardIcon || 'emoji_events'}</span>
            {project.award}
          </div>
        )}
        <p className="text-text-muted text-sm leading-relaxed mb-4">{project.description}</p>
        <div className="flex flex-wrap gap-2">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded bg-code-bg px-2 py-1 text-xs font-mono text-primary border border-surface-accent"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

ProjectCard.propTypes = {
  project: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    icon: PropTypes.string.isRequired,
    tags: PropTypes.arrayOf(PropTypes.string).isRequired,
    projectUrl: PropTypes.string,
    liveUrl: PropTypes.string,
    award: PropTypes.string,
    awardIcon: PropTypes.string,
    visibility: PropTypes.string,
  }).isRequired,
};

export default ProjectCard;
