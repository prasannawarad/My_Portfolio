import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { PAYLOADS } from '../figures/payloads';
import { startWires } from '../figures/wires';
import { prefersReducedMotion } from '../utils/motion';
import '../styles/flow.css';

function Lane({ lane, playing, still }) {
  const track = useRef(null);
  const canvas = useRef(null);
  const wires = useRef(null);

  useEffect(() => {
    wires.current = startWires(canvas.current, track.current, { still });
    return () => wires.current.stop();
  }, [still, lane]);
  useEffect(() => wires.current.setPlaying(playing), [playing]);

  return (
    <figure className="flow__lane">
      <figcaption>{lane.label}</figcaption>
      <div ref={track} className="flow__track" data-loop={lane.loop ? '' : undefined}>
        <canvas ref={canvas} aria-hidden="true" />
        <ol style={{ '--steps': lane.steps.length }}>
          {lane.steps.map((step) => {
            const nodes = [step].flat();
            return (
              <li key={nodes[0].name} className="flow__step">
                {nodes.map((node) => (
                  <div key={node.name} className="flow__node" data-sends={PAYLOADS[node.name]?.join('|')}>
                    <strong>{node.name}</strong>
                    <span>{node.note}</span>
                  </div>
                ))}
              </li>
            );
          })}
        </ol>
        {lane.loop ? <p className="flow__loop">{lane.loop}</p> : null}
      </div>
    </figure>
  );
}

const nodeShape = PropTypes.shape({ name: PropTypes.string.isRequired, note: PropTypes.string });
const laneShape = PropTypes.shape({
  label: PropTypes.string.isRequired,
  steps: PropTypes.arrayOf(PropTypes.oneOfType([nodeShape, PropTypes.arrayOf(nodeShape)])).isRequired,
  loop: PropTypes.string,
});
Lane.propTypes = { lane: laneShape.isRequired, playing: PropTypes.bool.isRequired, still: PropTypes.bool.isRequired };

/**
 * How a system works: left to right on a wide screen, top to bottom on a phone. A step that is a
 * list is a fork, whose branches run side by side. `loop` leads from the last step back to the
 * last branch of the step before it.
 */
function FlowDiagram({ lanes }) {
  const [still] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flow">
      {lanes.map((lane) => <Lane key={lane.label} lane={lane} playing={playing} still={still} />)}
      {still ? null : (
        <button type="button" className="flow__pause" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
      )}
    </div>
  );
}
FlowDiagram.propTypes = { lanes: PropTypes.arrayOf(laneShape).isRequired };

export default FlowDiagram;
