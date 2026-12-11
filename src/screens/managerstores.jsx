import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BUSINESS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/buisness";

const USERS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/users";

function ManagerStores() {
  const navigate = useNavigate();

  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const getStores = async () => {
    try {
      const [businessResponse, usersResponse] = await Promise.all([
        axios.get(BUSINESS_URL),
        axios.get(USERS_URL),
      ]);

      const businesses = businessResponse.data;
      const users = usersResponse.data;

      const allStores = businesses.map((business) => {
        const seller = users.find(
          (user) => String(user.uid) === String(business.userId),
        );

        return {
          ...business,
          sellerName: seller
            ? `${seller.firstname || ""} ${seller.lastname || ""}`.trim()
            : "Продавец не найден",
          sellerPhone: seller?.numberphone || "",
        };
      });

      setStores(allStores);
    } catch (error) {
      console.error("Ошибка загрузки магазинов:", error);
      alert("Не удалось загрузить магазины");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStores();
  }, []);

  const filteredStores = stores.filter((store) => {
    const searchValue = search.trim().toLowerCase();

    return (
      String(store.id || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(store.name || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(store.userId || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(store.sellerName || "")
        .toLowerCase()
        .includes(searchValue)
    );
  });

  return (
    <div className="manager-section-page">
      <div className="manager-page-heading">
        <div>
          <h1>Магазины</h1>
          <p>Все магазины продавцов MarketGo.</p>
        </div>

        <i className="fa-solid fa-store"></i>
      </div>

      <div className="manager-products-search">
        <div className="manager-search-box">
          <i className="fa-solid fa-magnifying-glass"></i>

          <input
            type="text"
            placeholder="Поиск магазина, продавца или ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {search && (
          <button
            className="manager-search-reset"
            onClick={() => setSearch("")}
          >
            <i className="fa-solid fa-xmark"></i>
            Сбросить
          </button>
        )}
      </div>

      <div className="manager-products-count">
        Всего магазинов: <strong>{stores.length}</strong>
        <span style={{ marginLeft: "15px" }}>
          Найдено: <strong>{filteredStores.length}</strong>
        </span>
      </div>

      {loading ? (
        <div className="manager-empty">
          <i className="fa-solid fa-spinner fa-spin"></i>
          <h3>Загрузка магазинов...</h3>
        </div>
      ) : filteredStores.length === 0 ? (
        <div className="manager-empty">
          <i className="fa-solid fa-store"></i>
          <h3>Магазины не найдены</h3>
          <p>В базе пока нет магазинов или совпадений по поиску.</p>
        </div>
      ) : (
        <div className="manager-stores-grid">
          {filteredStores.map((store) => (
            <div
              className="manager-store-card"
              key={store.id}
              onClick={() => navigate(`/productseller/${store.userId}`)}
            >
              <div className="manager-store-image">
                {store.avatar ? (
                  <img src={store.avatar} alt={store.name} />
                ) : (
                  <i className="fa-solid fa-store"></i>
                )}
              </div>

              <div className="manager-store-info">
                <h3>{store.name || "Без названия"}</h3>

                <p>
                  <strong>ID магазина:</strong> {store.id}
                </p>

                <p>
                  <strong>ID продавца:</strong> {store.userId}
                </p>

                <p>
                  <strong>Продавец:</strong> {store.sellerName}
                </p>

                <p>
                  <strong>Телефон:</strong> {store.sellerPhone || "Не указан"}
                </p>

                <p>
                  <strong>Категория:</strong> {store.category || "Не указана"}
                </p>

                <p>
                  <strong>Адрес:</strong> {store.adrescompany || "Не указан"}
                </p>

                <p>
                  <strong>Статус:</strong> {store.status || "Не указан"}
                </p>

                <div className="manager-store-open">
                  Смотреть товары
                  <i className="fa-solid fa-arrow-right"></i>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ManagerStores;
