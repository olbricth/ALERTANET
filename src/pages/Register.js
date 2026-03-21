import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import logo from "../images/alertanet.png";

const Register = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" }); // type: 'success' or 'error'
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [validations, setValidations] = useState({
    length: false,
    case: false,
    number: false,
    symbol: false,
  });

  useEffect(() => {
    setValidations({
      length: password.length >= 8,
      case: /[a-z]/.test(password) && /[A-Z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
    });
  }, [password]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      // Matches your Java AuthController @PostMapping("/register")
      const response = await axios.post("http://localhost:8080/api/auth/register", {
        username: username,
        password: password,
        role: "USER" // Default role
      });

      // Java returns Map.of("message", message)
      setMessage({ text: response.data.message, type: "success" });
      
      // Clear form and redirect after a brief delay
      setTimeout(() => {
        navigate("/login");
      }, 2000);

    } catch (err) {
      const errorText = err.response?.data?.message || "Registration failed. Username might be taken.";
      setMessage({ text: errorText, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#710d0d] font-['Open_Sans'] flex flex-col items-center relative overflow-x-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-[54%] bg-[#710d0d] rounded-r-[40px] z-0 hidden md:block" />

      <div className="w-full max-w-[1150px] flex-1 flex items-center justify-center p-5 md:p-[30px_20px] relative z-10">
        <div className="flex flex-col md:flex-row w-full max-w-[1040px] bg-[#fce9e9] rounded-[28px] overflow-hidden shadow-[0_25px_45px_-10px_rgba(0,0,0,0.6)]">
          
          {/* Left Panel */}
          <div className="w-full md:w-[57%] bg-[#fbe7e7] p-8 md:p-[48px_50px_42px_50px] flex flex-col">
            <h2 className="font-['Montserrat'] font-extrabold text-[22px] leading-[1.4] text-[#1e1e1e] mb-8 uppercase tracking-tight">
              CREATE YOUR <span className="text-[#c93d2b]">ALERTANET</span><br />
              Account
            </h2>

            {message.text && (
              <div className={`mb-4 p-[8px_14px] text-sm rounded-full border text-center ${
                message.type === 'success' 
                  ? 'bg-[#e4fce8] text-[#1f6b35] border-[#b4f0c2]' 
                  : 'bg-[#fce4e4] text-[#ab1f1f] border-[#f0b4b4]'
              }`}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-5">
              <div className="flex flex-col space-y-1.5">
                <label className="text-[13px] font-semibold text-[#2b2b2b]">Username</label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-[#f2f2f2] border-[1.5px] border-transparent rounded-xl p-[14px_16px] text-sm outline-none focus:border-[#c0392b] focus:bg-white focus:ring-4 focus:ring-[#c0392b1a] transition-all"
                />
              </div>

              <div className="flex flex-col space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="text-[13px] font-semibold text-[#2b2b2b]">Password</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="flex items-center gap-1.5 text-xs text-[#4d4d4d] hover:text-[#a13124] transition-colors"
                  >
                    <span>{showPassword ? "Hide" : "Show"}</span>
                  </button>
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#f2f2f2] border-[1.5px] border-transparent rounded-xl p-[14px_16px] text-sm outline-none focus:border-[#c0392b] focus:bg-white focus:ring-4 focus:ring-[#c0392b1a] transition-all"
                />

                {/* Hint Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-[18px] gap-y-2 mt-3.5">
                  <HintItem text="8+ characters" isValid={validations.length} />
                  <HintItem text="Upper & Lower case" isValid={validations.case} />
                  <HintItem text="Use a number" isValid={validations.number} />
                  <HintItem text="Use a symbol" isValid={validations.symbol} />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-[#1c1c1c] text-white font-['Montserrat'] font-bold text-base py-4 rounded-xl tracking-[1.2px] transition-colors mt-4 ${
                  loading ? "opacity-50 cursor-wait" : "hover:bg-[#971f13]"
                }`}
              >
                {loading ? "CREATING ACCOUNT..." : "REGISTER"}
              </button>
            </form>

            <div className="text-center mt-6">
              <span className="text-[13px] text-[#1f1f1f] font-semibold">
                Already have an account?{" "}
                <Link to="/" className="border-b border-[#202020] hover:text-[#b33a2b] hover:border-transparent">Click Here.</Link>
              </span>
            </div>

            <div className="text-center text-[11px] text-[#7f7f7f] mt-4">
              By registering, you agree to the <a href="#" className="underline hover:text-[#b33a2b]">Terms of use</a> and <a href="#" className="underline hover:text-[#b33a2b]">Privacy Policy.</a>
            </div>
          </div>

          {/* Right Panel */}
          <div className="w-full md:w-[43%] bg-[#2f0d0d] h-[250px] md:h-auto">
            <img src={logo} alt="AlertaNet" className="w-full h-full object-cover block" />
          </div>
        </div>
      </div>
    </div>
  );
};

const HintItem = ({ text, isValid }) => (
  <div className={`flex items-center gap-[7px] text-[12px] transition-all duration-200 ${isValid ? 'text-[#2b7a4b] animate-glow font-medium' : 'text-[#7a7a7a]'}`}>
    <span className={`w-[7px] h-[7px] rounded-full flex-shrink-0 ${isValid ? 'bg-[#2b7a4b]' : 'bg-[#7a7a7a]'}`}></span>
    {text}
  </div>
);

export default Register;