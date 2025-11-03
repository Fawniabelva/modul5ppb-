// src/pages/ProfilePage.jsx
import { useState, useEffect, useRef } from "react";
import {
  Users, Hash, Edit2, Save, X, Camera, RefreshCw, Trash2, Heart, Loader
} from "lucide-react";

import { useFavorites } from "../hooks/useFavorites";
import { useUserReviews } from "../hooks/useReviews";
import RecipeGrid from "../components/makanan/RecipeGrid";
import { getUserIdentifier } from "../services/userService";

const STORAGE_KEY = "groupProfileInfo";

const initialData = {
  groupName: "Kelompok 20 PBB Anjay",
  groupSubtitle: "Praktikum PPB",
  groupLogo: null,
  members: [
    { name: "Muhammad Arif Maulana", nim: "21120123140117", avatar: null },
    { name: "Dimas Agus", nim: "21120123130100", avatar: null },
    { name: "Justin Advani", nim: "21120123140137", avatar: null },
    { name: "Althaf", nim: "21120123120003", avatar: null },
  ]
};

export default function ProfilePage({ onRecipeClick }) {
  const [groupData, setGroupData] = useState(initialData);
  const [isEditing, setIsEditing] = useState(false);
  const fileInputRefs = useRef([]);
  const logoInputRef = useRef(null);

  const { favorites, loading: favoritesLoading, error: favoritesError } = useFavorites();

  // Tab state: 'favorites' | 'reviews'
  const [selectedTab, setSelectedTab] = useState('favorites');

  // current user identifier (used for review history)
  const userIdentifier = getUserIdentifier();

  // User reviews (from hook - will try API then fallback to localStorage)
  const { reviews: userReviews, loading: reviewsLoading, error: reviewsError } = useUserReviews(userIdentifier);

  // Load dari localStorage
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      setGroupData({
        groupName: parsed.groupName || initialData.groupName,
        groupSubtitle: parsed.groupSubtitle || initialData.groupSubtitle,
        groupLogo: parsed.groupLogo || null,
        members: parsed.members || initialData.members
      });
    }
  }, []);

  const handleGroupChange = (field, value) => {
    setGroupData(prev => ({ ...prev, [field]: value }));
  };

  const handleMemberChange = (index, field, value) => {
    const updatedMembers = groupData.members.map((m, i) => 
      i === index ? { ...m, [field]: value } : m
    );
    setGroupData(prev => ({ ...prev, members: updatedMembers }));
  };

  // === UPLOAD LOGO (BESAR & MENARIK) ===
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Pilih file gambar!");
    if (file.size > 2 * 1024 * 1024) return alert("Maksimal 2MB!");

    const reader = new FileReader();
    reader.onloadend = () => {
      handleGroupChange("groupLogo", reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    if (confirm("Hapus logo kelompok?")) {
      handleGroupChange("groupLogo", null);
    }
  };

  const triggerLogoInput = () => {
    logoInputRef.current?.click();
  };

  // === ANGGOTA ===
  const handlePhotoChange = (index, e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return alert("Pilih file gambar!");
    if (file.size > 2 * 1024 * 1024) return alert("Maksimal 2MB!");

    const reader = new FileReader();
    reader.onloadend = () => handleMemberChange(index, "avatar", reader.result);
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (index) => fileInputRefs.current[index]?.click();

  const handleRemovePhoto = (index) => {
    if (confirm("Hapus foto ini?")) handleMemberChange(index, "avatar", null);
  };

  // === SIMPAN / RESET ===
  const handleResetAll = () => {
    if (confirm("Reset SEMUA data ke default?")) {
      setGroupData(initialData);
      localStorage.removeItem(STORAGE_KEY);
      setIsEditing(false);
      alert("Semua data di-reset!");
    }
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groupData));
    setIsEditing(false);
    alert("Profil kelompok berhasil disimpan!");
  };

  const handleCancel = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      setGroupData({
        groupName: parsed.groupName || initialData.groupName,
        groupSubtitle: parsed.groupSubtitle || initialData.groupSubtitle,
        groupLogo: parsed.groupLogo || null,
        members: parsed.members || initialData.members
      });
    } else {
      setGroupData(initialData);
    }
    setIsEditing(false);
  };

  // --- ReviewHistory sub-component (inline for simplicity) ---
  function ReviewHistory({ reviews }) {
    if (reviewsLoading) {
      return (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      );
    }

    if (!reviews || reviews.length === 0) {
      return (
        <div className="text-center py-12">
          <p className="text-slate-500 font-medium">Belum ada riwayat ulasan.</p>
          <p className="text-slate-400 text-sm mt-1">
            Ulasan yang kamu buat akan muncul di sini.
          </p>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        {reviews.map((r) => {
          // support various property names conservatively
          const id = r.id || r.review_id || `${r.recipe_id}-${r.created_at}`;
          const recipeId = r.recipe_id || r.recipeId || r.target_recipe_id;
          const recipeName = r.recipe_name || r.recipeName || r.title || 'Resep';
          const rating = r.rating || 0;
          const comment = r.comment || r.message || '';
          const createdAt = r.created_at || r.createdAt || null;

          return (
            <div
              key={id}
              onClick={() => recipeId && onRecipeClick && onRecipeClick(recipeId, r.category)}
              className="p-4 bg-white rounded-xl shadow-sm hover:shadow-md transition cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold text-slate-800">{recipeName}</p>
                  <p className="text-sm text-slate-500">{createdAt ? new Date(createdAt).toLocaleString('id-ID') : ''}</p>
                </div>
                <div className="text-yellow-500 font-semibold">⭐ {rating}</div>
              </div>

              {comment && <p className="text-slate-700 mt-3">{comment}</p>}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-blue-50 to-purple-50">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white/70 backdrop-blur-xl border-b border-white/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <h1 className="text-xl md:text-2xl font-bold text-slate-800">Profil Kelompok</h1>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* === KOLOM KIRI: PROFIL KELOMPOK === */}
          <div className="lg:col-span-1">
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/40">
              {/* HEADER KELOMPOK: LOGO BESAR + NAMA */}
              <div className="flex flex-col items-center text-center mb-8">
                {/* LOGO BESAR & MENARIK */}
                <div className="relative group mb-4">
                  {groupData.groupLogo ? (
                    <img
                      src={groupData.groupLogo}
                      alt="Logo Kelompok"
                      className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-white shadow-xl transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-full flex items-center justify-center shadow-xl transition-transform duration-300 group-hover:scale-105">
                      <Users className="w-10 h-10 md:w-12 md:h-12 text-white" />
                    </div>
                  )}

                  {/* Tombol Upload & Hapus (hanya saat edit) */}
                  {isEditing && (
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <div className="flex gap-2">
                        <button
                          onClick={triggerLogoInput}
                          className="bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition"
                          title="Ganti Logo"
                        >
                          <Camera className="w-4 h-4" />
                        </button>
                        {groupData.groupLogo && (
                          <button
                            onClick={handleRemoveLogo}
                            className="bg-red-600 text-white p-2 rounded-full shadow-lg hover:bg-red-700 transition"
                            title="Hapus Logo"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    ref={logoInputRef}
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                </div>

                {/* Nama & Subtitle */}
                <div className="w-full">
                  {isEditing ? (
                    <input
                      type="text"
                      value={groupData.groupName}
                      onChange={(e) => handleGroupChange("groupName", e.target.value)}
                      className="w-full px-3 py-2 text-center text-xl md:text-2xl font-bold text-slate-800 border-b-2 border-transparent focus:border-blue-500 outline-none bg-transparent"
                      placeholder="Nama Kelompok"
                    />
                  ) : (
                    <h2 className="text-xl md:text-2xl font-bold text-slate-800">{groupData.groupName}</h2>
                  )}
                  {isEditing ? (
                    <input
                      type="text"
                      value={groupData.groupSubtitle}
                      onChange={(e) => handleGroupChange("groupSubtitle", e.target.value)}
                      className="w-full px-3 py-1 mt-1 text-center text-sm md:text-base text-slate-600 border-b border-transparent focus:border-blue-500 outline-none bg-transparent"
                      placeholder="Subtitle"
                    />
                  ) : (
                    <p className="text-sm md:text-base text-slate-600 mt-1">{groupData.groupSubtitle}</p>
                  )}
                </div>

                {/* Tombol Edit */}
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="mt-4 text-slate-500 hover:text-blue-600 transition"
                  >
                    <Edit2 className="w-5 h-5" />
                  </button>
                )}
              </div>

              {/* Daftar Anggota */}
              <div className="space-y-4">
                {groupData.members.map((member, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-4 bg-white/60 rounded-2xl border border-white/50 hover:shadow-md transition-all"
                  >
                    {/* Avatar */}
                    <div className="relative">
                      <img
                        src={
                          member.avatar ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(member.name)}&background=e0e7ff&color=4338ca&size=80`
                        }
                        alt={member.name}
                        className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-md"
                      />
                      {isEditing && (
                        <>
                          <button
                            onClick={() => triggerFileInput(index)}
                            className="absolute bottom-0 right-0 bg-blue-500 text-white p-1.5 rounded-full shadow-lg hover:bg-blue-600"
                          >
                            <Camera className="w-3 h-3" />
                          </button>
                          {member.avatar && (
                            <button
                              onClick={() => handleRemovePhoto(index)}
                              className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full text-xs shadow-lg hover:bg-red-600"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            ref={(el) => (fileInputRefs.current[index] = el)}
                            onChange={(e) => handlePhotoChange(index, e)}
                            className="hidden"
                          />
                        </>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1">
                      {isEditing ? (
                        <div className="space-y-1">
                          <input
                            type="text"
                            value={member.name}
                            onChange={(e) => handleMemberChange(index, "name", e.target.value)}
                            className="w-full px-2 py-1 border border-slate-300 rounded-lg text-sm font-medium"
                            placeholder="Nama"
                          />
                          <input
                            type="text"
                            value={member.nim}
                            onChange={(e) => handleMemberChange(index, "nim", e.target.value)}
                            className="w-full px-2 py-1 border border-slate-300 rounded-lg text-xs text-slate-600"
                            placeholder="NIM"
                          />
                        </div>
                      ) : (
                        <>
                          <p className="font-semibold text-slate-800">{member.name}</p>
                          <p className="text-xs text-slate-500 flex items-center gap-1">
                            <Hash className="w-3 h-3" /> {member.nim}
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Tombol Aksi */}
              {isEditing && (
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={handleSave}
                    className="flex-1 py-2 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition flex items-center justify-center gap-1"
                  >
                    <Save className="w-4 h-4" /> Simpan
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex-1 py-2 bg-gray-200 text-slate-700 rounded-xl font-medium hover:bg-gray-300 transition flex items-center justify-center gap-1"
                  >
                    <X className="w-4 h-4" /> Batal
                  </button>
                  <button
                    onClick={handleResetAll}
                    className="p-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition"
                    title="Reset Semua"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* === KOLOM KANAN: FAVORIT & RIWAYAT ULASAN === */}
          <div className="lg:col-span-2">
            <div className="bg-white/80 backdrop-blur-lg rounded-3xl p-6 shadow-xl border border-white/40">

              {/* TAB */}
              <div className="flex gap-6 mb-6 border-b pb-3">
                <button
                  className={selectedTab === "favorites"
                    ? "font-bold text-blue-600 border-b-2 border-blue-600"
                    : "text-slate-500"
                  }
                  onClick={() => setSelectedTab("favorites")}
                >
                  Resep Favorite
                </button>

                <button
                  className={selectedTab === "reviews"
                    ? "font-bold text-blue-600 border-b-2 border-blue-600"
                    : "text-slate-500"
                  }
                  onClick={() => setSelectedTab("reviews")}
                >
                  Riwayat Ulasan
                </button>
              </div>

              {/* FAVORITES */}
              {selectedTab === "favorites" && (
                <>
                  {favoritesLoading ? (
                    <div className="flex justify-center py-12">
                      <Loader className="w-8 h-8 animate-spin text-blue-600" />
                    </div>
                  ) : favorites.length > 0 ? (
                    <RecipeGrid recipes={favorites} onRecipeClick={onRecipeClick} />
                  ) : (
                    <p className="text-center text-slate-500 py-10">
                      Belum ada resep favorite.
                    </p>
                  )}
                </>
              )}

{/* REVIEWS HISTORY */}
{selectedTab === "reviews" && (
  <>
    {reviewsLoading ? (
      <div className="flex justify-center py-10">
        <Loader className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    ) : userReviews.length > 0 ? (
      <div className="space-y-4">
        {userReviews.map((r, i) => {
          // ✅ Support berbagai format penamaan properti
          const recipeId = r.recipeId || r.recipe_id;
          const recipeName = r.recipeName || r.recipe_name || "Resep";
          const category = r.category || "";
          const rating = r.rating || 0;
          const comment = r.comment || "";
          const createdAt = r.createdAt || r.created_at;

          return (
            <div
              key={r.id || i}
              onClick={() => recipeId && onRecipeClick(recipeId, category)}
              className="bg-white p-4 rounded-xl shadow hover:shadow-lg cursor-pointer transition"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-slate-800">{recipeName}</p>
                <p className="text-yellow-500 font-semibold">⭐ {rating}</p>
              </div>

              {comment && (
                <p className="text-sm text-slate-600 mt-2 mb-2">{comment}</p>
              )}

              <p className="text-xs text-slate-400">
                {createdAt
                  ? new Date(createdAt).toLocaleDateString("id-ID", {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })
                  : ""}
              </p>
            </div>
          );
        })}
      </div>
    ) : (
      <div className="text-center py-12">
        <p className="text-slate-500 font-medium">Belum ada riwayat ulasan.</p>
        <p className="text-slate-400 text-sm mt-1">
          Ulasan yang kamu buat akan muncul di sini.
        </p>
      </div>
    )}
  </>
)}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
