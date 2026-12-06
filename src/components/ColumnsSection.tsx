import { BookOpen, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ArticlePost } from '@/src/types/saju';

interface ColumnsSectionProps {
  title: string;
  description: string;
  articles: ArticlePost[];
  onReadArticle: (articleId: string) => void;
}

export function ColumnsSection({
  title,
  description,
  articles,
  onReadArticle,
}: ColumnsSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<'전체' | ArticlePost['category']>('전체');
  const [activeArticle, setActiveArticle] = useState<ArticlePost | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const categories: Array<'전체' | ArticlePost['category']> = [
    '전체',
    '명리학 칼럼',
    '운세 이야기',
    '공지사항',
  ];

  const filteredArticles =
    categoryFilter === '전체'
      ? articles
      : articles.filter((a) => a.category === categoryFilter);

  const leadArticle = filteredArticles.find((a) => a.featured) || filteredArticles[0];
  const secondaryArticles = filteredArticles.filter((a) => a.id !== leadArticle?.id);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveArticle(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openArticle = (article: ArticlePost) => {
    setActiveArticle(article);
    onReadArticle(article.id);
  };

  return (
    <section id="columns-section" className="mx-auto max-w-[1200px] px-5 py-8 md:px-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[var(--border-ink)]">
        <div>
          <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--text-hanji)]">
            {title}
          </h2>
          <p className="text-xs md:text-sm text-[var(--text-muted)] mt-1.5 max-w-2xl">
            {description}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md border border-[var(--border-ink)] bg-[var(--surface-ink)] shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[var(--accent-crimson)] text-[var(--accent-on-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-hanji)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filteredArticles.length === 0 ? (
        <div className="mt-8 rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] p-12 text-center">
          <p className="text-sm text-[var(--text-muted)]">
            선택하신 분류에 등록된 글이 아직 없습니다. 관리자 페이지에서 새 글을 집필해 보세요.
          </p>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {/* Tier 1: Lead Editorial Story */}
          {leadArticle && (
            <article
              onClick={() => openArticle(leadArticle)}
              className="group cursor-pointer rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch hover:border-[var(--accent-crimson)] transition-colors"
            >
              <div className="lg:col-span-6 relative min-h-[240px] bg-[var(--surface-inset)] overflow-hidden">
                {!brokenImages[leadArticle.id] && leadArticle.imageUrl ? (
                  <img
                    src={leadArticle.imageUrl}
                    alt={leadArticle.title}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setBrokenImages((prev) => ({ ...prev, [leadArticle.id]: true }))
                    }
                    className="w-full h-full object-cover lg:absolute lg:inset-0 duotone-artwork group-hover:scale-[1.02] transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full min-h-[240px] flex flex-col items-center justify-center bg-gradient-to-br from-[#e7eff7] to-[#fae9ee] p-6">
                    <BookOpen className="w-8 h-8 text-[var(--accent-crimson)]" />
                    <span className="font-display text-sm text-[var(--text-hanji)] mt-2">
                      단청운담 서재
                    </span>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--accent-crimson)]">
                    <span>{leadArticle.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--text-muted)]">{leadArticle.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--text-muted)]">{leadArticle.readTime}</span>
                  </div>

                  <h3 className="font-display text-xl md:text-2xl font-bold text-[var(--text-hanji)] mt-3 leading-snug group-hover:text-[var(--accent-crimson)] transition-colors">
                    {leadArticle.title}
                  </h3>
                  <p className="text-xs font-medium text-[var(--ohaeng-fire-text)] mt-1.5">
                    {leadArticle.hanjaSubtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[var(--text-muted)]">
                    {leadArticle.summary}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                  <span className="text-[var(--text-muted)]">필진: {leadArticle.author}</span>
                  <span className="text-[var(--accent-crimson)] font-semibold group-hover:underline">
                    전문 읽기 →
                  </span>
                </div>
              </div>
            </article>
          )}

          {/* Tier 2: Secondary Editorial Grid */}
          {secondaryArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {secondaryArticles.map((post) => (
                <article
                  key={post.id}
                  onClick={() => openArticle(post)}
                  className="group cursor-pointer rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] minhwa-paper-card overflow-hidden flex flex-col hover:border-[var(--accent-crimson)] transition-colors"
                >
                  <div className="aspect-[4/3] w-full bg-[var(--surface-inset)] relative overflow-hidden">
                    {!brokenImages[post.id] && post.imageUrl ? (
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setBrokenImages((prev) => ({ ...prev, [post.id]: true }))
                        }
                        className="w-full h-full object-cover duotone-artwork group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#e7eff7] to-[#fae9ee]">
                        <BookOpen className="w-7 h-7 text-[var(--accent-crimson)]" />
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="font-medium text-[var(--accent-crimson)]">
                          {post.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{post.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readTime}</span>
                      </div>
                      <h3 className="font-display text-lg font-bold text-[var(--text-hanji)] mt-2.5 leading-snug group-hover:text-[var(--accent-crimson)] transition-colors">
                        {post.title}
                      </h3>
                      <p className="mt-2.5 text-xs md:text-sm leading-relaxed text-[var(--text-muted)] line-clamp-3">
                        {post.summary}
                      </p>
                    </div>

                    <div className="mt-5 pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
                      <span className="text-[var(--text-muted)]">{post.author}</span>
                      <span className="font-medium text-[var(--accent-crimson)] group-hover:underline">
                        읽어보기 →
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Article Reader Modal */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeArticle.title}
          onClick={() => setActiveArticle(null)}
          className="fixed inset-0 z-50 bg-[#1B2230]/65 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl max-h-[88vh] overflow-y-auto rounded-lg border border-[var(--border-ink)] bg-[var(--surface-ink)] shadow-2xl"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--surface-ink)]/95 backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-medium text-[var(--accent-crimson)]">
                <span>{activeArticle.category}</span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-muted)]">{activeArticle.publishedAt}</span>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="글 닫기"
                className="w-9 h-9 rounded-md border border-[var(--border-ink)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-hanji)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 md:p-8">
              <h2 className="font-display text-2xl md:text-3xl font-bold text-[var(--text-hanji)] leading-snug">
                {activeArticle.title}
              </h2>
              <p className="text-xs md:text-sm font-medium text-[var(--ohaeng-fire-text)] mt-2">
                {activeArticle.hanjaSubtitle} · 필진: {activeArticle.author} ({activeArticle.readTime})
              </p>

              {activeArticle.imageUrl && !brokenImages[activeArticle.id] && (
                <div className="mt-6 rounded-md overflow-hidden border border-[var(--border-ink)] aspect-[16/9]">
                  <img
                    src={activeArticle.imageUrl}
                    alt={activeArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover duotone-artwork"
                  />
                </div>
              )}

              <div className="mt-6 space-y-4 max-w-[68ch] text-sm md:text-base leading-[1.85] text-[var(--text-hanji)] whitespace-pre-line">
                {activeArticle.content}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
