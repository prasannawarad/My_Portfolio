import { useEffect, useRef, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import pdfWorker from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import Icon from '../components/Icon';
import { bio } from '../data/experience';
import { useGoTo } from '../utils/scroll';
import './resume.css';

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const PDF_URL = `${import.meta.env.BASE_URL}resume.pdf`;
const FILE_NAME = 'Prasanna_Warad_Resume.pdf';
const ZOOMS = [1, 1.25, 1.5, 2, 2.5, 3];

function Resume() {
  const goTo = useGoTo();
  const desk = useRef(null);
  const growth = useRef(1);
  const [width, setWidth] = useState(0);
  const [pages, setPages] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(Math.floor(entry.contentRect.width)));
    observer.observe(desk.current);
    return () => observer.disconnect();
  }, []);

  const step = (by) => {
    const next = ZOOMS[ZOOMS.indexOf(zoom) + by];
    growth.current = next / zoom;
    setZoom(next);
  };

  // Once the page is redrawn at its new size, scroll so the line being read is still on screen.
  const keepPlace = () => {
    const bar = desk.current.previousElementSibling;
    const above = Math.max(0, bar.getBoundingClientRect().bottom - desk.current.getBoundingClientRect().top);
    window.scrollBy({ top: above * (growth.current - 1), behavior: 'instant' });
    growth.current = 1;
  };

  // The PDF's links are empty boxes over the text, so a screen reader would find nothing to say.
  // react-pdf reports success just before pdf.js adds them, hence the timeout.
  const nameLinks = () => setTimeout(() => {
    desk.current?.querySelectorAll('.annotationLayer a').forEach((link) => {
      link.setAttribute('aria-label', link.href.replace(/^(mailto:|https?:\/\/)/, ''));
    });
  });

  return (
    <section className="section resume">
      <header className="resume__head">
        <h1><i aria-hidden="true">~/</i>resume</h1>
        <div className="actions">
          <a className="btn is-solid" href={PDF_URL} download={FILE_NAME}><Icon name="down" /> Download PDF</a>
          <a className="btn" href={PDF_URL} target="_blank" rel="noopener noreferrer">Open PDF</a>
        </div>
        <p className="resume__new">
          I’m updating this PDF, so where it differs from this website, go by the website. It doesn’t have my newest job yet: Software Developer at FPL (Florida Power &amp; Light).{' '}
          <button type="button" className="link" onClick={() => goTo('x-exp-0')}>Read about it here</button>
        </p>
      </header>

      <div className="window">
        <div className="window__bar">
          <span className="window__title">{FILE_NAME}</span>
          {pages > 0 ? (
            <div className="resume__zoom" role="group" aria-label="Zoom">
              <button type="button" onClick={() => step(-1)} disabled={zoom === ZOOMS[0]} aria-label="Zoom out"><Icon name="minus" /></button>
              <output>{zoom * 100}%</output>
              <button type="button" onClick={() => step(1)} disabled={zoom === ZOOMS.at(-1)} aria-label="Zoom in"><Icon name="plus" /></button>
            </div>
          ) : null}
        </div>
        <div ref={desk} className="resume__desk" tabIndex={0} role="region" aria-label="Resume preview">
          {failed ? (
            <p className="resume__state">
              The preview didn’t load. Try <a href={PDF_URL} download={FILE_NAME}>downloading the PDF</a>, or{' '}
              <a href={`mailto:${bio.email}`}>email me</a> and I’ll send it.
            </p>
          ) : (
            <Document
              file={PDF_URL}
              onLoadSuccess={(pdf) => setPages(pdf.numPages)}
              onLoadError={() => setFailed(true)}
              loading={<p className="resume__state">Loading the PDF…</p>}
              error={null}
            >
              {width > 0
                ? Array.from({ length: pages }, (_, index) => (
                  <Page key={index} pageNumber={index + 1} width={width * zoom} loading={null} onRenderSuccess={index === 0 ? keepPlace : undefined} onRenderAnnotationLayerSuccess={nameLinks} />
                ))
                : null}
            </Document>
          )}
        </div>
      </div>
    </section>
  );
}

export default Resume;
