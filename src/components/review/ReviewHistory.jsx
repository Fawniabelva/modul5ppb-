export default function ReviewHistory({ reviews, onRecipeClick }) {
  if (!reviews.length) {
    return (
      <p className="text-center text-slate-500 py-6">
        Belum ada review 😢
      </p>
    );
  }

  return (
    <div className="space-y-4 mt-4">
      {reviews.map((r, i) => (
        <div key={i} 
          className="p-4 bg-white rounded-xl shadow hover:shadow-lg transition cursor-pointer"
          onClick={() => onRecipeClick(r.recipeId, r.category)}
        >
          <p className="font-bold text-slate-800">{r.recipeName}</p>
          <p className="text-yellow-500">⭐ {r.rating}</p>
          <p className="text-sm text-slate-500 mt-1">{r.comment}</p>
        </div>
      ))}
    </div>
  );
}
