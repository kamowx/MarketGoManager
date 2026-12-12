import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BUSINESS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/buisness";
const USERS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/users";

function ManagerStores() {
  const navigate = useNavigate();

  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showReviews, setShowReviews] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const getStores = async () => {
    try {
      const [businessResponse, usersResponse] = await Promise.all([
        axios.get(BUSINESS_URL),
        axios.get(USERS_URL),
      ]);

      const businesses = businessResponse.data;
      const usersData = usersResponse.data;

      setUsers(usersData);

      const allStores = businesses.map((business) => {
        const seller = usersData.find(
          (user) =>
            String(user.uid) === String(business.userId) ||
            String(user.id) === String(business.userId),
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

  //  текста отзыва
  const getReviewText = (review) => {
    if (typeof review === "string") return review;

    return review?.reviews || review?.text || review?.comment || "";
  };

  //  имени автора отзыва
  const getReviewAuthor = (review) => {
    if (typeof review === "string") {
      return "Покупатель";
    }

    const author = users.find(
      (user) =>
        String(user.id) === String(review?.userId) ||
        String(user.uid) === String(review?.userId),
    );

    return (
      review?.firstname ||
      review?.name ||
      review?.userName ||
      (author
        ? `${author.firstname || ""} ${author.lastname || ""}`.trim()
        : "") ||
      "Покупатель"
    );
  };

  //  отзывы
  const allPromoReviews = stores.flatMap((store) => {
    const reviews = Array.isArray(store.review) ? store.review : [];

    return reviews
      .map((review, index) => ({
        store,
        review,
        index,
      }))
      .filter(({ review }) =>
        getReviewText(review).toLowerCase().includes("продаю"),
      );
  });

  // Удалить  отзыв
  const deleteReview = async (store, reviewIndex) => {
    if (!window.confirm("Удалить этот отзыв?")) return;

    try {
      const updatedReviews = (
        Array.isArray(store.review) ? store.review : []
      ).filter((_, index) => index !== reviewIndex);

      const updatedStore = {
        ...store,
        review: updatedReviews,
      };

      await axios.put(`${BUSINESS_URL}/${store.id}`, updatedStore);

      setStores((prev) =>
        prev.map((item) =>
          String(item.id) === String(store.id) ? updatedStore : item,
        ),
      );

      alert("Отзыв удалён");
    } catch (error) {
      console.error(error);
      alert("Не удалось удалить отзыв");
    }
  };

  // Удалить все Продаю
  const deleteAllPromoReviews = async () => {
    if (allPromoReviews.length === 0) return;

    if (
      !window.confirm(
        `Удалить все найденные отзывы (${allPromoReviews.length}) из всех магазинов?`,
      )
    ) {
      return;
    }

    setDeleting(true);

    try {
      const updatedStores = stores.map((store) => {
        const reviews = Array.isArray(store.review) ? store.review : [];

        return {
          ...store,
          review: reviews.filter(
            (review) => !getReviewText(review).toLowerCase().includes("продаю"),
          ),
        };
      });

      const storesToUpdate = updatedStores.filter((updatedStore) => {
        const originalStore = stores.find(
          (item) => String(item.id) === String(updatedStore.id),
        );

        return (
          (Array.isArray(originalStore?.review)
            ? originalStore.review.length
            : 0) !== updatedStore.review.length
        );
      });

      await Promise.all(
        storesToUpdate.map((store) =>
          axios.put(`${BUSINESS_URL}/${store.id}`, store),
        ),
      );

      setStores(updatedStores);
      alert("Все найденные отзывы удалены");
    } catch (error) {
      console.error(error);
      alert("Не удалось удалить все отзывы");
      getStores();
    } finally {
      setDeleting(false);
    }
  };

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

      {/*   ОТЗЫВОВ */}
      <button
        className="manager-all-reviews-button"
        onClick={() => setShowReviews(true)}
      >
        <i className="fa-solid fa-comments"></i>
        Общие отзывы ({allPromoReviews.length})
      </button>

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

      {/* МОДАЛЬНОЕ ОКНО ОБЩИХ ОТЗЫВОВ */}
      {showReviews && (
        <div
          className="manager-all-reviews-overlay"
          onClick={() => setShowReviews(false)}
        >
          <div
            className="manager-all-reviews-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="manager-all-reviews-header">
              <div>
                <h2>Общие отзывы</h2>
                <p>Отзывы со словом «Продаю» из всех магазинов</p>
                <strong>Найдено отзывов: {allPromoReviews.length}</strong>
              </div>

              <button
                className="manager-all-reviews-close"
                onClick={() => setShowReviews(false)}
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
            </div>

            <div className="manager-all-reviews-actions">
              <button
                className="manager-all-reviews-delete-all"
                onClick={deleteAllPromoReviews}
                disabled={deleting || allPromoReviews.length === 0}
              >
                <i className="fa-solid fa-trash"></i>
                {deleting ? "Удаление..." : "Удалить все найденные"}
              </button>
            </div>

            {allPromoReviews.length === 0 ? (
              <div className="manager-empty">
                <i className="fa-regular fa-comment-dots"></i>
                <h3>Таких отзывов нет</h3>
                <p>Отзывы со словом «Продаю» не найдены.</p>
              </div>
            ) : (
              <div className="manager-all-reviews-list">
                {allPromoReviews.map(({ store, review, index }) => (
                  <div
                    className="manager-all-review-card"
                    key={`${store.id}-${index}`}
                  >
                    <div className="manager-all-review-top">
                      <div>
                        <h3>
                          <i className="fa-solid fa-store"></i>
                          {store.name || "Без названия"}
                        </h3>

                        <p>ID магазина: {store.id}</p>
                      </div>

                      <button
                        className="manager-all-review-delete"
                        onClick={() => deleteReview(store, index)}
                        disabled={deleting}
                      >
                        <i className="fa-solid fa-trash"></i>
                        Удалить
                      </button>
                    </div>

                    <div className="manager-all-review-author">
                      <i className="fa-solid fa-user"></i>
                      <strong>{getReviewAuthor(review)}</strong>
                    </div>

                    <p className="manager-all-review-text">
                      {getReviewText(review)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagerStores;
