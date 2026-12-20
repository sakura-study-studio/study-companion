"use client";

import React, { useState } from "react";
import { BookOpen, Check, Heart, Plus, Sparkles, Star } from "lucide-react";
import { AppState, BookItem } from "@/types/study";

interface BookshelfViewProps {
  state: AppState;
  onUpdateBookProgress: (bookId: string, pct: number) => void;
  onStartReadingBook: (bookId: string) => void;
  onFinishBook: (
    bookId: string,
    rating: number,
    moodTags: string[],
    memoryNote: string,
    favouriteWord: string
  ) => void;
  onSaveWordToVault: (book: BookItem) => void;
}

const MOOD_OPTIONS = [
  "Funny",
  "Adventurous",
  "Magical",
  "Touching",
  "Thought-provoking",
  "Inspiring",
];

export function BookshelfView({
  state,
  onUpdateBookProgress,
  onStartReadingBook,
  onFinishBook,
  onSaveWordToVault,
}: BookshelfViewProps) {
  const [finishingBook, setFinishingBook] = useState<BookItem | null>(null);
  const [rating, setRating] = useState(5);
  const [selectedMoods, setSelectedMoods] = useState<string[]>(["Adventurous"]);
  const [memoryNote, setMemoryNote] = useState("");
  const [favWord, setFavWord] = useState("");
  const [savedWordIds, setSavedWordIds] = useState<Record<string, boolean>>({});

  const readingBooks = state.books.filter((b) => b.status === "reading");
  const recommendedBooks = state.books.filter((b) => b.status === "recommended");
  const finishedBooks = state.books.filter((b) => b.status === "finished");

  function toggleMood(m: string) {
    setSelectedMoods((prev) =>
      prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m].slice(0, 3)
    );
  }

  function handleConfirmFinish(e: React.FormEvent) {
    e.preventDefault();
    if (!finishingBook) return;
    onFinishBook(
      finishingBook.id,
      rating,
      selectedMoods,
      memoryNote.trim(),
      favWord.trim()
    );
    setFinishingBook(null);
    setMemoryNote("");
    setFavWord("");
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl bg-white border border-lavender-200 p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-lavender-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-lavender-600" />
            My Reading Nook（我的閱讀書架）
          </h2>
          <p className="text-xs md:text-sm text-lavender-600 mt-0.5">
            Track your British English & Traditional Chinese adventures—and save favourite words straight into your Knowledge Vault!
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-extrabold">
          <span className="px-3 py-1.5 rounded-full bg-lavender-100 text-lavender-800">
            📖 Reading: {readingBooks.length}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-mint-100 text-mint-700">
            🏆 Finished: {finishedBooks.length}
          </span>
        </div>
      </div>

      {/* Shelf 1: Currently Reading */}
      <section>
        <h3 className="text-sm font-extrabold text-lavender-900 mb-3 px-1">
          📖 Currently Reading
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {readingBooks.map((book) => (
            <div
              key={book.id}
              className="rounded-3xl bg-white border border-lavender-200 p-4 shadow-card flex gap-4"
            >
              <div
                className={`w-20 h-28 shrink-0 rounded-2xl bg-gradient-to-br ${book.coverColour} text-white flex flex-col items-center justify-center p-2 shadow-sm`}
              >
                <span className="text-3xl">{book.coverEmoji}</span>
                <span className="text-[10px] font-extrabold mt-1 bg-white/20 px-1.5 py-0.5 rounded-full">
                  {book.language === "en-GB" ? "English" : "繁體中文"}
                </span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <h4 className="font-extrabold text-lavender-900 text-base truncate">
                    {book.title}
                  </h4>
                  <p className="text-xs text-lavender-600">
                    {book.author} · {book.genre}
                  </p>
                  <p className="text-xs text-lavender-700/90 mt-1 line-clamp-2">
                    {book.teaser}
                  </p>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-lavender-800">
                    <span>Reading progress</span>
                    <span>{book.progressPercent}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={book.progressPercent}
                    onChange={(e) =>
                      onUpdateBookProgress(book.id, Number(e.target.value))
                    }
                    className="w-full accent-lavender-600 cursor-pointer"
                  />
                  <button
                    onClick={() => {
                      setFinishingBook(book);
                      setRating(5);
                      setSelectedMoods(["Adventurous"]);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-white bg-lavender-600 hover:bg-lavender-700 px-3 py-1.5 rounded-xl"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    I Finished This Book!
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Shelf 2: Recommended Wishlist */}
      <section>
        <h3 className="text-sm font-extrabold text-lavender-900 mb-3 px-1">
          ✨ Recommended Shelf — Pick Your Next Read!
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {recommendedBooks.map((book) => (
            <div
              key={book.id}
              className="rounded-3xl bg-white border border-lavender-200 p-4 shadow-card flex flex-col justify-between gap-3"
            >
              <div className="flex gap-3">
                <div
                  className={`w-14 h-20 shrink-0 rounded-xl bg-gradient-to-br ${book.coverColour} text-white flex items-center justify-center text-2xl shadow-sm`}
                >
                  {book.coverEmoji}
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-lavender-100 text-lavender-800">
                    {book.language === "en-GB" ? "🇬🇧 English" : "🏮 繁體中文"} ·{" "}
                    {book.genre}
                  </span>
                  <h4 className="font-extrabold text-sm text-lavender-900 mt-1">
                    {book.title}
                  </h4>
                  <p className="text-[11px] text-lavender-500">{book.author}</p>
                </div>
              </div>
              <p className="text-xs text-lavender-700 leading-relaxed">
                {book.teaser}
              </p>
              <button
                onClick={() => onStartReadingBook(book.id)}
                className="w-full py-2 rounded-xl bg-lavender-50 hover:bg-lavender-600 text-lavender-800 hover:text-white border border-lavender-200 text-xs font-extrabold transition"
              >
                Start Reading This Book →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Shelf 3: Finished Bookshelf */}
      <section>
        <h3 className="text-sm font-extrabold text-lavender-900 mb-3 px-1">
          🏆 Finished Bookshelf ({finishedBooks.length} Books Completed!)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {finishedBooks.map((book) => (
            <div
              key={book.id}
              className="rounded-3xl bg-gradient-to-br from-white to-lavender-50/70 border border-lavender-200 p-4 shadow-card flex gap-4"
            >
              <div
                className={`w-16 h-24 shrink-0 rounded-2xl bg-gradient-to-br ${book.coverColour} text-white flex flex-col items-center justify-center shadow-sm`}
              >
                <span className="text-2xl">{book.coverEmoji}</span>
                <span className="text-[10px] font-bold mt-1">
                  {"★".repeat(book.rating || 5)}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-extrabold text-sm text-lavender-900">
                    {book.title}
                  </h4>
                  <span className="text-[10px] text-lavender-500 font-semibold">
                    {book.finishedAt}
                  </span>
                </div>
                <p className="text-[11px] text-lavender-500">{book.author}</p>

                {book.moodTags && book.moodTags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {book.moodTags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blossom-100 text-pink-800"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {book.memoryNote && (
                  <p className="text-xs text-lavender-800 mt-2 italic">
                    “{book.memoryNote}”
                  </p>
                )}

                {book.favouriteWord && (
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold text-lavender-800 bg-lavender-100 px-2.5 py-0.5 rounded-full">
                      ✨ Favourite word: {book.favouriteWord}
                    </span>
                    <button
                      onClick={() => {
                        onSaveWordToVault(book);
                        setSavedWordIds((prev) => ({
                          ...prev,
                          [book.id]: true,
                        }));
                      }}
                      disabled={savedWordIds[book.id]}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-mint-700 bg-mint-100 hover:bg-mint-200 px-2.5 py-0.5 rounded-full disabled:opacity-60"
                    >
                      {savedWordIds[book.id] ? (
                        <>
                          <Check className="w-3 h-3" /> Saved to Vault
                        </>
                      ) : (
                        <>
                          <Plus className="w-3 h-3" /> Save to Vault
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Light Book Memory Card Modal */}
      {finishingBook && (
        <div className="fixed inset-0 z-50 bg-lavender-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmFinish}
            className="w-full max-w-md bg-white rounded-3xl border border-lavender-200 p-6 shadow-soft space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-lavender-100 flex items-center justify-center text-2xl">
                🎉
              </div>
              <div>
                <h3 className="font-extrabold text-lavender-900">
                  Book Completed! (+3 Stars)
                </h3>
                <p className="text-xs text-lavender-600">
                  {finishingBook.title}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-lavender-800 mb-1.5">
                How many stars?
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    type="button"
                    key={n}
                    onClick={() => setRating(n)}
                    className={`p-2 rounded-xl border ${
                      n <= rating
                        ? "bg-amber-100 border-amber-300 text-amber-500"
                        : "bg-lavender-50 border-lavender-100 text-lavender-300"
                    }`}
                  >
                    <Star className="w-5 h-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-lavender-800 mb-1.5">
                Pick 1–2 mood stickers:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {MOOD_OPTIONS.map((m) => (
                  <button
                    type="button"
                    key={m}
                    onClick={() => toggleMood(m)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border ${
                      selectedMoods.includes(m)
                        ? "bg-blossom-500 text-white border-blossom-500"
                        : "bg-lavender-50 text-lavender-700 border-lavender-200"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-lavender-800 mb-1">
                One favourite moment (optional):
              </label>
              <textarea
                rows={2}
                value={memoryNote}
                onChange={(e) => setMemoryNote(e.target.value)}
                placeholder="What made you smile or think?"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs text-lavender-900 focus:outline-none focus:border-lavender-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-lavender-800 mb-1">
                Favourite new word or idiom (optional):
              </label>
              <input
                type="text"
                value={favWord}
                onChange={(e) => setFavWord(e.target.value)}
                placeholder="e.g. extraordinary / 畫龍點睛"
                className="w-full rounded-xl border border-lavender-200 px-3 py-2 text-xs text-lavender-900 focus:outline-none focus:border-lavender-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setFinishingBook(null)}
                className="px-4 py-2 rounded-xl bg-lavender-50 text-lavender-700 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-5 py-2 rounded-xl bg-lavender-600 hover:bg-lavender-700 text-white text-xs font-extrabold"
              >
                <Heart className="w-3.5 h-3.5" />
                Add to Finished Shelf
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
