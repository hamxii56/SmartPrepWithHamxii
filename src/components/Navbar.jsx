import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X, LogIn, LogOut, BookOpen, Zap, AlertTriangle, Sparkles, MessageCircleQuestion } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../context/ApiContext";

var NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/ask", label: "Ask Anything" },
  { to: "/explain-topic", label: "Explain Topic" },
];

export default function Navbar() {
  var isOpenState = useState(false);
  var isOpen = isOpenState[0];
  var setIsOpen = isOpenState[1];

  var scrolledState = useState(false);
  var scrolled = scrolledState[0];
  var setScrolled = scrolledState[1];

  var auth = useAuth();
  var user = auth.user;
  var logout = auth.logout;

  var api = useApi();
  var apiStatus = api.apiStatus;
  var provider = api.provider;

  var navigate = useNavigate();

  useEffect(function () {
    function onScroll() {
      setScrolled(window.scrollY > 8);
    }
    window.addEventListener("scroll", onScroll);
    return function () {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  async function handleLogout() {
    setIsOpen(false);
    await logout();
    navigate("/login", { replace: true });
  }

  var isConnected = apiStatus === "Connected";
  var isChecking = apiStatus === "Checking...";

  var statusColor = isConnected
    ? "bg-green-100 text-green-700 border-green-200"
    : isChecking
    ? "bg-yellow-100 text-yellow-700 border-yellow-200"
    : "bg-red-100 text-red-700 border-red-200";

  var badgeText = isConnected ? "⚡ " + provider : isChecking ? "Checking..." : "Disconnected";
  var BadgeIcon = isConnected ? Zap : isChecking ? Sparkles : AlertTriangle;

  return (
    <nav
      className={
        "bg-white/90 backdrop-blur-md sticky top-0 z-50 border-b transition-shadow duration-300 " +
        (scrolled ? "shadow-lg border-blue-100" : "shadow-sm border-transparent")
      }
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <BookOpen className="text-blue-600 transition-transform duration-300 group-hover:rotate-6" size={28} />
            <span className="text-xl font-bold text-gray-800">
            亗 𝐒𝐦𝐚𝐫𝐭𝐏𝐫𝐞𝐩 亗<span className="text-blue-600">亗 𝐖𝐢𝐭𝐡𝐇𝐚𝐦𝐱𝐢𝐢 亗</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-3">
            <div
              className={"flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border " + statusColor}
              title={"AI Provider status: " + badgeText}
            >
              <BadgeIcon size={14} />
              {badgeText}
            </div>

            {NAV_LINKS.map(function (link) {
              return (
                <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                  {function (props) {
                    var isActive = props.isActive;
                    return (
                      <motion.span
                        className={
                          "relative inline-block px-1 py-1 font-semibold cursor-pointer origin-center whitespace-nowrap text-sm " +
                          (isActive ? "text-blue-600" : "text-gray-700")
                        }
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                      >
                        {link.label}
                        <motion.span
                          className="absolute -bottom-1 left-0 h-0.5 w-full bg-blue-600 rounded-full origin-left"
                          initial={false}
                          animate={{ scaleX: isActive ? 1 : 0 }}
                          whileHover={{ scaleX: 1 }}
                          transition={{ duration: 0.25 }}
                        />
                      </motion.span>
                    );
                  }}
                </NavLink>
              );
            })}

            {user ? (
              <motion.button
                onClick={handleLogout}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="bg-gray-100 text-gray-700 px-5 py-2 rounded-lg font-semibold hover:bg-gray-200 flex items-center gap-2"
              >
                <LogOut size={18} /> Logout
              </motion.button>
            ) : (
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Link
                  to="/login"
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-blue-700 flex items-center gap-2"
                >
                  <LogIn size={18} /> Login
                </Link>
              </motion.div>
            )}
          </div>

          <div className="md:hidden">
            <button
              onClick={function () {
                setIsOpen(!isOpen);
              }}
              className="text-gray-700"
              aria-label="Toggle menu"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      <div
        className={
          "md:hidden overflow-hidden bg-white border-t border-blue-100 transition-all duration-300 " +
          (isOpen ? "max-h-96 opacity-100" : "max-h-0 opacity-0")
        }
      >
        <div className="px-4 pb-4 pt-2 space-y-1">
          <div
            className={"flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold border mb-2 " + statusColor}
          >
            <BadgeIcon size={14} />
            AI: {badgeText}
          </div>
          {NAV_LINKS.map(function (link) {
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                onClick={function () {
                  setIsOpen(false);
                }}
                className={function (props) {
                  var isActive = props.isActive;
                  return "block w-full text-left py-2 px-2 rounded-lg font-semibold " + (isActive ? "text-blue-600 bg-blue-50" : "text-gray-700 hover:bg-blue-50");
                }}
              >
                {link.label}
              </NavLink>
            );
          })}
          {user ? (
            <button
              onClick={handleLogout}
              className="block w-full py-2 bg-gray-100 text-gray-700 px-4 rounded-lg font-semibold"
            >
              Logout
            </button>
          ) : (
            <Link
              to="/login"
              onClick={function () {
                setIsOpen(false);
              }}
              className="block py-2 bg-blue-600 text-white px-4 rounded-lg font-semibold"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}