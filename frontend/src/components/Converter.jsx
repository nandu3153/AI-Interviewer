// Converter.jsx — backward-compat shim.
// App.jsx imports <Converter /> — this re-exports InterviewSession
// so the import chain remains stable without touching App.jsx.

export { default } from '../features/interview/InterviewSession.jsx';
