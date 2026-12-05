import logo from "../assets/brand-logo.png";

function AuthCard({ title, children }) {
  return (
    <div className="cx-auth">
      <main className="cx-authcard">
        <img src={logo} alt="Caraxes" className="cx-authcard__logo" />
        <div className="cx-authcard__word">CARAXES</div>
        <div className="cx-authcard__tag">SECURE VAULT</div>
        <h1 className="cx-authcard__title">{title}</h1>
        {children}
      </main>
    </div>
  );
}

export default AuthCard;
