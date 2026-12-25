import "./index.css";

const Loader = ({ label = "Loading collection" }) => {
  return (
    <div className="pl-loader-wrap" role="status" aria-live="polite">
      <div className="pl-loader" />
      {label && <span className="pl-loader-label">{label}</span>}
    </div>
  );
};

export default Loader;
