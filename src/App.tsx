import { useEffect, useState } from 'react';
import { CREATOR_PROFILE, PRODUCTS, type ProductItem } from './data/products';
import { isProductOrderable } from './lib/catalog';
import { getTelegramWebApp, resolveInitialTheme, type ThemeMode } from './lib/telegram';
import { CatalogView } from './components/CatalogView';
import { HomeView } from './components/HomeView';
import { HowToOrderView } from './components/HowToOrderView';
import { ProductModal } from './components/ProductModal';
import { SupportView } from './components/SupportView';
import { type AppTab, TopBar } from './components/TopBar';

const THEME_STORAGE_KEY = 'filkarak_theme_override';

function readInitialTab(): AppTab {
  if (typeof window === 'undefined') return 'home';
  const param = new URLSearchParams(window.location.search).get('tab');
  if (param === 'catalog' || param === 'howto' || param === 'support' || param === 'home') {
    return param;
  }
  return 'home';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>(readInitialTab);
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const tg = getTelegramWebApp();
    let saved: string | null = null;
    try {
      saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    } catch {
      saved = null;
    }
    const prefersDark =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    return resolveInitialTheme({
      savedTheme: saved,
      telegramColorScheme: tg?.colorScheme,
      prefersDark,
    });
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const tg = getTelegramWebApp();
    if (!tg) return;
    tg.ready?.();
    tg.expand?.();

    const handleThemeChanged = () => {
      let saved: string | null = null;
      try {
        saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      } catch {
        saved = null;
      }
      if (!saved && (tg.colorScheme === 'light' || tg.colorScheme === 'dark')) {
        setTheme(tg.colorScheme);
      }
    };

    tg.onEvent?.('themeChanged', handleThemeChanged);
    return () => {
      tg.offEvent?.('themeChanged', handleThemeChanged);
    };
  }, []);

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors inside restricted webviews
    }
  };

  const availableProducts = PRODUCTS.filter(isProductOrderable);
  const featuredProduct = availableProducts[0];

  return (
    <div className="min-h-screen bg-[#F7F7F9] dark:bg-[#0D0F12] text-[#141418] dark:text-[#F4F4F6] transition-colors">
      <TopBar
        creatorName={CREATOR_PROFILE.name}
        activeTab={activeTab}
        theme={theme}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onToggleTheme={handleToggleTheme}
      />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 pt-6 sm:pt-8">
        {activeTab === 'home' && (
          <HomeView
            creator={CREATOR_PROFILE}
            featuredProduct={featuredProduct}
            availableCount={availableProducts.length}
            onOpenCatalog={() => {
              setActiveTab('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenHowTo={() => {
              setActiveTab('howto');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}

        {activeTab === 'catalog' && (
          <CatalogView
            products={PRODUCTS}
            onSelectProduct={(product) => setSelectedProduct(product)}
          />
        )}

        {activeTab === 'howto' && (
          <HowToOrderView
            onOpenCatalog={() => {
              setActiveTab('catalog');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'support' && (
          <SupportView
            creator={CREATOR_PROFILE}
            onOpenHowTo={() => {
              setActiveTab('howto');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
      />
    </div>
  );
}
