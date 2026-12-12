import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const PRODUCTS_URL = "https://6af02a41b9925b27ce173abb.mockapi.io/products";
const BUSINESS_URL = "https://6aedd445a677fe0fc14f8ae2.mockapi.io/buisness";

function ProductSeller() {
  const { id } = useParams();

  const [showSellReviewsOnly, setShowSellReviewsOnly] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [duplicatesOnly, setDuplicatesOnly] = useState(false);
  const [showReviews, setShowReviews] = useState(false);
  const [business, setBusiness] = useState(null);

  const getProducts = async () => {
    try {
      const [productsResponse, businessResponse] = await Promise.all([
        axios.get(PRODUCTS_URL),
        axios.get(BUSINESS_URL),
      ]);

      const sellerProducts = productsResponse.data.filter(
        (product) => String(product.userId) === String(id),
      );

      const sellerBusiness = businessResponse.data.find(
        (item) => String(item.userId) === String(id),
      );

      setProducts(sellerProducts);
      setBusiness(sellerBusiness || null);
    } catch (error) {
      console.error(error);
      alert("Не удалось загрузить данные продавца");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    getProducts();
  }, [id]);

  // Собираем товары по одинаковым фотографиям
  const imageGroups = {};

  products.forEach((product) => {
    const image = String(product.avatar || "").trim();

    if (!image) return;

    if (!imageGroups[image]) {
      imageGroups[image] = [];
    }

    imageGroups[image].push(product);
  });

  const duplicateGroups = Object.entries(imageGroups).filter(
    ([image, group]) => group.length > 1,
  );

  // с одинаковыми фото
  const visibleGroups = duplicatesOnly
    ? duplicateGroups
    : Object.entries(imageGroups);

  // Изменение статуса
  const changeStatus = async (product, status) => {
    try {
      await axios.put(`${PRODUCTS_URL}/${product.id}`, {
        ...product,
        status,
      });

      setProducts((prev) =>
        prev.map((item) =>
          String(item.id) === String(product.id) ? { ...item, status } : item,
        ),
      );

      alert("Статус товара изменён");
    } catch (error) {
      console.error(error);
      alert("Не удалось изменить статус");
    }
  };

  // Удаление товара
  const deleteProduct = async (product) => {
    if (!window.confirm(`Удалить товар "${product.name}"?`)) return;

    try {
      await axios.delete(`${PRODUCTS_URL}/${product.id}`);

      setProducts((prev) =>
        prev.filter((item) => String(item.id) !== String(product.id)),
      );

      alert("Товар удалён");
    } catch (error) {
      console.error(error);
      alert("Не удалось удалить товар");
    }
  };

  //  без фотографий
  const productsWithoutImage = products.filter(
    (product) => !String(product.avatar || "").trim(),
  );

  const totalDuplicates = duplicateGroups.reduce(
    (total, group) => total + group[1].length,
    0,
  );

  const businessReviews = Array.isArray(business?.review)
    ? business.review
    : [];

  const reviewsCount = Number(business?.quantityrating || 0);

  const businessRating =
    reviewsCount > 0 ? Number(business?.rating || 0).toFixed(1) : "Новый";

  const getReviewText = (review) => {
    if (typeof review === "string") return review;

    return review?.reviews || review?.text || review?.comment || "";
  };

  // Ф Продаю
  const filteredReviews = businessReviews
    .map((review, index) => ({ review, index }))
    .filter(({ review }) => {
      return (
        !showSellReviewsOnly ||
        getReviewText(review).toLowerCase().includes("продаю")
      );
    });

  // Удаление отзыва
  const deleteReview = async (reviewIndex) => {
    if (!window.confirm("Удалить этот отзыв?")) return;

    if (!business?.id) {
      alert("Магазин не найден");
      return;
    }

    try {
      const updatedReviews = businessReviews.filter(
        (_, index) => index !== reviewIndex,
      );

      const updatedBusiness = {
        ...business,
        review: updatedReviews,
      };

      await axios.put(`${BUSINESS_URL}/${business.id}`, updatedBusiness);

      setBusiness(updatedBusiness);

      alert("Отзыв удалён");
    } catch (error) {
      console.error(error);
      alert("Не удалось удалить отзыв");
    }
  };

  return (
    <div className="manager-section-page">
      <div className="manager-page-heading">
        <div>
          <h1>Товары продавца</h1>
          <p>ID продавца: {id}</p>
        </div>

        <i className="fa-solid fa-store"></i>
      </div>

      <div className="manager-products-count">
        Всего товаров: <strong>{products.length}</strong>
      </div>

      <div className="manager-duplicate-filter">
        <button
          className={!duplicatesOnly ? "active" : ""}
          onClick={() => setDuplicatesOnly(false)}
        >
          Все товары ({products.length})
        </button>

        <button
          className={duplicatesOnly ? "active" : ""}
          onClick={() => setDuplicatesOnly(true)}
        >
          <i className="fa-solid fa-images"></i>
          Одинаковые фото ({duplicateGroups.length} групп)
        </button>

        <button
          className={showReviews ? "active" : ""}
          onClick={() => setShowReviews(true)}
        >
          <i className="fa-solid fa-comments"></i>
          Отзывы ({businessReviews.length})
        </button>
      </div>

      {loading ? (
        <div className="manager-empty">
          <i className="fa-solid fa-spinner fa-spin"></i>
          <h3>Загрузка товаров...</h3>
        </div>
      ) : visibleGroups.length === 0 &&
        (duplicatesOnly || productsWithoutImage.length === 0) ? (
        <div className="manager-empty">
          <i className="fa-solid fa-box-open"></i>
          <h3>
            {duplicatesOnly ? "Одинаковых фотографий нет" : "Товаров нет"}
          </h3>
        </div>
      ) : (
        <>
          {visibleGroups.map(([image, group], index) => (
            <div className="manager-image-group" key={image}>
              <div className="manager-image-group-heading">
                <div>
                  <h3>
                    {group.length > 1
                      ? `Группа одинаковых фотографий №${index + 1}`
                      : `Товар №${index + 1}`}
                  </h3>

                  <p>Товаров в группе: {group.length}</p>
                </div>

                {group.length > 1 && (
                  <span className="manager-duplicate-label">
                    <i className="fa-solid fa-images"></i>
                    Совпадение фото
                  </span>
                )}
              </div>

              <div className="manager-products-grid">
                {group.map((product) => (
                  <div className="manager-product-card" key={product.id}>
                    <div className="manager-product-image">
                      <img src={product.avatar} alt={product.name} />
                      <span>{product.status || "Без статуса"}</span>
                    </div>

                    <div className="manager-product-info">
                      <h3>{product.name || "Без названия"}</h3>

                      <p>
                        <strong>ID товара:</strong> {product.id}
                      </p>

                      <p>
                        <strong>ID продавца:</strong> {product.userId}
                      </p>

                      <p>
                        <strong>Магазин:</strong>{" "}
                        {product.namecompany || "Не указан"}
                      </p>

                      <p>
                        <strong>Категория:</strong>{" "}
                        {product.category || "Не указана"}
                      </p>

                      <p>
                        <strong>Цена:</strong> {product.price || 0} сом
                      </p>

                      <p className="manager-product-description">
                        {product.description || "Описание отсутствует"}
                      </p>

                      <div className="manager-product-actions">
                        <button
                          className="manager-product-cancel"
                          onClick={() => deleteProduct(product)}
                        >
                          <i className="fa-solid fa-trash"></i>
                          Удалить
                        </button>

                        <button
                          className="manager-product-approve"
                          onClick={() => changeStatus(product, "Подтвержден")}
                        >
                          <i className="fa-solid fa-check"></i>
                          Подтвердить
                        </button>

                        <button
                          className="manager-product-processing"
                          onClick={() => changeStatus(product, "Отменён")}
                        >
                          <i className="fa-solid fa-xmark"></i>
                          Отменить
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {!duplicatesOnly && productsWithoutImage.length > 0 && (
            <div className="manager-image-group">
              <div className="manager-image-group-heading">
                <h3>Товары без фотографии</h3>
                <p>Товаров: {productsWithoutImage.length}</p>
              </div>

              <div className="manager-products-grid">
                {productsWithoutImage.map((product) => (
                  <div className="manager-product-card" key={product.id}>
                    <div className="manager-product-image">
                      <i className="fa-solid fa-image"></i>
                      <span>{product.status || "Без статуса"}</span>
                    </div>

                    <div className="manager-product-info">
                      <h3>{product.name || "Без названия"}</h3>
                      <p>
                        <strong>ID товара:</strong> {product.id}
                      </p>
                      <p>
                        <strong>Цена:</strong> {product.price || 0} сом
                      </p>

                      <div className="manager-product-actions">
                        <button
                          className="manager-product-cancel"
                          onClick={() => deleteProduct(product)}
                        >
                          Удалить
                        </button>

                        <button
                          className="manager-product-approve"
                          onClick={() => changeStatus(product, "Подтвержден")}
                        >
                          Подтвердить
                        </button>

                        <button
                          className="manager-product-processing"
                          onClick={() => changeStatus(product, "Отменён")}
                        >
                          Отменить
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {/* МОДАЛЬНОЕ ОКНО ОТЗЫВОВ */}
          {showReviews && (
            <div
              className="product-modal-overlay"
              onClick={() => setShowReviews(false)}
            >
              <div
                className="product-modal product-reviews-modal"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  className="product-modal-close"
                  onClick={() => setShowReviews(false)}
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>

                <h2>Отзывы о магазине</h2>

                <div className="product-reviews-summary">
                  <strong>{businessRating}</strong>
                  <i className="fa-solid fa-star"></i>
                  <span>{reviewsCount} оценок</span>
                </div>

                {/* ФИЛЬТР ОТЗЫВОВ */}
                <div className="product-reviews-filter">
                  <button
                    className={!showSellReviewsOnly ? "active" : ""}
                    onClick={() => setShowSellReviewsOnly(false)}
                  >
                    Все отзывы ({businessReviews.length})
                  </button>

                  <button
                    className={showSellReviewsOnly ? "active" : ""}
                    onClick={() => setShowSellReviewsOnly(true)}
                  >
                    <i className="fa-solid fa-filter"></i>
                    Только «Продаю» (
                    {
                      businessReviews.filter((review) =>
                        getReviewText(review).toLowerCase().includes("продаю"),
                      ).length
                    }
                    )
                  </button>
                </div>

                {filteredReviews.length === 0 ? (
                  <div className="product-reviews-empty">
                    <i className="fa-regular fa-comment-dots"></i>
                    <h3>
                      {showSellReviewsOnly
                        ? "Отзывов со словом «Продаю» нет"
                        : "Пока нет отзывов"}
                    </h3>
                    <p>Отзывы покупателей появятся здесь.</p>
                  </div>
                ) : (
                  <div className="product-reviews-list">
                    {filteredReviews.map(({ review, index }) => (
                      <div
                        className="product-review-item"
                        key={review.id || index}
                      >
                        <div className="product-review-item-top">
                          <strong>
                            {typeof review === "string"
                              ? "Покупатель"
                              : review.firstname ||
                                review.name ||
                                review.userName ||
                                "Покупатель"}
                          </strong>

                          <button
                            className="product-review-delete"
                            onClick={() => deleteReview(index)}
                          >
                            <i className="fa-solid fa-trash"></i>
                            Удалить
                          </button>
                        </div>

                        <p>{getReviewText(review) || "Отзыв без текста"}</p>
                      </div>
                    ))}
                  </div>
                )}

                <button
                  className="product-modal-cancel"
                  onClick={() => setShowReviews(false)}
                >
                  Закрыть
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default ProductSeller;
