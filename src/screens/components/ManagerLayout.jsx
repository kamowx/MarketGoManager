import { useEffect, useState, cloneElement } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

const USERS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/users";

function ManagerLayout({ children }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { name: "Главная", path: "/profile", icon: "fa-solid fa-house" },
    {
      name: "Новые товары",
      path: "/newproducts",
      icon: "fa-solid fa-box-open",
    },
    {
      name: "Магазины",
      path: "/managerstores",
      icon: "fa-solid fa-store",
    },
    {
      name: "Отменённые товары",
      path: "/cancelledproducts",
      icon: "fa-solid fa-ban",
    },
    {
      name: "Профиль",
      path: "/managerprofile",
      icon: "fa-solid fa-user",
    },
  ];

  useEffect(() => {
    const getUser = async () => {
      try {
        const savedUid = localStorage.getItem("uid");

        if (!savedUid) {
          navigate("/", { replace: true });
          return;
        }

        const uid = String(savedUid).replaceAll('"', "");
        const response = await axios.get(USERS_URL);

        const manager = response.data.find(
          (item) =>
            String(item.uid).replaceAll('"', "") === uid &&
            item.role === "manager",
        );

        if (!manager) {
          localStorage.removeItem("uid");
          navigate("/", { replace: true });
          return;
        }

        if (
          manager.status !== "Подтвержденный" &&
          manager.status !== "Подтверждено"
        ) {
          navigate("/managercheck", { replace: true });
          return;
        }

        setUser(manager);
      } catch (error) {
        console.error("Ошибка загрузки менеджера:", error);
        alert("Не удалось загрузить профиль менеджера");
        navigate("/", { replace: true });
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, [navigate]);

  const logout = () => {
    localStorage.removeItem("uid");
    navigate("/", { replace: true });
  };

  const activeItem =
    menuItems.find((item) => item.path === location.pathname) || menuItems[0];

  if (loading) {
    return (
      <div className="manager-loading">
        <i className="fa-solid fa-spinner fa-spin"></i>
        <p>Загрузка профиля...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="manager-layout">
      <aside className="manager-sidebar">
        <div className="manager-logo">
          <div className="manager-logo-icon">
            <i className="fa-solid fa-bag-shopping"></i>
          </div>

          <div>
            <h2>MarketGo</h2>
            <span>MANAGER PANEL</span>
          </div>
        </div>

        <div className="manager-menu-title">ОСНОВНОЕ МЕНЮ</div>

        <nav className="manager-menu">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              style={{ textDecoration: "none" }}
              className={({ isActive }) =>
                isActive ? "manager-menu-item active" : "manager-menu-item"
              }
            >
              <i className={item.icon}></i>
              <span>{item.name}</span>

              {location.pathname === item.path && (
                <i className="fa-solid fa-chevron-right manager-menu-arrow"></i>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="manager-sidebar-bottom">
          <div className="manager-sidebar-user">
            <div className="manager-mini-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                <i className="fa-solid fa-user"></i>
              )}
            </div>

            <div className="manager-sidebar-user-info">
              <strong>
                {user.firstname} {user.lastname}
              </strong>
              <span>Менеджер</span>
            </div>
          </div>

          <button className="manager-logout" onClick={logout}>
            <i className="fa-solid fa-right-from-bracket"></i>
            Выйти из аккаунта
          </button>
        </div>
      </aside>

      <main className="manager-main">
        <header className="manager-topbar">
          <div>
            <h2>{activeItem.name}</h2>
            <p>MarketGo / {activeItem.name}</p>
          </div>

          <div className="manager-topbar-user">
            <div className="manager-topbar-avatar">
              {user.avatar ? (
                <img src={user.avatar} alt="" />
              ) : (
                <i className="fa-solid fa-user"></i>
              )}
            </div>

            <div>
              <strong>{user.firstname}</strong>
              <span>Менеджер</span>
            </div>
          </div>
        </header>

        <div className="manager-content">
          {cloneElement(children, { user })}
        </div>
      </main>
    </div>
  );
}

export default ManagerLayout;
