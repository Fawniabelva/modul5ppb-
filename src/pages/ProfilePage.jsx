import { useState, useEffect } from "react";
import { Heart, Edit3, Save, X, Camera, Loader } from "lucide-react";
import { useFavorites } from "../hooks/useFavorites";
import RecipeGrid from "../components/makanan/RecipeGrid";
import { getUserIdentifier } from "../services/userService";

const STORAGE_KEY = "groupProfileInfo";

const initialData = {
  groupName: "Fawnia Belvandrya NA",
  groupSubtitle: "Praktikum PPB",
  groupLogo: null,
  members: [
    { name: "Fawnia Belvandrya Naira Aqla", nim: "21120123140173", avatar: null },
    { name: "Naila Azizah Berliani", nim: "21120123120005", avatar: null },
    { name: "Laurentcia Dormauli Harianja", nim: "21120123140156", avatar: null },
    { name: "Hasnaa Amalia", nim: "21120123140155", avatar: null },
  ]
};

export default function ProfilePage({ onRecipeClick }) {
  const [groupData, setGroupData] = useState(initialData);
  const [isEditing, setIsEditing] = useState(false);
  const { favorites, loading: favoritesLoading } = useFavorites();
  const userIdentifier = getUserIdentifier();

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) setGroupData(JSON.parse(stored));
  }, []);

  const handleChange = (field, value) => {
    setGroupData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groupData));
    setIsEditing(false);
    alert("Profil berhasil disimpan!");
  };

  const handleCancel = () => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setGroupData(stored ? JSON.parse(stored) : initialData);
    setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-white to-blue-100">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header Profile */}
        <div className="bg-white shadow-xl rounded-3xl p-8 mb-10 border border-indigo-100 flex flex-col md:flex-row items-center md:items-start gap-8">
          {/* Logo */}
          <div className="relative">
            {groupData.groupLogo ? (
              <img
                src={groupData.groupLogo}
                alt="Logo Kelompok"
                className="w-32 h-32 rounded-full object-cover border-4 border-indigo-200 shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 bg-gradient-to-br from-indigo-400 to-blue-500 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {groupData.groupName[0]}
              </div>
            )}
            {isEditing && (
              <button
                onClick={() => alert("Upload foto logo belum diaktifkan")}
                className="absolute bottom-0 right-0 bg-indigo-600 p-2 rounded-full text-white shadow-md hover:bg-indigo-700"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Info Group */}
          <div className="flex-1 text-center md:text-left">
            {isEditing ? (
              <>
                <input
                  type="text"
                  value={groupData.groupName}
                  onChange={(e) => handleChange("groupName", e.target.value)}
                  className="text-3xl font-bold text-indigo-700 border-b border-indigo-300 focus:outline-none focus:border-indigo-600 bg-transparent mb-2 w-full"
                />
                <input
                  type="text"
                  value={groupData.groupSubtitle}
                  onChange={(e) => handleChange("groupSubtitle", e.target.value)}
                  className="text-base text-gray-500 border-b border-indigo-200 focus:outline-none bg-transparent mb-4 w-full"
                />
              </>
            ) : (
              <>
                <h1 className="text-3xl font-bold text-indigo-800">{groupData.groupName}</h1>
                <p className="text-gray-500 mt-1">{groupData.groupSubtitle}</p>
              </>
            )}

            {/* Buttons */}
            <div className="mt-4 flex justify-center md:justify-start gap-3">
              {isEditing ? (
                <>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700"
                  >
                    <Save className="w-4 h-4" /> Simpan
                  </button>
                  <button
                    onClick={handleCancel}
                    className="flex items-center gap-2 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300"
                  >
                    <X className="w-4 h-4" /> Batal
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200"
                >
                  <Edit3 className="w-4 h-4" /> Edit Profil
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Anggota */}
        <div className="bg-white shadow-lg rounded-3xl p-8 border border-indigo-100 mb-10">
          <h2 className="text-2xl font-bold text-indigo-800 mb-6">Anggota Kelompok</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {groupData.members.map((m, i) => (
              <div
                key={i}
                className="bg-gradient-to-br from-indigo-50 to-white border border-indigo-100 rounded-2xl p-4 flex flex-col items-center shadow-md hover:shadow-lg transition"
              >
                <img
                  src={
                    m.avatar ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=c7d2fe&color=312e81`
                  }
                  alt={m.name}
                  className="w-20 h-20 rounded-full border-4 border-white shadow-md object-cover mb-3"
                />
                {isEditing ? (
                  <>
                    <input
                      type="text"
                      value={m.name}
                      onChange={(e) => {
                        const updated = [...groupData.members];
                        updated[i].name = e.target.value;
                        setGroupData({ ...groupData, members: updated });
                      }}
                      className="text-center text-sm font-semibold text-indigo-700 border-b border-indigo-200 focus:outline-none w-full mb-1"
                    />
                    <input
                      type="text"
                      value={m.nim}
                      onChange={(e) => {
                        const updated = [...groupData.members];
                        updated[i].nim = e.target.value;
                        setGroupData({ ...groupData, members: updated });
                      }}
                      className="text-center text-xs text-gray-500 border-b border-indigo-100 focus:outline-none w-full"
                    />
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-indigo-800">{m.name}</p>
                    <p className="text-xs text-gray-500">{m.nim}</p>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Favorites */}
        <div className="bg-white shadow-lg rounded-3xl p-8 border border-indigo-100">
          <div className="flex items-center gap-2 mb-6">
            <Heart className="text-pink-500 w-5 h-5" />
            <h2 className="text-2xl font-bold text-indigo-800">Resep Favorit</h2>
          </div>
          {favoritesLoading ? (
            <div className="flex justify-center py-8">
              <Loader className="w-8 h-8 animate-spin text-indigo-600" />
            </div>
          ) : favorites.length > 0 ? (
            <RecipeGrid recipes={favorites} onRecipeClick={onRecipeClick} />
          ) : (
            <p className="text-center text-gray-500">Belum ada resep favorit 😢</p>
          )}
        </div>
      </div>
    </div>
  );
}
