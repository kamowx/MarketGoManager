import { useNavigate } from "react-router-dom";
import { useEffect } from "react";
import axios from "axios";

function Profile() {
  const navigate = useNavigate();
  useEffect(() => {
    const checkManager = async () => {
      try {
        const uid = localStorage.getItem("uid")?.replaceAll('"', "");

        if (!uid) {
          navigate("/");
          return;
        }

        const response = await axios.get(
          "https://6aedd445a677fe0fc14f8ae2.mockapi.io/users",
        );

        const user = response.data.find(
          (item) => String(item.uid) === String(uid),
        );

        if (!user || user.role !== "manager") {
          navigate("/");
        }
      } catch (error) {
        navigate("/");
      }
    };

    checkManager();
  }, [navigate]);

  return (
    <>
      <div className="manager-welcome">
        <div>
          <span>ПАНЕЛЬ МЕНЕДЖЕРА</span>
          <h1>Добро пожаловать, Менеджер!</h1>
          <p>Управляйте товарами и магазинами на платформе MarketGo.</p>
        </div>

        <div className="manager-welcome-icon">
          <i className="fa-solid fa-chart-line"></i>
        </div>
      </div>

      <div className="manager-home-cards">
        <div
          className="manager-home-card"
          onClick={() => navigate("/newproducts")}
        >
          <div className="manager-card-icon">
            <i className="fa-solid fa-box-open"></i>
          </div>

          <h3>Новые товары</h3>
          <p>Просмотр и управление новыми товарами.</p>

          <button>
            Открыть <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div
          className="manager-home-card"
          onClick={() => navigate("/managerstores")}
        >
          <div className="manager-card-icon">
            <i className="fa-solid fa-store"></i>
          </div>

          <h3>Магазины</h3>
          <p>Просмотр магазинов продавцов.</p>

          <button>
            Открыть <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>

        <div
          className="manager-home-card"
          onClick={() => navigate("/cancelledproducts")}
        >
          <div className="manager-card-icon red">
            <i className="fa-solid fa-ban"></i>
          </div>

          <h3>Отменённые товары</h3>
          <p>Просмотр товаров, которые были отменены.</p>

          <button>
            Открыть <i className="fa-solid fa-arrow-right"></i>
          </button>
        </div>
      </div>

      <div className="manager-info-block">
        <div className="manager-info-icon">
          <i className="fa-solid fa-circle-info"></i>
        </div>

        <div>
          <h3>Рабочая панель менеджера</h3>
          <p>
            Здесь вы сможете управлять товарами и следить за магазинами
            продавцов MarketGo.
          </p>
        </div>
      </div>
    </>
  );
}

export default Profile;
