import logo from "../assets/logo.png";

function AuthCard({ title, subtitle, children }) {
  return (
    <div className="auth-screen">
      <div className="auth-card">
        <img src={logo} alt="Caraxes" className="auth-logo-img" />
        <h1 className="auth-title">CARAXES</h1>
        {subtitle && <p className="auth-subtitle">{subtitle}</p>}
        <h2 className="auth-heading">{title}</h2>
        {children}
      </div>
    </div>
  );
}

export default AuthCard;
