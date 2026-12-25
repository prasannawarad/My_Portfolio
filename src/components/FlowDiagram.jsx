import PropTypes from 'prop-types';
import { useEffect, useRef, useState } from 'react';
import { PAYLOADS } from '../figures/payloads';
import { startWires } from '../figures/wires';
import { prefersReducedMotion } from '../utils/motion';
import { useSwipe } from '../utils/swipe';
import useMediaQuery from '../utils/useMediaQuery';
import '../styles/flow.css';

function Lane({ lane, playing, still, onSwipe }) {
  const track = useRef(null);
  const canvas = useRef(null);
  const wires = useRef(null);
  const swipe = useSwipe(onSwipe);
  const slides = useMediaQuery('(max-width: 62.5em)');

  useEffect(() => {
    wires.current = startWires(canvas.current, track.current, { still });
    return () => wires.current.stop();
  }, [still, lane]);
  useEffect(() => wires.current.setPlaying(playing), [playing]);

  return (
    <figure className="flow__lane">
      <figcaption>{lane.label}</figcaption>
      <div className="flow__view" role="group" aria-label={lane.label} tabIndex={slides ? 0 : undefined} {...swipe}>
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
Lane.propTypes = { lane: laneShape.isRequired, playing: PropTypes.bool.isRequired, still: PropTypes.bool.isRequired, onSwipe: PropTypes.func.isRequired };

/**
 * How a system works, left to right. Where it doesn't fit, the view follows the example along until the
 * reader swipes. A step that is a list is a fork, whose branches run in parallel. `loop` leads from the
 * last step back to the last branch of the step before it.
 */
function FlowDiagram({ lanes }) {
  const [still] = useState(prefersReducedMotion);
  const [playing, setPlaying] = useState(true);
  return (
    <div className="flow">
      {lanes.map((lane) => <Lane key={lane.label} lane={lane} playing={playing} still={still} onSwipe={() => setPlaying(false)} />)}
      {still ? null : (
        <button type="button" className="flow__pause" onClick={() => setPlaying(!playing)}>{playing ? 'Pause' : 'Play'}</button>
      )}
    </div>
  );
}
FlowDiagram.propTypes = { lanes: PropTypes.arrayOf(laneShape).isRequired };

export default FlowDiagram;
