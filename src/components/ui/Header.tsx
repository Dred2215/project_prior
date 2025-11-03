import { useEffect, useRef, useState } from "react";
import logo from '@/assets/logo.png';
import { getUser, removeUser } from "@/services/userService"; // Importa a função para obter o usuário
import { buildN8nUrl } from "@/lib/env";

const Header = () => {
  const [isMenuOpen, setMenuOpen] = useState(false);
  const [isDropdownOpen, setDropdownOpen] = useState(false);
  const [user, setUser] = useState<any>(null); // Estado para armazenar o usuário
  const dropdownRef = useRef(null);


  // Função para enviar o user_id para um webhook e receber a resposta
  const sendUserIdToWebhook = async () => {
    if (user && user.user_id) {
      try {
        const response = await fetch(buildN8nUrl("user_list"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ user_id: user.user_id }),
        });

        if (response.ok) {
          const data = await response.json();
          const firstName = data.name.split(" ")[0]; // Pega apenas o primeiro nome
          setUser((prevUser) => ({ ...prevUser, name: firstName })); // Atualiza o estado com o nome
        } else {
          console.error("Erro ao enviar user_id para o webhook");
        }
      } catch (error) {
        console.error("Erro na requisição ao webhook:", error);
      }
    }
  };

  // Chama a função ao carregar o componente apenas uma vez
  useEffect(() => {
    if (user && user.user_id) {
      sendUserIdToWebhook();
    }
  }, [user?.user_id]);


  // Detecta clique fora do menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !(dropdownRef.current as HTMLElement).contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    window.addEventListener("click", handleClickOutside);
    return () => window.removeEventListener("click", handleClickOutside);
  }, []);

  // Obtém o usuário ao carregar o componente
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await getUser();
      setUser(currentUser); // Define o usuário no estado
    };
    fetchUser();
  }, []);

  const handleLoginClick = () => {
    if (!user || user.is_guest) {
      // Se o usuário não estiver autenticado, redireciona para a tela de login
      window.location.href = "/login";
    } else {
      // Se o usuário estiver autenticado, alterna o dropdown
      setDropdownOpen((prev) => !prev);
    }
  };

  // Fecha o menu mobile automaticamente ao redimensionar para o modo desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1287) {
        setMenuOpen(false); // Fecha o menu mobile
      }
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10">
      <div className="flex items-center justify-between py-3 gap-4 sm:gap-20">
        {/* Logo + Título */}
        <div className="flex items-center gap-3 flex-shrink-0">
        <img
          src={logo}
          alt="Logo"
          className="h-16 w-auto sm:h-20 md:h-24"
        />
        <span className="font-bold leading-none font-dancing">
          <span className="text-[30px] sm:text-[40px] md:text-[55px]" style={{ color: "#7B0DB2" }}>Prior</span>
          <span className="text-[30px] sm:text-[40px] md:text-[55px]" style={{ color: "#0DB26B" }}>Diverse</span>
          <span className="text-[30px] sm:text-[40px] md:text-[55px]" style={{ color: "#7B0DB2" }}>Care</span>
        </span>
        </div>

        {/* Menu Mobile Button */}
        <div className="relative xl:hidden w-full flex justify-end">
        <button
          onClick={() => setMenuOpen(!isMenuOpen)}
          className="text-gray-700 hover:text-gray-900 focus:outline-none"
        >
          <svg className="h-8 w-8 fill-current" viewBox="0 0 24 24">
          <path d="M4 5h16M4 12h16M4 19h16" stroke="currentColor" strokeWidth={2} strokeLinecap="round" />
          </svg>
        </button>
        </div>

        {/* Menu Desktop */}
        <div className="hidden xl:flex items-center gap-6 whitespace-nowrap w-full">
        <nav className="flex gap-5 font-semibold text-purple-700 text-base">
          <a href="/" className="hover:text-purple-900">QUESTIONNAIRE</a>
          <a href="/about" className="hover:text-purple-900">ABOUT</a>
          <a href="/word_tips" className="hover:text-purple-900">WORD TIPS</a>
          <a href="/paid_plans" className="hover:text-purple-900">PAID PLANS BENEFITS</a>
        </nav>

        {/* User Info and Dropdown Button */}
        <div className="flex items-center gap-3">
          <div className="relative" ref={dropdownRef}>
          <button onClick={handleLoginClick} className="dropdown-button bg-[#7f1b9e] text-white rounded-full w-12 h-12 flex items-center justify-center shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
            <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
            </svg>
          </button>
          {isDropdownOpen && user && !user.is_guest && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg z-50">
            <a href="/" className="dropdown-item block px-4 py-2 hover:bg-gray-100">New Report</a>
            <button
              onClick={() => {
              removeUser();
              window.location.reload();
              }}
              className="dropdown-item block px-4 py-2 text-red-600 hover:bg-red-50 w-full text-left"
            >
              Logout
            </button>
            </div>
          )}
          </div>

            {/* Nome do usuário - só exibe se estiver autenticado */}
            {user && !user.is_guest && (
            <span className="text-purple-700 font-medium text-sm">
            Olá, {user.name}
            </span>
            )}
        </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="absolute right-6 mt-2 w-64 bg-white px-4 py-4 border shadow-md rounded-md z-50">
        <nav className="flex flex-col items-center gap-3 font-semibold text-purple-700 mb-4">
          <a href="/" className="hover:text-purple-900">QUESTIONNAIRE</a>
          <a href="/about" className="hover:text-purple-900">ABOUT</a>
          <a href="/word_tips" className="hover:text-purple-900">WORD TIPS</a>
          <a href="/paid_plans" className="hover:text-purple-900">PAID PLANS BENEFITS</a>
          <a href="/products" className="hover:text-purple-900">PRODUCTS</a>
          <a href="#" className="hover:text-purple-900">ARTICLES</a>
        </nav>

        {/* User Info and Dropdown Button - Mobile */}
        <div className="flex flex-col items-center gap-2">
          {user && !user.is_guest && (
          <span className="text-purple-700 font-medium text-sm">
            Olá, {user.name}
          </span>
          )}
          <div className="relative" ref={dropdownRef}>
          <button onClick={handleLoginClick} className="dropdown-button bg-[#7f1b9e] text-white rounded-full w-12 h-12 flex items-center justify-center shadow-md">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
            <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6"/>
            </svg>
          </button>
          {isDropdownOpen && user && !user.is_guest && (
            <div className="absolute right-0 mt-2 w-48 bg-white border rounded shadow-lg z-50">
            <a href="/reports" className="dropdown-item block px-4 py-2 hover:bg-gray-100">Report History</a>
            <a href="/" className="dropdown-item block px-4 py-2 hover:bg-gray-100">New Report</a>
            <button
              onClick={() => {
              removeUser();
              window.location.reload();
              }}
              className="dropdown-item block px-4 py-2 text-red-600 hover:bg-red-50 w-full text-left"
            >
              Logout
            </button>
            </div>
          )}
          </div>
        </div>
        </div>
      )}
      </div>
    </header>
  );
};

export default Header;
