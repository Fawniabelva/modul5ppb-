import { useState, useEffect, useCallback } from "react";
import reviewService from "../services/reviewService";

// ✅ Fetch Review by USER for Profile Page
export function useUserReviewsLocal(userId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("local_user_reviews");
    if (stored) {
      const parsed = JSON.parse(stored);
      const filtered = parsed.filter(r => r.user_identifier === userId);
      setReviews(filtered);
    }
    setLoading(false);
  }, [userId]);

  return { reviews, loading };
}

// ✅ Fetch Review by RECIPE for Detail Page
export function useReviews(recipeId) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async () => {
    if (!recipeId) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await reviewService.getReviews(recipeId);
      if (response?.success) {
        setReviews(response.data || []);
      } else {
        setError(response?.message || "Failed to fetch reviews");
      }
    } catch (err) {
      setError(err.message);
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [recipeId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return { reviews, loading, error, refetch: fetchReviews };
}

// ✅ Create Review + Save fallback ke localStorage
export function useCreateReview() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const createReview = async (recipeId, reviewData) => {
    try {
      setLoading(true);
      setError(null);

      const response = await reviewService.createReview(recipeId, reviewData);

      // ✅ PERBAIKAN: Gunakan format yang konsisten (camelCase)
      const saved = {
        id: response?.data?.id || `local-${Date.now()}`,
        recipeId: recipeId, // ✅ camelCase
        recipeName: reviewData.recipe_name || reviewData.recipeName || "", // ✅ camelCase
        category: reviewData.category || "",
        rating: reviewData.rating,
        comment: reviewData.comment || "",
        userIdentifier: reviewData.user_identifier || reviewData.userIdentifier, // ✅ camelCase
        createdAt: new Date().toISOString() // ✅ camelCase
      };

      // ✅ Simpan ke lokal untuk history di Profile
      const stored = JSON.parse(localStorage.getItem("local_user_reviews") || "[]");
      stored.unshift(saved);
      localStorage.setItem("local_user_reviews", JSON.stringify(stored));

      setSuccess(true);
      return response;
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return { createReview, loading, error, success };
}

// ✅ Fetch Review Riwayat pengguna (Profile Page)
export function useUserReviews(userIdentifier) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("local_user_reviews") || "[]");
    
    // ✅ PERBAIKAN: Filter dengan support untuk berbagai format
    const filtered = stored.filter(
      r =>
        r.userIdentifier === userIdentifier ||
        r.user_identifier === userIdentifier ||
        r.userId === userIdentifier ||
        r.user_id === userIdentifier
    );
    
    // ✅ Urutkan berdasarkan tanggal terbaru
    const sorted = filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt || a.created_at || 0);
      const dateB = new Date(b.createdAt || b.created_at || 0);
      return dateB - dateA; // Terbaru dulu
    });
    
    setReviews(sorted);
    setLoading(false);
  }, [userIdentifier]);

  return { reviews, loading };
}